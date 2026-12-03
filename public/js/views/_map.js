// Shared map module (Map, Emergency, Dispatch, Health map). Lazy: nothing downloads until a map is shown,
// never in low-data mode. Mapbox tiles when a public token is configured, else OpenStreetMap.
// Extras: style switcher (streets / light / dark / satellite), locate-me, full screen, legend,
// type-coloured pins, lightweight clustering (no plugin), glass popups.
import { api, esc } from '../app.js';

let L = null;
let cfg = null;
export async function loadLeaflet() {
  if (L) return L;
  if (!document.querySelector('link[data-leaflet]')) {
    const link = document.createElement('link');
    link.rel = 'stylesheet'; link.href = '/vendor/leaflet/leaflet.css'; link.dataset.leaflet = '1';
    document.head.append(link);
  }
  L = await import('/vendor/leaflet/leaflet-src.esm.js');
  return L;
}
async function config() {
  if (!cfg) cfg = api('/config').catch(() => ({ mapboxToken: null }));
  return cfg;
}
// Honours the manual light/dark choice (html[data-theme]) before the device setting.
const dark = () => (document.documentElement.dataset.theme ? document.documentElement.dataset.theme === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches);

const STYLES = { streets: 'streets-v12', light: 'light-v11', dark: 'dark-v11', satellite: 'satellite-streets-v12' };
const STYLE_LABEL = { streets: '🗺️ Streets', light: '☀️ Light', dark: '🌙 Dark', satellite: '🛰️ Satellite' };
let preferredStyle = null;
try { preferredStyle = JSON.parse(localStorage.getItem('sy.pref.mapStyle')); } catch { /* none */ }

function tileLayer(L, token, style) {
  if (!token) return L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19, updateWhenIdle: true, attribution: '&copy; OpenStreetMap contributors' });
  // 512px tiles + zoomOffset -1 = half the tile requests; @2x only on high-density screens.
  return L.tileLayer(`https://api.mapbox.com/styles/v1/mapbox/${STYLES[style]}/tiles/512/{z}/{x}/{y}${devicePixelRatio > 1 ? '@2x' : ''}?access_token=${token}`, {
    tileSize: 512, zoomOffset: -1, maxZoom: 19, updateWhenIdle: true, keepBuffer: 2, referrerPolicy: 'origin',
    attribution: '© <a href="https://www.mapbox.com/about/maps/" target="_blank" rel="noopener">Mapbox</a> © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>',
  });
}

/**
 * makeMap(el, center, zoom, { controls: true, legend: [[colour, label], …] })
 * Returns { L, map, setLegend(items), onLocate(fn) }.
 */
export async function makeMap(el, center = [30.3753, 69.3451], zoom = 5, opts = {}) {
  const [L, { mapboxToken }] = await Promise.all([loadLeaflet(), config()]);
  el.classList.add('sy-map');
  const map = L.map(el, { preferCanvas: true, zoomControl: false, zoomSnap: 0.5 }).setView(center, zoom);
  L.control.zoom({ position: 'bottomright' }).addTo(map);
  let style = mapboxToken ? (preferredStyle && STYLES[preferredStyle] ? preferredStyle : dark() ? 'dark' : 'streets') : 'streets';
  let base = tileLayer(L, mapboxToken, style).addTo(map);
  const api_ = { L, map, setLegend: () => {}, onLocate: (fn) => { locateFns.push(fn); } };
  const locateFns = [];

  if (opts.controls !== false) {
    // Top-right glass toolbar: style switcher, locate, full screen.
    const Bar = L.Control.extend({
      options: { position: 'topright' },
      onAdd() {
        const div = L.DomUtil.create('div', 'sy-mapbar');
        div.innerHTML = `${mapboxToken ? `<button type="button" data-a="style" title="Map style" aria-label="Change map style">🗺️</button>` : ''}
          <button type="button" data-a="locate" title="Show my location" aria-label="Show my location">📍</button>
          <button type="button" data-a="full" title="Full screen" aria-label="Full screen">⛶</button>
          ${mapboxToken ? `<div class="sy-stylemenu" hidden>${Object.keys(STYLES).map((k) => `<button type="button" data-style="${k}">${STYLE_LABEL[k]}</button>`).join('')}</div>` : ''}`;
        L.DomEvent.disableClickPropagation(div);
        div.addEventListener('click', (e) => {
          const b = e.target.closest('button'); if (!b) return;
          const menu = div.querySelector('.sy-stylemenu');
          if (b.dataset.a === 'style') { menu.hidden = !menu.hidden; markStyle(menu); }
          else if (b.dataset.style) {
            style = b.dataset.style; preferredStyle = style;
            try { localStorage.setItem('sy.pref.mapStyle', JSON.stringify(style)); } catch { /* ignore */ }
            map.removeLayer(base); base = tileLayer(L, mapboxToken, style).addTo(map); base.bringToBack();
            el.classList.toggle('sy-map-dark', style === 'dark' || style === 'satellite');
            menu.hidden = true;
          } else if (b.dataset.a === 'locate') locate();
          else if (b.dataset.a === 'full') toggleFull();
        });
        return div;
      },
    });
    new Bar().addTo(map);
  }
  const markStyle = (menu) => menu?.querySelectorAll('[data-style]').forEach((x) => x.classList.toggle('on', x.dataset.style === style));
  el.classList.toggle('sy-map-dark', style === 'dark' || style === 'satellite');

  let meMarker = null;
  function locate() {
    if (!navigator.geolocation) return;
    el.classList.add('sy-locating');
    navigator.geolocation.getCurrentPosition((p) => {
      el.classList.remove('sy-locating');
      const ll = [p.coords.latitude, p.coords.longitude];
      if (meMarker) meMarker.remove();
      meMarker = L.marker(ll, { icon: L.divIcon({ className: 'sy-me', html: '<span></span>', iconSize: [22, 22] }), zIndexOffset: 1000, keyboard: false }).addTo(map).bindTooltip('You are here');
      map.flyTo(ll, Math.max(map.getZoom(), 13), { duration: 0.9 });
      locateFns.forEach((fn) => fn({ lat: ll[0], lng: ll[1] }));
    }, () => el.classList.remove('sy-locating'), { enableHighAccuracy: true, timeout: 10000 });
  }
  function toggleFull() {
    el.classList.toggle('sy-full');
    document.body.classList.toggle('sy-map-full', el.classList.contains('sy-full'));
    setTimeout(() => map.invalidateSize(), 50);
  }
  addEventListener('keydown', (e) => { if (e.key === 'Escape' && el.classList.contains('sy-full')) toggleFull(); });

  // Legend (bottom-left glass card)
  let legendCtl = null;
  api_.setLegend = (items, title = '') => {
    legendCtl?.remove();
    if (!items?.length) return;
    const Leg = L.Control.extend({ options: { position: 'bottomleft' }, onAdd() {
      const d = L.DomUtil.create('div', 'sy-legend');
      d.innerHTML = `${title ? `<b>${esc(title)}</b>` : ''}${items.map(([c, l]) => `<span><i style="background:${c}"></i>${esc(l)}</span>`).join('')}`;
      return d;
    } });
    legendCtl = new Leg().addTo(map);
  };
  if (opts.legend) api_.setLegend(opts.legend, opts.legendTitle);
  return api_;
}

export const COLORS = {
  hospital: '#e11d48', clinic: '#0d9488', bhu: '#16a34a', rhc: '#65a30d', lab: '#7c3aed', pharmacy: '#0284c7',
  blood_bank: '#be123c', camp: '#ea580c', ambulance: '#2563eb', patient: '#111827',
};
export const ICONS = { hospital: '🏥', clinic: '🩺', bhu: '⛑️', rhc: '🏠', lab: '🧪', pharmacy: '💊', blood_bank: '🩸', camp: '⛺', ambulance: '🚑' };

/** Teardrop pin as a DOM icon: colour by type, emoji glyph, faded when unverified. */
export function pin(L, type, { verified = true, size = 34 } = {}) {
  const c = COLORS[type] || '#475569';
  return L.divIcon({
    className: `sy-pin${verified ? '' : ' unverified'}`,
    html: `<span style="--c:${c}"><b>${ICONS[type] || '•'}</b></span>`,
    iconSize: [size, size + 8], iconAnchor: [size / 2, size + 6], popupAnchor: [0, -size],
  });
}

/**
 * Lightweight clustering for a few hundred points: groups markers that fall in the same
 * ~56px screen cell, recomputed on zoom/move. Clicking a cluster zooms into it.
 * items: [{ lat, lng, ... }] · makeMarker(item) → L.Marker
 */
export function clusterLayer(L, map, items, makeMarker, { cell = 56, maxZoom = 14 } = {}) {
  const layer = L.layerGroup().addTo(map);
  const cache = new Map();
  const markerFor = (it) => { if (!cache.has(it)) cache.set(it, makeMarker(it)); return cache.get(it); };
  // Diff-based redraw: markers that stay visible are never removed, so an open popup survives
  // the small pan Leaflet does to fit it (and the map doesn't flicker while moving).
  function draw() {
    const keep = new Set();
    const z = map.getZoom();
    const bounds = map.getBounds().pad(0.25);
    const vis = items.filter((it) => bounds.contains([it.lat, it.lng]));
    const place = (m) => { keep.add(m); if (!layer.hasLayer(m)) layer.addLayer(m); };
    const finish = () => layer.eachLayer((m) => { if (!keep.has(m)) layer.removeLayer(m); });
    if (z >= maxZoom || vis.length < 30) { vis.forEach((it) => place(markerFor(it))); finish(); return; }
    const cells = new Map();
    for (const it of vis) {
      const p = map.project([it.lat, it.lng], z);
      const k = `${Math.floor(p.x / cell)}:${Math.floor(p.y / cell)}`;
      (cells.get(k) || cells.set(k, []).get(k)).push(it);
    }
    for (const group of cells.values()) {
      if (group.length === 1) { place(markerFor(group[0])); continue; }
      const lat = group.reduce((s, g) => s + g.lat, 0) / group.length, lng = group.reduce((s, g) => s + g.lng, 0) / group.length;
      const n = group.length, size = n < 10 ? 38 : n < 50 ? 46 : 56;
      const verified = group.filter((g) => g.verified).length;
      const m = L.marker([lat, lng], { icon: L.divIcon({ className: 'sy-cluster', html: `<span style="--p:${Math.round((verified / n) * 100)}">${n}</span>`, iconSize: [size, size] }), keyboard: false });
      m.on('click', () => map.flyToBounds(L.latLngBounds(group.map((g) => [g.lat, g.lng])).pad(0.2), { duration: 0.7, maxZoom: maxZoom + 1 }));
      m.bindTooltip(`${n} places${verified ? ` · ${verified} verified` : ''} — tap to zoom`);
      place(m);
    }
    finish();
  }
  map.on('zoomend moveend', draw);
  draw();
  return { layer, redraw: draw, markerFor, remove: () => { map.off('zoomend moveend', draw); layer.remove(); } };
}

// Routes are cached in memory (RAM) so the 5-second tracking refresh doesn't refetch the same path.
const routeCache = new Map();
const key = (a, b) => `${a.lat.toFixed(3)},${a.lng.toFixed(3)}>${b.lat.toFixed(3)},${b.lng.toFixed(3)}`;

// Road route: Mapbox Directions with live traffic when configured, else the public OSRM server;
// falls back to a straight line.
export async function route(from, to) {
  const k = key(from, to);
  if (routeCache.has(k)) return routeCache.get(k);
  const { mapboxToken } = await config();
  const coords = `${from.lng},${from.lat};${to.lng},${to.lat}`;
  const url = mapboxToken
    ? `https://api.mapbox.com/directions/v5/mapbox/driving-traffic/${coords}?overview=simplified&geometries=geojson&access_token=${mapboxToken}`
    : `https://router.project-osrm.org/route/v1/driving/${coords}?overview=simplified&geometries=geojson`;
  let out = { points: [[from.lat, from.lng], [to.lat, to.lng]], road: false };
  try {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    const r = await fetch(url, { signal: ctrl.signal, referrerPolicy: 'origin' });
    clearTimeout(timer);
    const j = await r.json();
    if (j.routes?.[0]) out = { points: j.routes[0].geometry.coordinates.map(([lng, lat]) => [lat, lng]), km: j.routes[0].distance / 1000, min: j.routes[0].duration / 60, road: true };
  } catch { /* fall back */ }
  if (routeCache.size > 50) routeCache.delete(routeCache.keys().next().value);
  routeCache.set(k, out);
  return out;
}

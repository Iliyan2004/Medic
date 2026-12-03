// Sehatyab landing page (signed-out home, and #/welcome for everyone).
// Editorial layout with real photography and real app screens; motion is transform/opacity only.
import { html, render, state, api, raw } from './_shared.js';
import { toggleTheme, themeIcon } from '../theme.js';

const IMG = '/img/landing/';
const phone = (src, alt) => html`<div class="phone"><img src="${IMG + src}" alt="${alt}" loading="lazy" decoding="async" width="390" height="844"></div>`;

export default async function landing({ view }) {
  // Stylesheet only for this page.
  if (!document.querySelector('link[data-lp]')) {
    const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/css/landing.css'; l.dataset.lp = '1';
    document.head.append(l);
    await new Promise((r) => { l.onload = r; l.onerror = r; setTimeout(r, 1500); });
  }
  document.body.classList.add('lp-on');
  const words = (line, start) => line.split(' ').map((w, i) => html`<span class="w" style="--i:${start + i}">${raw(w)}&nbsp;</span>`);
  const wallCol = (cls, imgs) => html`<div class="lp-col ${cls}">${[...imgs, ...imgs].map(([s, a]) => phone(s, a))}</div>`;

  render(view, html`<div class="lp" id="lp">
    <!-- ── Navigation ── -->
    <nav class="lp-nav" id="lpnav" aria-label="Main">
      <div class="lp-wrap">
        <a class="lp-logo" href="#/welcome" aria-label="Sehatyab home"><img src="/icon.svg" alt="" width="34" height="34">Sehatyab<sup>™</sup></a>
        <div class="lp-menu glass" id="lpmenu">
          <span class="ind" aria-hidden="true"></span>
          <a href="#lp-top" data-spy="lp-top">Home</a><a href="#lp-services" data-spy="lp-services">Services</a>
          <a href="#lp-app" data-spy="lp-app">The app</a><a href="#lp-providers" data-spy="lp-providers">Providers</a><a href="#/geo">Health map</a>
        </div>
        <div class="lp-actions">
          <button class="lp-icon-btn glass" type="button" data-theme-toggle aria-label="Switch light or dark mode">${themeIcon()}</button>
          <button class="lp-icon-btn glass hide-sm" type="button" data-lang aria-label="Switch language">اردو</button>
          ${state.user ? html`<a class="lp-btn hide-sm" href="#/">Open app <span class="arr">→</span></a>`
            : html`<a class="lp-icon-btn glass hide-sm" href="#/login">Sign in</a><a class="lp-btn hide-sm" href="#/register">Get started <span class="arr">→</span></a>`}
          <button class="lp-icon-btn glass lp-burger" type="button" aria-label="Menu" aria-expanded="false" data-burger><span></span><span></span><span></span></button>
        </div>
      </div>
      <div class="lp-sheet glass" id="lpsheet">
        <a href="#lp-services">Services</a><a href="#lp-app">The app</a><a href="#lp-providers">For providers</a><a href="#/geo">Health map</a><a href="#/emergency">🚑 Emergency</a>
        <a href="#" data-lang>اردو / English</a>
        ${state.user ? html`<a href="#/">Open the app →</a>` : html`<a href="#/login">Sign in</a><a href="#/register"><b>Get started →</b></a>`}
      </div>
    </nav>

    <!-- ── Hero ── -->
    <header class="lp-hero lp-wrap" id="lp-top">
      <div class="lp-blob" aria-hidden="true"></div>
      <div class="lp-hero-row">
        <div class="lp-photo" data-rv="clip" data-par="-0.06">
          <img src="${IMG}doctor-hijab.webp" alt="A doctor in a hijab holding out a stethoscope" fetchpriority="high" decoding="async" width="900" height="600">
          <div class="lp-float glass" style="left:18px;bottom:18px"><span class="live"></span><span>Ambulance on the way<small>Fastest of any fleet · ~8 min</small></span></div>
        </div>
        <div class="lp-notch" data-rv="clip" style="--d:2">
          <div class="tab"><div class="lp-stat-big lp-grad-text" data-count="4100" data-suffix="+">4,100+</div><div class="lp-stat-cap">Facilities mapped</div></div>
          <div class="lp-photo doc" data-par="-0.04">
            <img src="${IMG}doctor.webp" alt="A smiling doctor in a white coat" decoding="async" width="1200" height="800">
            <div class="lp-float glass" style="right:18px;bottom:18px;animation-delay:-2s"><span class="ic">✅</span><span>Genuine medicine<small>DRAP barcode checked</small></span></div>
          </div>
        </div>
      </div>
      <div class="lp-headline">
        <h1 class="lp-h1"><span class="ln">${words('Your health,', 0)}</span><span class="ln"><em class="w" style="--i:2">in</em>${words('one place', 3)}</span></h1>
        <div class="lp-hero-side" data-rv style="--d:4">
          <p>Medicines, ambulances, insurance and your family’s records. Simple, secure, in Urdu and English.</p>
          <div class="lp-cta">
            <a class="lp-btn" href="${state.user ? '#/' : '#/register'}">${state.user ? 'Open app' : 'Get started'} <span class="arr">→</span></a>
            <a class="lp-btn sos" href="#/emergency">🚑 Ambulance</a>
          </div>
          <div class="lp-trust"><span>Licensed pharmacies</span><span>Encrypted records</span><span>Works on 3G</span></div>
        </div>
      </div>
    </header>

    <!-- ── Marquee ── -->
    <div class="lp-marquee" aria-hidden="true"><div class="track">
      ${[0, 1].map(() => ['💊 DRAP barcode check', '🚑 Every ambulance fleet', '👩‍⚕️ Female doctors', '🔒 Encrypted records', '🤝 Zakat & CSR support', '🗺️ 4,100+ facilities', '⏰ Medicine reminders', '🌐 اردو & English', '📶 Works on 3G', '🛡️ Takaful & Sehat Card']
        .map((t) => html`<span class="lp-pill glass">${t}</span>`))}
    </div></div>

    <!-- ── About ── -->
    <section class="lp-section lp-wrap" id="lp-about">
      <div class="lp-label" data-rv><span>Why Sehatyab</span></div>
      <div class="lp-sheet-card" data-rv="scale">
        <div class="lp-about">
          <div>
            <div class="lp-photo" data-rv="clip"><img src="${IMG}family.webp" alt="A doctor checking a child while her mother watches" loading="lazy" decoding="async" width="1000" height="667"></div>
            <div class="lp-about-tags"><span class="lp-pill">24/7</span><span class="lp-pill">Urdu & English</span><span class="lp-pill">Whole family</span></div>
          </div>
          <div>
            <div class="lp-eyebrow" data-rv>About us</div>
            <h2 class="lp-h2" data-rv style="--d:1">Simpler, more connected care.</h2>
            <p class="lp-lead" data-rv style="--d:2">One app joins pharmacies, ambulances, insurers, support funds and your records.</p>
            <div class="sub">
              <div class="lp-photo" data-rv="clip" style="--d:2"><img src="${IMG}woman-phone.webp" alt="A woman in a hijab smiling at her phone" loading="lazy" decoding="async" width="1000" height="667"></div>
              <div class="lp-steps-card" data-rv style="--d:3">
                <h3>Small steps,<br>better health.</h3>
                <div class="lp-mini">
                  <div class="row glass"><span class="t">08:00</span>Metfor 500<span class="ok">Taken ✓</span></div>
                  <div class="row glass"><span class="t">20:00</span>Metfor 500<span class="ok" style="background:var(--lp-sun);color:var(--lp-sun-ink)">Remind</span></div>
                </div>
                <span class="lp-dot-accent" aria-hidden="true"></span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- ── Services ── -->
    <section class="lp-section lp-wrap" id="lp-services">
      <div class="lp-head-row">
        <div><div class="lp-eyebrow" data-rv>Services</div><h2 class="lp-h2" data-rv style="--d:1">Everything you need,<br><em>one</em> app.</h2></div>
        <a class="lp-btn ghost" href="#/pharmacy" data-rv style="--d:2">Explore <span class="arr">→</span></a>
      </div>
      <div class="lp-bento">
        <a class="lp-svc photo s-a" href="#/pharmacy" data-rv><div class="bg"><img src="${IMG}pharmacist.webp" alt="" loading="lazy" decoding="async"></div><span class="go">→</span>
          <h3>Medicines you can trust</h3><p>Order from licensed pharmacies. Scan any pack to check it’s genuine.</p></a>
        <a class="lp-svc glow s-b" href="#/care" data-rv style="--d:1"><span class="go">→</span><div class="phone-peek">${phone('mock-care.webp', 'Sehatyab medicine reminders screen')}</div>
          <h3>Reminders & refills</h3><p>Never miss a dose, for you or your parents.</p></a>
        <a class="lp-svc photo s-c" href="#/emergency" data-rv style="--d:2"><div class="bg"><img src="${IMG}ambulance.webp" alt="" loading="lazy" decoding="async"></div><span class="go">→</span>
          <h3>Ambulance, fast</h3><p>The nearest from every fleet. No account needed.</p></a>
        <a class="lp-svc steel s-d" href="#/geo" data-rv style="--d:3"><span class="go">→</span><h3>Health map</h3><p>Disease alerts, hospitals and medicine stock by city.</p></a>
        <a class="lp-svc sun s-e" href="#/support" data-rv style="--d:4"><span class="go">→</span><h3>Financial help</h3><p>One check for zakat, CSR and government support.</p></a>
        <a class="lp-svc ink s-f" href="#/records" data-rv style="--d:2"><span class="go">→</span><h3>🔒 Your record, your rules</h3><p>Encrypted. Share with a code. See everyone who opened it.</p></a>
      </div>
    </section>

    <!-- ── Promo trio ── -->
    <section class="lp-wrap lp-trio">
      <div class="lp-promo p1" data-rv><img src="${IMG}privacy.webp" alt="A woman checking her phone privately" loading="lazy" decoding="async">
        <div class="panel"><span class="lp-pill sun" style="align-self:flex-start">Our promise</span><p>Private care on a shared phone: PIN lock, discreet mode, female doctors.</p></div></div>
      <div class="lp-promo p2" data-rv style="--d:1"><h3>Healthier today, stronger tomorrow.</h3>
        <div><p>Care that fits your budget, your language and your phone.</p><div class="brandmark" style="margin-top:20px"><img src="/icon.svg" alt="">Care that puts you first.</div></div></div>
      <div class="lp-promo p3" data-rv style="--d:2"><div class="brandmark"><img src="/icon.svg" alt="">Sehatyab</div>
        <h3 style="margin-top:18px">You’re in <span>good hands.</span></h3><p>Verified doctors, licensed pharmacies, every ambulance fleet.</p>
        <img src="${IMG}doctor.webp" alt="" loading="lazy" decoding="async"></div>
    </section>

    <!-- ── App wall ── -->
    <section class="lp-section lp-wrap" id="lp-app">
      <div class="lp-wall" data-rv="scale">
        <div>
          <div class="lp-eyebrow">The app</div>
          <h2 class="lp-h2">Your care,<br>in your pocket.</h2>
          <ul>
            <li><i>⏰</i>Doses, refills and lab tests</li><li><i>🆘</i>Emergency card for paramedics</li>
            <li><i>👨‍👩‍👧</i>Your whole family on one phone</li><li><i>📷</i>Scan medicine with the camera</li>
          </ul>
          <a class="lp-btn light" href="${state.user ? '#/care' : '#/register'}">${state.user ? 'Open My care' : 'Create free account'} <span class="arr">→</span></a>
        </div>
        <div class="lp-cols" aria-hidden="true">
          ${wallCol('', [['mock-home.webp', ''], ['mock-card.webp', ''], ['mock-verify.webp', '']])}
          ${wallCol('rev mid', [['mock-care.webp', ''], ['mock-geo.webp', ''], ['mock-care-dark.webp', '']])}
          ${wallCol('', [['mock-map.webp', ''], ['mock-card.webp', ''], ['mock-home.webp', '']])}
        </div>
      </div>
    </section>

    <!-- ── Providers ── -->
    <section class="lp-section lp-wrap lp-prov" id="lp-providers">
      <div class="lp-tilt" data-tilt><div class="tablet"><img src="${IMG}mock-desk.webp" alt="Sehatyab pharmacy desk on a tablet" loading="lazy" decoding="async" width="1180" height="820"></div></div>
      <div>
        <div class="lp-eyebrow" data-rv>For providers</div>
        <h2 class="lp-h2" data-rv style="--d:1">Hospitals, pharmacies<br>& insurers.</h2>
        <div class="lp-feat">
          <div data-rv style="--d:2"><i>🧪</i><p style="margin:0"><b>Pharmacy desk</b><span>Approve prescriptions, scan packs, track delivery.</span></p></div>
          <div data-rv style="--d:3"><i>📑</i><p style="margin:0"><b>Claims in minutes</b><span>Rule-based screening, instant approvals.</span></p></div>
          <div data-rv style="--d:4"><i>📡</i><p style="margin:0"><b>Dispatch & bed alerts</b><span>Every fleet on one board, pre-alerts to ERs.</span></p></div>
        </div>
        <a class="lp-btn" href="#/login" data-rv style="--d:5">Staff sign in <span class="arr">→</span></a>
      </div>
    </section>

    <!-- ── Stats ── -->
    <section class="lp-wrap">
      <div class="lp-stats glass" data-rv>
        <div><div class="n" data-count="4136" id="st-fac">4,136</div><div class="c">health facilities mapped</div></div>
        <div><div class="n" data-count="1954" id="st-hosp">1,954</div><div class="c">hospitals on the map</div></div>
        <div><div class="n" data-count="9">9</div><div class="c">diseases watched weekly</div></div>
        <div><div class="n">24<sup>/7</sup></div><div class="c">ambulance requests</div></div>
      </div>
    </section>

    <!-- ── Emergency ── -->
    <section class="lp-section lp-wrap">
      <div class="lp-sos" data-rv="scale">
        <span class="ring" aria-hidden="true"></span>
        <div><h2>Emergency? Don’t wait.</h2><p>One tap sends the fastest ambulance. Calls work without internet.</p></div>
        <div class="calls"><a class="lp-btn light" href="#/emergency">🚑 Request ambulance</a><a class="lp-btn ghost" style="--fg:#fff;box-shadow:inset 0 0 0 1.5px rgb(255 255 255/.6)" href="tel:1122">📞 1122</a></div>
      </div>
    </section>

    <!-- ── Final CTA + footer ── -->
    <section class="lp-final lp-wrap">
      <div class="lp-blob" aria-hidden="true" style="left:-14vw;right:auto;top:10%"></div>
      <h2 class="lp-h2" data-rv>Take charge of<br><em>your</em> health.</h2>
      <div class="lp-cta" data-rv style="--d:1"><a class="lp-btn" href="${state.user ? '#/' : '#/register'}">${state.user ? 'Open app' : 'Get started free'} <span class="arr">→</span></a><a class="lp-btn ghost" href="#/map">Find a hospital</a></div>
    </section>
    <footer class="lp-wrap lp-foot">
      <div><a class="lp-logo" href="#/welcome" style="padding-left:0"><img src="/icon.svg" alt="" width="30" height="30">Sehatyab</a>
        <p style="margin:10px 0 0;max-width:32ch">Health care, all in one place, built for Pakistan.</p></div>
      <div><h4>Care</h4><a href="#/pharmacy">Medicines</a><a href="#/care">My care</a><a href="#/emergency">Ambulance</a><a href="#/map">Hospitals</a></div>
      <div><h4>Support</h4><a href="#/insurance">Insurance</a><a href="#/support">Financial help</a><a href="#/community">Community</a><a href="#/geo">Health map</a></div>
      <div><h4>Trust</h4><a href="#/privacy">Privacy</a><a href="#/pharmacy/verify">Check a medicine</a><a href="#/login">Staff sign in</a></div>
      <div class="lp-legal"><span>Prototype — demo data is fictional. In an emergency call 1122 or 115.</span><span>Photos: Pexels (free licence) · Map data © OpenStreetMap contributors</span></div>
    </footer>
  </div>`);

  return wire(view);
}

function wire(view) {
  const root = view.querySelector('#lp');
  const nav = root.querySelector('#lpnav');
  const ac = new AbortController();
  const on = (t, e, f, o = {}) => t.addEventListener(e, f, { signal: ac.signal, ...o });
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.classList.contains('low-data');

  // Theme, language, burger
  on(root, 'click', (e) => {
    const t = e.target.closest('[data-theme-toggle],[data-lang],[data-burger],a[href^="#lp-"]');
    if (!t) return;
    if (t.matches('[data-theme-toggle]')) { toggleTheme(); root.querySelectorAll('[data-theme-toggle]').forEach((b) => { b.textContent = themeIcon(); }); }
    else if (t.matches('[data-lang]')) { e.preventDefault(); document.getElementById('lang-toggle')?.click(); }
    else if (t.matches('[data-burger]')) { const open = nav.classList.toggle('open'); t.setAttribute('aria-expanded', String(open)); }
    else { // in-page anchors: smooth scroll without touching the router hash
      e.preventDefault(); nav.classList.remove('open');
      root.querySelector(t.getAttribute('href'))?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    }
  });

  // Morphing nav indicator: follows hover, rests on the section in view.
  const menu = root.querySelector('#lpmenu'), ind = menu.querySelector('.ind');
  const moveTo = (a) => { if (!a) { ind.style.opacity = 0; return; } ind.style.opacity = 1; ind.style.width = `${a.offsetWidth}px`; ind.style.transform = `translateX(${a.offsetLeft - 6}px)`; };
  let active = menu.querySelector('a');
  on(menu, 'pointerover', (e) => { const a = e.target.closest('a'); if (a) moveTo(a); });
  on(menu, 'pointerleave', () => moveTo(active));
  requestAnimationFrame(() => moveTo(active));

  // Scroll: compact nav, parallax, scroll-spy — one rAF per frame.
  const pars = [...root.querySelectorAll('[data-par]')];
  const spies = [...menu.querySelectorAll('a[data-spy]')].map((a) => [a, root.querySelector(`#${a.dataset.spy}`)]);
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const y = scrollY;
    nav.classList.toggle('scrolled', y > 30);
    if (!reduce) for (const el of pars) { const img = el.querySelector('img'); if (img) img.style.setProperty('--py', `${(y * Number(el.dataset.par)).toFixed(1)}px`); }
    let cur = spies[0][0];
    for (const [a, sec] of spies) if (sec && sec.getBoundingClientRect().top < innerHeight * 0.4) cur = a;
    if (cur !== active) { active?.classList.remove('on'); active = cur; active.classList.add('on'); moveTo(active); }
  };
  on(window, 'scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  // Reveal on scroll + count-up + tablet flatten. Fail-safe: everything shown after 2.5 s regardless.
  const show = (el) => {
    el.classList.add('in');
    const n = el.matches('[data-count]') ? el : null;
    for (const c of n ? [n] : el.querySelectorAll('[data-count]')) countUp(c, reduce);
  };
  if (!reduce && 'IntersectionObserver' in window) {
    root.classList.add('rv-ready');
    const io = new IntersectionObserver((ents) => { for (const e of ents) if (e.isIntersecting) { show(e.target); io.unobserve(e.target); } }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    root.querySelectorAll('[data-rv],[data-tilt],.lp-notch .tab').forEach((el) => io.observe(el));
    const fs = setTimeout(() => root.querySelectorAll('[data-rv]:not(.in),[data-tilt]:not(.in)').forEach(show), 2500);
    ac.signal.addEventListener('abort', () => { io.disconnect(); clearTimeout(fs); });
  } else root.querySelectorAll('[data-rv],[data-tilt]').forEach((el) => el.classList.add('in'));

  // Live numbers from the real facility data.
  api('/geo/access').then((a) => {
    const set = (id, v) => { const el = root.querySelector(id); if (el) { el.dataset.count = v; el.textContent = v.toLocaleString('en-PK'); } };
    set('#st-fac', a.totals.facilities); set('#st-hosp', a.totals.hospitals);
  }).catch(() => {});

  return () => { ac.abort(); document.body.classList.remove('lp-on'); };
}

function countUp(el, reduce) {
  if (el.dataset.done) return;
  el.dataset.done = '1';
  const target = Number(el.dataset.count), suffix = el.dataset.suffix || '';
  if (reduce || !target) { el.textContent = target.toLocaleString('en-PK') + suffix; return; }
  const t0 = performance.now(), dur = 1400;
  const step = (t) => {
    const k = Math.min(1, (t - t0) / dur), e = 1 - (1 - k) ** 4;
    el.textContent = Math.round(target * e).toLocaleString('en-PK') + suffix;
    if (k < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

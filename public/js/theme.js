// Light / dark mode. Default follows the device; the visitor's choice is remembered on this device.
// Sets <html data-theme="light|dark"> which every stylesheet honours.
const KEY = 'sy.pref.theme';
const read = () => { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } };
const sysDark = () => matchMedia('(prefers-color-scheme: dark)').matches;

export const currentTheme = () => document.documentElement.dataset.theme || (sysDark() ? 'dark' : 'light');
export const themeIcon = () => (currentTheme() === 'dark' ? '☀️' : '🌙');

export function applyTheme(t = read()) {
  if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t;
  else delete document.documentElement.dataset.theme;
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta && !document.documentElement.hasAttribute('data-discreet')) meta.setAttribute('content', currentTheme() === 'dark' ? '#0a1110' : '#0d7a6f');
  document.dispatchEvent(new CustomEvent('themechange', { detail: currentTheme() }));
}

export function toggleTheme() {
  const next = currentTheme() === 'dark' ? 'light' : 'dark';
  try { localStorage.setItem(KEY, JSON.stringify(next)); } catch { /* private mode */ }
  // Morph between themes with a View Transition where supported.
  if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(() => applyTheme(next));
  else applyTheme(next);
  return next;
}

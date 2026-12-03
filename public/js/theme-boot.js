// Runs before first paint (tiny, blocking) so the page never flashes the wrong theme.
try { var t = JSON.parse(localStorage.getItem('sy.pref.theme')); if (t === 'light' || t === 'dark') document.documentElement.dataset.theme = t; } catch (e) { /* default: follow device */ }

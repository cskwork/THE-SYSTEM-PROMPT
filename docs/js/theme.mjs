// Light and dark: an explicit choice wins, the system preference decides otherwise.
export function setUpTheme() {
  const button = document.querySelector('.theme');
  if (!button) return;
  const root = document.documentElement;
  const [toDark, toLight] = button.dataset.labels.split('|');
  const system = matchMedia('(prefers-color-scheme: dark)');
  const isDark = () => (root.dataset.theme ? root.dataset.theme === 'dark' : system.matches);
  const paint = () => {
    button.textContent = isDark() ? toLight : toDark;
    root.style.colorScheme = isDark() ? 'dark' : 'light';
  };
  try {
    const saved = localStorage.getItem('theme');
    if (saved === 'dark' || saved === 'light') root.dataset.theme = saved;
  } catch { /* storage is off: follow the system */ }
  button.hidden = false;
  paint();
  system.addEventListener('change', paint);
  button.addEventListener('click', () => {
    root.dataset.theme = isDark() ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch { /* lasts for this visit */ }
    paint();
  });
}

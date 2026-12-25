import { setUpCopyButtons } from './js/copy.mjs';
import { setUpInstallPanel } from './js/install-panel.mjs';
import { setUpLanguageLink } from './js/language-link.mjs';
import { setUpTheme } from './js/theme.mjs';

const text = JSON.parse(document.getElementById('ui').textContent);
setUpTheme();
setUpLanguageLink();
setUpCopyButtons(text);
setUpInstallPanel(text);
// Links inside the page glide. A page that opens at one of its parts starts there at once.
addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('opened'), 200));

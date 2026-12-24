import { setUpCopyButtons } from './js/copy.mjs';
import { setUpInstallPanel } from './js/install-panel.mjs';
import { setUpTheme } from './js/theme.mjs';

const text = JSON.parse(document.getElementById('ui').textContent);
setUpTheme();
setUpCopyButtons(text);
setUpInstallPanel(text);

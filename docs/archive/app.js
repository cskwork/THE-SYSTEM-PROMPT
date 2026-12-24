import { setUpCopyButtons } from '../js/copy.mjs';
import { setUpInstallPanel } from '../js/install-panel.mjs';
import { setUpTheme } from '../js/theme.mjs';
import './walkthrough.js';

const text = JSON.parse(document.getElementById('ui').textContent);
setUpTheme();
setUpCopyButtons(text);
setUpInstallPanel(text, {
  prompt: 'archive/AGENTS-2026-09-06-seven-step.md',
  store: 'install-choices-archive',
});

// The installer on the page: reads the form, shows a script from install-plan.mjs, remembers choices.
import { DEFAULT_CHOICES, buildPlan, normalizeChoices } from './install-plan.mjs';

function load(store) {
  const windows = /win/i.test(navigator.userAgentData?.platform || navigator.platform || '');
  const fallback = { ...DEFAULT_CHOICES, shell: windows ? 'win' : 'unix' };
  try {
    return normalizeChoices(JSON.parse(localStorage.getItem(store)), fallback);
  } catch {
    return fallback;
  }
}

function save(store, choices) {
  try { localStorage.setItem(store, JSON.stringify(choices)); } catch { /* lasts for this visit */ }
}

function readForm(form) {
  return {
    agents: [...form.querySelectorAll('[name=agent]:checked')].map((box) => box.value),
    project: form.elements.project.checked,
    rules: form.elements.rules?.checked ?? false,
    shell: form.elements.shell.value,
  };
}

function writeForm(form, choices) {
  for (const box of form.querySelectorAll('[name=agent]')) box.checked = choices.agents.includes(box.value);
  form.elements.project.checked = choices.project;
  if (form.elements.rules) form.elements.rules.checked = choices.rules;
  form.elements.shell.value = choices.shell;
}

/** `prompt` is the repository file to install; `store` keeps the choices of each edition apart. */
export function setUpInstallPanel(text, { prompt, store = 'install-choices' } = {}) {
  const panel = document.querySelector('.installer');
  if (!panel) return;
  const form = panel.querySelector('.cfg');
  const tabs = [...panel.querySelectorAll('[role=tab]')];
  const output = panel.querySelector('pre');
  const does = panel.querySelector('.does');
  const copy = panel.querySelector('[data-copy]');
  const status = panel.querySelector('.status');
  const whole = panel.querySelector('.whole'); // the archived edition has none and scrolls inside the box
  let shown = 'install';

  function render() {
    const choices = readForm(form);
    const plan = buildPlan(choices, { prompt });
    output.hidden = !plan;
    copy.disabled = !plan;
    if (whole) whole.hidden = !plan;
    output.textContent = plan ? plan[shown] : '';
    output.scrollTop = 0;
    does.textContent = plan
      ? [text.does[choices.shell][shown], choices.project && text.project[shown]].filter(Boolean).join(' ')
      : text.nothing;
    status.textContent = '';
    for (const tab of tabs) {
      const active = tab.dataset.script === shown;
      tab.setAttribute('aria-selected', active);
      tab.tabIndex = active ? 0 : -1;
      if (active) output.setAttribute('aria-labelledby', tab.id);
    }
    return choices;
  }

  function show(tab) {
    shown = tab.dataset.script;
    render();
    tab.focus();
  }

  panel.querySelector('[role=tablist]').addEventListener('keydown', (event) => {
    const at = tabs.indexOf(event.target);
    const next = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: tabs.length - 1 }[event.key];
    if (at < 0 || next === undefined) return;
    event.preventDefault();
    show(tabs[(next + tabs.length) % tabs.length]);
  });
  for (const tab of tabs) tab.addEventListener('click', () => show(tab));
  whole?.addEventListener('click', () => {
    const open = panel.classList.toggle('open');
    whole.setAttribute('aria-expanded', open);
    whole.textContent = open ? text.scriptLess : text.scriptAll;
    if (!open) output.scrollIntoView({ block: 'nearest' });
  });
  form.addEventListener('change', () => save(store, render()));
  form.addEventListener('submit', (event) => event.preventDefault());

  writeForm(form, load(store));
  output.setAttribute('role', 'tabpanel');
  output.removeAttribute('aria-label');
  panel.querySelector('[role=tablist]').hidden = false;
  form.hidden = false;
  if (whole) {
    panel.classList.add('folds');
  }
  render();
}

// Copy buttons: <button data-copy="id"> copies the text of #id and reports in the nearest .status.

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    return legacyCopy(text); // no permission, or a page served without https
  }
}

function legacyCopy(text) {
  const field = document.createElement('textarea');
  field.value = text;
  field.readOnly = true;
  field.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none';
  document.body.append(field);
  field.select();
  let ok = false;
  try { ok = document.execCommand('copy'); } catch { /* reported to the reader below */ }
  field.remove();
  return ok;
}

function select(node) {
  const range = document.createRange();
  range.selectNodeContents(node);
  const selection = getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
}

function statusFor(button) {
  for (let node = button.parentElement; node; node = node.parentElement) {
    const status = node.querySelector('.status');
    if (status) return status;
  }
  return null;
}

/** `text` needs `copied`, `copyFailed` and, for sources the reader cannot see, `copyFailedHidden`. */
export function setUpCopyButtons(text) {
  const timers = new WeakMap();
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    const source = button && document.getElementById(button.dataset.copy);
    if (!source) return;
    const ok = await copyText(source.textContent);
    const hidden = source.tagName === 'SCRIPT';
    if (!ok && !hidden) select(source);
    const status = statusFor(button);
    if (!status) return;
    status.textContent = ok ? text.copied : (hidden && text.copyFailedHidden) || text.copyFailed;
    clearTimeout(timers.get(status));
    if (ok) timers.set(status, setTimeout(() => { status.textContent = ''; }, 4000));
  });
}

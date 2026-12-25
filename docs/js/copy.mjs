// Copy buttons: <button data-copy="id"> copies the text of #id and reports in the nearest .status.
// The message stays until the next copy, because it says where to paste.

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

function report(status, message, link) {
  status.replaceChildren(message);
  if (link) {
    const more = document.createElement('a');
    [more.href, more.textContent] = link;
    status.append(' ', more);
  }
  status.scrollIntoView({ block: 'nearest' }); // the button may sit at the edge of the window
}

/**
 * `text` needs `copied`, `copyFailed` and, for sources the reader cannot see, `copyFailedHidden`.
 * `data-text` on a button copies that text instead of the source. `data-then` names the entry of
 * `text.then` that says what to do with the copy: `{ message, link: [href, label] }`.
 */
export function setUpCopyButtons(text) {
  let last;
  document.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-copy]');
    if (!button) return;
    const source = document.getElementById(button.dataset.copy);
    const wanted = button.dataset.text ?? source?.textContent;
    if (!wanted) return;
    const ok = await copyText(wanted);
    const visible = source && source.tagName !== 'SCRIPT';
    if (!ok && visible) select(source);
    const status = statusFor(button);
    if (!status) return;
    last?.replaceChildren();
    last = status;
    const then = text.then?.[button.dataset.then];
    if (ok) report(status, then?.message ?? text.copied, then?.link);
    else report(status, (!visible && text.copyFailedHidden) || text.copyFailed);
  });
}

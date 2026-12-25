// The language link opens the same part of the other language, and the choice is remembered.

/** The last place that has passed the top of the window. `places` are { id, top } in page order. */
export function placeAt(places, line) {
  return places.filter((place) => place.top <= line).at(-1)?.id ?? '';
}

export function setUpLanguageLink() {
  const link = document.querySelector('.tools a[hreflang]');
  if (!link) return;
  const page = link.getAttribute('href');
  const aim = () => {
    const places = [...document.querySelectorAll('main section[id], main .part h3, main .part li, #where')]
      .map((node) => ({ id: node.id, top: node.getBoundingClientRect().top }));
    const id = placeAt(places, innerHeight / 3);
    link.href = id ? `${page}#${id}` : page;
  };
  // pointerdown and focus also cover a new tab, which sends no click event.
  for (const type of ['pointerdown', 'focus', 'click']) link.addEventListener(type, aim);
  link.addEventListener('click', () => {
    try { localStorage.setItem('lang', link.hreflang); } catch { /* lasts for this visit */ }
  });
}

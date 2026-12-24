// Home search and the mod page picture viewer. The pages work without this file.
const box = document.querySelector('[data-search]');
if (box) {
  box.hidden = false;
  const none = document.querySelector('[data-none]');
  const cards = [...document.querySelectorAll('[data-card]')];
  const run = () => {
    const q = box.querySelector('input').value.trim().toLowerCase();
    for (const c of cards) c.classList.toggle('miss', !c.textContent.toLowerCase().includes(q));
    none.hidden = cards.some((c) => c.offsetParent);
  };
  box.addEventListener('input', run);
  document.querySelectorAll('[name=kind]').forEach((r) => r.addEventListener('change', run));
}

const big = document.querySelector('[data-big]');
if (big) {
  const thumbs = [...document.querySelectorAll('[data-thumbs] a')];
  thumbs.forEach((a) => a.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    big.querySelector('a').href = a.href;
    big.querySelector('img').src = a.href;
    big.querySelector('img').alt = a.dataset.cap;
    big.querySelector('figcaption').textContent = a.dataset.cap;
    thumbs.forEach((t) => t.toggleAttribute('aria-current', t === a));
  }));
}

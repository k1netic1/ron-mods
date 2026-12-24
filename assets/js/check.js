// File checker. The file is read on the visitor's own PC and never sent anywhere (the page's policy blocks all connections).
const root = document.querySelector('[data-check]');
const known = JSON.parse(document.querySelector('#known').textContent);
const say = known.say;
const input = root.querySelector('input');
const out = root.querySelector('[data-out]');
let turn = 0;

function show(state, head, text) {
  root.dataset.state = state;
  out.querySelector('strong').textContent = head;
  out.querySelector('span').textContent = text;
}

async function check(file) {
  const mine = ++turn;
  if (!file) return;
  show('busy', say.busy, file.name);
  let hex;
  try {
    const sum = await crypto.subtle.digest('SHA-256', await file.arrayBuffer());
    hex = [...new Uint8Array(sum)].map((b) => b.toString(16).padStart(2, '0')).join('');
  } catch {
    if (mine === turn) show('bad', say.failHead, say.fail);
    return;
  }
  if (mine !== turn) return;
  const hit = known.files.find((f) => f.sha256 === hex);
  if (hex === known.ue4ss) show('other', say.ueHead, say.ue.replace('%', known.ue4ssVersion));
  else if (!hit) show('bad', say.badHead, say.bad);
  else if (known.want && hit.slug !== known.want) show('other', say.otherHead.replace('%', hit.name), say.other);
  else show('good', say.goodHead.replace('%', hit.name), say.good);
}

input.addEventListener('change', () => { check(input.files[0]); input.value = ''; });
for (const type of ['dragenter', 'dragover']) root.addEventListener(type, (e) => { e.preventDefault(); root.classList.add('over'); });
for (const type of ['dragleave', 'drop']) root.addEventListener(type, () => root.classList.remove('over'));
root.addEventListener('drop', (e) => { e.preventDefault(); check(e.dataTransfer.files[0]); });
root.hidden = false;

const copy = document.querySelector('[data-copy]');
if (copy && navigator.clipboard) {
  copy.hidden = false;
  copy.addEventListener('click', async () => {
    await navigator.clipboard.writeText(copy.dataset.copy);
    copy.textContent = say.copied;
  });
}

// Bug report form. It only builds a text on the visitor's own PC: the page's policy blocks every connection,
// so nothing leaves until the visitor sends it on GitHub or by mail.
const form = document.querySelector('[data-report]');
const { say, mods, github, mail } = JSON.parse(document.querySelector('#report').textContent);
const at = (n) => form.querySelector(n);
const f = form.elements;
let log = null; // { name, text }

// Names, addresses and ids that slip into logs and pasted paths
const PRIVATE = [
  [/([a-z]:[\\/]+Users[\\/]+|\/(?:home|Users)\/)(?!\*)[^\\/"<>|:*?\r\n]{1,40}/gi, '$1***'],
  [/[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, '***@***'],
  [/\b7656119\d{10}\b/g, '***'],
];
function mask(s) {
  let n = 0;
  for (const [find, put] of PRIVATE) s = s.replace(find, (...m) => { n++; return put.replace('$1', typeof m[1] === 'string' ? m[1] : ''); });
  return [s, n];
}

function report(withLog = true) {
  const part = (head, text) => (text.trim() ? `**${head}**\n${text.trim()}\n` : '');
  const text = [
    part(say.mod, mods[f.mod.value]),
    part(say.kind, say.kinds[f.what.value]),
    part(say.story, f.story.value),
    part(say.steps, f.steps.value),
    part(say.others, f.others.value),
    part(say.build, f.build.value),
    withLog && log ? `**${say.log}** ${log.name}\n\`\`\`\n${log.text.replaceAll('```', "'''")}\n\`\`\`\n` : '',
  ].filter(Boolean).join('\n');
  return mask(text);
}
const title = () => mask(`[${mods[f.mod.value]}] ${say.kinds[f.what.value]}`)[0];

function draw() {
  const [text, n] = report();
  at('[data-out]').textContent = text;
  at('[data-masked]').textContent = n ? say.masked.replace('%', n) : '';
}

// A web address can only hold so much. Leave out the log first, then the rest; the clipboard always has all of it.
function link(start, limit) {
  for (const body of [report()[0], `${report(false)[0]}\n${say.pasteLog}`, say.pasteAll]) {
    const url = start + encodeURIComponent(body);
    if (url.length <= limit) return url;
  }
}

function ready() {
  const ok = Boolean(f.story.value.trim());
  f.story.setAttribute('aria-invalid', String(!ok));
  at('#story-err').hidden = ok;
  if (!ok) f.story.focus();
  return ok;
}
const tell = (s) => { at('[data-done]').textContent = s; };
const copy = () => navigator.clipboard.writeText(report()[0]).then(() => true, () => false);

at('[data-copy]').addEventListener('click', async () => {
  if (ready()) tell((await copy()) ? say.copied : say.copyFail);
});
for (const [name, start, limit, done] of [
  ['[data-github]', () => `${github}/issues/new?title=${encodeURIComponent(title())}&body=`, 6000, say.toGithub],
  ['[data-mail]', () => `mailto:${mail}?subject=${encodeURIComponent(title())}&body=`, 1900, say.toMail],
]) {
  at(name)?.addEventListener('click', (e) => {
    if (!ready()) return e.preventDefault();
    e.currentTarget.href = link(start(), limit);
    copy().then((ok) => tell(ok ? done : say.copyFail));
  });
}

f.log.addEventListener('change', async () => {
  const file = f.log.files[0];
  // the end of a log is where the trouble is
  log = file ? { name: file.name, text: (await file.slice(-60000).text()).split(/\r?\n/).slice(-120).join('\n').trim() } : null;
  draw();
});
form.addEventListener('input', () => { if (f.story.value.trim()) { f.story.removeAttribute('aria-invalid'); at('#story-err').hidden = true; } tell(''); draw(); });
form.addEventListener('submit', (e) => e.preventDefault());

const asked = new URLSearchParams(location.search).get('mod');
if (Object.hasOwn(mods, asked ?? '')) f.mod.value = asked;
if (asked === 'site') f.what.value = 'site';
form.hidden = false;
draw();

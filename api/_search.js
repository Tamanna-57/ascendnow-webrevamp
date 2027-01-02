/* Finds the parts of ascendnow.org that best match a question (BM25 over page sections). */
const { pages, chunks } = require('./_knowledge.json');

const STOP = new Set('a an and are as at be been but by can could did do does for from get give had has have how i if in into is it its me my of on or our please should so some tell than that the their them there these they this to us was we were what when where which who why will with would you your about want know need much many more any child kid son daughter'.split(' '));
/* Words parents use, and the words the site uses for the same thing. */
const ALSO = {
  result: ['success', 'score'], results: ['success', 'score'], marks: ['score', 'grade'], maths: ['math'], mathematics: ['math'],
  course: ['program', 'tuition'], courses: ['program', 'tuition'], class: ['tutoring'], classes: ['tutoring'], lesson: ['tutoring'], coaching: ['tutoring'],
  exam: ['test'], examination: ['test', 'exam'], ib: ['ibdp'], ibdp: ['ib'], uni: ['university'], college: ['university'], counselling: ['counseling'],
  teacher: ['tutor'], teachers: ['tutor'], essay: ['essays'], ivy: ['league'], oxford: ['oxbridge'], cambridge: ['oxbridge'], internship: ['internships'], app: ['application'],
};
const stem = w => w.length > 4 ? w.replace(/(ies)$/, 'y').replace(/(sses)$/, 'ss').replace(/([^s])s$/, '$1').replace(/(ing|ed)$/, '') : w.replace(/^(\w{3,})s$/, '$1');
const words = s => (s.toLowerCase().normalize('NFKD').match(/[a-z0-9]+/g) || []);
const terms = s => words(s).filter(w => !STOP.has(w)).map(stem);

const docs = chunks.map(([p, head, text]) => {
  const tf = new Map(), add = (s, n) => terms(s).forEach(t => tf.set(t, (tf.get(t) || 0) + n));
  add(text, 1); add(head, 2.5); add(pages[p][0], 2); add(pages[p][1].replace(/[-/]/g, ' '), 1.5);
  return { p, head, text, tf, len: [...tf.values()].reduce((a, b) => a + b, 0) };
});
const df = new Map();
docs.forEach(d => d.tf.forEach((_, t) => df.set(t, (df.get(t) || 0) + 1)));
const avg = docs.reduce((a, d) => a + d.len, 0) / docs.length;
/* The service pages say what Ascend Now offers, so they come ahead of blog posts. */
const WEIGHT = { page: 1.45, story: 1.05, post: 0.85 };

function search(question, earlier = '', n = 8) {
  const q = new Map();
  const put = (s, w) => words(s).filter(x => !STOP.has(x)).forEach(x => {
    q.set(stem(x), Math.max(q.get(stem(x)) || 0, w));
    (ALSO[x] || []).forEach(y => q.set(stem(y), Math.max(q.get(stem(y)) || 0, w * 0.45)));
  });
  put(question, 1); if (earlier) put(earlier, terms(question).length < 3 ? 0.8 : 0.35);
  const own = [...new Set(terms(question))], known = own.filter(t => df.has(t));
  const hits = docs.map(d => {
    let s = 0;
    q.forEach((w, t) => {
      const f = d.tf.get(t); if (!f) return;
      const idf = Math.log(1 + (docs.length - df.get(t) + 0.5) / (df.get(t) + 0.5));
      s += w * idf * f * 2.3 / (f + 1.3 * (0.3 + 0.7 * d.len / avg));
    });
    const cover = own.length ? own.filter(t => d.tf.has(t)).length / own.length : 0;
    const h = d.head.endsWith('?') ? [...new Set(terms(d.head))] : [];
    /* How closely the question on the page matches the one asked, in both directions. */
    const headCover = own.length && h.length ? Math.min(own.filter(t => h.includes(t)).length / own.length, h.filter(t => own.includes(t)).length / h.length) : 0;
    return { ...d, headCover, score: s * WEIGHT[pages[d.p][2]] * (0.55 + 0.45 * cover), cover };
  }).filter(d => d.score > 0).sort((a, b) => b.score - a.score);
  /* No more than three sections from one page, so answers can draw on several. */
  const per = {}, top = [];
  for (const d of hits) {
    if ((per[d.p] = (per[d.p] || 0) + 1) > 3) continue;
    const [title, path, kind] = pages[d.p];
    top.push({ title, url: 'https://ascendnow.org' + path, kind, head: d.head, text: d.text, cover: d.cover, headCover: d.headCover });
    if (top.length === n) break;
  }
  return { hits: top, known: known.length, asked: own.length };
}
module.exports = { search };

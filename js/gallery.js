const gallery = document.querySelector('.gallery');
const progress = document.querySelector('.progress');
let offset = 0,
  maxOffset = 0,
  pausedUntil = 0;
const desktop = () => window.matchMedia('(min-width:701px)').matches;
function measure() {
  if (!desktop()) {
    gallery.style.transform = '';
    return;
  }
  maxOffset = Math.max(0, gallery.scrollWidth - innerWidth);
  offset = Math.min(offset, maxOffset);
  paint();
}
function paint() {
  gallery.style.transform = `translate3d(${-offset}px,0,0)`;
  if (progress) progress.style.width = `${9 + (offset / Math.max(1, maxOffset)) * 77}%`;
}
window.addEventListener('resize', measure);
window.addEventListener(
  'wheel',
  (event) => {
    if (!desktop() || maxOffset <= 0) return;
    pausedUntil = Date.now() + 4000;
    event.preventDefault();
    offset = Math.max(
      0,
      Math.min(
        maxOffset,
        offset + (Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY) * 1.08,
      ),
    );
    paint();
  },
  { passive: false },
);
window.addEventListener(
  'keydown',
  (event) => {
    if (!desktop()) return;
    pausedUntil = Date.now() + 4000;
    const step = innerWidth * 0.68;
    if (event.key === 'ArrowRight' || event.key === 'PageDown') {
      offset = Math.min(maxOffset, offset + step);
      paint();
    }
    if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
      offset = Math.max(0, offset - step);
      paint();
    }
  },
  { passive: true },
);
// Intro: tiles gather into a block around the wordmark, then go to their places.
async function intro() {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const tiles = [...gallery.querySelectorAll('.tile')];
  const phone = !desktop();
  const cols = phone ? 4 : 6,
    rows = phone ? 5 : 3,
    gap = 8;
  const w = Math.min((innerWidth * 0.92 - gap * (cols - 1)) / cols, 190),
    h = Math.min(w * (phone ? 1.1 : 0.78), (innerHeight * 0.8 - gap * (rows - 1)) / rows);
  const x0 = (innerWidth - cols * w - (cols - 1) * gap) / 2,
    y0 = (innerHeight - rows * h - (rows - 1) * gap) / 2;
  const hole = (r, c) =>
    phone ? (r === 1 || r === 2) && (c === 1 || c === 2) : r === 1 && (c === 2 || c === 3);
  const slots = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (!hole(r, c)) slots.push({ left: x0 + c * (w + gap), top: y0 + r * (h + gap), width: w, height: h });
  const layer = document.createElement('div');
  layer.className = 'intro';
  const mark = document.createElement('span');
  mark.innerHTML = 'saka<i>.</i>';
  mark.style.top = `${y0 + (phone ? 2 * h + 1.5 * gap : 1.5 * h + gap)}px`;
  const px = (b) => ({
    left: b.left + 'px',
    top: b.top + 'px',
    width: b.width + 'px',
    height: b.height + 'px',
  });
  const clones = tiles.slice(0, slots.length).map((t, i) => {
    const img = t.querySelector('img').cloneNode();
    img.alt = '';
    Object.assign(img.style, px(slots[i]));
    layer.append(img);
    return img;
  });
  layer.append(mark);
  document.body.append(layer);
  document.body.classList.add('intro-on');
  try {
    await Promise.all(
      clones.map(
        (c, i) =>
          c.animate(
            [
              { scale: '0' },
              { scale: i % 2 ? '1.3 .7' : '.6 1.3', offset: 0.45 },
              { scale: i % 3 ? '.85 1.12' : '1.15 .85', offset: 0.72 },
              { scale: '1' },
            ],
            { duration: 1100, delay: i * 30, fill: 'both', easing: 'ease-out' },
          ).finished,
      ),
    );
    await new Promise((r) => setTimeout(r, 600));
    const nav = document.querySelector('.wordmark').getBoundingClientRect();
    const move = { duration: 900, fill: 'forwards', easing: 'cubic-bezier(.6,0,.2,1)' };
    mark.animate([{ top: mark.style.top }, { top: nav.top + nav.height / 2 + 'px' }], move);
    if (phone) layer.animate([{ backgroundColor: '#e83e43' }, { backgroundColor: '#fff' }], move);
    if (phone)
      mark.animate(
        [
          { color: '#fff', fontSize: '42px' },
          { color: '#e83e43', fontSize: '54px' },
        ],
        move,
      );
    await Promise.all(
      clones.map((c, i) => c.animate([px(slots[i]), px(tiles[i].getBoundingClientRect())], move).finished),
    );
  } finally {
    layer.remove();
    document.body.classList.remove('intro-on');
  }
}
// Slow automatic drift lets the gallery read as a sideways canvas; interaction pauses it.
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  let last = performance.now();
  function drift(now) {
    const dt = Math.min(40, now - last);
    last = now;
    if (desktop() && Date.now() > pausedUntil && maxOffset > 0) {
      offset += dt * 0.012;
      if (offset >= maxOffset) offset = 0;
      paint();
    }
    requestAnimationFrame(drift);
  }
  requestAnimationFrame(drift);
}
document
  .querySelector('.nav-menu')
  .addEventListener('click', () => document.querySelector('.gallery-nav').classList.toggle('open'));
// The tiles are built from the content files, so new writing appears here by itself.
function makeTile(type, item, client, image) {
  const tile = el('a', 'tile');
  tile.href = `post.html?type=${type}&id=${encodeURIComponent(item.slug)}`;
  const img = el('img');
  img.src = imageSrc(image);
  img.alt = item.title;
  const info = el('span', 'tile-info');
  info.append(el('small', '', client), el('b', '', item.title));
  tile.append(img, info);
  return tile;
}
// Pieces of a series sit next to each other; single pieces follow.
function buildTiles([work, posts, letters]) {
  const tiles = [];
  const pieces = [...letters.map((x) => ['letters', x]), ...posts.map((x) => ['posts', x])];
  const inSeries = (slug) => pieces.filter(([, x]) => x.series === slug);
  work.forEach((series) => {
    inSeries(series.slug).forEach(([type, x]) => {
      const client = [series.client, x.onRequest && 'On request'].filter(Boolean).join(' · ');
      tiles.push(makeTile(type, x, client, x.image || series.image));
    });
  });
  posts
    .filter((x) => !x.series)
    .forEach((x) => tiles.push(makeTile('posts', x, x.topic, x.image || 'media/art/essays.jpg')));
  work
    .filter((w) => !inSeries(w.slug).length && w.body)
    .forEach((w) => {
      tiles.push(makeTile('work', w, w.client, w.image || 'media/art/essays.jpg'));
    });
  gallery.replaceChildren(...tiles);
  const count = document.querySelector('.count');
  if (count) count.textContent = `01 — ${tiles.length}`;
}
Promise.all([load('work'), load('posts'), load('letters')]).then((content) => {
  buildTiles(content);
  measure();
  intro();
});
// touch screens: the first tap shows the title, the second tap opens the link
const clearTitles = () => document.querySelectorAll('.tile.on').forEach((t) => t.classList.remove('on'));
document.addEventListener('click', (e) => {
  const tile = e.target.closest('.tile');
  if (!tile) {
    clearTitles();
    return;
  }
  if (matchMedia('(hover: none)').matches && !tile.classList.contains('on')) {
    e.preventDefault();
    clearTitles();
    tile.classList.add('on');
  }
});
addEventListener('pageshow', clearTitles);

const page = document.body.dataset.page;
let extras = [];
const date = (d) =>
  d
    ? new Date(d + 'T12:00:00').toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : '';
const picture = (item) => {
  if (!ownImage(item)) return null;
  const img = el('img', 'pic');
  img.src = item.image;
  img.alt = '';
  img.loading = 'lazy';
  return img;
};

function listing(items, key, type) {
  const list = document.querySelector('#list'),
    filters = document.querySelector('#filters'),
    search = document.querySelector('#search');
  let active = 'All';
  if (type === 'posts') items.sort((a, b) => (b.date || '').localeCompare(a.date || ''));
  const draw = () => {
    const q = (search?.value || '').toLowerCase();
    const shown = items.filter(
      (i) => (active === 'All' || i[key] === active) && `${i.title} ${i.summary}`.toLowerCase().includes(q),
    );
    list.replaceChildren(
      ...shown.map((i) => {
        const a = el('a');
        a.href = `post.html?type=${i.isSeries ? 'work' : type}&id=${encodeURIComponent(i.slug)}`;
        const text = el('div');
        text.append(
          el(
            'span',
            'label',
            [...(i.tag ? [i.tag] : [i.client, i[key]]), date(i.date), i.onRequest && 'On request']
              .filter(Boolean)
              .join(' · '),
          ),
          el('h2', '', i.title),
          el('p', '', i.summary),
          labelled(
            'span',
            'more',
            i.onRequest ? 'Request to read' : 'Read more',
            i.onRequest ? 'lock' : 'book',
          ),
        );
        a.className = `tone-${toneOf(i)}`;
        a.append(...[picture(i), text].filter(Boolean));
        const inside = extras.filter((x) => x.series === i.slug);
        if (!inside.length) return a;
        const box = el('div', 'series'),
          drop = el('details');
        drop.append(
          el('summary', '', `${inside.length} write-ups inside`),
          ...inside.map((x) => {
            const l = el('a', '', x.label ? `${x.label}: ${x.title}` : x.title);
            l.href = `post.html?type=${x.kind}&id=${x.slug}`;
            return l;
          }),
        );
        box.append(a, drop);
        return box;
      }),
    );
    if (!shown.length) list.append(el('p', '', 'Nothing here yet.'));
  };
  ['All', ...new Set(items.map((i) => i[key]).filter(Boolean))].forEach((name) => {
    const b = el('button', '', name);
    b.setAttribute('aria-pressed', name === active);
    b.onclick = () => {
      active = name;
      [...filters.children].forEach((c) => c.setAttribute('aria-pressed', c === b));
      draw();
    };
    filters.append(b);
  });
  search?.addEventListener('input', draw);
  draw();
}

function single(items) {
  const box = document.querySelector('#post'),
    id = new URLSearchParams(location.search).get('id');
  const p = items.find((i) => i.slug === id);
  if (!p) {
    box.append(el('h1', '', 'Page not found'));
    return;
  }
  document.title = `${p.title} — Saka Fareedah`;
  box.append(
    el('h1', '', p.title),
    el(
      'span',
      'label',
      (p.tag ? [p.tag] : [p.client, p.label || p.topic || p.discipline, date(p.date)])
        .filter(Boolean)
        .join(' · '),
    ),
    el('p', '', p.summary),
  );
  box.append(ownImage(p) ? picture(p) : el('div', `banner tone-${toneOf(p)}`));
  const body = el('div', 'body');
  body.innerHTML = p.body || '';
  box.append(body);
  if (p.onRequest) {
    box.append(el('p', '', 'This piece is under a client agreement, so it is shared on request.'));
    const r = el('a', 'request', 'Request to read');
    siteLinks.then((site) => {
      r.href = `mailto:${site.email}?subject=${encodeURIComponent('Request to read: ' + p.title)}`;
    });
    box.append(r);
  }
  const inside = extras.filter((x) => x.series === p.slug);
  if (inside.length) {
    const list = el('div', 'feed');
    inside.forEach((x) => {
      const a = el('a'),
        t = el('div');
      a.href = `post.html?type=${x.kind}&id=${x.slug}`;
      t.append(
        el('span', 'label', x.label || (x.onRequest ? 'On request' : '')),
        el('h2', '', x.title),
        el('p', '', x.summary),
        labelled('span', 'more', 'Read', x.onRequest ? 'lock' : 'book'),
      );
      a.className = `tone-${toneOf(x)}`;
      a.append(...[picture(x), t].filter(Boolean));
      list.append(a);
    });
    box.append(el('h2', '', `${inside.length} write-ups inside`), list);
  }
  if (p.source) {
    const a = labelled('a', 'more', 'View the original', 'book');
    a.href = p.source;
    a.target = '_blank';
    a.rel = 'noreferrer';
    box.append(a);
  }
}

const asked = new URLSearchParams(location.search).get('type');
// on the Writing page, each series is one card with its pieces in a drop-down
const seriesCards = (work) =>
  work
    .filter((w) => extras.some((x) => x.series === w.slug))
    .map((w) => ({ ...w, isSeries: true, topic: 'Series', tag: 'Series' }));
const type =
  page === 'work'
    ? 'work'
    : page === 'blog'
      ? 'posts'
      : ['work', 'letters'].includes(asked)
        ? asked
        : 'posts';
Promise.all([load(type), load('letters'), load('posts'), load('work')])
  .then(
    ([items, letters, posts, work]) => (
      (extras = [
        ...letters.map((x) => ({ ...x, kind: 'letters' })),
        ...posts.filter((x) => x.series).map((x) => ({ ...x, kind: 'posts' })),
      ]),
      page === 'blog' && (items = [...items.filter((x) => !x.series), ...seriesCards(work)]),
      page === 'post' ? single(items) : listing(items, type === 'work' ? 'discipline' : 'topic', type)
    ),
  )
  .catch(() => {
    (document.querySelector('#list') || document.querySelector('#post')).textContent =
      'Could not load the content. Please refresh.';
  });

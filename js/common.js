// Helpers shared by every page.
const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
};

const load = (name) =>
  fetch(`content/${name}.json`, { cache: 'no-cache' }).then((response) => {
    if (!response.ok) throw new Error(name);
    return response.json();
  });

// Contact links are defined once, in content/site.json. Mark an <a> with data-link="email".
const siteLinks = load('site');
const linkHref = { email: (v) => `mailto:${v}`, phone: (v) => `tel:${v}`, linkedin: (v) => v };
siteLinks.then((site) => {
  document.querySelectorAll('[data-link]').forEach((a) => {
    const type = a.dataset.link;
    a.href = linkHref[type](site[type]);
  });
});

// A label followed by an icon from css/icons.css.
const labelled = (tag, className, text, icon) => {
  const node = el(tag, className, `${text} `);
  const mark = el('i', `icon icon-${icon}`);
  mark.setAttribute('aria-hidden', 'true');
  node.append(mark);
  return node;
};

// Pictures are the series artwork faded into red. A photo uploaded in the CMS is shown as it is.
const ART = {
  'sales-retreat': 'sales-retreat',
  'ib-email': 'ib-email',
  loveth: 'loveth',
  'est-audit': 'est-audit',
};
const imageSrc = (item) =>
  item.image && !/^media\/(covers|art)\//.test(item.image)
    ? item.image
    : `media/faded/${ART[item.series || item.slug] || 'essays'}.jpg`;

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

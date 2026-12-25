// Portfolio page: mobile menu, About text, experience list and opening screen.
(() => {
  const menuButton = document.querySelector('.menu-toggle');
  const nav = document.querySelector('.desktop-nav');

  menuButton.addEventListener('click', () => {
    const open = menuButton.getAttribute('aria-expanded') === 'true';
    menuButton.setAttribute('aria-expanded', String(!open));
    menuButton.setAttribute('aria-label', open ? 'Open navigation' : 'Close navigation');
    nav.classList.toggle('open', !open);
  });

  nav.querySelectorAll('a').forEach((link) => {
    link.addEventListener('click', () => {
      menuButton.setAttribute('aria-expanded', 'false');
      menuButton.setAttribute('aria-label', 'Open navigation');
      nav.classList.remove('open');
    });
  });
})();
load('about').then((a) => {
  document.querySelector('#me-intro').textContent = a.intro || '';
  document.querySelector('#me-story').innerHTML = a.story || '';
  if (a.title) document.querySelector('#me-title').textContent = a.title;
  if (a.accent) document.querySelector('#me-accent').textContent = a.accent;
  if (a.photo) {
    const i = new Image();
    i.src = a.photo;
    i.alt = 'Fareedah';
    i.className = 'me-photo';
    document.querySelector('#me-story').before(i);
  }
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
});
load('experience').then((list) => {
  document.querySelector('.roles').append(
    ...list.map((x) => {
      const a = el('article'),
        box = el('div'),
        h = el('h3', '', x.role + ' ');
      h.append(el('small', '', x.company));
      box.append(h, el('p', '', x.description));
      a.append(el('span', 'role-date', x.dates), box, el('span', 'role-type', x.location));
      return a;
    }),
  );
  if (location.hash && !document.body.classList.contains('locked'))
    document.querySelector(location.hash)?.scrollIntoView();
});
// opening screen: only the headline and arrow until the arrow is pressed
const arrow = document.querySelector('.round-link');
if (!location.hash) {
  document.body.classList.add('locked');
  scrollTo(0, 0);
  arrow.addEventListener('click', (e) => {
    if (!document.body.classList.contains('locked')) return;
    e.preventDefault();
    document.body.classList.replace('locked', 'revealed');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('#about').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  });
}

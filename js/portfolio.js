// Portfolio page: About text and experience list.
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
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
});

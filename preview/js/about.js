load('about').then((a) => {
  document.querySelector('#me-heading').textContent = a.heading || '';
  document.querySelector('#me-intro').textContent = a.intro || '';
  document.querySelector('#me-story').innerHTML = a.story || '';
  if (a.photo) {
    const i = document.querySelector('#me-photo');
    i.src = a.photo;
    i.hidden = false;
  }
  if (location.hash) document.querySelector(location.hash)?.scrollIntoView();
});
Promise.all([load('work'), load('posts')]).then(([work, posts]) => {
  const all = [...work.map((i) => ({ ...i, type: 'work' })), ...posts.map((i) => ({ ...i, type: 'posts' }))];
  document.querySelector('#picks').append(
    ...all
      .filter((i) => i.featured)
      .slice(0, 4)
      .map((i) => {
        const a = el('a');
        a.href = `post.html?type=${i.type}&id=${encodeURIComponent(i.slug)}`;
        const img = el('img', 'pic');
        if (i.image) img.src = i.image;
        img.alt = '';
        a.append(
          img,
          el('span', 'label', i.client || i.topic),
          el('h3', '', i.title),
          labelled('span', 'more', 'Read more', 'book'),
        );
        return a;
      }),
  );
});

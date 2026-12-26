// Opening screen: the headline alone; the button takes you to the content.
// A link to a section (page.html#experience) skips it.
(() => {
  const cover = document.querySelector('.cover');
  if (location.hash) return;
  document.body.classList.add('covered');
  scrollTo(0, 0);
  cover.querySelector('.intro-arrow').addEventListener('click', () => {
    if (document.body.classList.contains('covered')) document.body.classList.replace('covered', 'opened');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    cover.nextElementSibling.scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  });
})();

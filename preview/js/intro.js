// Opening screen: the headline alone; the arrow takes you straight to the content.
(() => {
  const cover = document.querySelector('.cover');
  document.body.classList.add('covered');
  cover.querySelector('.intro-arrow').addEventListener('click', () => {
    const first = document.body.classList.contains('covered');
    if (first) document.body.classList.replace('covered', 'opened');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelector('.tools').scrollIntoView({ behavior: still ? 'auto' : 'smooth' });
  });
})();

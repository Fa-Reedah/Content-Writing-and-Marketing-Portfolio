// A ring around the opening arrow shrinks; when it runs out the page opens by itself.
(() => {
  if (!document.body.matches('.covered,.locked')) return;
  const arrow = document.querySelector('.intro-arrow,.round-link');
  const ns = 'http://www.w3.org/2000/svg';
  const ring = document.createElementNS(ns, 'svg'),
    circle = document.createElementNS(ns, 'circle');
  ring.setAttribute('class', 'ring');
  ring.setAttribute('viewBox', '0 0 64 64');
  ring.setAttribute('aria-hidden', 'true');
  for (const [k, v] of Object.entries({ cx: 32, cy: 32, r: 30, pathLength: 100 })) circle.setAttribute(k, v);
  ring.append(circle);
  arrow.append(ring);
  circle.addEventListener('animationend', () => arrow.click());
  arrow.addEventListener('click', () => ring.remove(), { once: true });
})();

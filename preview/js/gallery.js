// The homepage is built from the content files, so new writing appears here by itself.
function makeTile(type, item, label) {
  const tile = el('a', `tile tone-${toneOf(item)}`);
  tile.href = `post.html?type=${type}&id=${encodeURIComponent(item.slug)}`;
  tile.append(el('small', '', label), el('b', '', item.title));
  return tile;
}

// Pieces of a series sit next to each other; single pieces follow.
function buildTiles([work, posts, letters]) {
  const pieces = [...letters.map((x) => ['letters', x]), ...posts.map((x) => ['posts', x])];
  const inSeries = (slug) => pieces.filter(([, x]) => x.series === slug);
  const tiles = work.flatMap((series) =>
    inSeries(series.slug).map(([type, x]) =>
      makeTile(type, x, [series.client, x.onRequest && 'On request'].filter(Boolean).join(' · ')),
    ),
  );
  posts.filter((x) => !x.series).forEach((x) => tiles.push(makeTile('posts', x, x.topic)));
  work
    .filter((w) => !inSeries(w.slug).length && w.body)
    .forEach((w) => tiles.push(makeTile('work', w, w.client)));
  document.querySelector('.gallery').replaceChildren(...tiles);
}

Promise.all([load('work'), load('posts'), load('letters')]).then(buildTiles);

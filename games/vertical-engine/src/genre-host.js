// Vertical-engine genre host: a game folder calls setGenre(genre) before boot; engine modules read G.
// Every hook is optional — an empty genre runs the cathedral pinball build unchanged.
export let G = {};
export function setGenre(g) { G = g || {}; }
export function hook(name, ...args) {
  const f = G && G[name];
  return typeof f === 'function' ? f(...args) : undefined;
}

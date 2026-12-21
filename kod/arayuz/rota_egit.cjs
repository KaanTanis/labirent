const fs = require("fs"),
  path = require("path");
process.chdir(path.resolve(__dirname, "../.."));
const { init, karar, yukle, observe, routes, inputs } = require("./model.js");
let seed = 991373;
const rand = () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
let pairs = [],
  maps = 0;
const w = yukle("iz");
for (const n of [13, 17, 23, 29]) {
  init(n);
  for (let t = 0; t < 2500; ) {
    const a = Array.from({ length: n * n }, () => (rand() < 0.31 ? "#" : "."));
    const p = Math.floor(rand() * a.length),
      g = Math.floor(rand() * a.length);
    if (p === g) continue;
    a[p] = "S";
    a[g] = "G";
    const m = a.join(""),
      known = new Uint8Array(m.length);
    const truth = routes(
      Uint8Array.from(a, (c) => (c === "#" ? 2 : 1)),
      p,
      g,
    );
    const opt = Math.min(...truth.map((r) => r.len));
    if (!isFinite(opt) || opt < n - 1) continue;
    t++;
    maps++;
    observe(m, p, known);
    const opts = routes(known, p, g),
      min = Math.min(...opts.map((r) => r.len));
    const tie = [0, 1, 2, 3].filter((i) => opts[i].len === min);
    if (tie.length < 2) continue;
    const v = karar(m, p, new Set(), w);
    for (const i of tie)
      for (const j of tie) {
        if (truth[i].len >= truth[j].len) continue;
        const b = inputs(opts[j], v[j]);
        pairs.push(inputs(opts[i], v[i]).map((x, k) => x - b[k]));
      }
  }
}
// Pairwise logistic loss. Positive examples are shorter under the complete training map.
const coef = [0, 0, 0, 0, 0];
for (let e = 0; e < 100; e++) {
  for (let j = pairs.length - 1; j > 0; j--) {
    let k = Math.floor(rand() * (j + 1));
    [pairs[j], pairs[k]] = [pairs[k], pairs[j]];
  }
  for (const x of pairs) {
    const grad = 1 / (1 + Math.exp(x.reduce((s, v, j) => s + v * coef[j], 0)));
    for (let j = 0; j < coef.length; j++)
      coef[j] += (0.04 / (1 + e / 20)) * (grad * x[j] - 0.0005 * coef[j]);
  }
}
console.log(maps, pairs.length, coef);
require("node:assert/strict").deepEqual(
  { maps, pairs: pairs.length, coef },
  JSON.parse(fs.readFileSync("kanit/rota/agirlik.json")),
);

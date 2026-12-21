const fs = require("fs"),
  assert = require("node:assert/strict");
process.chdir(__dirname + "/../..");
const { init, tur, kesif, bfs } = require("./model.js");
let seed = 98321;
function rand() {
  seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
  return seed / 4294967296;
}
const data = [];
init(19);
while (data.length < 500) {
  const a = Array.from({ length: 361 }, () => (rand() < 0.31 ? "#" : "."));
  const s = Math.floor(rand() * 361),
    g = Math.floor(rand() * 361);
  if (s === g) continue;
  a[s] = "S";
  a[g] = "G";
  const m = a.join(""),
    ref = bfs(m);
  if (ref.length < 19) continue;
  const oyun = { m, enKisa: ref.length - 1 };
  for (const key of ["karma", "iz"]) {
    const o = tur(m, key);
    oyun[key] = { hamle: o.hamle, son: o.son };
  }
  data.push(oyun);
}
assert.deepEqual(data, JSON.parse(fs.readFileSync("kanit/iz/yeni19.json")));
for (const key of ["karma", "iz"])
  console.log(
    key,
    data.filter((x) => x[key].son === "cikis").length,
    data.filter(
      (x) => x[key].son === "cikis" && x[key].hamle.length === x.enKisa,
    ).length,
  );
for (const n of [7, 15, 21, 31]) {
  init(n);
  const items = JSON.parse(fs.readFileSync("kanit/karma/" + n + ".json"));
  const test = JSON.parse(fs.readFileSync("kanit/iz/" + n + ".json"));
  let diff = 0,
    ok = 0;
  for (const [i, d] of items.entries()) {
    const arr = d.harita.join("").split("");
    for (const [[a, b], c] of [
      [d.konum[0], "S"],
      [d.hedef, "G"],
    ])
      arr[a * n + b] = c;
    const map = arr.join(""),
      raw = tur(map, "iz");
    if (raw.son === "cikis") ok++;
    assert.equal(raw.son, test[i].son);
    if (raw.hamle.join() != test[i].hamle.join()) {
      diff++;
      console.log("fark", n, i + 1, raw.son, test[i].son);
    }
    if (i < 3) {
      const a = kesif(map, "iz", true);
      assert.equal(a.son, "cikis");
      assert.equal(a.hamle.length, 2 * (new Set(a.yol).size - 1));
    }
  }
  assert.equal(diff, 0, `Hamle farkı: ${n}×${n}`);
  console.log({ n, ok, diff });
}

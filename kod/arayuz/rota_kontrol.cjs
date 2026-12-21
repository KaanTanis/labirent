const fs = require("fs"),
  assert = require("node:assert/strict");
process.chdir(__dirname + "/../..");
const { init, tur, observe } = require("./model.js");
// A wall 7 cells away must have no effect before entering the window.
init(17);
const a = "S" + ".".repeat(287) + "G",
  b = a.slice(0, 7) + "#" + a.slice(8);
const u = tur(a, "rota"),
  v = tur(b, "rota");
assert.deepEqual(u.plans[0], v.plans[0]);
assert.deepEqual(u.puan[0], v.puan[0]);
assert.equal(u.hamle[0], v.hamle[0]);
const known = new Uint8Array(a.length);
observe(b, 0, known);
assert.equal(known[7], 0);
observe(b, 1, known);
observe(b, 0, known);
assert.equal(known[7], 2);
init(5);
assert.equal(tur("S....#####.....#####....G", "rota").son, "yok");
let count = 0;
for (const n of [7, 15, 19, 21, 31]) {
  init(n);
  const m =
    n === 19
      ? JSON.parse(fs.readFileSync("kanit/iz/yeni19.json"))
      : JSON.parse(fs.readFileSync("kanit/karma/" + n + ".json"));
  const old =
    n === 19
      ? m.map((d) => d.iz)
      : JSON.parse(fs.readFileSync("kanit/iz/" + n + ".json"));
  for (const [i, a] of m.entries()) {
    let map = a.m;
    if (!map) {
      const r = a.harita.join("").split("");
      for (const [[x, y], c] of [
        [a.konum[0], "S"],
        [a.hedef, "G"],
      ])
        r[x * n + y] = c;
      map = r.join("");
    }
    const iz = tur(map, "iz");
    assert.deepEqual(iz.hamle, old[i].hamle);
    assert.equal(iz.son, old[i].son);
    count++;
  }
  console.log(n, count);
}

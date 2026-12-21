const fs = require("fs"),
  assert = require("node:assert/strict");
process.chdir(__dirname + "/../..");
const { tur, init, git, bfs } = require("./model.js");
const rows = [
  "boyut,no,en_kisa,iz_son,iz_adim,rota_son,rota_adim,cikmazdan_vazgecti",
];
for (const n of [7, 15, 21, 31, 19]) {
  init(n);
  const m =
    n === 19
      ? JSON.parse(fs.readFileSync("kanit/iz/yeni19.json"))
      : JSON.parse(fs.readFileSync("kanit/karma/" + n + ".json"));
  const old =
    n === 19
      ? m.map((d) => d.iz)
      : JSON.parse(fs.readFileSync("kanit/iz/" + n + ".json"));
  const trace = [];
  let stats = { n, solved: 0, short: 0, won: 0, lost: 0, tie: 0 };
  for (const [i, a] of m.entries()) {
    let map = a.m;
    if (!map) {
      let r = a.harita.join("").split("");
      for (const [[x, y], c] of [
        [a.konum[0], "S"],
        [a.hedef, "G"],
      ])
        r[x * n + y] = c;
      map = r.join("");
    }
    const target = bfs(map).length - 1;
    assert.equal(target, a.enKisa ?? a.yol.length);
    const iz = old[i],
      r = tur(map, "rota");
    const l = r.son === "cikis" ? r.hamle.length : Infinity,
      prev = iz.son === "cikis" ? iz.hamle.length : Infinity;
    stats.solved += Number(isFinite(l));
    stats.short += Number(l === target);
    stats[l === prev ? "tie" : l < prev ? "won" : "lost"]++;
    let avoided = 0;
    assert(l >= target);
    if (isFinite(l)) assert.equal(map[r.yol.at(-1)], "G");
    r.hamle.forEach((d, j) => {
      assert.equal(git(r.yol[j], d), r.yol[j + 1]);
      assert.notEqual(map[r.yol[j + 1]], "#");
      const opts = r.plans[j];
      assert.equal(opts[d].len, Math.min(...opts.map((a) => a.len)));
      assert(Number.isFinite(opts[d].len));
      if (opts[r.puan[j].indexOf(Math.max(...r.puan[j]))].kind === "Çıkmaz")
        avoided++;
    });
    rows.push(
      [
        n,
        i + 1,
        target,
        iz.son,
        iz.hamle.length,
        r.son,
        r.hamle.length,
        avoided,
      ].join(","),
    );
    trace.push({ son: r.son, hamle: r.hamle });
  }
  console.log(stats);
  assert.deepEqual(
    trace,
    JSON.parse(fs.readFileSync("kanit/rota/" + n + ".json")),
  );
}
assert.equal(
  fs.readFileSync("kanit/rota/yaris.csv", "utf8"),
  rows.join("\n") + "\n",
);

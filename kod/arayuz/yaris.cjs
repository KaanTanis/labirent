const fs = require("fs"),
  assert = require("node:assert/strict");
process.chdir(__dirname + "/../..");
const { init, tur, kesif, git } = require("./model.js");
const rows = ["boyut,no,model,ilk_cikis,geri,en_kisa"];
for (const n of [7, 15, 21, 31]) {
  init(n);
  const items = JSON.parse(fs.readFileSync("kanit/karma/" + n + ".json"));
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
      raw = tur(map, "karma");
    if (raw.son === "cikis") ok++;
    assert.equal(raw.son, d.son);
    if (raw.hamle.join() != d.hamle.join()) {
      diff++;
      console.log("fark", n, i + 1, raw.son, d.son);
    }
    if (i >= 100) continue;
    for (const step of [3000, "karma"]) {
      const a = kesif(map, step);
      assert.equal(a.son, "cikis");
      assert.equal(map[a.yol.at(-1)], "G");
      assert(a.ilk >= d.yol.length);
      rows.push(
        [n, i + 1, step, a.ilk, a.moved.at(-1), d.yol.length].join(","),
      );
      if (i >= 4) continue;
      const f = kesif(map, step, true);
      const open = new Set([map.indexOf("S")]);
      for (const p of open)
        for (const delta of [1, -1, n, -n]) {
          const q = p + delta;
          if (
            q >= 0 &&
            q < map.length &&
            Math.abs((q % n) - (p % n)) <= 1 &&
            map[q] !== "#"
          )
            open.add(q);
        }
      assert.deepEqual(new Set(f.yol), open);
      assert.equal(f.hamle.length, 2 * (open.size - 1));
      assert.equal(a.ilk, f.ilk);
      f.hamle.forEach((d, j) => assert.equal(git(f.yol[j], d), f.yol[j + 1]));
    }
  }
  assert.equal(diff, 0, `Hamle farkı: ${n}×${n}`);
  console.log({ n, ok, diff });
}
init(5);
for (const s of [3000, "karma"]) {
  const t = kesif("S....#####.....#####....G", s);
  assert.equal(t.son, "yok");
  assert.equal(t.adet.at(-1), 5);
  assert.equal(kesif("S#####...##...##...#####G", s).hamle.length, 0);
}
assert.equal(
  fs.readFileSync("kanit/karma/yaris.csv", "utf8"),
  rows.join("\n") + "\n",
);

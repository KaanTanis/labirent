// Only the final tie-break changes. Visibility, memory and path costs stay fixed.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const { init, tur, bfs } = require("./model.js");
const read = (name) =>
  fs.readFileSync(__dirname + "/../../kanit/" + name, "utf8");
const records = read("rota/esitlik-kontrol.csv").trimEnd().split("\n").slice(1);
assert.equal(records.length, 4500);
let withIz = 0,
  withRota = 0,
  row = 0;
for (const size of [7, 15, 21, 31, 19]) {
  init(size);
  const maps = JSON.parse(
    read(size === 19 ? "iz/yeni19.json" : "karma/" + size + ".json"),
  );
  const traces = JSON.parse(read("rota/" + size + ".json"));
  for (const [index, item] of maps.entries()) {
    let map = item.m;
    if (!map) {
      const tiles = item.harita.join("").split("");
      for (const [[r, c], symbol] of [
        [item.konum[0], "S"],
        [item.hedef, "G"],
      ])
        tiles[r * size + c] = symbol;
      map = tiles.join("");
    }
    const baseline = tur(map, "rota", { useIz: true });
    const result = traces[index];
    const shortest = bfs(map).length - 1;
    assert.equal(baseline.son, "cikis");
    assert.equal(result.son, "cikis");
    assert.equal(
      records[row++],
      [
        size,
        index + 1,
        shortest,
        baseline.hamle.length,
        result.hamle.length,
      ].join(","),
    );
    withIz += Number(baseline.hamle.length === shortest);
    withRota += Number(result.hamle.length === shortest);
  }
}
assert.deepEqual(
  [row, withIz, withRota, withRota - withIz],
  [4500, 3645, 3788, 143],
);
console.log({ row, withIz, withRota, difference: withRota - withIz });

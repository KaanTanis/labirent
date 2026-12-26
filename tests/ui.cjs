const assert = require("node:assert/strict");
const { readFileSync } = require("node:fs");
const { JSDOM, VirtualConsole } = require("jsdom");
const errors = [];
const consoleEvents = new VirtualConsole();
consoleEvents.on("jsdomError", (error) => errors.push(error.message));
// Exercise the repository's own offline bundle without any external resources.
const dom = new JSDOM(readFileSync(__dirname + "/../Labirent.html", "utf8"), {
  runScripts: "dangerously",
  virtualConsole: consoleEvents,
});
const { document, Event } = dom.window;
const byId = (id) => document.getElementById(id);
assert.deepEqual(errors, []);
const examples = byId("examples");
assert.equal(examples.selectedIndex, 9);
const initial = byId("decision").textContent;
for (let index = 0; index < 10; index++) {
  examples.selectedIndex = index;
  examples.dispatchEvent(new Event("change"));
  assert.equal(examples.selectedIndex, index);
  assert.ok(byId("board").children.length >= 49);
  const first = byId("board").innerHTML;
  byId("next").click();
  assert.ok(
    byId("board").innerHTML !== first,
    "İleri adım başarısız: " + index,
  );
  byId("prev").click();
  assert.ok(byId("board").innerHTML === first, "Geri adım başarısız: " + index);
}
assert.equal(byId("decision").textContent, initial);
assert.deepEqual(errors, []);
const first = byId("model");
const second = byId("second");
const keys = ["0", "10", "100", "500", "1000", "2000", "3000", "karma", "iz", "rota"];
for (const menu of [first, second])
  assert.deepEqual(Array.from(menu.options, (o) => o.value), keys);
assert.deepEqual([first.value, second.value], ["iz", "rota"]);
for (const [a, b] of [["0", "3000"], ["3000", "0"], ["rota", "rota"], ["rota", "iz"]]) {
  first.value = a;
  first.dispatchEvent(new Event("change"));
  second.value = b;
  second.dispatchEvent(new Event("change"));
  assert.deepEqual([first.value, second.value], [a, b]);
  assert.notEqual(byId("legendA").textContent, byId("legendB").textContent);
  assert.notEqual(first.style.color, second.style.color);
  byId("next").click();
}
assert.deepEqual(errors, []);
dom.window.close();
console.log("10 örnek • ileri ve geri adım doğrulandı");

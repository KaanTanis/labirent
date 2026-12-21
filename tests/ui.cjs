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
dom.window.close();
console.log("10 örnek • ileri ve geri adım doğrulandı");

function createPlanner(dimensions, git, yonler) {
  // Sensor memory: 0 unseen, 1 open, 2 wall. Never read unexplored tiles.
  function observe(map, position, known) {
    const [W, H] = dimensions();
    const r = Math.floor(position / W),
      c = position % W;
    for (let y = Math.max(0, r - 6); y <= Math.min(H - 1, r + 6); y++)
      for (let x = Math.max(0, c - 6); x <= Math.min(W - 1, c + 6); x++) {
        const j = y * W + x;
        known[j] = map[j] === "#" ? 2 : 1;
      }
  }
  // Reverse wave on the optimistic graph. Removing position rules out a return through
  // this junction. For each shortest continuation count unseen cells and paths.
  function routes(known, position, goal) {
    const L = known.length,
      distance = new Int32Array(L).fill(-1),
      unknown = new Int32Array(L),
      pathWeights = new Float64Array(L);
    const queue = new Int32Array(L);
    let count = 1;
    queue[0] = goal;
    distance[goal] = 0;
    pathWeights[goal] = 1;
    for (let k = 0; k < count; k++) {
      const a = queue[k];
      for (let i = 0; i < 4; i++) {
        const neighbor = git(a, i);
        if (neighbor < 0 || neighbor === position || known[neighbor] === 2)
          continue;
        const u = unknown[a] + (known[neighbor] === 0 ? 1 : 0);
        if (distance[neighbor] < 0) {
          distance[neighbor] = distance[a] + 1;
          unknown[neighbor] = u;
          queue[count++] = neighbor;
        }
        if (distance[neighbor] === distance[a] + 1) {
          unknown[neighbor] = Math.min(unknown[neighbor], u);
          pathWeights[neighbor] +=
            pathWeights[a] * (known[neighbor] === 0 ? 0.5 : 1);
        }
      }
    }
    return yonler.map((_, i) => {
      const neighbor = git(position, i);
      if (neighbor < 0 || known[neighbor] === 2)
        return { kind: "Duvar", len: Infinity };
      if (distance[neighbor] < 0) return { kind: "Çıkmaz", len: Infinity };
      return {
        kind: unknown[neighbor] ? "Tahmin" : "Açık",
        len: distance[neighbor] + 1,
        u: unknown[neighbor],
        log: Math.log(pathWeights[neighbor]),
      };
    });
  }
  function inputs(a, probabilities) {
    return [
      Math.log(probabilities + 1e-10) / 8,
      Math.sqrt(probabilities),
      a.log / 5,
      a.u / 10,
      Number(!a.u),
    ];
  }
  function plan(
    map,
    position,
    known,
    probabilities,
    coefficients,
    useIz = false,
  ) {
    observe(map, position, known);
    const options = routes(known, position, map.indexOf("G"));
    const best = Math.min(...options.map((a) => a.len));
    const hasKnownRoute = options.some((a) => a.len === best && a.u === 0);
    if (!isFinite(best)) return { options, d: -1 };
    const scores = options.map((a, i) =>
      a.len === best && (!hasKnownRoute || !a.u)
        ? useIz
          ? probabilities[i]
          : inputs(a, probabilities[i]).reduce(
              (s, x, j) => s + x * coefficients[j],
              0,
            )
        : -Infinity,
    );
    return { options, d: scores.indexOf(Math.max(...scores)) };
  }

  return { observe, routes, inputs, plan };
}
if (typeof module !== "undefined") module.exports = createPlanner;

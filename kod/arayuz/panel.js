// PANEL
const $ = (id) => document.getElementById(id),
  maps = __MAPS__,
  board = $("board"),
  names = ["Yukarı", "Sağ", "Aşağı", "Sol"],
  arrows = "↑→↓←";
let map = maps[9],
  tool = "#",
  historyMaps = [],
  stroke = null,
  timer = null,
  n = 0,
  o,
  path;
const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
const mobile = window.matchMedia?.("(max-width:800px),(max-height:500px) and (pointer:coarse)");
const playback = $("run").parentElement;
function arrange(editing = false) {
  const compact = mobile?.matches;
  document.body.classList.toggle("editing", editing);
  board.inert = compact && !editing;
  $("editMap").textContent = editing ? "Bitti" : "Düzenle";
  $("editMap").setAttribute("aria-expanded", String(editing));
  if (compact) $("scroll").after(playback, $("state"));
  else $("method").after($("state"), playback);
}
$("editMap").onclick = () => arrange(!document.body.classList.contains("editing"));
mobile?.addEventListener("change", () => arrange());
arrange();
let cells = [];
function grid() {
  painted = "";
  board.replaceChildren();
  board.style.gridTemplateColumns = "repeat(" + W + ",1fr)";
  board.style.aspectRatio = W + "/" + H;
  board.style.gridTemplateRows = "repeat(" + H + ",minmax(0,1fr))";
  const fit = (56 * W) / Math.max(W, H);
  board.style.setProperty("--fit", fit + "vh");
  board.style.setProperty("--stable-fit", fit + "svh");
  $("size").textContent = W + " × " + H;
  $("width").value = W;
  $("height").value = H;
  $("cap").textContent = limit();
  cells = Array.from({ length: W * H }, (_, j) => {
    const b = document.createElement("button");
    b.dataset.j = j;
    board.append(b);
    b.onclick = (e) => {
      if (!e.detail) {
        start(j);
        finish();
      }
    };
    return b;
  });

  svg.setAttribute("viewBox", "0 0 " + W * 100 + " " + H * 100);
  board.append(svg);
}
const models = new Map([
  ...Object.keys(agirlik)
    .filter((key) => /^\d+$/.test(key))
    .map((step) => [
      step,
      "Tosun · " + (step === "0" ? "Eğitimsiz" : Number(step).toLocaleString("tr-TR")),
    ]),
  ["karma", "Karma"],
  ["iz", "İz"],
  ["rota", "Rota"],
]);
const selectors = [$("model"), $("second")];
for (const select of selectors) {
  for (const [key, name] of models) select.add(new Option(name, key));
}
$("model").value = "iz";
$("second").value = "rota";
const x = (p) => (p % W) * 100 + 50,
  y = (p) => Math.floor(p / W) * 100 + 50;
function line(a, color, dash, width) {
  return (
    '<polyline points="' +
    a.map((p) => x(p) + "," + y(p)).join(" ") +
    '" fill="none" stroke="' +
    color +
    '" stroke-width="' +
    width +
    '" stroke-dasharray="' +
    dash +
    '" stroke-linecap="round" stroke-linejoin="round"/>'
  );
}
let races = [],
  focusId = 1,
  total = 0,
  painted = "";
const palette = {
  Tosun: "#007964",
  Karma: "#ad3587",
  İz: "#125eb5",
  Rota: "#6145b4",
};
const colors = [],
  labels = [];
function draw() {
  const full = $("mode").value === "full",
    raw = $("mode").value === "raw",
    end = n >= total;
  const s = map.indexOf("S"),
    g = map.indexOf("G"),
    active = races[focusId];
  const coords = races.map((a) => a.yol[Math.min(n, a.yol.length - 1)]),
    p = coords[focusId];
  if (painted !== map) {
    cells.forEach((b, j) => {
      b.className = map[j] === "#" ? "wall" : "";
      b.setAttribute(
        "aria-label",
        1 +
          Math.floor(j / W) +
          ". satır " +
          (1 + (j % W)) +
          ". sütun " +
          { "#": "duvar", ".": "yol", S: "başlangıç", G: "çıkış" }[map[j]],
      );
    });
    painted = map;
  }
  let art = "";
  const arrived = [];
  races.forEach((a, k) => {
    const L = a.hamle.length,
      t = Math.min(n, L),
      done = t === L,
      card = $(k ? "new" : "old");
    const hit = a.ilk != null && a.ilk <= t;
    arrived.push(hit ? a.ilk : Infinity);
    card.setAttribute("aria-pressed", focusId === k);
    card.querySelector("span").textContent = hit
      ? "Çıkış · " + a.ilk + " hamle"
      : done
        ? { duvar: "Çarptı", yok: "Yol yok", limit: "Limit doldu" }[a.son] +
          " · " +
          t
        : t + " hamle";
    card.querySelector("small").textContent = raw
      ? (() => {
          const points = a.yol.slice(0, t + 1),
            distinct = new Set(points).size;
          return distinct + " kare · " + (points.length - distinct) + " tekrar";
        })()
      : a.adet[t] + " kare · " + a.moved[t] + " geri";
    art += line(
      a.yol.slice(0, t + 1),
      colors[k],
      k ? "16 12" : "none",
      k ? 12 : 17,
    );
    if (done && a.son === "duvar") {
      const pos = coords[k],
        d = a.hamle.at(-1),
        l = git(pos, d) < 0 ? 38 : 100;
      art +=
        '<path transform="translate(' +
        (x(pos) + yonler[d][1] * l) +
        " " +
        (y(pos) + yonler[d][0] * l) +
        ')" d="M-16 -16L16 16M16 -16L-16 16" stroke="#ff684b" stroke-width="10" stroke-linecap="round"/>';
    }
  });
  if ($("ref").checked && path.length) art += line(path, "#53636a", "10 13", 7);
  const left = Math.max(0, x(p) - 650),
    top = Math.max(0, y(p) - 650),
    right = Math.min(W * 100, x(p) + 650),
    bottom = Math.min(H * 100, y(p) + 650);
  const outside = Math.abs(x(g) - x(p)) > 600 || Math.abs(y(g) - y(p)) > 600;
  $("visibility").textContent =
    labels[focusId] +
    " · " +
    (outside
      ? "Hedef dışarıda, uzaklık ve yön biliniyor"
      : "Hedef görüş içinde");
  if ($("view").checked) {
    art +=
      '<path fill="#081e2a" fill-opacity=".53" fill-rule="evenodd" d="M0 0H' +
      W * 100 +
      "V" +
      H * 100 +
      "H0Z M" +
      left +
      " " +
      top +
      "H" +
      right +
      "V" +
      bottom +
      "H" +
      left +
      'Z"/>';
    art +=
      '<rect x="' +
      (left + 4) +
      '" y="' +
      (top + 4) +
      '" width="' +
      (right - left - 8) +
      '" height="' +
      (bottom - top - 8) +
      '" stroke="' +
      colors[focusId] +
      '" stroke-width="8" fill="none"/>';
  }
  art +=
    '<circle cx="' +
    x(s) +
    '" cy="' +
    y(s) +
    '" r="39" fill="none" stroke="#007964" stroke-width="5"/>';
  art +=
    '<g transform="translate(' +
    x(g) +
    " " +
    y(g) +
    ')"><circle r="41" fill="#ffdfba"/><path d="M-15 24V-24H23L12 -8L23 6H-15" fill="#dc601f" stroke="#9d4215" stroke-width="4"/></g>';
  coords.forEach((q, k) => {
    const overlap = coords[0] === coords[1],
      d = races[k].hamle[n];
    art +=
      '<g transform="translate(' +
      (x(q) + (overlap ? (k ? 21 : -21) : 0)) +
      " " +
      y(q) +
      ") scale(" +
      (overlap ? 0.8 : 1) +
      ')">' +
      (labels[k].startsWith("Tosun")
        ? '<rect x="-25" y="-25" width="50" height="50" rx="9"'
        : '<circle r="26"') +
      ' fill="' +
      colors[k] +
      '" stroke="white" stroke-width="5"/>' +
      (d == null
        ? '<circle r="7" fill="white"/>'
        : '<path d="M-12 9L0 -11L12 9" transform="rotate(' +
          90 * d +
          ')" fill="none" stroke="white" stroke-width="6" stroke-linecap="round"/>') +
      "</g>";
  });
  const opts = active.plans?.[n];
  if (opts && n < active.hamle.length && p !== g) {
    opts.forEach((a, j) => {
      const q = git(p, j);
      if (a.kind === "Çıkmaz")
        art +=
          '<path transform="translate(' +
          x(q) +
          " " +
          y(q) +
          ')" d="M-17 -17L17 17M17 -17L-17 17" stroke="#d85d24" stroke-linecap="round" stroke-width="11"/>';
    });
  }
  svg.innerHTML = art;
  $("count").textContent = "Hamle " + n + " / " + total;
  $("slider").max = total;
  $("slider").value = n;
  $("pos").textContent =
    "Satır " + (Math.floor(p / W) + 1) + " · Sütun " + ((p % W) + 1);
  $("prev").disabled = $("reset").disabled = !n;
  $("next").disabled = end;
  $("run").disabled = !total;
  $("run").textContent = timer
    ? "Ⅱ  Duraklat"
    : end
      ? "↻  Tekrar"
      : n
        ? "▶  Devam"
        : "▶  Yarıştır";
  const best = Math.min(...arrived);
  $("state").className = end && !isFinite(best) ? "bad" : "";
  $("state").textContent =
    (isFinite(best)
      ? (arrived[0] === arrived[1]
          ? "Berabere"
          : labels[arrived.indexOf(best)] + " modeli kazandı") +
        " · " +
        best +
        " hamle"
      : end
        ? raw
          ? "İkisi de çıkamadı"
          : "Erişilebilir alan tarandı · Çıkış yok"
        : n
          ? "Yarış sürüyor"
          : "Hazır · İki model aynı noktadan başlar") +
    (full && isFinite(best)
      ? end
        ? " · Tarama tamam"
        : " · Tarama sürüyor"
      : "");
  const t = Math.min(n, active.hamle.length),
    finished = t === active.hamle.length;
  const i = finished ? t - 1 : t,
    d = active.hamle[i],
    v = active.puan[i];
  $("decision").textContent =
    labels[focusId] + (finished ? " · Son karar" : " · Sıradaki karar");
  $("choice").textContent =
    d == null
      ? "—"
      : (active.geri?.[i] ? "Geri " : "") + arrows[d] + " " + names[d];
  $("scores").style.setProperty("--green", colors[focusId]);
  for (const id of ["choice", "decision", "visibility"])
    $(id).style.color = colors[focusId];
  $("routes").style.setProperty("--team", colors[focusId]);
  const winner =
    isFinite(best) && arrived[0] !== arrived[1]
      ? colors[arrived.indexOf(best)]
      : "";
  $("state").style.color = winner;
  $("state").style.background = winner
    ? "color-mix(in srgb," + winner + " 8%,white)"
    : "";
  $("scores").innerHTML = !v
    ? ""
    : v
        .map(
          (val, j) =>
            '<div class="score ' +
            (j === d ? "win" : "") +
            '"><span>' +
            arrows[j] +
            " " +
            names[j] +
            '</span><div class="track"><i style="width:' +
            100 * val +
            "%;" +
            (j === d ? "background:" + colors[focusId] : "") +
            '"></i></div><strong>' +
            (val < 0.00005
              ? "&lt; %0,01"
              : "%" + (val * 100).toFixed(2).replace(".", ",")) +
            "</strong></div>",
        )
        .join("");
  $("explain").textContent = raw
    ? "En yüksek payı alan yön uygulanır. Duvara çarpmak turu bitirir."
    : "Bu konumdan görüş içinde ulaşılabilen " +
      active.tarama[t] +
      " kare tarandı. Çubuklar ham model puanlarını, ok uygulanan yönü gösterir.";
  const planView = selectors[focusId].value === "rota";
  const branch = planView && p !== g ? opts : null;
  $("routes").hidden = !branch;
  $("scores").hidden = planView;
  $("scores").style.display = planView ? "none" : "grid";
  if (branch) {
    $("decision").textContent = "Rota · Kavşak";
    $("routes").innerHTML = branch
      .map(
        (a, j) =>
          '<div class="' +
          (j === active.hamle[n]
            ? "selected"
            : a.kind === "Çıkmaz"
              ? "blocked"
              : "") +
          '">' +
          arrows[j] +
          " " +
          a.kind +
          (isFinite(a.len) ? " · " + a.len + " adım" : "") +
          "</div>",
      )
      .join("");
    $("explain").textContent =
      (raw ? "" : "Ek arama, planın dışına çıkabilir. ") +
      "Turuncu çarpı, geri dönmeden çıkışa ulaşamayan kolu gösterir. Tahmin, görünmeyen kareleri açık kabul eder.";
    if (finished) $("choice").textContent = "Yol yok";
  } else if (planView) {
    $("decision").textContent = "Rota · " + (finished ? "Sonuç" : "Tarama");
    $("explain").textContent =
      active.ilk != null && active.ilk <= n
        ? "İlk çıkış " +
          active.ilk +
          " hamle. " +
          (path.length === active.ilk + 1
            ? "En kısa yolla aynı."
            : "En kısa yoldan " +
              (active.ilk - path.length + 1) +
              " adım uzun.")
        : "Tur tamamlandı.";
  }
  $("method").textContent =
    (full
      ? "İlk çıkış kazanır. İkisi de tüm erişilebilir kareleri gezer. "
      : raw
        ? selectors[focusId].value === "rota"
          ? "Rota, İz’in puanlarını ve gördüğü haritayı kullanarak yol planlar. "
          : selectors[focusId].value === "iz"
            ? "İz, her kareye ilk giriş yönünü hatırlar. Otomatik geri dönüş kapalı. "
            : "Duvar veya hamle sınırında durur. "
        : "Açık ve yeni yönler puana göre denenir. Yollar bitince geri dönülür. ") +
    "Görüş ve puanlar için model kartına dokun.";
  $("cap").textContent = raw ? limit() : 2 * (W * H - 1);
  $("dist").textContent =
    $("ref").checked && path.length ? path.length - 1 + " adım" : "";
  $("note").textContent = !path.length
    ? "Bu çizimde çıkışa giden açık yol yok."
    : $("ref").checked
      ? "Kesikli mavi çizgi referanstır. Modeller bu yolu görmez."
      : "Haritayı değiştirmek yarışı başa alır.";
  $("undo").disabled = !historyMaps.length;
  const k = maps.indexOf(map);
  $("examples").selectedIndex = k < 0 ? maps.length : k;
}
function stop() {
  clearInterval(timer);
  timer = null;
}
function restart() {
  stop();
  n = 0;
  const mode = $("mode").value;
  const keys = selectors.map((select) => select.value);
  keys.forEach((key, i) => {
    const name = models.get(key);
    labels[i] = keys[0] === keys[1] ? name + (i ? " (2)" : " (1)") : name;
    const color = palette[name] || palette.Tosun;
    colors[i] = i && color === colors[0] ? "#ad4800" : color;
    const icon = name.startsWith("Tosun") ? "■" : "●";
    const legend = $(i ? "legendB" : "legendA").previousElementSibling;
    legend.textContent = icon;
    legend.style.color = colors[i];
    $(i ? "legendB" : "legendA").style.color = colors[i];
    $(i ? "new" : "old").style.setProperty("--team", colors[i]);
    $(i ? "second" : "model").style.color = colors[i];
    $(i ? "new" : "old").querySelector("b").textContent =
      icon + " " + labels[i] + " modeli";
    $(i ? "legendB" : "legendA").textContent = labels[i];
  });
  races = keys.map((key) => {
    if (mode !== "raw") return kesif(map, key, mode === "full");
    const a = tur(map, key);
    a.ilk = a.son === "cikis" ? a.hamle.length : null;
    return a;
  });
  total = Math.max(...races.map((a) => a.hamle.length));
  path = bfs(map);
  draw();
}
$("mode").onchange = restart;
$("old").onclick = () => {
  focusId = 0;
  draw();
};
$("new").onclick = () => {
  focusId = 1;
  draw();
};
function change(m, save = true, w = W) {
  if (save && (map !== m || w !== W)) {
    historyMaps.push([map, W]);
    if (historyMaps.length > 100) historyMaps.shift();
  }
  if (W !== w || H !== m.length / w) {
    W = w;
    H = m.length / w;
    grid();
  }
  map = m;
  restart();
}
function paint(j) {
  if (j == null || map[j] === "G" || map[j] === "S" || map[j] === stroke.t)
    return;
  const a = map.split("");
  if ("SG".includes(stroke.t)) a[map.indexOf(stroke.t)] = ".";
  a[j] = stroke.t;
  map = a.join("");
  cells[j].className = map[j] === "#" ? "wall" : "";
  if ("SG".includes(stroke.t)) draw();
}
function start(j, erase = false) {
  stop();
  stroke = {
    old: map,
    last: j,
    t: erase || (tool === "#" && map[j] === "#") ? "." : tool,
  };
  paint(j);
  draw();
}
function finish() {
  if (stroke) {
    const m = map;
    map = stroke.old;
    stroke = null;
    change(m);
  }
}
board.oncontextmenu = (e) => e.preventDefault();
board.onpointerdown = (e) => {
  if (!e.isPrimary || !e.target.dataset.j) return;
  e.preventDefault();
  board.setPointerCapture(e.pointerId);
  start(+e.target.dataset.j, e.button === 2);
};
board.onpointermove = (e) => {
  if (!stroke || !e.isPrimary) return;
  const b = document.elementFromPoint(e.clientX, e.clientY);
  if (b?.dataset.j) {
    const j = +b.dataset.j,
      l = stroke.last;
    if (j === l) return;
    const a = Math.floor(l / W),
      dr = Math.floor(j / W) - a,
      dc = (j % W) - (l % W),
      k = Math.max(Math.abs(dr), Math.abs(dc));
    if ("#.".includes(stroke.t))
      for (let h = 1; h < k; h++)
        paint(
          W * (a + Math.round((dr * h) / k)) +
            (l % W) +
            Math.round((dc * h) / k),
        );
    paint(j);
    stroke.last = j;
  }
};
board.onlostpointercapture = finish;
function choose(t) {
  tool = t;
  document
    .querySelectorAll("[data-t]")
    .forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === t));
  $("help").textContent = {
    "#": "Tıkla veya sürükle. Bir duvara dokunarak silebilirsin.",
    ".": "Silmek istediğin duvarların üzerinden geç.",
    S: "Başlangıç için bir kare seç.",
    G: "Çıkış için bir kare seç.",
  }[t];
}
document
  .querySelectorAll("[data-t]")
  .forEach((b) => (b.onclick = () => choose(b.dataset.t)));
$("undo").onclick = () => {
  if (historyMaps.length) {
    const [m, w] = historyMaps.pop();
    change(m, false, w);
  }
};
function empty(w, h) {
  const a = Array(w * h).fill(".");
  a[w - 1] = "G";
  a[w * (h - 1)] = "S";
  change(a.join(""), true, w);
  choose("#");
}
$("dimensions").onsubmit = (e) => {
  e.preventDefault();
  empty(+$("width").value, +$("height").value);
};
$("clear").onclick = () => empty(W, H);
$("random").onclick = () => {
  let m;
  do {
    const a = Array.from({ length: W * H }, () =>
      Math.random() < 0.31 ? "#" : ".",
    );
    const s = Math.floor(Math.random() * W * H),
      g = (s + 1 + Math.floor(Math.random() * (W * H - 1))) % (W * H);
    a[s] = "S";
    a[g] = "G";
    m = a.join("");
  } while (bfs(m).length < Math.max(W, H));
  change(m);
};
$("examples").onchange = (e) => {
  const m = maps[e.target.selectedIndex];
  change(m, true, Math.sqrt(m.length));
};
$("view").onchange = draw;
for (const select of selectors) select.onchange = restart;
$("ref").onchange = draw;
function move(j) {
  stop();
  n = Math.max(0, Math.min(j, total));
  draw();
}
function play() {
  if (!total) return;
  if (timer) {
    stop();
    draw();
    return;
  }
  if (n === total) n = 0;
  timer = setInterval(() => {
    n++;
    if (n === total) stop();
    draw();
  }, +$("speed").value);
  draw();
}
$("speed").onchange = () => {
  if (timer) {
    stop();
    play();
  }
};
$("run").onclick = play;
$("next").onclick = () => move(n + 1);
$("prev").onclick = () => move(n - 1);
$("reset").onclick = () => move(0);
$("slider").oninput = (e) => move(+e.target.value);
document.onkeydown = (e) => {
  if (e.target.matches("input,select") || e.metaKey || e.ctrlKey || e.altKey)
    return;
  if (e.key === "ArrowRight") move(n + 1);
  else if (e.key === "ArrowLeft") move(n - 1);
  else if (
    e.key === " " &&
    (!e.target.matches("button") || !e.target.matches(":focus-visible"))
  )
    play();
  else return;
  e.preventDefault();
};
$("save").onclick = () => {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob([map.match(new RegExp(".{" + W + "}", "g")).join("\n") + "\n"], {
      type: "text/plain",
    }),
  );
  a.download = "labirent.txt";
  a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 1500);
};
$("load").onclick = () => $("file").click();
$("file").onchange = async (e) => {
  const f = e.target.files[0];
  if (!f) return;
  e.target.value = "";
  const rows = f.size < 4096 ? (await f.text()).trim().split(/\r?\n/) : [],
    m = rows.join("");
  if (
    rows.length < 5 ||
    rows.length > 51 ||
    rows.some(
      (r) => r.length !== rows[0].length || !/^([#.SG]){5,51}$/.test(r),
    ) ||
    m.split("S").length !== 2 ||
    m.split("G").length !== 2
  ) {
    alert(
      "5–51 satır ve sütunlu haritada bir S, bir G ve kalan karelerde # veya . kullan.",
    );
    return;
  }
  change(m, true, rows[0].length);
};
W = H = 15;
grid();
choose("#");
restart();

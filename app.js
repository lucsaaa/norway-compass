// Norway Compass: seven questions, eleven places, one needle.

const STEPS = ["type", "people", "when", "boat", "treasure", "hall", "must"];
const $ = (s, r = document) => r.querySelector(s);
const panel = $("#panel"), root = document.documentElement;
let A = { must: [] }, at = -1, open = null;
let back = false;                                                       // true while changing one answer from the result

/* The chart ---------------------------------------------------------------- */

const ROSE = [128, 392], LEFT = ["alesund", "tromso", "lofoten"], WET = ["alesund", "tromso", "lofoten", "svalbard"], NEAR = ["oslo", "tromso", "stavanger"];
const small = matchMedia("(max-width: 860px)");

function ticks() {
  let d = "";
  for (let i = 0; i < 360; i += 10) { const r = i % 90 ? i % 30 ? 58 : 54 : 50, a = i * Math.PI / 180; d += `M${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}L${(63 * Math.sin(a)).toFixed(1)} ${(-63 * Math.cos(a)).toFixed(1)}`; }
  return d;
}

function drawChart() {
  const dash = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" stroke-width="6" stroke-dasharray="28 28"/>`;
  $("#chart").innerHTML = `<svg viewBox="0 0 640 900" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Map of Norway with eleven places">
    <path class="nb" d="${MAP.neighbours}"/>
    <path class="sea1" d="${MAP.land}"/><path class="sea2" d="${MAP.land}"/><path class="nb" d="${MAP.neighbours}"/>
    <path class="no" d="${MAP.land}"/>
    ${MAP.grid.map(([l, d]) => `<path class="grid" d="${d}"/>`).join("")}<path class="circle" d="${MAP.circle}"/>
    <text class="name" x="36" y="512">Norskehavet</text><text class="name small" x="22" y="836">Nordsjøen</text><text class="name small" x="470" y="66">Barentshavet</text>
    <text class="name small" x="486" y="${nearY(486) - 9}" style="fill:var(--mark);font-size:15px">Polarsirkelen</text>
    <g><rect class="inset" x="26" y="52" width="188" height="192"/><clipPath id="c"><rect x="26" y="52" width="188" height="192"/></clipPath><g clip-path="url(#c)"><path class="sea1" d="${MAP.svalbard}" style="stroke-width:26"/><path class="sea2" d="${MAP.svalbard}" style="stroke-width:9"/><path class="no" d="${MAP.svalbard}"/></g><text class="name small" x="36" y="234" style="font-size:15px">Svalbard</text></g>
    <line class="course" id="course" x1="${ROSE[0]}" y1="${ROSE[1]}" x2="${ROSE[0]}" y2="${ROSE[1]}"/>
    <g class="rose" transform="translate(${ROSE})"><circle r="63"/><circle r="48"/><path class="r" d="${ticks()}"/><text y="-70">N</text><text x="76" y="5">Ø</text><text y="82">S</text><text x="-77" y="5">V</text>
      <g class="needle" id="needle"><path class="n" d="M0 -60L8 0H-8Z"/><path class="t" d="M0 46L8 0H-8Z"/><circle r="3.5" style="fill:var(--paper);stroke:none"/></g></g>
    ${PLACES.map(p => { const [x, y] = MAP.at[p.id], l = LEFT.includes(p.id); return `<g class="pin${WET.includes(p.id) ? " wet" : ""}${NEAR.includes(p.id) ? " near" : ""}" data-p="${p.id}" tabindex="0" role="button" aria-label="${p.name}" transform="translate(${x} ${y})"><circle class="hit" r="24"/><circle class="halo" r="16"/><circle class="dot" r="6"/><text x="${l ? -13 : 13}" y="5" text-anchor="${l ? "end" : "start"}">${p.name}</text></g>`; }).join("")}
    <g class="frame"><rect x="4" y="4" width="632" height="892" stroke-width="1.5"/>${dash(9, 9, 622, 882)}<rect x="14" y="14" width="612" height="872" stroke-width="1"/></g>
  </svg>`;
  fit();
}
function nearY(x) { let b = 1e9, y = 480; for (const m of MAP.circle.matchAll(/(-?\d+),(-?\d+)/g)) if (Math.abs(m[1] - x) < b) { b = Math.abs(m[1] - x); y = +m[2]; } return y; }
function fit() { $("#chart svg").setAttribute("viewBox", small.matches ? "0 34 640 800" : "0 0 640 900"); }
small.addEventListener("change", fit);

let turn = 0;
function paint() {
  const live = answered(A), r = rank(A), top = r[0], hi = r[0].raw, lo = r[r.length - 1].raw, k = small.matches ? 1.9 : 1;
  const body = document.body.classList;
  body.toggle("idle", !live); body.toggle("home", at < 0 && !live); body.toggle("done", live && at >= STEPS.length);
  r.forEach((q, i) => {
    const g = $(`.pin[data-p=${q.p.id}]`), size = live ? 4 + 8 * ((q.raw - lo) / (hi - lo || 1)) ** 1.6 : 6;
    g.classList.toggle("first", live && !i); g.classList.toggle("open", open === q.p.id);
    $(".dot", g).setAttribute("r", size * k); $(".halo", g).setAttribute("r", size * k * 2); $(".hit", g).setAttribute("r", small.matches ? 42 : 22);
    const t = $("text", g), s = Math.sign(+t.getAttribute("x")); t.setAttribute("x", s * (size * k + 8)); t.setAttribute("y", small.matches ? 11 : 5);
    g.setAttribute("aria-label", live ? `${q.p.name}, ${q.n} out of 100` : q.p.name);
  });
  if (!live) { $("#needle").style.transform = ""; turn = 0; return; }
  const [x, y] = MAP.at[top.p.id], want = bearing(top.p.id);
  turn += ((want - turn) % 360 + 540) % 360 - 180;                      // always the short way round
  $("#needle").style.transform = `rotate(${turn}deg)`;
  const c = $("#course"), dx = x - ROSE[0], dy = y - ROSE[1], d = Math.hypot(dx, dy);
  c.setAttribute("x1", ROSE[0] + dx / d * 66); c.setAttribute("y1", ROSE[1] + dy / d * 66); c.setAttribute("x2", x - dx / d * 14 * k); c.setAttribute("y2", y - dy / d * 14 * k);
}
function bearing(id) { const [x, y] = MAP.at[id]; return (Math.atan2(x - ROSE[0], ROSE[1] - y) * 180 / Math.PI + 360) % 360; }

/* The questions ------------------------------------------------------------ */

const toPeople = v => { const n = 6 * Math.pow(2000 / 6, v / 100); return n < 30 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : n < 500 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50; };
const toSlide = n => Math.log(n / 6) / Math.log(2000 / 6) * 100;
const quip = n => n <= 12 ? "One long table." : n <= 45 ? "One coach, and everybody knows everybody by Tuesday." : n <= 100 ? "Two or three coaches and somebody who counts heads." : n <= 300 ? "Now you need name badges." : n <= 800 ? "Now you need a show caller." : "Now you need a small airport.";
const label = (q, id) => QUESTIONS[q].options.find(o => o[0] === id)[1];

const optionList = (q, multi) => `<div class="opts${ICON[QUESTIONS[q].options[0][0]] ? " pic" : ""}${QUESTIONS[q].options.length === 4 ? " two" : ""}">${QUESTIONS[q].options.map(([id, t, s]) =>
  `<button class="opt" type="button" data-q="${q}" data-v="${id}" aria-pressed="${multi ? A[q].includes(id) : A[q] === id}">${ICON[id] ? `<svg viewBox="0 0 96 60" aria-hidden="true">${ICON[id]}</svg>` : ""}<b>${t}</b><span>${s}</span></button>`).join("")}</div>`;

const nav = (ok, last) => `<div class="go">${ok === null ? "" : `<button class="btn" type="button" data-go="1"${ok ? "" : " disabled"}>${last || back ? "Show me" : "Next"}</button>`}<button class="txt" type="button" data-go="-1">${back ? "Never mind" : "Back"}</button></div>`;

function question(s) {
  const head = `<div class="step"><span>Question ${at + 1} of ${STEPS.length}</span><i style="--w:${(at + 1) / STEPS.length * 100}%"></i></div>`;
  if (s === "people") {
    A.people = A.people || 60;
    return head + `<h2 tabindex="-1">How many people?</h2><div class="big" id="n">${A.people}</div><p class="quip" id="quip" aria-live="polite">${quip(A.people)}</p>
      <input type="range" id="slide" min="0" max="100" step=".5" value="${toSlide(A.people)}" aria-label="Number of people" aria-valuetext="${A.people} people"><div class="ends"><span>6</span><span>2000</span></div>${nav(true)}`;
  }
  if (s === "when") {
    A.nights = A.nights || 2;
    return head + `<h2 tabindex="-1">When, and for how long?</h2><div class="months">${MONTHS.map((m, i) => `<button class="chip" type="button" data-m="${i}" aria-pressed="${A.month === i}">${m}</button>`).join("")}</div>
      <div class="nights"><h3 id="nl">Nights</h3>${[1, 2, 3, 4, 5, 6].map(n => `<button class="chip" type="button" data-n="${n}" aria-pressed="${A.nights === n}" aria-label="${n} night${n > 1 ? "s" : ""}">${n}</button>`).join("")}</div>${nav(A.month != null)}`;
  }
  const q = QUESTIONS[s], multi = s === "must";
  return head + `<h2 tabindex="-1">${q.title}</h2>${q.sub ? `<p class="sub">${q.sub}</p>` : ""}${optionList(s, multi)}${nav(multi || A[s] ? true : null, multi)}`;
}

/* The answer --------------------------------------------------------------- */

const BARS = { type: "The event", size: "Group size", month: "The month", treasure: "What they want", boat: "Travel style", hall: "Last dinner", reach: "Easy to reach", rare: "Rarity", price: "Kind to budget", foot: "Footprint", step: "Step-free" };
const PRICE = ["", "Gentle for Norway", "Friendly for Norway", "Normal for Norway, so sit down first", "The top of the scale"];

function moment(p) { return p.cold && A.month != null && p.coldMonths.includes(A.month) ? p.cold : p.warm; }

function answer(id) {
  const r = rank(A), win = r[0], q = id ? r.find(x => x.p.id === id) : win, p = q.p, first = q === win, live = answered(A);
  const keys = [...["type", "size", "month", "treasure", "boat", "hall"].filter(k => q.s[k] != null), ...A.must, ...(live ? [] : ["reach", "rare", "step", "foot"])].filter((k, i, a) => a.indexOf(k) === i);
  const rest = r.filter(x => x !== win).slice(0, 3);
  const done = STEPS.every(s => s === "must" || (s === "when" ? A.month != null : A[s] != null));
  return `${live && first ? `<p class="course-no">Course ${String(Math.round(bearing(p.id)) % 360).padStart(3, "0")}°, ${q.n} out of 100</p>` : `<p class="course-no">${p.where}${live ? `, ${q.n} out of 100` : ""}</p>`}
    <h2 tabindex="-1">${live && first && done ? `Take them to ${p.name}.` : p.name}</h2><p class="lead">${p.line}</p>
    <p class="moment">${moment(p)}</p>
    <div class="cols"><section><h3>How it scores</h3>${keys.map(k => `<div class="bar${A.must.includes(k) ? " top" : ""}"><span>${BARS[k]}</span><i style="--v:${Math.round(q.s[k])}%" role="img" aria-label="${Math.round(q.s[k])} out of 100"></i></div>`).join("")}
      <p class="facts">Happiest with about ${p.sweet} people, full at ${p.max}. ${PRICE[p.price]}.</p></section>
      <section><h3>The small print</h3><ul class="print">${smallPrint(p, A).map(t => `<li>${t}</li>`).join("")}</ul></section></div>
    ${done && first ? `<section class="next"><h3>If not ${p.name}</h3>${rest.map(x => { const b = better(x, win, A); return `<button class="row" type="button" data-p="${x.p.id}"><b>${x.p.name}</b><span>${b.length ? cap1(spell(b)) : x.p.line}</span><em>${x.n}</em></button>`; }).join("")}</section>
    <section class="said"><h3>Change your mind</h3><div>${said().map(([i, t]) => `<button type="button" data-at="${i}">${t}</button>`).join("")}</div></section>
    <div class="go"><button class="btn" type="button" id="copy">Copy the answer</button><button class="txt" type="button" id="link">Copy a link to it</button><button class="txt" type="button" id="again">Start again</button><span role="status" id="ok"></span></div>`
    : `<div class="go"><button class="btn" type="button" id="close">${done ? `Back to ${win.p.name}` : at < 0 ? "Back" : "Back to the question"}</button></div>`}`;
}
const cap1 = s => s[0].toUpperCase() + s.slice(1);
const said = () => [[0, label("type", A.type)], [1, `${A.people} people`], [2, `${MONTHS[A.month]}, ${A.nights} night${A.nights > 1 ? "s" : ""}`], [3, label("boat", A.boat)], [4, label("treasure", A.treasure)], [5, label("hall", A.hall)], [6, A.must.length ? A.must.map(m => label("must", m)).join(", ") : "Nothing beats everything"]];

const asText = () => { const r = rank(A), p = r[0].p; return `${p.name} (${r[0].n} out of 100)\n${said().slice(0, 6).map(x => x[1]).join(", ")}\n\n${p.line}\n${moment(p)}\n\nSmall print:\n${smallPrint(p, A).map(t => "- " + t).join("\n")}\n\nNext on the list: ${r.slice(1, 4).map(x => `${x.p.name} ${x.n}`).join(", ")}\n${location.href}`; };

/* Moving around ------------------------------------------------------------ */

const home = `<h1 class="title" tabindex="-1">Norway Compass</h1><p class="lead">Seven questions about your event, and a needle that points to where in Norway it belongs. It changes its mind while you answer, which is how most events get planned.</p>
  <div class="go"><button class="btn" type="button" data-go="1">Start</button></div><p class="sub" style="margin-top:22px">Or tap a place on the map and look around first.</p>`;
const foot = `<footer>The scores and group sizes are my own planning judgement, not official figures. No prices and no suppliers in here. Idea and design by Luca Urbán, event producer. <a href="https://github.com/lucsaaa/norway-compass">See the code</a></footer>`;

function show(focus = true) {
  panel.className = ""; void panel.offsetWidth; panel.className = "in";
  panel.innerHTML = (open ? answer(open) : at < 0 ? home : at < STEPS.length ? question(STEPS[at]) : answer()) + (at < 0 || at >= STEPS.length || open ? foot : "");
  paint(); keep();
  if (focus) { scrollTo(0, 0); $("h1, h2", panel).focus({ preventScroll: true }); }
}
function move(d) { open = null; at = Math.max(-1, Math.min(STEPS.length, at + d)); show(); }

// The answers live in the address, so a result can be sent to somebody
function keep() {
  const h = at < STEPS.length ? "" : "#" + new URLSearchParams({ t: A.type, n: A.people, m: A.month + 1, d: A.nights, b: A.boat, g: A.treasure, h: A.hall, ...(A.must.length ? { p: A.must.join(".") } : {}) });
  history.replaceState(null, "", location.pathname + location.search + h);
}
function load() {
  const q = new URLSearchParams(location.hash.slice(1)), ok = (k, v) => QUESTIONS[k].options.some(o => o[0] === v) ? v : null, num = (v, a, b) => { const n = Math.round(+v); return n >= a && n <= b ? n : null; };
  const m = num(q.get("m"), 1, 12), a = { type: ok("type", q.get("t")), people: num(q.get("n"), 6, 2000), month: m && m - 1, nights: num(q.get("d"), 1, 6), boat: ok("boat", q.get("b")), treasure: ok("treasure", q.get("g")), hall: ok("hall", q.get("h")), must: (q.get("p") || "").split(".").filter(v => ok("must", v)) };
  if (a.type && a.people && a.month != null && a.nights && a.boat && a.treasure && a.hall) { A = a; at = STEPS.length; }
}

let wait;
panel.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.go) { clearTimeout(wait); move(back ? jump() : +d.go); }
  else if (d.q === "must") { A.must = A.must.includes(d.v) ? A.must.filter(x => x !== d.v) : [...A.must, d.v]; b.setAttribute("aria-pressed", A.must.includes(d.v)); paint(); }
  else if (d.q) { A[d.q] = d.v; panel.querySelectorAll(".opt").forEach(o => o.setAttribute("aria-pressed", o === b)); paint(); clearTimeout(wait); wait = setTimeout(() => move(jump()), 750); }
  else if (d.m) { A.month = +d.m; press("[data-m]", b); $(".btn", panel).disabled = false; paint(); }
  else if (d.n) { A.nights = +d.n; press("[data-n]", b); paint(); }
  else if (d.at) { back = true; at = +d.at; show(); }
  else if (d.p) { open = d.p; show(); }
  else if (b.id === "close") { open = null; show(); }
  else if (b.id === "again") { A = { must: [] }; at = -1; show(); }
  else if (b.id === "copy") copy(asText(), "Copied. Paste it wherever you like.");
  else if (b.id === "link") copy(location.href, "Link copied.");
});
const press = (s, b) => panel.querySelectorAll(s).forEach(o => o.setAttribute("aria-pressed", o === b));
const jump = () => back ? (back = false, STEPS.length - at) : 1;
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); $("#ok").textContent = ok; } catch { $("#ok").textContent = "Your browser did not allow copying. The link is in the address bar."; } }

panel.addEventListener("input", e => {
  if (e.target.id !== "slide") return;
  A.people = toPeople(+e.target.value); $("#n").textContent = A.people; e.target.setAttribute("aria-valuetext", A.people + " people");
  const q = quip(A.people); if ($("#quip").textContent !== q) $("#quip").textContent = q; paint();
});

// Neighbours sit close on a phone, so a tap goes to the nearest one
function nearest(e) {
  const m = $("#chart svg").getScreenCTM().inverse(), q = new DOMPoint(e.clientX, e.clientY).matrixTransform(m);
  return Object.entries(MAP.at).map(([id, [x, y]]) => [Math.hypot(q.x - x, q.y - y), id]).sort((a, b) => a[0] - b[0])[0][1];
}
function pick(e) { let g = e.target.closest(".pin"); if (!g) return; if (e.type === "click" && e.detail) g = $(`.pin[data-p=${nearest(e)}]`); clearTimeout(wait); const w = answered(A) && at >= STEPS.length && rank(A)[0].p.id === g.dataset.p; open = w ? null : g.dataset.p; show(); }
$("#chart").addEventListener("click", pick);
$("#chart").addEventListener("keydown", e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); pick(e); } });

const mode = $("#mode");
function setMode(m) { root.dataset.mode = m; mode.textContent = m === "night" ? "Day chart" : "Night chart"; }
let saved = null; try { saved = localStorage.getItem("compass-mode"); } catch {}
setMode(saved || (matchMedia("(prefers-color-scheme: dark)").matches ? "night" : "day"));
mode.addEventListener("click", () => { const m = root.dataset.mode === "night" ? "day" : "night"; setMode(m); try { localStorage.setItem("compass-mode", m); } catch {} });

drawChart(); load(); show(false);

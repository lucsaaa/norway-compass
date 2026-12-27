// The MICE Guru compass: seven questions, eleven places, one red dot.

const STEPS = ["type", "people", "when", "boat", "treasure", "hall", "must"];
const LINK = location.origin + location.pathname;                         // for "Copy a link"
const $ = (s, r = document) => r.querySelector(s);
const panel = $("#panel"), body = document.body;
let A = { must: [] }, at = -1, open = null;
let back = false;                                                       // true while changing one answer from the result

/* The map ------------------------------------------------------------------ */

const ROSE = [128, 392], LEFT = ["alesund", "tromso", "lofoten"], NEAR = ["oslo", "tromso", "stavanger"];
const small = matchMedia("(max-width: 860px)");

function ticks() {
  let d = "";
  for (let i = 0; i < 360; i += 15) { const r = i % 90 ? 58 : 50, a = i * Math.PI / 180; d += `M${(r * Math.sin(a)).toFixed(1)} ${(-r * Math.cos(a)).toFixed(1)}L${(63 * Math.sin(a)).toFixed(1)} ${(-63 * Math.cos(a)).toFixed(1)}`; }
  return d;
}
function nearY(x) { let b = 1e9, y = 480; for (const m of MAP.circle.matchAll(/(-?\d+),(-?\d+)/g)) if (Math.abs(m[1] - x) < b) { b = Math.abs(m[1] - x); y = +m[2]; } return y; }

function drawChart() {
  $("#chart").innerHTML = `<svg viewBox="0 0 640 900" preserveAspectRatio="xMidYMid meet" role="group" aria-label="Map of Norway with eleven places">
    <path class="sea1" d="${MAP.land}"/><path class="sea2" d="${MAP.land}"/><path class="nb" d="${MAP.neighbours}"/>
    <path class="circle" d="${MAP.circle}"/><path class="no" d="${MAP.land}"/>
    <text class="name" x="38" y="516">Norskehavet</text><text class="name" x="22" y="846">Nordsjøen</text><text class="name" x="470" y="66">Barentshavet</text><text class="name" x="484" y="${nearY(486) - 9}">Polarsirkelen</text>
    <g><rect class="inset" x="26" y="52" width="188" height="192"/><clipPath id="c"><rect x="26" y="52" width="188" height="192"/></clipPath><g clip-path="url(#c)"><path class="sea1" d="${MAP.svalbard}" style="stroke-width:28"/><path class="sea2" d="${MAP.svalbard}" style="stroke-width:10"/><path class="no" d="${MAP.svalbard}"/></g><text class="name" x="38" y="232">Svalbard</text></g>
    <line class="course" id="course" x1="${ROSE[0]}" y1="${ROSE[1]}" x2="${ROSE[0]}" y2="${ROSE[1]}"/>
    <g class="rose" transform="translate(${ROSE})"><circle r="63"/><circle class="in" r="48"/><path class="r" d="${ticks()}"/><text y="-71">N</text><text x="77" y="6">Ø</text><text y="84">S</text><text x="-78" y="6">V</text>
      <g class="needle" id="needle"><path class="n" d="M0 -60L8.5 0H-8.5Z"/><path class="t" d="M0 46L8.5 0H-8.5Z"/><circle r="4" style="fill:var(--ink);stroke:none"/></g></g>
    <g id="mark"></g>
    ${PLACES.map(p => { const [x, y] = MAP.at[p.id], l = LEFT.includes(p.id); return `<g class="pin${NEAR.includes(p.id) ? " near" : ""}" data-p="${p.id}" tabindex="0" role="button" aria-label="${p.name}" transform="translate(${x} ${y})"><circle class="hit" r="24"/><circle class="dot" r="6"/><text x="${l ? -13 : 13}" y="5" text-anchor="${l ? "end" : "start"}">${p.name}</text></g>`; }).join("")}
  </svg>`;
  fit();
}
function fit() { $("#chart svg").setAttribute("viewBox", small.matches ? "0 34 640 800" : "0 0 640 900"); }
small.addEventListener("change", () => { fit(); paint(); });

let turn = 0, marked = "";
function paint() {
  const live = answered(A), r = rank(A), top = r[0], hi = r[0].raw, lo = r[r.length - 1].raw, k = small.matches ? 1.9 : 1, done = live && at >= STEPS.length;
  body.classList.toggle("idle", !live); body.classList.toggle("live", live); body.classList.toggle("home", at < 0 && !live); body.classList.toggle("done", done);
  r.forEach((q, i) => {
    const g = $(`.pin[data-p=${q.p.id}]`), win = live && !i, size = win ? 11 : live ? 3.5 + 5.5 * ((q.raw - lo) / (hi - lo || 1)) ** 1.6 : 5.5;
    g.classList.toggle("first", win); g.classList.toggle("open", open === q.p.id);
    $(".dot", g).setAttribute("r", size * k); $(".hit", g).setAttribute("r", small.matches ? 42 : 22);
    const t = $("text", g), s = Math.sign(+t.getAttribute("x")); t.setAttribute("x", s * (size * k + 9)); t.setAttribute("y", win ? (small.matches ? 8 : 4) : small.matches ? 11 : 5);
    g.setAttribute("aria-label", live ? `${q.p.name}, ${q.n} out of 100` : q.p.name);
  });
  // The winner gets the dot and the pen stroke from the logo
  const id = live ? top.p.id + k : "";
  if (id !== marked) { marked = id; $("#mark").innerHTML = live ? `<g transform="translate(${MAP.at[top.p.id]})"><path class="mark" transform="scale(${5.4 * k})" d="${SWOOSH}"/></g>` : ""; }
  if (!live) { $("#needle").style.transform = ""; turn = 0; return; }
  const [x, y] = MAP.at[top.p.id], want = bearing(top.p.id);
  turn += ((want - turn) % 360 + 540) % 360 - 180;                      // always the short way round
  $("#needle").style.transform = `rotate(${turn}deg)`;
  const c = $("#course"), dx = x - ROSE[0], dy = y - ROSE[1], d = Math.hypot(dx, dy);
  c.setAttribute("x1", ROSE[0] + dx / d * 68); c.setAttribute("y1", ROSE[1] + dy / d * 68); c.setAttribute("x2", x - dx / d * 17 * k); c.setAttribute("y2", y - dy / d * 17 * k);
}
function bearing(id) { const [x, y] = MAP.at[id]; return (Math.atan2(x - ROSE[0], ROSE[1] - y) * 180 / Math.PI + 360) % 360; }

/* The questions ------------------------------------------------------------ */

const toPeople = v => { const n = 6 * Math.pow(2000 / 6, v / 100); return n < 30 ? Math.round(n) : n < 100 ? Math.round(n / 5) * 5 : n < 500 ? Math.round(n / 10) * 10 : Math.round(n / 50) * 50; };
const toSlide = n => Math.log(n / 6) / Math.log(2000 / 6) * 100;
const quip = n => n <= 12 ? "One long table." : n <= 45 ? "One coach, and everybody knows everybody by Tuesday." : n <= 100 ? "Two or three coaches and somebody who counts heads." : n <= 300 ? "Now you need name badges." : n <= 800 ? "Now you need a show caller." : "Now you need a small airport.";
const label = (q, id) => QUESTIONS[q].options.find(o => o[0] === id)[1];

// Meetings, incentives, conferences, exhibitions and events, in the colours of the M I C E circles
const HUE = { M: "red", I: "teal", C: "blue", E: "orange" }, LETTER = { conference: "C", incentive: "I", retreat: "M", congress: "C", launch: "E", board: "M" }, ROUND = ["red", "teal", "blue", "orange"];
const TYPES = ["board", "retreat", "incentive", "conference", "congress", "launch"];

function optionList(q, multi) {
  const o = q === "type" ? TYPES.map(t => QUESTIONS.type.options.find(x => x[0] === t)) : QUESTIONS[q].options;
  return `<div class="opts a${ICON[o[0][0]] ? " pic" : ""}${o.length === 4 ? " two" : ""}">${o.map(([id, t, s], i) =>
    `<button class="opt" type="button" style="--c:var(--${LETTER[id] ? HUE[LETTER[id]] : ROUND[i % 4]})" data-q="${q}" data-v="${id}" aria-pressed="${multi ? A[q].includes(id) : A[q] === id}">${LETTER[id] ? `<em aria-hidden="true">${LETTER[id]}</em>` : ICON[id] ? `<svg viewBox="0 0 96 60" aria-hidden="true">${ICON[id]}</svg>` : ""}<b>${t}</b><span>${s}</span></button>`).join("")}</div>`;
}

const nav = (ok, last) => `<div class="go a">${ok === null ? "" : `<button class="btn" type="button" data-go="1"${ok ? "" : " disabled"}>${last || back ? "Show me" : "Next"}</button>`}<button class="txt" type="button" data-go="-1">${back ? "Never mind" : "Back"}</button></div>`;
const top_ = (dark, dots) => `<div class="top"><img src="img/logo${dark ? "-dark" : ""}.png" width="640" height="237" alt="The MICE Guru">${dots ? `<div class="dots" role="img" aria-label="Question ${at + 1} of ${STEPS.length}">${STEPS.map((_, i) => `<i${i <= at ? ' class="on"' : ""}></i>`).join("")}</div>` : ""}</div>`;

function question(s) {
  let q;
  if (s === "people") {
    A.people = A.people || 60;
    q = `<h2 class="a" tabindex="-1">How many people?</h2><div class="big a" id="n">${A.people}</div><p class="quip a" id="quip" aria-live="polite">${quip(A.people)}</p>
      <input type="range" id="slide" min="0" max="100" step=".5" value="${toSlide(A.people)}" style="--p:${toSlide(A.people)}%" aria-label="Number of people" aria-valuetext="${A.people} people"><div class="ends"><span>6</span><span>2000</span></div>${nav(true)}`;
  } else if (s === "when") {
    A.nights = A.nights || 2;
    q = `<h2 class="a" tabindex="-1">When, and for how long?</h2><div class="months a">${MONTHS.map((m, i) => `<button class="chip" type="button" data-m="${i}" aria-pressed="${A.month === i}">${m}</button>`).join("")}</div>
      <div class="nights a"><h3>Nights</h3>${[1, 2, 3, 4, 5, 6].map(n => `<button class="chip" type="button" data-n="${n}" aria-pressed="${A.nights === n}" aria-label="${n} night${n > 1 ? "s" : ""}">${n}</button>`).join("")}</div>${nav(A.month != null)}`;
  } else {
    const x = QUESTIONS[s], multi = s === "must";
    q = `<h2 class="a" tabindex="-1">${x.title}</h2>${x.sub ? `<p class="sub a">${x.sub}</p>` : ""}${optionList(s, multi)}${nav(multi || A[s] ? true : null, multi)}`;
  }
  return `<section class="pad">${top_(false, true)}${q}</section>`;
}

/* The answer --------------------------------------------------------------- */

const BARS = { type: "The event", size: "Group size", month: "The month", treasure: "What they want", boat: "Travel style", hall: "Last dinner", reach: "Easy to reach", rare: "Rarity", price: "Kind to budget", foot: "Footprint", step: "Step-free" };
const PRICE = ["", "Gentle for Norway", "Friendly for Norway", "Mid-range for Norway", "The top of the scale"];
const cap1 = s => s[0].toUpperCase() + s.slice(1);
function moment(p) { return p.cold && A.month != null && p.coldMonths.includes(A.month) ? p.cold : p.warm; }

function answer(id) {
  const r = rank(A), win = r[0], q = id ? r.find(x => x.p.id === id) : win, p = q.p, first = q === win, live = answered(A);
  const keys = [...["type", "size", "month", "treasure", "boat", "hall"].filter(k => q.s[k] != null), ...A.must, ...(live ? [] : ["reach", "rare", "step", "foot"])].filter((k, i, a) => a.indexOf(k) === i);
  const done = STEPS.every(s => s === "must" || (s === "when" ? A.month != null : A[s] != null)), hit = live && first && done;
  return `<section class="ink"><div class="pad">${top_(true)}
      <p class="course-no a">${live && first ? `Course ${String(Math.round(bearing(p.id)) % 360).padStart(3, "0")}°, ${q.n} out of 100` : p.where + (live ? `, ${q.n} out of 100` : "")}</p>
      <h2 class="dest a${p.name.length > 9 ? " long" : ""}" tabindex="-1">${hit ? `<span class="to" style="text-transform:none">Take them to</span> ` : ""}<strong>${p.name}</strong></h2><p class="lead a">${p.line}</p></div></section>
    <section class="pad grow"><p class="moment a">${moment(p)}</p>
    <div class="cols a"><div><h3>How it scores</h3>${keys.map(k => `<div class="bar${A.must.includes(k) ? " first" : ""}"><span>${BARS[k]}</span><i style="--v:${Math.round(q.s[k])}%" role="img" aria-label="${Math.round(q.s[k])} out of 100"></i></div>`).join("")}
      <p class="facts">Happiest with about ${p.sweet} people, full at ${p.max}. ${PRICE[p.price]}.</p></div>
      <div><h3>The small print</h3><ul class="print">${smallPrint(p, A).map(t => `<li>${t}</li>`).join("")}</ul></div></div>
    ${done && first ? `<div class="next"><h3>If not ${p.name}</h3>${r.slice(1, 4).map(x => { const b = better(x, win, A); return `<button class="row" type="button" data-p="${x.p.id}"><b>${x.p.name}</b><span>${b.length ? cap1(spell(b)) : x.p.line}</span><em>${x.n}</em></button>`; }).join("")}</div>
    <div class="said"><h3>Change your mind</h3><div>${said().map(([i, t]) => `<button type="button" data-at="${i}">${t}</button>`).join("")}</div></div>
    <div class="go"><button class="btn" type="button" id="copy">Copy the answer</button>${LINK ? `<button class="txt" type="button" id="link">Copy a link to it</button>` : ""}<button class="txt" type="button" id="again">Start again</button><span role="status" id="ok"></span></div>`
    : `<div class="go"><button class="btn" type="button" id="close">${done ? `Back to ${win.p.name}` : at < 0 ? "Back" : "Back to the question"}</button></div>`}${foot}</section>`;
}
const said = () => [[0, label("type", A.type)], [1, `${A.people} people`], [2, `${MONTHS[A.month]}, ${A.nights} night${A.nights > 1 ? "s" : ""}`], [3, label("boat", A.boat)], [4, label("treasure", A.treasure)], [5, label("hall", A.hall)], [6, A.must.length ? A.must.map(m => label("must", m)).join(", ") : "Nothing beats everything"]];
const asText = () => { const r = rank(A), p = r[0].p; return `${p.name} (${r[0].n} out of 100)\n${said().slice(0, 6).map(x => x[1]).join(", ")}\n\n${p.line}\n${moment(p)}\n\nGood to know:\n${smallPrint(p, A).map(t => "- " + t).join("\n")}\n\nNext on the list: ${r.slice(1, 4).map(x => `${x.p.name} ${x.n}`).join(", ")}\n\n${LINK}#${code()}`; };

/* Moving around ------------------------------------------------------------ */

const foot = `<footer>Made by Luca Urbán, event producer, in the colours of <a href="https://themiceguru.com">The MICE Guru</a>. The scores and group sizes are planning judgement, not official figures. No prices and no suppliers in here. <a href="https://github.com/lucsaaa/norway-compass">See the code</a></footer>`;
const home = () => `<section class="pad ink grow">${top_(true)}<h1 class="title a" tabindex="-1"><span>Explore</span> Norway</h1><p class="lead a">Seven questions about your event, and a needle that points to where in Norway it belongs. It changes its mind while you answer, which is how most events get planned.</p>
  <div class="go a"><button class="btn" type="button" data-go="1">Start</button></div><p class="sub a" style="margin-top:22px">Or tap a place on the map and look around first.</p>${foot}</section>`;

function show(focus = true) {
  body.classList.toggle("tone-ink", !!open || at < 0 || at >= STEPS.length);
  panel.className = ""; void panel.offsetWidth; panel.className = "in" + (at < 0 && !open ? " ink" : "");
  panel.innerHTML = open ? answer(open) : at < 0 ? home() : at < STEPS.length ? question(STEPS[at]) : answer();
  paint(); keep();
  if (focus) { scrollTo(0, 0); $("h1, h2", panel).focus({ preventScroll: true }); }
}
const jump = () => back ? (back = false, STEPS.length - at) : 1;
function move(d) { open = null; at = Math.max(-1, Math.min(STEPS.length, at + d)); show(); }

// The answers live in the address as one plain word, such as #incentive-40-2-4-cutter-aurora-rorbu
const code = () => [A.type, A.people, A.month + 1, A.nights, A.boat, A.treasure, A.hall, ...A.must].join("-");
function keep() { try { history.replaceState(null, "", at < STEPS.length ? location.pathname + location.search : "#" + code()); } catch {} }
function load() {
  const o = location.hash.includes("=") && new URLSearchParams(location.hash.slice(1));       // links from the first version still work
  const [t, n, m, d, b, g, h, ...p] = o ? [..."tnmdbgh"].map(k => o.get(k)).concat((o.get("p") || "").split(".")) : location.hash.slice(1).split("-"), ok = (k, v) => QUESTIONS[k].options.some(o => o[0] === v) ? v : null, num = (v, lo, hi) => { const x = Math.round(+v); return x >= lo && x <= hi ? x : null; };
  const a = { type: ok("type", t), people: num(n, 6, 2000), month: num(m, 1, 12) && num(m, 1, 12) - 1, nights: num(d, 1, 6), boat: ok("boat", b), treasure: ok("treasure", g), hall: ok("hall", h), must: p.filter(v => ok("must", v)) };
  if (a.type && a.people && a.month != null && a.nights && a.boat && a.treasure && a.hall) { A = a; at = STEPS.length; open = null; return true; }
}
addEventListener("hashchange", () => { if (location.hash.slice(1) !== (at < STEPS.length ? "" : code()) && load()) show(); });

let wait;
panel.addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return; const d = b.dataset;
  if (d.go) { clearTimeout(wait); move(back ? jump() : +d.go); }
  else if (d.q === "must") { A.must = A.must.includes(d.v) ? A.must.filter(x => x !== d.v) : [...A.must, d.v]; b.setAttribute("aria-pressed", A.must.includes(d.v)); paint(); }
  else if (d.q) { A[d.q] = d.v; press(".opt", b); paint(); clearTimeout(wait); wait = setTimeout(() => move(jump()), 750); }
  else if (d.m) { A.month = +d.m; press("[data-m]", b); $(".btn", panel).disabled = false; paint(); }
  else if (d.n) { A.nights = +d.n; press("[data-n]", b); paint(); }
  else if (d.at) { back = true; at = +d.at; show(); }
  else if (d.p) { open = d.p; show(); }
  else if (b.id === "close") { open = null; show(); }
  else if (b.id === "again") { A = { must: [] }; at = -1; show(); }
  else if (b.id === "copy") copy(asText(), "Copied.");
  else if (b.id === "link") copy(LINK + "#" + code(), "Link copied.");
});
const press = (s, b) => panel.querySelectorAll(s).forEach(o => o.setAttribute("aria-pressed", o === b));
async function copy(t, ok) { try { await navigator.clipboard.writeText(t); $("#ok").textContent = ok; } catch { $("#ok").textContent = "Your browser did not allow copying."; } }

panel.addEventListener("input", e => {
  if (e.target.id !== "slide") return;
  A.people = toPeople(+e.target.value); $("#n").textContent = A.people; e.target.style.setProperty("--p", e.target.value + "%"); e.target.setAttribute("aria-valuetext", A.people + " people");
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

drawChart(); load(); show(false);

// How a place gets its number, and what the small print says about it.

const NORTH = ["tromso", "bodo", "lofoten", "svalbard"];
const WEIGHT = { type: 20, size: 16, month: 13, treasure: 19, boat: 8, hall: 7, reach: 7, rare: 4, price: 4, foot: 3, step: 3 };
const cap = (n, a = 0, b = 100) => Math.max(a, Math.min(b, n));

const darkMonth = m => m >= 8 || m <= 2;            // September to March: dark enough for northern lights
const spell = l => l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " and " + l[l.length - 1];

function parts(p, a) {
  const s = { reach: p.reach, rare: p.rare, foot: p.foot, step: p.step, price: [100, 100, 82, 56, 14][p.price] };
  if (a.type) s.type = p.type[a.type];
  if (a.people) s.size = a.people > p.max ? cap(60 - (a.people / p.max - 1) * 60, 4) : cap(100 - Math.abs(Math.log2(a.people / p.sweet)) * 12, 30);
  if (a.month != null) s.month = p.month[a.month];
  if (a.boat) s.boat = p.boat[a.boat];
  if (a.hall) s.hall = p.hall[a.hall];
  if (a.treasure) {
    s.treasure = p.treasure[a.treasure];
    if (a.treasure === "aurora" && a.month != null && !darkMonth(a.month) && NORTH.includes(p.id)) s.treasure -= 14;
  }
  return s;
}

function score(p, a) {
  const s = parts(p, a), must = a.must || [];
  const far = a.boat === "expedition";                                           // they want to travel far, so far is not a problem
  let sum = 0, w = 0;
  for (const k in s) { const x = (far && k === "reach" ? 1 : far && k === "rare" ? 12 : WEIGHT[k]) * (must.includes(k) ? 5 : 1); sum += s[k] * x; w += x; }
  let t = sum / w;
  if (a.people > p.max) t *= cap(p.max / a.people, .3, 1);                       // they simply do not fit
  if (a.nights && a.nights < p.nights) t *= 1 - .1 * (p.nights - a.nights);      // too far for a short stay
  return t;
}

const answered = a => ["type", "people", "month", "boat", "treasure", "hall"].some(k => a[k] != null);
const rank = a => PLACES.map(p => ({ p, n: Math.round(score(p, a)), raw: score(p, a), s: parts(p, a) })).sort((x, y) => y.raw - x.raw);

function smallPrint(p, a) {
  const n = [], m = a.month, is = (...ids) => ids.includes(p.id);
  if (a.people > p.max) n.push(`${a.people} people is more than ${p.name} can sleep well. Split the group or take the next one on the list.`);
  if (a.nights && a.nights < p.nights) n.push(`${a.nights === 1 ? "One night" : a.nights + " nights"} is mostly travelling. Give it at least ${p.nights}.`);
  if (NORTH.includes(p.id) && m != null) {
    if (darkMonth(m)) n.push("Nobody can put the northern lights in a contract. Plan an evening that also works under clouds.");
    else if (a.treasure === "aurora") n.push(m === 3 ? "By April the nights are getting too light for northern lights. Move to March if you need them." : m === 7 ? "In August the nights are still very light. For northern lights, wait until late September." : "No dark, no northern lights. What you get instead is a sun that hardly sets, or does not set at all.");
  }
  if (is("tromso", "lofoten") && [0, 1, 2, 10, 11].includes(m)) n.push("Winter weather moves flights and roads. Keep the first evening simple.");
  if (is("svalbard") && [10, 11, 0].includes(m)) n.push("From November to January the sun never comes up. Some groups love it. Ask yours first.");
  if (is("tromso") && [11, 0].includes(m)) n.push("The sun stays under the horizon from late November to the middle of January. The light is blue for a few hours, and that is the beauty of it.");
  if (is("bergen", "alesund", "stavanger") && m >= 4 && m <= 8) n.push("Cruise ships come in on many summer days. Look at the port calendar before you fix a date.");
  if (is("stavanger") && m === 7) n.push("In even years the big energy fair takes every hotel bed at the end of August.");
  if (is("hemsedal") && [1, 2, 3].includes(m)) n.push("Norwegian schools empty into the mountains in late February and at Easter. Avoid both.");
  if (is("hemsedal") && m != null && m >= 4 && m <= 9) n.push("No skiing in this month. Think boots and bikes.");
  if (is("kristiansand") && (m >= 9 || m <= 3) && m != null) n.push("The islands are a summer thing. In this month it is a meeting town.");
  if ((a.must || []).includes("step") && p.step < 66) n.push("Step-free rooms exist here but they are few. Block them before anything else.");
  n.push(p.catch);
  return n.slice(0, 4);
}

// What a runner-up does better than the winner
function better(q, p, a) {
  const o = [], d = k => q.s[k] - p.s[k];
  if (a.month != null && d("month") >= 8) o.push(`better in ${MONTHS[a.month]}`);
  if (d("reach") >= 10) o.push("easier to reach");
  if (q.p.price < p.p.price) o.push("kinder to the budget");
  if (d("rare") >= 12) o.push("rarer");
  if (a.people && q.p.max >= p.p.max * 1.5 && a.people > 60) o.push("more beds");
  if (d("step") >= 12) o.push("better step-free");
  return o.slice(0, 3);
}

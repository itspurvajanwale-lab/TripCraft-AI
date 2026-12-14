"use strict";
const $ = s => document.querySelector(s);
const R = n => "₹" + Math.round(n).toLocaleString("en-IN");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Predefined destination data. Costs are ESTIMATES (f = price factor, fare = approx. return travel per person).
const D = {
  goa: { n: "Goa", e: "🏖️", f: 1.1, fare: 3500, best: "Nov–Feb",
    spots: [["Baga & Calangute Beach", "relax"], ["Fort Aguada", "culture"], ["Basilica of Bom Jesus, Old Goa", "culture"], ["Dudhsagar Waterfalls", "nature"], ["Anjuna Flea Market", "shopping"], ["Palolem Beach (South Goa)", "relax"], ["Fontainhas Latin Quarter, Panaji", "culture"], ["Water sports at Calangute", "adventure"]],
    food: ["Goan fish thali", "Prawn balchão & poi bread", "Bebinca dessert", "Xacuti curry"],
    stay: { budget: "Hostels/guesthouses in Calangute or Anjuna", comfort: "3-star hotels/resorts near Candolim", luxury: "5-star beach resorts in South Goa (Cavelossim/Benaulim)" },
    transit: "Rent a scooter or use pre-paid taxis; Dabolim/Mopa airports or Madgaon rail." },
  jaipur: { n: "Jaipur", e: "🏰", f: 1, fare: 3000, best: "Oct–Mar",
    spots: [["Amer Fort", "culture"], ["Hawa Mahal", "culture"], ["City Palace", "culture"], ["Jantar Mantar", "culture"], ["Nahargarh Fort sunset", "nature"], ["Johari & Bapu Bazaar", "shopping"], ["Jal Mahal photo stop", "relax"], ["Chokhi Dhani village evening", "food"]],
    food: ["Dal baati churma", "Laal maas", "Pyaaz kachori", "Ghewar"],
    stay: { budget: "Hostels/budget hotels near Pink City", comfort: "3–4 star hotels near MI Road", luxury: "Heritage palace hotels (Amer Road/Rambagh area)" },
    transit: "Auto-rickshaws, app cabs; Jaipur Junction & Jaipur airport are well connected." },
  manali: { n: "Manali", e: "🏔️", f: 1.05, fare: 4500, best: "Mar–Jun, Dec–Feb (snow)",
    spots: [["Solang Valley", "adventure"], ["Hadimba Devi Temple", "culture"], ["Atal Tunnel & Sissu", "nature"], ["Old Manali cafes", "food"], ["Vashisht hot springs", "relax"], ["Jogini Waterfall trek", "nature"], ["Mall Road shopping", "shopping"], ["Paragliding at Solang", "adventure"]],
    food: ["Siddu with ghee", "Trout fish", "Himachali dham", "Thukpa"],
    stay: { budget: "Hostels/homestays in Old Manali", comfort: "3-star hotels on Mall Road side", luxury: "Premium resorts in Naggar/Manali outskirts" },
    transit: "Overnight Volvo buses from Delhi/Chandigarh; local taxis. Rohtang Pass needs a permit and is seasonal." },
  kerala: { n: "Kerala", e: "🌴", f: 1.05, fare: 5000, best: "Sep–Mar",
    spots: [["Munnar tea gardens", "nature"], ["Eravikulam National Park", "nature"], ["Alleppey backwater houseboat", "relax"], ["Fort Kochi & Chinese fishing nets", "culture"], ["Mattancherry Palace", "culture"], ["Athirappilly Falls", "nature"], ["Kathakali show, Kochi", "culture"], ["Marari Beach", "relax"]],
    food: ["Kerala sadya", "Appam with stew", "Karimeen pollichathu", "Malabar parotta & beef/veg curry"],
    stay: { budget: "Homestays/hostels in Fort Kochi", comfort: "Hotels in Munnar and Alleppey", luxury: "Premium houseboats and resorts" },
    transit: "Fly into Kochi (COK); hire a cab between Kochi, Munnar and Alleppey." },
  udaipur: { n: "Udaipur", e: "🛶", f: 1.05, fare: 3500, best: "Oct–Mar",
    spots: [["City Palace", "culture"], ["Lake Pichola boat ride", "relax"], ["Jag Mandir", "culture"], ["Saheliyon ki Bari", "nature"], ["Sajjangarh Monsoon Palace", "nature"], ["Bagore ki Haveli dance show", "culture"], ["Hathi Pol Bazaar", "shopping"], ["Fateh Sagar Lake evening", "food"]],
    food: ["Dal baati", "Gatte ki sabzi", "Lakeside rooftop dinner", "Mawa kachori"],
    stay: { budget: "Hostels near Lake Pichola (Old City)", comfort: "Lake-view 3–4 star hotels", luxury: "Palace/heritage lake hotels" },
    transit: "Walk in the old city, auto-rickshaws elsewhere; Udaipur airport and rail station available." }
};

let current = null; // last generated trip input

function validate(i) {
  const e = [], today = new Date(); today.setHours(0, 0, 0, 0);
  if (!i.city || i.city.length < 2) e.push("Enter a valid starting city.");
  if (!i.date || isNaN(new Date(i.date))) e.push("Choose a start date.");
  else if (new Date(i.date) < today) e.push("Start date cannot be in the past.");
  if (!(i.days >= 1 && i.days <= 14)) e.push("Days must be between 1 and 14.");
  if (!(i.budget >= 1000)) e.push("Budget must be at least ₹1,000.");
  if (!(i.pax >= 1 && i.pax <= 20)) e.push("Travellers must be between 1 and 20.");
  if (i.type === "solo" && i.pax !== 1) e.push("Solo travel means exactly 1 traveller.");
  if (i.type === "couple" && i.pax !== 2) e.push("Couple travel means exactly 2 travellers.");
  return e;
}

function gen(i) {
  const d = D[i.dest], m = { budget: 1, comfort: 2, luxury: 4 }[i.style], t = { budget: 1, comfort: 1.6, luxury: 3 }[i.style];
  const rooms = Math.ceil(i.pax / { solo: 1, couple: 2, family: 3, friends: 2 }[i.type]);
  const b = {
    "Stay": rooms * 700 * m * d.f * i.days,
    "Food": i.pax * 350 * m * d.f * i.days,
    "Local transport": i.pax * 200 * t * d.f * i.days,
    "Activities & entry": i.pax * 250 * t * d.f * i.days,
    "Travel to/from destination": i.pax * d.fare * t
  };
  b["Miscellaneous (8%)"] = Object.values(b).reduce((a, c) => a + c, 0) * 0.08;
  const total = Object.values(b).reduce((a, c) => a + c, 0);
  const spots = d.spots.slice().sort((a, c) => (i.ints.includes(c[1]) ? 1 : 0) - (i.ints.includes(a[1]) ? 1 : 0));
  const per = i.days * 3 > spots.length ? 2 : 3, days = [];
  for (let k = 0; k < i.days; k++) {
    const dt = new Date(i.date); dt.setDate(dt.getDate() + k);
    const r = [];
    r.push(k === 0 ? ["08:00", `Depart from ${i.city} and travel to ${d.n}; check in (${d.stay[i.style]})`] : ["08:30", `Breakfast: try ${d.food[(k + 1) % d.food.length]}`]);
    const times = ["10:00", "14:00", "16:30"];
    for (let j = 0; j < per; j++) { const s = spots[(k * per + j) % spots.length]; r.push([times[j], `${s[0]} <small>(${s[1]})</small>`]); }
    r.push(["20:00", `Dinner: ${d.food[k % d.food.length]}`]);
    if (k === i.days - 1) r.push(["22:00", `Check out and return journey to ${i.city}`]);
    days.push({ label: dt.toDateString(), r });
  }
  return { d, b, total, days, rooms };
}

function render(i) {
  const g = gen(i), diff = i.budget - g.total;
  const bars = Object.entries(g.b).map(([k, v]) => `<div class="bar" title="${k}: ${R(v)} (${Math.round(v / g.total * 100)}%)"><span>${k} — <b>${R(v)}</b> (${Math.round(v / g.total * 100)}%)</span><div class="t"><i data-w="${v / g.total * 100}"></i></div></div>`).join("");
  const days = g.days.map((x, k) => `<div class="card day"><h3>Day ${k + 1} · ${x.label}</h3>${x.r.map(r => `<div class="row"><time>${r[0]}</time><span>${r[1]}</span></div>`).join("")}</div>`).join("");
  $("#out").innerHTML = `
    <h2>${g.d.e} ${i.days}-Day ${g.d.n} Trip from ${esc(i.city)}</h2>
    <div class="sum"><div>Estimated total<b>${R(g.total)}</b></div><div>Per person<b>${R(g.total / i.pax)}</b></div><div>Your budget<b>${R(i.budget)}</b></div><div>Rooms needed<b>${g.rooms}</b></div><div>Best season<b>${g.d.best}</b></div></div>
    ${diff >= 0 ? `<div class="ok">✅ Within budget — about ${R(diff)} to spare.</div>` : `<div class="warn">⚠️ Estimated cost exceeds your budget by ${R(-diff)}. Try Budget style, fewer days or fewer travellers.</div>`}
    <div class="card"><h3>📊 Budget breakdown (hover/tap bars)</h3>${bars}</div>
    <div class="card day"><h3>🏨 Stay · 🍽️ Food · 🚌 Transport</h3>
      <div class="row"><span><b>Stay:</b> ${g.d.stay[i.style]}</span></div>
      <div class="row"><span><b>Must-try food:</b> ${g.d.food.join(", ")}</span></div>
      <div class="row"><span><b>Getting there/around:</b> ${g.d.transit}</span></div></div>
    ${days}
    <p class="note">ℹ️ Attractions are real places, but hotel categories, prices, timings and fares are <b>estimates</b> from built-in rules, not live or verified data. Check current prices, opening hours and permits before booking.</p>`;
  document.querySelectorAll(".bar i").forEach(el => setTimeout(() => el.style.width = el.dataset.w + "%", 80));
  $("#result").hidden = false;
  $("#result").scrollIntoView({ behavior: "smooth" });
  return g;
}

function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("show"); setTimeout(() => t.classList.remove("show"), 2200); }
const load = () => { try { return JSON.parse(localStorage.getItem("tripcraft_trips")) || []; } catch (e) { return []; } };
const store = a => { try { localStorage.setItem("tripcraft_trips", JSON.stringify(a)); return true; } catch (e) { toast("Storage unavailable"); return false; } };

function showSaved() {
  const a = load(), box = $("#savedList");
  if (!a.length) { box.innerHTML = '<p class="note">No saved trips yet. Generate one and click “Save Trip”.</p>'; return; }
  box.innerHTML = a.map(t => `<div class="card"><h3>${D[t.dest].e} ${D[t.dest].n}, ${t.days} days</h3><p>From ${esc(t.city)} · ${t.date}<br>Budget ${R(t.budget)} · ${t.pax} traveller(s)</p><button class="btn alt" data-v="${t.id}">View</button><button class="btn" data-d="${t.id}">Delete</button></div>`).join("");
}

function readForm() {
  return { dest: $("#dest").value, city: $("#city").value.trim(), date: $("#date").value, days: parseInt($("#days").value, 10), budget: parseFloat($("#budget").value), pax: parseInt($("#pax").value, 10), type: $("#type").value, style: $("#style").value, ints: [...document.querySelectorAll('input[name=int]:checked')].map(x => x.value) };
}

function summaryText() {
  const i = current, g = gen(i);
  return `TripCraft AI: ${i.days}-day ${g.d.n} trip from ${i.city} starting ${i.date}\nEstimated cost: ${R(g.total)} (budget ${R(i.budget)})\n` + g.days.map((x, k) => `Day ${k + 1}: ` + x.r.map(r => r[1].replace(/<[^>]+>/g, "")).join(" | ")).join("\n") + "\n(Costs are estimates, not live prices)";
}

// Setup
$("#dest").innerHTML = Object.entries(D).map(([k, v]) => `<option value="${k}">${v.e} ${v.n}</option>`).join("");
$("#destCards").innerHTML = Object.entries(D).map(([k, v]) => `<div class="dc" data-k="${k}"><span>${v.e}</span>${v.n}</div>`).join("");
$("#destCards").addEventListener("click", e => { const c = e.target.closest(".dc"); if (c) { $("#dest").value = c.dataset.k; location.hash = "planner"; } });
const tomorrow = new Date(); tomorrow.setDate(tomorrow.getDate() + 1);
$("#date").min = new Date().toISOString().split("T")[0];
$("#date").value = tomorrow.toISOString().split("T")[0];

$("#form").addEventListener("submit", e => {
  e.preventDefault();
  const i = readForm(), errs = validate(i);
  $("#errs").innerHTML = errs.map(x => "⚠️ " + x).join("<br>");
  if (errs.length) return;
  current = i; render(i);
});
$("#saveBtn").onclick = () => {
  if (!current) return toast("Generate a trip first");
  const a = load(); a.push({ ...current, id: Date.now() });
  if (store(a)) { showSaved(); toast("Trip saved ✔"); }
};
$("#savedList").addEventListener("click", e => {
  const v = e.target.dataset.v, d = e.target.dataset.d, a = load();
  if (v) { const t = a.find(x => x.id == v); if (t) { current = t; render(t); } }
  if (d && confirm("Delete this trip?")) { store(a.filter(x => x.id != d)); showSaved(); toast("Trip deleted"); }
});
$("#printBtn").onclick = () => { if (!current) return toast("Generate a trip first"); toast("Choose “Save as PDF” in the print dialog"); setTimeout(() => window.print(), 600); };
$("#shareBtn").onclick = async () => {
  if (!current) return toast("Generate a trip first");
  const text = summaryText();
  try {
    if (navigator.share) await navigator.share({ title: "My TripCraft AI Trip", text });
    else { await navigator.clipboard.writeText(text); toast("Itinerary copied to clipboard"); }
  } catch (err) { if (err.name !== "AbortError") prompt("Copy your itinerary:", text); }
};
function setTheme(t) { document.documentElement.dataset.theme = t; $("#themeBtn").textContent = t === "dark" ? "☀️" : "🌙"; try { localStorage.setItem("tripcraft_theme", t); } catch (e) { } }
$("#themeBtn").onclick = () => setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
let th = "light"; try { th = localStorage.getItem("tripcraft_theme") || (matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"); } catch (e) { }
setTheme(th);
showSaved();
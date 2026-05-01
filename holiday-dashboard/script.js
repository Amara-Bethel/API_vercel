const API = "https://date.nager.at/api/v3/publicholidays";

let holidays = [];

const grid = document.getElementById("grid");
const loader = document.getElementById("loader");

const IMAGE_MAP = {
  good_friday: "https://cdn.pixabay.com/photo/2017/03/27/14/56/jesus-2171218_1280.jpg",
  easter_sunday: "https://images.unsplash.com/photo-1523580846011-d3a5bc25702b",
  easter_monday: "https://images.unsplash.com/photo-1505664194779-8beaceb93744",
  christmas: "https://images.unsplash.com/photo-1543589077-47d81606c1bf",
  new_year: "https://images.unsplash.com/photo-1467810563316-b5476525c0f9",
  children: "https://images.unsplash.com/photo-1503454537195-1dcabb73ffb9",
  default: "https://images.unsplash.com/photo-1521737604893-d14cc237f11d"
};

/* =========================
   INIT
========================= */
window.onload = async () => {
  document.getElementById("year").value = new Date().getFullYear();

  await loadCountries();
  loadData();
};

/* =========================
   COUNTRIES
========================= */
async function loadCountries() {
  const res = await fetch("https://date.nager.at/api/v3/AvailableCountries");
  const data = await res.json();

  const select = document.getElementById("country");

  data.forEach(c => {
    const opt = document.createElement("option");
    opt.value = c.countryCode;
    opt.textContent = c.name;
    select.appendChild(opt);
  });
}

/* =========================
   EVENTS
========================= */
document.getElementById("country").onchange = loadData;
document.getElementById("year").onchange = loadData;
document.getElementById("search").oninput = render;

/* =========================
   LOAD DATA
========================= */
async function loadData() {
  loader.classList.remove("hidden");

  const country = document.getElementById("country").value;
  const year = document.getElementById("year").value;

  const res = await fetch(`${API}/${year}/${country}`);
  const data = await res.json();

  holidays = normalize(data, year);

  render();

  loader.classList.add("hidden");
}

/* =========================
   NORMALIZE (CORE FIX)
========================= */
function normalize(data, year) {
  const list = [...data];

  const easter = getEaster(year);

  const forced = [
    { name: "Good Friday", date: shiftDate(easter, -2), key: "good_friday", priority: 1 },
    { name: "Easter Sunday", date: easter, key: "easter_sunday", priority: 2 },
    { name: "Easter Monday", date: shiftDate(easter, 1), key: "easter_monday", priority: 3 },
    { name: "New Year", date: `${year}-01-01`, key: "new_year", priority: 0 },
    { name: "Christmas", date: `${year}-12-25`, key: "christmas", priority: 10 }
  ];

  forced.forEach(f => {
    if (!list.find(h => h.date === f.date)) {
      list.push(f);
    }
  });

  return list.map(h => ({
    name: h.name,
    date: h.date,
    key: mapKey(h.name),
    priority: getPriority(h.name)
  }))
  .sort((a, b) => a.priority - b.priority || new Date(a.date) - new Date(b.date));
}

/* =========================
   KEY MAPPING
========================= */
function mapKey(name) {
  const n = name.toLowerCase();

  if (n.includes("good friday")) return "good_friday";
  if (n.includes("easter sunday")) return "easter_sunday";
  if (n.includes("easter monday")) return "easter_monday";
  if (n.includes("christmas")) return "christmas";
  if (n.includes("new year")) return "new_year";
  if (n.includes("children")) return "children";

  return "default";
}

/* =========================
   PRIORITY
========================= */
function getPriority(name) {
  const n = name.toLowerCase();

  if (n.includes("good friday")) return 1;
  if (n.includes("easter sunday")) return 2;
  if (n.includes("easter monday")) return 3;
  if (n.includes("new year")) return 0;
  if (n.includes("christmas")) return 10;

  return 50;
}

/* =========================
   DATE HELPERS
========================= */
function shiftDate(dateStr, days) {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

function getEaster(year) {
  let a = year % 19,
    b = Math.floor(year / 100),
    c = year % 100,
    d = Math.floor(b / 4),
    e = b % 4,
    f = Math.floor((b + 8) / 25),
    g = Math.floor((b - f + 1) / 3),
    h = (19*a + b - d - g + 15) % 30,
    i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2*e + 2*i - h - k) % 7,
    m = Math.floor((a + 11*h + 22*l) / 451),
    month = Math.floor((h + l - 7*m + 114) / 31),
    day = ((h + l - 7*m + 114) % 31) + 1;

  return `${year}-${String(month).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
}

/* =========================
   RENDER
========================= */
function render() {
  const search = document.getElementById("search").value.toLowerCase();

  grid.innerHTML = "";

  const filtered = holidays.filter(h =>
    h.name.toLowerCase().includes(search)
  );

  filtered.forEach(h => {
    const div = document.createElement("div");
    div.className = "card";

    div.innerHTML = `
      <h3>${h.name}</h3>
      <p>${new Date(h.date).toDateString()}</p>
      <img src="${IMAGE_MAP[h.key] || IMAGE_MAP.default}">
    `;

    grid.appendChild(div);
  });
}
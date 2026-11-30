// ===================== storage.js =====================
// ALL data lives here: keys, sample events, get/save helpers, and
// shared UI helpers (navbar, footer, toast). Every page loads this first.

// localStorage keys (one place, so we never mistype them)
const KEYS = { events: "cep_events", users: "cep_users", regs: "cep_regs", current: "cep_current" };

// Demo organizer account (hard-coded because there is no backend)
const ADMIN_ACCOUNT = { username: "admin", password: "admin123", name: "Organizer", role: "admin" };

// Read JSON from localStorage; return fallback if nothing is stored
function readData(key, fallback) {
  try {
    const text = localStorage.getItem(key);
    return text ? JSON.parse(text) : fallback;
  } catch (e) {
    return fallback;
  }
}

// Convert a value to JSON and store it
function writeData(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

// ---- Simple get/save helpers for each data type ----
function getEvents() { return readData(KEYS.events, []); }
function saveEvents(list) { writeData(KEYS.events, list); }
function getUsers() { return readData(KEYS.users, []); }
function saveUsers(list) { writeData(KEYS.users, list); }
function getRegistrations() { return readData(KEYS.regs, []); }
function saveRegistrations(list) { writeData(KEYS.regs, list); }
function getCurrentUser() { return readData(KEYS.current, null); }
function setCurrentUser(user) { writeData(KEYS.current, user); }

// Log out: remove the current user and go to the login page
function logoutUser() {
  localStorage.removeItem(KEYS.current);
  window.location.href = "login.html";
}

// Returns a date string (YYYY-MM-DD) that is "days" days from today
function dateFromToday(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().split("T")[0];
}

// Saves 6 sample events the very first time the site is opened
function initSampleData() {
  if (localStorage.getItem(KEYS.events) !== null) return; // already have data
  const sample = [
    { title: "TechFest 2026", category: "fest", date: dateFromToday(5), time: "10:00", venue: "Main Auditorium", eligibility: "All students", limit: 200, description: "Annual technical fest with talks, stalls and games." },
    { title: "Web Development Workshop", category: "workshop", date: dateFromToday(8), time: "14:00", venue: "Lab 3, Block 32", eligibility: "1st and 2nd year CSE", limit: 40, description: "Hands-on workshop on HTML, CSS and JavaScript." },
    { title: "Cyber Security Seminar", category: "seminar", date: dateFromToday(12), time: "11:00", venue: "Seminar Hall A", eligibility: "All branches", limit: 100, description: "Industry expert talk on careers and threats in cyber security." },
    { title: "Hackathon: Code Sprint", category: "competition", date: dateFromToday(15), time: "09:00", venue: "Innovation Lab", eligibility: "Teams of 2-4, any year", limit: 30, description: "A 6-hour coding competition with prizes." },
    { title: "Cultural Night", category: "fest", date: dateFromToday(20), time: "18:00", venue: "Open Air Theatre", eligibility: "All students", limit: 250, description: "Music, dance and drama performances by students." },
    { title: "AI Basics Workshop", category: "workshop", date: dateFromToday(25), time: "15:00", venue: "Lab 5, Block 34", eligibility: "All branches", limit: 5, description: "Introduction to AI ideas, with live demos." }
  ];
  // give each event an id
  sample.forEach(function (e, i) { e.id = "EVT" + (i + 1); });
  saveEvents(sample);
}

// ---- Seat helpers ----
// How many registrations exist for one event
function countRegistrations(eventId) {
  return getRegistrations().filter(function (r) { return r.eventId === eventId; }).length;
}

// Seats left = limit - registrations
function seatsLeft(event) {
  return event.limit - countRegistrations(event.id);
}

// ---- Small utilities ----
// Make an id such as REG-LX2K9A4F (time based + random, so it is unique)
function generateId(prefix) {
  return prefix + "-" + Date.now().toString(36).toUpperCase().slice(-5) + Math.random().toString(36).toUpperCase().slice(2, 5);
}

// Stops user text from being treated as HTML (basic security)
function escapeHtml(text) {
  const div = document.createElement("div");
  div.textContent = text;
  return div.innerHTML;
}

// Turns 2026-12-05 into a readable date like "5 Dec 2026"
function formatDate(dateString) {
  return new Date(dateString + "T00:00:00").toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

// Page guard: sends visitors to login if they are not allowed on this page.
// role can be "student", "admin" or omitted (any logged-in user)
function requireLogin(role) {
  const user = getCurrentUser();
  if (!user || (role && user.role !== role)) {
    window.location.href = "login.html?next=" + encodeURIComponent(location.pathname.split("/").pop() + location.search);
    return null;
  }
  return user;
}

// ---- Toast notifications ----
// Shows a small message in the corner. type: "success", "error" or "warning"
function showToast(message, type) {
  let box = document.getElementById("toast-box");
  if (!box) { // create the container the first time
    box = document.createElement("div");
    box.id = "toast-box";
    document.body.appendChild(box);
  }
  const toast = document.createElement("div");
  toast.className = "toast " + (type || "success");
  toast.textContent = message;
  box.appendChild(toast);
  setTimeout(function () { toast.remove(); }, 3500); // auto-hide
}

// ---- Navbar and footer (same on every page) ----
// Builds the navbar inside <div id="navbar"></div>
function renderNavbar() {
  const user = getCurrentUser();
  let links = '<a href="index.html">Home</a><a href="events.html">Events</a>';
  if (user && user.role === "student") links += '<a href="register.html#mine">My Registrations</a>';
  if (user && user.role === "admin") links += '<a href="admin.html">Admin Dashboard</a>';
  links += user
    ? '<a href="#" id="logout-link">Logout (' + escapeHtml(user.name.split(" ")[0]) + ")</a>"
    : '<a href="login.html">Login</a>';
  document.getElementById("navbar").innerHTML =
    '<nav class="navbar"><a class="brand" href="index.html">🎓 CampusEvents</a>' +
    '<button id="menu-btn" aria-label="Menu">☰</button><div class="nav-links" id="nav-links">' + links + "</div></nav>";
  // mobile menu toggle
  document.getElementById("menu-btn").onclick = function () {
    document.getElementById("nav-links").classList.toggle("open");
  };
  const logout = document.getElementById("logout-link");
  if (logout) logout.onclick = function (e) { e.preventDefault(); logoutUser(); };
}

// Builds the footer inside <div id="footer"></div>
function renderFooter() {
  document.getElementById("footer").innerHTML =
    '<footer class="footer">© 2026 Campus Event Portal · CA1 Project · Built with HTML, CSS &amp; JavaScript</footer>';
}

// Runs on every page as soon as it loads
document.addEventListener("DOMContentLoaded", function () {
  initSampleData();
  renderNavbar();
  renderFooter();
});

// ---- Map helpers (Google Maps, no API key needed) ----
// Change this to your own campus so searches land in the right place
const CAMPUS_NAME = "Lovely Professional University, Phagwara, Punjab";

// Turns a venue name into a safe search text for the map
function mapQuery(venue) {
  return encodeURIComponent(venue + ", " + CAMPUS_NAME);
}

// Link for the small embedded map (used inside an <iframe>)
function mapEmbedUrl(venue) {
  return "https://maps.google.com/maps?q=" + mapQuery(venue) + "&z=17&output=embed";
}

// Link that opens Google Maps navigation from the user's CURRENT location (live, turn-by-turn)
function directionsUrl(venue) {
  return "https://www.google.com/maps/dir/?api=1&destination=" + mapQuery(venue) + "&travelmode=walking";
}

// Emoji shown on the banner of an event card, based on its category
function categoryIcon(category) {
  const icons = { fest: "🎉", workshop: "🛠️", seminar: "🎤", competition: "🏆" };
  return icons[category] || "📅";
}

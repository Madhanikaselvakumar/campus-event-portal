// ===================== register.js =====================
// Registration form, confirmation slip, and "My Registrations" (with cancel).

let currentEvent = null; // the event being registered for
let user = null;         // the logged-in student

// Checks every field. Returns an error message, or "" if all is fine.
function validateForm(name, regNo, email, phone) {
  if (!/^[A-Za-z ]{3,}$/.test(name)) return "Name must have letters only (at least 3).";
  if (!/^\d{8}$/.test(regNo)) return "Registration number must be exactly 8 digits.";
  if (!/^\S+@\S+\.\S+$/.test(email)) return "Enter a valid email address.";
  if (!/^[6-9]\d{9}$/.test(phone)) return "Phone must be a 10-digit Indian mobile number.";
  return "";
}

// Runs when the registration form is submitted
function handleRegister(e) {
  e.preventDefault();
  const name = document.getElementById("r-name").value.trim();
  const regNo = document.getElementById("r-reg").value.trim();
  const email = document.getElementById("r-email").value.trim().toLowerCase();
  const phone = document.getElementById("r-phone").value.trim();

  const error = validateForm(name, regNo, email, phone);
  if (error) return showToast(error, "error");

  // Block over-registration: re-check seats at the moment of submit
  if (seatsLeft(currentEvent) <= 0) return showToast("Sorry, this event is full.", "error");

  // Block duplicates: same event + same registration number (or same login)
  const duplicate = getRegistrations().some(function (r) {
    return r.eventId === currentEvent.id && (r.regNo === regNo || r.userEmail === user.email);
  });
  if (duplicate) return showToast("You are already registered for this event.", "error");

  // Save the registration
  const reg = { id: generateId("REG"), eventId: currentEvent.id, userEmail: user.email,
                name: name, regNo: regNo, email: email, phone: phone, time: new Date().toLocaleString("en-IN") };
  const all = getRegistrations();
  all.push(reg);
  saveRegistrations(all);

  showToast("Registration successful! 🎉", "success");
  const left = seatsLeft(currentEvent);
  if (left > 0 && left <= currentEvent.limit * 0.2) showToast("Hurry! Only " + left + " seats left.", "warning");

  document.getElementById("form-section").style.display = "none";
  showSlip(reg);
  renderMyRegistrations();
}

// Fills in and shows the confirmation slip
function showSlip(reg) {
  const event = getEvents().find(function (ev) { return ev.id === reg.eventId; });
  if (!event) return showToast("This event no longer exists.", "error");
  document.getElementById("slip-body").innerHTML =
    '<p class="slip-id">' + reg.id + "</p>" +
    "<h3>" + escapeHtml(event.title) + "</h3>" +
    "<p>📅 " + formatDate(event.date) + " at " + event.time + "<br>📍 " + escapeHtml(event.venue) + "</p><hr>" +
    "<p><b>Name:</b> " + escapeHtml(reg.name) + "<br><b>Reg. No:</b> " + escapeHtml(reg.regNo) +
    "<br><b>Email:</b> " + escapeHtml(reg.email) + "<br><b>Phone:</b> " + escapeHtml(reg.phone) +
    "<br><b>Registered on:</b> " + reg.time + "</p>";
  document.getElementById("slip").style.display = "block";
  document.getElementById("slip").scrollIntoView({ behavior: "smooth" });
}

// Lists this student's registrations with View and Cancel buttons
function renderMyRegistrations() {
  const mine = getRegistrations().filter(function (r) { return r.userEmail === user.email; });
  const events = getEvents();
  const box = document.getElementById("my-list");
  if (mine.length === 0) { box.innerHTML = '<p class="empty">You have no registrations yet.</p>'; return; }
  box.innerHTML = mine.map(function (r) {
    const ev = events.find(function (x) { return x.id === r.eventId; });
    return '<div class="row-card"><div><b>' + (ev ? escapeHtml(ev.title) : "(event removed)") + "</b><br>" +
      '<small>' + r.id + (ev ? " · " + formatDate(ev.date) : "") + "</small></div><div>" +
      '<button class="btn small" onclick="viewSlip(\'' + r.id + '\')">View slip</button> ' +
      '<button class="btn small danger" onclick="cancelRegistration(\'' + r.id + '\')">Cancel</button></div></div>';
  }).join("");
}

// Shows the slip of an existing registration
function viewSlip(regId) {
  const reg = getRegistrations().find(function (r) { return r.id === regId; });
  if (reg) showSlip(reg);
}

// Cancels a registration (removing it automatically frees the seat)
function cancelRegistration(regId) {
  if (!confirm("Cancel this registration?")) return;
  saveRegistrations(getRegistrations().filter(function (r) { return r.id !== regId; }));
  document.getElementById("slip").style.display = "none";
  showToast("Registration cancelled. Seat freed.", "success");
  renderMyRegistrations();
}

// Page start-up
document.addEventListener("DOMContentLoaded", function () {
  user = requireLogin("student"); // only students can use this page
  if (!user) return;

  const eventId = new URLSearchParams(location.search).get("id");
  currentEvent = getEvents().find(function (e) { return e.id === eventId; });

  if (currentEvent) { // show the form for the chosen event
    document.getElementById("form-section").style.display = "block";
    document.getElementById("event-summary").innerHTML = "<h2>" + escapeHtml(currentEvent.title) + "</h2><p>📅 " +
      formatDate(currentEvent.date) + " · ⏰ " + currentEvent.time + " · 📍 " + escapeHtml(currentEvent.venue) +
      "<br>Eligibility: " + escapeHtml(currentEvent.eligibility) + "<br><b>" + Math.max(0, seatsLeft(currentEvent)) +
      " of " + currentEvent.limit + ' seats left</b></p>' +
      '<iframe class="map" loading="lazy" title="Venue map" src="' + mapEmbedUrl(currentEvent.venue) + '"></iframe>' +
      '<a class="btn small" target="_blank" rel="noopener" href="' + directionsUrl(currentEvent.venue) + '">🧭 Start navigation</a>';
    document.getElementById("r-name").value = user.name;
    document.getElementById("r-email").value = user.email;
    document.getElementById("reg-form").addEventListener("submit", handleRegister);
  }
  document.getElementById("print-btn").onclick = function () { window.print(); };
  renderMyRegistrations();
});

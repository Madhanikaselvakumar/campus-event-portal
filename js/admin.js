// ===================== admin.js =====================
// Admin dashboard: create/edit/delete events, statistics, bar chart,
// participant list and CSV export.

// Reads the event form, checks it, then creates or updates the event
function saveEventForm(e) {
  e.preventDefault();
  const editId = document.getElementById("edit-id").value; // empty when creating
  const data = {
    title: document.getElementById("e-title").value.trim(),
    description: document.getElementById("e-desc").value.trim(),
    date: document.getElementById("e-date").value,
    time: document.getElementById("e-time").value,
    venue: document.getElementById("e-venue").value.trim(),
    category: document.getElementById("e-cat").value,
    eligibility: document.getElementById("e-elig").value.trim(),
    limit: parseInt(document.getElementById("e-limit").value, 10),
    image: document.getElementById("e-image").value.trim() // optional banner image
  };
  if (!data.title || !data.description || !data.date || !data.time || !data.venue || !data.eligibility) {
    return showToast("Please fill in every field.", "error");
  }
  if (data.image && !/^https?:\/\//.test(data.image)) return showToast("Image URL must start with http:// or https://", "error");
  if (!(data.limit >= 1)) return showToast("Seat limit must be at least 1.", "error");

  const events = getEvents();
  if (editId) {
    // cannot reduce seats below the people already registered
    if (data.limit < countRegistrations(editId)) return showToast("Limit is lower than current registrations.", "error");
    const index = events.findIndex(function (ev) { return ev.id === editId; });
    data.id = editId;
    events[index] = data;
    showToast("Event updated.", "success");
  } else {
    data.id = generateId("EVT");
    events.push(data);
    showToast("Event created.", "success");
  }
  saveEvents(events);
  resetEventForm();
  refreshAll();
}

// Puts an event's values back into the form so it can be edited
function editEvent(id) {
  const ev = getEvents().find(function (x) { return x.id === id; });
  document.getElementById("edit-id").value = ev.id;
  document.getElementById("e-title").value = ev.title;
  document.getElementById("e-desc").value = ev.description;
  document.getElementById("e-date").value = ev.date;
  document.getElementById("e-time").value = ev.time;
  document.getElementById("e-venue").value = ev.venue;
  document.getElementById("e-cat").value = ev.category;
  document.getElementById("e-elig").value = ev.eligibility;
  document.getElementById("e-limit").value = ev.limit;
  document.getElementById("e-image").value = ev.image || "";
  document.getElementById("form-title").textContent = "Edit Event";
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Clears the form and goes back to "create" mode
function resetEventForm() {
  document.getElementById("event-form").reset();
  document.getElementById("edit-id").value = "";
  document.getElementById("form-title").textContent = "Create Event";
}

// Deletes an event AND all its registrations
function deleteEvent(id) {
  if (!confirm("Delete this event and all its registrations?")) return;
  saveEvents(getEvents().filter(function (e) { return e.id !== id; }));
  saveRegistrations(getRegistrations().filter(function (r) { return r.eventId !== id; }));
  showToast("Event deleted.", "success");
  refreshAll();
}

// Shows the two summary numbers at the top
function renderStats() {
  document.getElementById("stat-events").textContent = getEvents().length;
  document.getElementById("stat-regs").textContent = getRegistrations().length;
}

// Table of events with Edit / Delete buttons
function renderEventTable() {
  const events = getEvents();
  document.getElementById("event-rows").innerHTML = events.map(function (e) {
    return "<tr><td>" + escapeHtml(e.title) + "</td><td>" + formatDate(e.date) + "</td><td>" + e.category + "</td><td>" +
      countRegistrations(e.id) + "/" + e.limit + '</td><td><button class="btn small" onclick="editEvent(\'' + e.id +
      '\')">Edit</button> <button class="btn small danger" onclick="deleteEvent(\'' + e.id + '\')">Delete</button></td></tr>';
  }).join("") || '<tr><td colspan="5">No events yet.</td></tr>';
}

// Simple bar chart made with plain CSS (width = % of seats filled)
function renderChart() {
  document.getElementById("chart").innerHTML = getEvents().map(function (e) {
    const taken = countRegistrations(e.id);
    const percent = Math.min(100, Math.round((taken / e.limit) * 100));
    return '<div class="chart-row"><span class="chart-label">' + escapeHtml(e.title) + '</span><div class="bar"><div class="bar-fill" style="width:' +
      percent + '%"></div></div><span class="chart-num">' + taken + "/" + e.limit + "</span></div>";
  }).join("") || "<p>No data.</p>";
}

// Fills the "choose event" dropdown for the participant list
function renderEventSelect() {
  const select = document.getElementById("p-event");
  const keep = select.value;
  select.innerHTML = getEvents().map(function (e) {
    return '<option value="' + e.id + '">' + escapeHtml(e.title) + "</option>";
  }).join("");
  if (keep) select.value = keep;
  renderParticipants();
}

// Participants of the selected event
function renderParticipants() {
  const id = document.getElementById("p-event").value;
  const list = getRegistrations().filter(function (r) { return r.eventId === id; });
  document.getElementById("p-rows").innerHTML = list.map(function (r) {
    return "<tr><td>" + r.id + "</td><td>" + escapeHtml(r.name) + "</td><td>" + escapeHtml(r.regNo) + "</td><td>" +
      escapeHtml(r.email) + "</td><td>" + escapeHtml(r.phone) + "</td></tr>";
  }).join("") || '<tr><td colspan="5">No participants yet.</td></tr>';
}

// Downloads the selected event's participants as a CSV file
function exportCSV() {
  const id = document.getElementById("p-event").value;
  const event = getEvents().find(function (e) { return e.id === id; });
  const list = getRegistrations().filter(function (r) { return r.eventId === id; });
  if (!event || list.length === 0) return showToast("No participants to export.", "warning");

  let csv = "Registration ID,Name,Reg No,Email,Phone,Registered On\n";
  list.forEach(function (r) {
    // wrap each value in quotes so commas inside values do not break the file
    csv += [r.id, r.name, r.regNo, r.email, r.phone, r.time].map(function (v) { return '"' + v + '"'; }).join(",") + "\n";
  });
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
  link.download = event.title.replace(/\s+/g, "_") + "_participants.csv";
  link.click();
}

// Redraws everything after any change
function refreshAll() {
  renderStats(); renderEventTable(); renderChart(); renderEventSelect();
}

// Page start-up
document.addEventListener("DOMContentLoaded", function () {
  if (!requireLogin("admin")) return; // only the admin can open this page
  document.getElementById("event-form").addEventListener("submit", saveEventForm);
  document.getElementById("cancel-edit").onclick = resetEventForm;
  document.getElementById("p-event").addEventListener("change", renderParticipants);
  document.getElementById("export-btn").onclick = exportCSV;
  refreshAll();
});

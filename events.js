// ===================== events.js =====================
// Event listing page: search, filter, sort and show cards with seat bars.

// Builds the HTML for ONE event card
function buildCard(event) {
  const taken = countRegistrations(event.id);
  const left = event.limit - taken;
  const percent = Math.min(100, Math.round((taken / event.limit) * 100));
  const isFull = left <= 0;
  const almost = !isFull && left <= event.limit * 0.2; // 20% or fewer seats left

  // progress bar colour changes as it fills up
  const barClass = isFull ? "full" : almost ? "almost" : "";
  const seatText = isFull ? "Full" : left + " of " + event.limit + " seats left";
  const button = isFull
    ? '<button class="btn" disabled>Full</button>'
    : '<a class="btn" href="register.html?id=' + event.id + '">Register</a>';

  // Banner: uses the admin's image URL if given (http/https only), else a coloured banner with an emoji
  const hasImage = event.image && /^https?:\/\//.test(event.image);
  const bannerStyle = hasImage ? ' style="background-image:url(\'' + encodeURI(event.image).replace(/'/g, "%27") + '\')"' : "";
  const directions = ' <a class="btn outline-dark small" target="_blank" rel="noopener" href="' + directionsUrl(event.venue) + '">📍 Directions</a>';

  return '<div class="card">' +
    '<div class="banner ' + event.category + '"' + bannerStyle + "><span>" + (hasImage ? "" : categoryIcon(event.category)) + "</span></div>" +
    '<span class="tag ' + event.category + '">' + event.category + "</span>" +
    (almost ? '<span class="tag warn">Almost full!</span>' : "") +
    "<h3>" + escapeHtml(event.title) + "</h3>" +
    "<p>" + escapeHtml(event.description) + "</p>" +
    '<p class="meta">📅 ' + formatDate(event.date) + " · ⏰ " + event.time + "<br>📍 " + escapeHtml(event.venue) +
    "<br>🎯 " + escapeHtml(event.eligibility) + "</p>" +
    '<div class="bar"><div class="bar-fill ' + barClass + '" style="width:' + percent + '%"></div></div>' +
    '<p class="seats">' + seatText + "</p>" + button + directions + "</div>";
}

// Reads the search/filter/sort controls and redraws the cards
function renderEvents() {
  const text = document.getElementById("search").value.toLowerCase();
  const category = document.getElementById("category").value;
  const date = document.getElementById("date").value;
  const sort = document.getElementById("sort").value;

  // 1. filter
  let list = getEvents().filter(function (e) {
    return e.title.toLowerCase().includes(text) &&
      (category === "all" || e.category === category) &&
      (date === "" || e.date === date);
  });

  // 2. sort
  list.sort(function (a, b) {
    if (sort === "date") return (a.date + a.time).localeCompare(b.date + b.time);
    if (sort === "name") return a.title.localeCompare(b.title);
    return seatsLeft(b) - seatsLeft(a); // "seats": most seats left first
  });

  // 3. show
  const grid = document.getElementById("event-grid");
  grid.innerHTML = list.length ? list.map(buildCard).join("") : '<p class="empty">No events match your search.</p>';
}

// Clears all filters
function resetFilters() {
  document.getElementById("search").value = "";
  document.getElementById("category").value = "all";
  document.getElementById("date").value = "";
  document.getElementById("sort").value = "date";
  renderEvents();
}

// Redraw whenever the user types or changes a control
document.addEventListener("DOMContentLoaded", function () {
  ["search", "category", "date", "sort"].forEach(function (id) {
    document.getElementById(id).addEventListener("input", renderEvents);
  });
  document.getElementById("reset").onclick = resetFilters;
  renderEvents();
});

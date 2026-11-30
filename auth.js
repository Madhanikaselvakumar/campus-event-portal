// ===================== auth.js =====================
// Handles student sign-up and login (students AND the admin) on login.html.

// Sign-up: checks the form, then saves a new student
function handleSignup(e) {
  e.preventDefault(); // stop the page from reloading
  const name = document.getElementById("su-name").value.trim();
  const email = document.getElementById("su-email").value.trim().toLowerCase();
  const password = document.getElementById("su-pass").value;

  if (name.length < 3) return showToast("Name must be at least 3 characters.", "error");
  if (!/^\S+@\S+\.\S+$/.test(email)) return showToast("Enter a valid email address.", "error");
  if (password.length < 6) return showToast("Password must be at least 6 characters.", "error");

  const users = getUsers();
  if (users.some(function (u) { return u.email === email; })) {
    return showToast("This email is already registered. Please log in.", "error");
  }
  users.push({ name: name, email: email, password: password, role: "student" });
  saveUsers(users);
  showToast("Account created! You can log in now.", "success");
  showForm("login"); // switch to the login form
}

// Login: admin account is checked first, then student accounts
function handleLogin(e) {
  e.preventDefault();
  const id = document.getElementById("li-id").value.trim().toLowerCase();
  const password = document.getElementById("li-pass").value;
  let user = null;

  if (id === ADMIN_ACCOUNT.username && password === ADMIN_ACCOUNT.password) {
    user = { name: ADMIN_ACCOUNT.name, email: "admin", role: "admin" };
  } else {
    const found = getUsers().find(function (u) { return u.email === id && u.password === password; });
    if (found) user = { name: found.name, email: found.email, role: "student" };
  }

  if (!user) return showToast("Wrong username/email or password.", "error");
  setCurrentUser(user);
  // go back to the page the user wanted, or to a default page
  const next = new URLSearchParams(location.search).get("next");
  window.location.href = next || (user.role === "admin" ? "admin.html" : "events.html");
}

// Shows either the "login" or the "signup" form
function showForm(which) {
  document.getElementById("login-box").style.display = which === "login" ? "block" : "none";
  document.getElementById("signup-box").style.display = which === "signup" ? "block" : "none";
}

// Connect the forms to the functions above
document.addEventListener("DOMContentLoaded", function () {
  document.getElementById("login-form").addEventListener("submit", handleLogin);
  document.getElementById("signup-form").addEventListener("submit", handleSignup);
  document.getElementById("to-signup").onclick = function (e) { e.preventDefault(); showForm("signup"); };
  document.getElementById("to-login").onclick = function (e) { e.preventDefault(); showForm("login"); };
});

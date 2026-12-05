import { getUsers, saveUsers, getCurrentUser } from "./js/modules/storage.js";

function checkLoginStatus() {
  if (getCurrentUser()) {
    window.location.replace("dashboard.html");
  }
}

checkLoginStatus();

window.addEventListener("pageshow", checkLoginStatus);
const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");

const showLogin = document.getElementById("show-login");
const showRegister = document.getElementById("show-register");

const formTitle = document.getElementById("form-title");
const formDescription = document.getElementById("form-description");

// =====================================
// 2. SWITCH BETWEEN LOGIN AND REGISTER
// =====================================

showLogin.addEventListener("click", () => {
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");

  formTitle.textContent = "Welcome Back";
  formDescription.textContent = "Sign in to access your LUPA account.";
});

showRegister.addEventListener("click", () => {
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");

  formTitle.textContent = "Create an Account";
  formDescription.textContent = "Get started with your LUPA account today.";
});

// =====================================
// 3. GET REGISTERED USERS
// =====================================

// =====================================
// 5. GENERATE ACCOUNT NUMBER
// =====================================

function generateAccountNumber() {
  const users = getUsers();

  let accountNumber;

  do {
    accountNumber = "20" + Math.floor(10000000 + Math.random() * 90000000);
  } while (users.some((user) => user.accountNumber === accountNumber));

  return accountNumber;
}

// =====================================
// 6. USER REGISTRATION
// =====================================

registerForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const fullName = document.getElementById("full-name").value.trim();

  const email = document
    .getElementById("register-email")
    .value.trim()
    .toLowerCase();

  const password = document.getElementById("register-password").value;

  const users = getUsers();

  // CHECK IF EMAIL ALREADY EXISTS

  const existingUser = users.find((user) => user.email === email);

  if (existingUser) {
    alert("An account with this email already exists.");
    return;
  }

  // VALIDATE PASSWORD

  if (password.length < 8) {
    alert("Password must be at least 8 characters.");
    return;
  }

  // CREATE NEW USER

  const newUser = {
    fullName: fullName,
    email: email,
    password: password,
    accountNumber: generateAccountNumber(),
    balance: 0,
    transactions: [],
  };

  // ADD USER TO USERS ARRAY

  users.push(newUser);

  // SAVE USERS

  saveUsers(users);

  alert("Account created successfully!");

  // CLEAR REGISTRATION FORM

  registerForm.reset();

  // SWITCH TO LOGIN FORM

  document.getElementById("login-email").value = email;

  showLogin.click();
});

// =====================================
// 7. USER LOGIN
// =====================================

loginForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const email = document
    .getElementById("login-email")
    .value.trim()
    .toLowerCase();

  const password = document.getElementById("login-password").value;

  const users = getUsers();

  // FIND REGISTERED USER

  const user = users.find(function (registeredUser) {
    return (
      registeredUser.email === email && registeredUser.password === password
    );
  });

  // CHECK LOGIN DETAILS

  if (!user) {
    alert("Invalid email or password.");
    return;
  }

  // SAVE CURRENT LOGIN SESSION

  localStorage.setItem("lupaCurrentUser", user.email);

  loginForm.reset();

  window.location.replace("dashboard.html");
});

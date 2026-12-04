const showLogin = document.getElementById("show-login");
const formTitle = document.getElementById("form-title");
const formDescription = document.getElementById("form-description");
const showRegister = document.getElementById("show-register");
const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");

// show login
showLogin.addEventListener("click", () => {
  formTitle.textContent = "Welcome Back";

  formDescription.textContent = "SIgn in to access your LUPA acount.";
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");
});

//show register
showRegister.addEventListener("click", () => {
  formTitle.textContent = "Create an account";

  formDescription.textContent = "Get started with your LUPA account today.";
  registerForm.classList.remove("hidden");
  loginForm.classList.add("hidden");
});

// Get registered user

function saveUsers(users) {
  localStorage.setItem("lupaUsers", JSON.stringify(users));
}

function getUsers() {
  return JSON.parse(localStorage.getItem("lupaUsers")) || [];
}

//create an account

function generateAccountNumber() {
  const users = getUsers();

  let accountNumber;

  do {
    accountNumber = "20" + Math.floor(10000000 + Math.random() * 90000000);
  } while (users.some((user) => user.accountNumber === accountNumber));

  return accountNumber;
}

// USER REGISTRATION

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

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const email = document
    .getElementById("login-email")
    .value.trim()
    .toLowerCase();
  const password = document.getElementById("login-password").value;

  const users = getUsers();

  // Find registered user

  const currentUser = users.find((registeredUser) => {
    return (
      registeredUser.email === email && registeredUser.password === password
    );
  });

  if (!currentUser) {
    alert("Invalid email or password.");
  } else {
    // save current login session
    localStorage.setItem("lupaCurrentUser", currentUser.email);

    alert(`Welcome back, ${currentUser.fullName} !`);

    loginForm.reset();
  }
});

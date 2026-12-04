const registerForm = document.getElementById("register-form");
const loginForm = document.getElementById("login-form");

const showLogin = document.getElementById("show-login");
const showRegister = document.getElementById("show-register");

const formTitle = document.getElementById("form-title");
const formDescription = document.getElementById("form-description");

// DASHBOARD ELEMENTS

const authContainer = document.getElementById("auth-container");
const dashboard = document.getElementById("dashboard");

const welcomeName = document.getElementById("welcome-name");
const userAvatar = document.getElementById("user-avatar");

const accountName = document.getElementById("account-name");
const accountNumber = document.getElementById("account-number");
const accountBalance = document.getElementById("account-balance");

const totalReceived = document.getElementById("total-received");
const totalTransferred = document.getElementById("total-transferred");

const toggleBalance = document.getElementById("toggle-balance");
const logoutBtn = document.getElementById("logout-btn");

// FUND ACCOUNT ELEMENTS

const fundForm = document.getElementById("fund-form");

const fundAmount = document.getElementById("fund-amount");

const fundMessage = document.getElementById("fund-message");

// TRANSFER ACCOUNT ELEMENTS

const transferForm = document.getElementById("transfer-form");

const transferAccountNumber = document.getElementById(
  "transfer-account-number",
);

const verifyAccountBtn = document.getElementById("verify-account-btn");

const recipientName = document.getElementById("recipient-name");

const transferAmount = document.getElementById("transfer-amount");

const transferMessage = document.getElementById("transfer-message");

let verifiedRecipient = null;

showLogin.addEventListener("click", () => {
  registerForm.classList.add("hidden");
  loginForm.classList.remove("hidden");

  formTitle.textContent = "welcome Back";
  formDescription.textContent = "SIgn in to access your LUPA acount.";
});

showRegister.addEventListener("click", () => {
  loginForm.classList.add("hidden");
  registerForm.classList.remove("hidden");
  formTitle.textContent = "Create an account";

  formDescription.textContent = "Get started with your LUPA account today.";
});

// GET REGISTERED USERS

function getUsers() {
  return JSON.parse(localStorage.getItem("lupaUsers")) || [];
}

// VERIFY RECIPIENT ACCOUNT

verifyAccountBtn.addEventListener("click", function () {
  const accountNumber = transferAccountNumber.value.trim();

  transferAccountNumber.addEventListener("input", function () {
    verifiedRecipient = null;
    recipientName.textContent = "";
    transferMessage.textContent = "";
  });

  // PROCESS MONEY TRANSFER

  transferForm.addEventListener("submit", function (event) {
    event.preventDefault();

    // CHECK WHETHER A RECIPIENT HAS BEEN VERIFIED
    if (!verifiedRecipient) {
      transferMessage.textContent =
        "Please verify the recipient's account first.";
      transferMessage.className = "error";
      return;
    }

    // GET TRANSFER AMOUNT
    const amount = Number(transferAmount.value);

    // VALIDATE AMOUNT
    if (!Number.isFinite(amount) || amount <= 0) {
      transferMessage.textContent = "Please enter a valid amount.";
      transferMessage.className = "error";
      return;
    }

    // GET ALL USERS
    const users = getUsers();

    // GET CURRENTLY LOGGED-IN USER
    const currentEmail = localStorage.getItem("lupaCurrentUser");

    const currentUser = users.find((user) => user.email === currentEmail);

    // FIND RECIPIENT AGAIN IN THE UPDATED USERS ARRAY
    const recipient = users.find(
      (user) => user.accountNumber === verifiedRecipient.accountNumber,
    );

    if (!currentUser || !recipient) {
      transferMessage.textContent =
        "Unable to find the sender or recipient account.";
      transferMessage.className = "error";
      return;
    }

    // PREVENT TRANSFERRING TO YOUR OWN ACCOUNT
    if (currentUser.email === recipient.email) {
      transferMessage.textContent = "You cannot transfer to your own account.";
      transferMessage.className = "error";
      return;
    }

    // CHECK AVAILABLE BALANCE
    if (Number(currentUser.balance) < amount) {
      transferMessage.textContent = "Insufficient balance.";
      transferMessage.className = "error";
      return;
    }

    // CONFIRM THE TRANSFER
    const confirmed = confirm(
      `Are you sure you want to transfer ${formatCurrency(amount)} to ${recipient.fullName}?`,
    );

    if (!confirmed) {
      return;
    }

    // UPDATE BOTH ACCOUNT BALANCES
    currentUser.balance = Number(currentUser.balance) - amount;

    recipient.balance = Number(recipient.balance) + amount;

    // CREATE A SHARED TRANSFER DATE AND ID
    const transferId = Date.now();
    const transferDate = new Date().toLocaleString();

    // CREATE SENDER TRANSACTION
    const senderTransaction = {
      id: transferId + "-sent",
      type: "Transfer",
      direction: "sent",
      amount: amount,
      date: transferDate,
      status: "Successful",
      recipientName: recipient.fullName,
      recipientAccount: recipient.accountNumber,
    };

    // CREATE RECIPIENT TRANSACTION
    const recipientTransaction = {
      id: transferId + "-received",
      type: "Transfer",
      direction: "received",
      amount: amount,
      date: transferDate,
      status: "Successful",
      senderName: currentUser.fullName,
      senderAccount: currentUser.accountNumber,
    };

    // ADD TRANSACTIONS TO BOTH USERS
    currentUser.transactions.push(senderTransaction);

    recipient.transactions.push(recipientTransaction);

    // SAVE UPDATED USERS
    saveUsers(users);

    // RESET TRANSFER FORM
    transferForm.reset();

    verifiedRecipient = null;

    recipientName.textContent = "";

    // UPDATE DASHBOARD
    showDashboard(currentUser);

    // DISPLAY SUCCESS MESSAGE
    transferMessage.textContent = `Successfully transferred ${formatCurrency(amount)} to ${recipient.fullName}.`;

    transferMessage.className = "success";
  });

  // Clear previous verification
  verifiedRecipient = null;
  recipientName.textContent = "";
  transferMessage.textContent = "";

  // Check if account number was entered
  if (!accountNumber) {
    recipientName.textContent = "Please enter an account number.";
    recipientName.className = "error";
    return;
  }

  // Get all registered users
  const users = getUsers();

  // Get the currently logged-in user
  const currentEmail = localStorage.getItem("lupaCurrentUser");

  const currentUser = users.find((user) => user.email === currentEmail);

  // Find the recipient
  const recipient = users.find((user) => user.accountNumber === accountNumber);

  // Check whether recipient exists
  if (!recipient) {
    recipientName.textContent = "Account not found.";
    recipientName.className = "error";
    return;
  }

  // Prevent transfer to own account
  if (recipient.email === currentUser.email) {
    recipientName.textContent = "You cannot transfer to your own account.";
    recipientName.className = "error";
    return;
  }

  // Save verified recipient
  verifiedRecipient = recipient;

  // Display recipient name
  recipientName.textContent = `Account Name: ${recipient.fullName}`;

  recipientName.className = "success";
});

// SAVE USERS

function saveUsers(users) {
  localStorage.setItem("lupaUsers", JSON.stringify(users));
}

// GENERATE ACCOUNT NUMBER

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

// USER LOGIN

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

  showDashboard(user);
});

// FORMAT CURRENCY

function formatCurrency(amount) {
  return new Intl.NumberFormat("en-NG", {
    style: "currency",
    currency: "NGN",
  }).format(amount);
}

// BALANCE VISIBILITY

let balanceVisible = true;

// DISPLAY DASHBOARD

function showDashboard(user) {
  authContainer.classList.add("hidden");
  dashboard.classList.remove("hidden");

  welcomeName.textContent = `Welcome back, ${user.fullName}!`;

  userAvatar.textContent = user.fullName.charAt(0).toUpperCase();

  accountName.textContent = user.fullName;

  accountNumber.textContent = user.accountNumber;

  accountBalance.textContent = balanceVisible
    ? formatCurrency(user.balance)
    : "••••••••";

  toggleBalance.textContent = balanceVisible ? "Hide balance" : "Show balance";

  // CALCULATE TOTAL RECEIVED

  const received = user.transactions
    .filter((transaction) => transaction.direction === "received")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  // CALCULATE TOTAL TRANSFERRED

  const transferred = user.transactions
    .filter((transaction) => transaction.direction === "sent")
    .reduce((total, transaction) => total + Number(transaction.amount), 0);

  totalReceived.textContent = formatCurrency(received);

  totalTransferred.textContent = formatCurrency(transferred);

  displayRecentTransactions(user);
}

// HIDE AND REVEAL BALANCE

toggleBalance.addEventListener("click", function () {
  balanceVisible = !balanceVisible;

  const currentEmail = localStorage.getItem("lupaCurrentUser");

  const users = getUsers();

  const currentUser = users.find((user) => user.email === currentEmail);

  if (currentUser) {
    showDashboard(currentUser);
  }
});

// USER LOGOUT

logoutBtn.addEventListener("click", function () {
  localStorage.removeItem("lupaCurrentUser");

  dashboard.classList.add("hidden");

  authContainer.classList.remove("hidden");

  balanceVisible = true;

  loginForm.reset();
});

// RESTORE USER SESSION

function restoreSession() {
  const currentEmail = localStorage.getItem("lupaCurrentUser");

  if (!currentEmail) {
    return;
  }

  const users = getUsers();

  const currentUser = users.find((user) => user.email === currentEmail);

  if (currentUser) {
    showDashboard(currentUser);
  } else {
    localStorage.removeItem("lupaCurrentUser");
  }
}

restoreSession();

// FUND ACCOUNT

fundForm.addEventListener("submit", function (event) {
  event.preventDefault();

  // GET FUNDING AMOUNT

  const amount = Number(fundAmount.value);

  // VALIDATE AMOUNT

  if (!Number.isFinite(amount) || amount <= 0) {
    fundMessage.textContent = "Please enter a valid amount.";

    fundMessage.className = "error";

    return;
  }

  // GET CURRENT USER

  const currentEmail = localStorage.getItem("lupaCurrentUser");

  const users = getUsers();

  const currentUser = users.find((user) => user.email === currentEmail);

  if (!currentUser) {
    fundMessage.textContent = "User account not found.";

    fundMessage.className = "error";

    return;
  }

  // UPDATE ACCOUNT BALANCE

  currentUser.balance = Number(currentUser.balance) + amount;

  // CREATE TRANSACTION RECORD

  const transaction = {
    id: Date.now(),

    type: "Deposit",

    direction: "received",

    amount: amount,

    date: new Date().toLocaleString(),

    status: "Successful",
  };

  // SAVE TRANSACTION

  currentUser.transactions.push(transaction);

  // SAVE UPDATED USER INFORMATION

  saveUsers(users);

  // RESET FORM

  fundForm.reset();

  // UPDATE DASHBOARD

  showDashboard(currentUser);

  // DISPLAY SUCCESS MESSAGE

  fundMessage.textContent = `Successfully funded your account with ${formatCurrency(amount)}.`;

  fundMessage.className = "success";
});

// DISPLAY RECENT TRANSACTIONS

function displayRecentTransactions(user) {
  const transactionsContainer = document.getElementById("recent-transactions");

  transactionsContainer.innerHTML = "";

  const recentTransactions = [...user.transactions].reverse().slice(0, 5);

  if (recentTransactions.length === 0) {
    transactionsContainer.innerHTML =
      '<p class="empty-message">No transactions yet.</p>';

    return;
  }

  recentTransactions.forEach((transaction) => {
    const transactionItem = document.createElement("div");

    transactionItem.className = "transaction-item";

    const transactionInfo = document.createElement("div");

    transactionInfo.className = "transaction-info";

    const transactionTitle = document.createElement("h3");

    transactionTitle.textContent = transaction.type;

    const transactionDate = document.createElement("p");

    transactionDate.textContent = transaction.date;

    const transactionAmount = document.createElement("h3");

    const isReceived = transaction.direction === "received";

    transactionAmount.textContent = `${isReceived ? "+" : "-"}${formatCurrency(transaction.amount)}`;

    transactionAmount.className = isReceived
      ? "received-amount"
      : "sent-amount";

    transactionInfo.append(transactionTitle, transactionDate);

    transactionItem.append(transactionInfo, transactionAmount);

    transactionsContainer.appendChild(transactionItem);
  });
}

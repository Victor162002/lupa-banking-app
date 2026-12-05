// IMPORT STORAGE FUNCTIONS
import { getCurrentUser, getUsers, saveUsers } from "./storage.js";

// CHECK IF USER IS LOGGED IN
function checkLoginStatus() {
  if (!getCurrentUser()) {
    window.location.replace("../lupa-bank.html");
    return false;
  }

  return true;
}

// CHECK IMMEDIATELY WHEN THE PAGE LOADS
if (!checkLoginStatus()) {
  throw new Error("User is not logged in.");
}

// CHECK AGAIN WHEN THE PAGE IS RESTORED FROM BROWSER HISTORY
window.addEventListener("pageshow", () => {
  checkLoginStatus();
});

// GET CURRENTLY LOGGED-IN USER
const currentUser = getCurrentUser();

// SELECT HTML ELEMENTS
const transferForm = document.getElementById("transfer-form");
const accountNumberInput = document.getElementById("transfer-account-number");
const verifyAccountBtn = document.getElementById("verify-account-btn");
const recipientName = document.getElementById("recipient-name");
const transferAmount = document.getElementById("transfer-amount");
const transferMessage = document.getElementById("transfer-message");

// VERIFY RECIPIENT ACCOUNT
let recipientUser = null;

verifyAccountBtn.addEventListener("click", () => {
  const accountNumber = accountNumberInput.value.trim();
  const users = getUsers();

  recipientUser = null;
  recipientName.textContent = "";
  transferMessage.textContent = "";

  // CHECK ACCOUNT NUMBER LENGTH
  if (!/^\d{10}$/.test(accountNumber)) {
    recipientName.textContent = "Enter a valid 10-digit account number.";
    return;
  }

  // FIND RECIPIENT
  recipientUser = users.find((user) => {
    return user.accountNumber === accountNumber;
  });

  if (!recipientUser) {
    recipientName.textContent = "Account not found.";
    return;
  }

  // PREVENT TRANSFERRING TO YOURSELF
  if (recipientUser.email === currentUser.email) {
    recipientUser = null;
    recipientName.textContent = "You cannot transfer money to yourself.";
    return;
  }

  recipientName.textContent = `Account name: ${recipientUser.fullName}`;
});

// HANDLE MONEY TRANSFER
transferForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const amount = Number(transferAmount.value);

  // VALIDATE AMOUNT
  if (!Number.isFinite(amount) || amount <= 0) {
    transferMessage.textContent = "Please enter a valid amount.";
    return;
  }

  // CHECK RECIPIENT VERIFICATION
  if (!recipientUser) {
    transferMessage.textContent = "Please verify the recipient's account.";
    return;
  }

  // GET LATEST USERS
  const users = getUsers();

  // FIND SENDER
  const senderIndex = users.findIndex((user) => {
    return user.email === currentUser.email;
  });

  // FIND RECIPIENT
  const recipientIndex = users.findIndex((user) => {
    return user.accountNumber === recipientUser.accountNumber;
  });

  if (senderIndex === -1 || recipientIndex === -1) {
    transferMessage.textContent = "Account not found.";
    return;
  }

  // CHECK AVAILABLE BALANCE
  if (Number(users[senderIndex].balance) < amount) {
    transferMessage.textContent = "Insufficient balance.";
    return;
  }

  // DEDUCT FROM SENDER
  users[senderIndex].balance = Number(users[senderIndex].balance) - amount;

  // CREDIT RECIPIENT
  users[recipientIndex].balance =
    Number(users[recipientIndex].balance) + amount;

  // CREATE SENDER TRANSACTION
  const senderTransaction = {
    id: Date.now(),
    type: "Transfer",
    direction: "sent",
    amount: amount,
    description: `Transfer to ${users[recipientIndex].fullName}`,
    date: new Date().toISOString(),
    status: "Successful",
  };

  // CREATE RECIPIENT TRANSACTION
  const recipientTransaction = {
    id: Date.now() + 1,
    type: "Transfer",
    direction: "received",
    amount: amount,
    description: `Transfer from ${users[senderIndex].fullName}`,
    date: new Date().toISOString(),
    status: "Successful",
  };

  // SAVE TRANSACTIONS
  users[senderIndex].transactions.push(senderTransaction);
  users[recipientIndex].transactions.push(recipientTransaction);

  // SAVE UPDATED USERS
  saveUsers(users);

  // DISPLAY SUCCESS MESSAGE
  transferMessage.textContent = `₦${amount.toLocaleString("en-NG")} transferred successfully!`;

  // RESET FORM
  transferForm.reset();

  // CLEAR RECIPIENT VERIFICATION
  recipientUser = null;
  recipientName.textContent = "";
});

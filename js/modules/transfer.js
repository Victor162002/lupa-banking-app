// IMPORT STORAGE FUNCTIONS
import { getCurrentUser, getUsers, saveUsers } from "./storage.js";

// SELECT HTML ELEMENTS
const transferForm = document.getElementById("transfer-form");

const accountNumberInput = document.getElementById("transfer-account-number");

const verifyAccountBtn = document.getElementById("verify-account-btn");

const recipientName = document.getElementById("recipient-name");

const transferAmount = document.getElementById("transfer-amount");

const transferMessage = document.getElementById("transfer-message");

// GET CURRENTLY LOGGED-IN USER
const currentUser = getCurrentUser();

// CHECK IF USER IS LOGGED IN
if (!currentUser) {
  window.location.href = "lupa-bank.html";
}

// VERIFY RECIPIENT ACCOUNT
let recipientUser = null;

verifyAccountBtn.addEventListener("click", () => {
  // Get the account number entered
  const accountNumber = accountNumberInput.value.trim();

  // Get all registered users
  const users = getUsers();

  // Reset previous verification
  recipientUser = null;
  recipientName.textContent = "";
  transferMessage.textContent = "";

  // Check account number length
  if (!/^\d{10}$/.test(accountNumber)) {
    recipientName.textContent = "Enter a valid 10-digit account number.";
    return;
  }

  // Find the recipient
  recipientUser = users.find((user) => {
    return user.accountNumber === accountNumber;
  });

  // Check whether recipient exists
  if (!recipientUser) {
    recipientName.textContent = "Account not found.";
    return;
  }

  // Prevent transferring to yourself
  if (recipientUser.email === currentUser.email) {
    recipientUser = null;
    recipientName.textContent = "You cannot transfer money to yourself.";
    return;
  }

  // Display recipient's name
  recipientName.textContent = `Account name: ${recipientUser.fullName}`;
});

// HANDLE MONEY TRANSFER
transferForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // Get the entered amount
  const amount = Number(transferAmount.value);

  // Validate the amount
  if (!Number.isFinite(amount) || amount <= 0) {
    transferMessage.textContent = "Please enter a valid amount.";
    return;
  }

  // Make sure an account has been verified
  if (!recipientUser) {
    transferMessage.textContent = "Please verify the recipient's account.";
    return;
  }

  // Get the latest users from LocalStorage
  const users = getUsers();

  // Find the sender
  const senderIndex = users.findIndex((user) => {
    return user.email === currentUser.email;
  });

  // Find the recipient again using the account number
  const recipientIndex = users.findIndex((user) => {
    return user.accountNumber === accountNumberInput.value.trim();
  });

  // Check whether both accounts exist
  if (senderIndex === -1 || recipientIndex === -1) {
    transferMessage.textContent = "Account not found.";
    return;
  }

  // Check available balance
  if (Number(users[senderIndex].balance) < amount) {
    transferMessage.textContent = "Insufficient balance.";
    return;
  }

  // Deduct money from sender
  users[senderIndex].balance = Number(users[senderIndex].balance) - amount;

  // Add money to recipient
  users[recipientIndex].balance =
    Number(users[recipientIndex].balance) + amount;

  // Create sender transaction
  const senderTransaction = {
    id: Date.now(),
    type: "Transfer",
    direction: "sent",
    amount: amount,
    description: `Transfer to ${users[recipientIndex].fullName}`,
    date: new Date().toISOString(),
    status: "Successful",
  };

  // Create recipient transaction
  const recipientTransaction = {
    id: Date.now() + 1,
    type: "Transfer",
    direction: "received",
    amount: amount,
    description: `Transfer from ${users[senderIndex].fullName}`,
    date: new Date().toISOString(),
    status: "Successful",
  };

  // Save transactions
  users[senderIndex].transactions.push(senderTransaction);
  users[recipientIndex].transactions.push(recipientTransaction);

  // Save updated users to LocalStorage
  saveUsers(users);

  // Display success message
  transferMessage.textContent = `₦${amount.toLocaleString("en-NG")} transferred successfully!`;

  // Reset the form
  transferForm.reset();

  // Clear previous recipient verification
  recipientUser = null;
  recipientName.textContent = "";
});

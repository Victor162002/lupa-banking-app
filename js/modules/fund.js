import { getCurrentUser, getUsers, saveUsers } from "./storage.js";
// CHECK IF A USER IS ALREADY LOGGED IN
window.addEventListener("pageshow", () => {
  if (!getCurrentUser()) {
    window.location.replace("../lupa-bank.html");
  }
});
const fundForm = document.getElementById("fund-form");
const fundAmount = document.getElementById("fund-amount");
const fundMessage = document.getElementById("fund-message");

const currentUser = getCurrentUser();

if (!currentUser) {
  window.location.href = "../../lupa-bank.html";
}

fundForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // Get the amount entered by the user
  const amount = Number(fundAmount.value);

  // Validate the amount
  if (!Number.isFinite(amount) || amount <= 0) {
    fundMessage.textContent = "Please enter a valid amount.";
    return;
  }

  // Get all registered users
  const users = getUsers();

  // Find the currently logged-in user
  const userIndex = users.findIndex((user) => {
    return user.email === currentUser.email;
  });

  // Check whether the user exists
  if (userIndex === -1) {
    fundMessage.textContent = "User account not found.";
    return;
  }

  // Update the user's balance
  users[userIndex].balance = Number(users[userIndex].balance) + amount;

  // Create a transaction record
  const transaction = {
    id: Date.now(),
    type: "Deposit",
    direction: "received",
    amount: amount,
    description: "Account funding",
    date: new Date().toISOString(),
    status: "Successful",
  };

  // Save the transaction
  users[userIndex].transactions.push(transaction);

  // Save the updated users to LocalStorage
  saveUsers(users);

  // Display success message
  fundMessage.textContent = `₦${amount.toLocaleString("en-NG")} added successfully!`;

  // Clear the form
  fundForm.reset();
});

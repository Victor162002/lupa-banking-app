// IMPORT STORAGE FUNCTIONS
import { getCurrentUser, getUsers, saveUsers } from "./storage.js";

window.addEventListener("pageshow", () => {
  if (!getCurrentUser()) {
    window.location.replace("lupa-bank.html");
  }
});

// SELECT HTML ELEMENTS
const airtimeForm = document.getElementById("airtime-form");

const networkInput = document.getElementById("network");

const phoneNumberInput = document.getElementById("phone-number");

const airtimeAmountInput = document.getElementById("airtime-amount");

const airtimeMessage = document.getElementById("airtime-message");

// GET CURRENTLY LOGGED-IN USER
const currentUser = getCurrentUser();

// CHECK IF USER IS LOGGED IN
if (!currentUser) {
  window.location.href = "lupa-bank.html";
}

// HANDLE AIRTIME FORM SUBMISSION
airtimeForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // GET FORM VALUES
  const network = networkInput.value;
  const phoneNumber = phoneNumberInput.value.trim();
  const amount = Number(airtimeAmountInput.value);

  // VALIDATE NETWORK
  if (!network) {
    airtimeMessage.textContent = "Please select a network.";
    return;
  }

  // VALIDATE PHONE NUMBER
  if (!/^\d{11}$/.test(phoneNumber)) {
    airtimeMessage.textContent = "Please enter a valid 11-digit phone number.";
    return;
  }

  // VALIDATE AMOUNT
  if (!Number.isFinite(amount) || amount < 50) {
    airtimeMessage.textContent = "Minimum airtime purchase is ₦50.";
    return;
  }

  // GET LATEST USERS FROM LOCALSTORAGE
  const users = getUsers();

  // FIND THE CURRENT USER
  const userIndex = users.findIndex((user) => {
    return user.email === currentUser.email;
  });

  // CHECK IF USER EXISTS
  if (userIndex === -1) {
    airtimeMessage.textContent = "User account not found.";
    return;
  }

  // CHECK IF USER HAS ENOUGH BALANCE
  if (Number(users[userIndex].balance) < amount) {
    airtimeMessage.textContent = "Insufficient balance.";
    return;
  }

  // DEDUCT AIRTIME AMOUNT FROM USER'S BALANCE
  users[userIndex].balance = Number(users[userIndex].balance) - amount;

  // CREATE AIRTIME TRANSACTION
  const transaction = {
    id: Date.now(),
    type: "Airtime",
    direction: "sent",
    amount: amount,
    description: `${network} airtime purchase for ${phoneNumber}`,
    date: new Date().toISOString(),
    status: "Successful",
  };

  // ADD TRANSACTION TO USER'S HISTORY
  users[userIndex].transactions.push(transaction);

  // SAVE UPDATED USERS
  saveUsers(users);

  // DISPLAY SUCCESS MESSAGE
  airtimeMessage.textContent = `₦${amount.toLocaleString("en-NG")} ${network} airtime purchased successfully for ${phoneNumber}!`;

  // RESET FORM
  airtimeForm.reset();
});

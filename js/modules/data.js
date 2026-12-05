// IMPORT STORAGE FUNCTIONS
import { getCurrentUser, getUsers, saveUsers } from "./storage.js";

// CHECK IF A USER IS ALREADY LOGGED IN
window.addEventListener("pageshow", () => {
  if (!getCurrentUser()) {
    window.location.replace("../lupa-bank.html");
  }
});
// SELECT HTML ELEMENTS
const dataForm = document.getElementById("data-form");
const networkInput = document.getElementById("data-network");
const phoneNumberInput = document.getElementById("data-phone");
const dataPlanInput = document.getElementById("data-plan");
const dataMessage = document.getElementById("data-message");

// GET CURRENTLY LOGGED-IN USER
const currentUser = getCurrentUser();

// CHECK IF USER IS LOGGED IN
if (!currentUser) {
  window.location.href = "lupa-bank.html";
}

// AVAILABLE DATA PLANS
const dataPlans = {
  MTN: [
    { name: "500MB", price: 150 },
    { name: "1GB", price: 300 },
    { name: "2GB", price: 600 },
    { name: "5GB", price: 1500 },
  ],

  Airtel: [
    { name: "500MB", price: 150 },
    { name: "1GB", price: 300 },
    { name: "2GB", price: 600 },
    { name: "5GB", price: 1500 },
  ],

  Glo: [
    { name: "500MB", price: 100 },
    { name: "1GB", price: 250 },
    { name: "2GB", price: 500 },
    { name: "5GB", price: 1250 },
  ],

  "9mobile": [
    { name: "500MB", price: 150 },
    { name: "1GB", price: 300 },
    { name: "2GB", price: 600 },
    { name: "5GB", price: 1500 },
  ],
};

// DISPLAY DATA PLANS BASED ON SELECTED NETWORK
networkInput.addEventListener("change", () => {
  const selectedNetwork = networkInput.value;

  // CLEAR PREVIOUS DATA PLANS
  dataPlanInput.innerHTML = `
    <option value="">Choose Data Plan</option>
  `;

  // CHECK IF A NETWORK IS SELECTED
  if (!selectedNetwork) {
    return;
  }

  // GET PLANS FOR THE SELECTED NETWORK
  const selectedPlans = dataPlans[selectedNetwork];

  // DISPLAY AVAILABLE DATA PLANS
  selectedPlans.forEach((plan) => {
    const option = document.createElement("option");

    option.value = plan.price;

    option.textContent = `${plan.name} - ₦${plan.price}`;

    dataPlanInput.appendChild(option);
  });
});

// HANDLE DATA PURCHASE FORM SUBMISSION
dataForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // GET FORM VALUES
  const network = networkInput.value;
  const phoneNumber = phoneNumberInput.value.trim();
  const amount = Number(dataPlanInput.value);

  // VALIDATE NETWORK
  if (!network) {
    dataMessage.textContent = "Please select a network.";
    return;
  }

  // VALIDATE PHONE NUMBER
  if (!/^\d{11}$/.test(phoneNumber)) {
    dataMessage.textContent = "Please enter a valid 11-digit phone number.";
    return;
  }

  // VALIDATE DATA PLAN
  if (!Number.isFinite(amount) || amount <= 0) {
    dataMessage.textContent = "Please select a valid data plan.";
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
    dataMessage.textContent = "User account not found.";
    return;
  }

  // CHECK IF USER HAS ENOUGH BALANCE
  if (Number(users[userIndex].balance) < amount) {
    dataMessage.textContent = "Insufficient balance.";
    return;
  }

  // DEDUCT DATA PLAN AMOUNT FROM USER'S BALANCE
  users[userIndex].balance = Number(users[userIndex].balance) - amount;

  // CREATE DATA PURCHASE TRANSACTION
  const transaction = {
    id: Date.now(),
    type: "Data",
    direction: "sent",
    amount: amount,
    description: `${network} data purchase for ${phoneNumber}`,
    date: new Date().toISOString(),
    status: "Successful",
  };

  // ADD TRANSACTION TO USER'S HISTORY
  users[userIndex].transactions.push(transaction);

  // SAVE UPDATED USERS TO LOCALSTORAGE
  saveUsers(users);

  // DISPLAY SUCCESS MESSAGE
  dataMessage.textContent = `₦${amount.toLocaleString("en-NG")} ${network} data purchased successfully for ${phoneNumber}!`;

  // RESET FORM
  dataForm.reset();
});

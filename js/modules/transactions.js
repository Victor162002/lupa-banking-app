import { getCurrentUser } from "./storage.js";

window.addEventListener("pageshow", () => {
  if (!getCurrentUser()) {
    window.location.replace("../lupa-bank.html");
  }
});

const transactionsList = document.getElementById("transactions-list");

// GET CURRENTLY LOGGED-IN USER
const currentUser = getCurrentUser();

// CHECK IF USER IS LOGGED IN
if (!currentUser) {
  window.location.href = "lupa-bank.html";
}

// GET THE USER'S TRANSACTIONS
const transactions = currentUser.transactions || [];

function displayTransactions() {
  // CHECK IF THE USER HAS ANY TRANSACTIONS
  if (transactions.length === 0) {
    transactionsList.innerHTML = `
    <p class="empty-message">No transactions yet.</p>
  `;
  } else {
    const allTransactions = transactions.slice().reverse();

    transactionsList.innerHTML = allTransactions
      .map((transaction) => {
        const sign = transaction.direction === "received" ? "+" : "-";
        return `
    <div class="transaction-item">
      <div class="transaction-details">
        <h4>${transaction.type}</h4>
        <p>${transaction.description}</p>
        <small>${new Date(transaction.date).toLocaleString()}</small>
      </div>
    </div>

    <div class="transaction-amount">
  <h4>${sign}₦${Number(transaction.amount).toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}</h4>
  <small>${transaction.status}</small>
</div>
  `;
      })
      .join("");
  }
}
displayTransactions();

// IMPORT STORAGE FUNCTION
import { getCurrentUser } from "./modules/storage.js";

const currentUser = getCurrentUser();

// RECHECK LOGIN STATUS WHEN THE PAGE IS RESTORED
window.addEventListener("pageshow", () => {
  if (!getCurrentUser()) {
    window.location.replace("../lupa-bank.html");
  }
});

// CONTROL BALANCE VISIBILITY
let balanceVisible = true;

/* =====================================
   2. CHECK IF A USER IS LOGGED IN
===================================== */

if (!currentUser) {
  window.location.href = "lupa-bank.html";
} else {
  // SELECT HTML ELEMENTS
  const welcomeName = document.getElementById("welcome-name");
  const userAvatar = document.getElementById("user-avatar");

  const accountName = document.getElementById("account-name");
  const accountNumber = document.getElementById("account-number");

  const accountBalance = document.getElementById("account-balance");
  const toggleBalance = document.getElementById("toggle-balance");

  const totalReceivedElement = document.getElementById("total-received");
  const totalTransferredElement = document.getElementById("total-transferred");

  const recentTransactions = document.getElementById("recent-transactions");

  const logoutBtn = document.getElementById("logout-btn");

  /* =====================================
     3. DISPLAY USER INFORMATION
  ===================================== */

  welcomeName.textContent = `Welcome back, ${currentUser.fullName}!`;

  userAvatar.textContent = currentUser.fullName.charAt(0).toUpperCase();

  accountName.textContent = currentUser.fullName;

  accountNumber.textContent = currentUser.accountNumber;

  /* =====================================
     4. DISPLAY ACCOUNT BALANCE
  ===================================== */

  accountBalance.textContent = `₦${Number(currentUser.balance).toLocaleString(
    "en-NG",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )}`;

  /* =====================================
     5. HIDE AND REVEAL BALANCE
  ===================================== */

  toggleBalance.addEventListener("click", () => {
    balanceVisible = !balanceVisible;

    if (balanceVisible) {
      accountBalance.textContent = `₦${Number(
        currentUser.balance,
      ).toLocaleString("en-NG", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })}`;

      toggleBalance.textContent = "Hide Balance";
    } else {
      accountBalance.textContent = "••••••";

      toggleBalance.textContent = "Show Balance";
    }
  });

  /* =====================================
     6. GET USER TRANSACTIONS
  ===================================== */

  const transactions = currentUser.transactions || [];

  /* =====================================
     7. CALCULATE TOTAL RECEIVED
  ===================================== */

  const receivedTransactions = transactions.filter((transaction) => {
    return transaction.direction === "received";
  });

  const totalReceived = receivedTransactions.reduce((total, transaction) => {
    return total + Number(transaction.amount);
  }, 0);

  /* =====================================
     8. CALCULATE TOTAL TRANSFERRED
  ===================================== */

  const sentTransactions = transactions.filter((transaction) => {
    return transaction.direction === "sent";
  });

  const totalTransferred = sentTransactions.reduce((total, transaction) => {
    return total + Number(transaction.amount);
  }, 0);

  /* =====================================
     9. DISPLAY TRANSACTION TOTALS
  ===================================== */

  totalReceivedElement.textContent = `₦${totalReceived.toLocaleString("en-NG", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;

  totalTransferredElement.textContent = `₦${totalTransferred.toLocaleString(
    "en-NG",
    {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    },
  )}`;

  /* =====================================
     10. DISPLAY RECENT TRANSACTIONS
  ===================================== */

  function displayRecentTransactions() {
    if (transactions.length === 0) {
      recentTransactions.innerHTML = `
        <p class="empty-message">No transactions yet.</p>
      `;

      return;
    }

    const recentTransactionsList = transactions.slice(-5).reverse();

    recentTransactions.innerHTML = recentTransactionsList
      .map((transaction) => {
        return `
          <div class="transaction-item">

            <div class="transaction-details">
              <h4>${transaction.type}</h4>
              <p>${transaction.description}</p>
              <small>${new Date(transaction.date).toLocaleString()}</small>
            </div>

            <div class="transaction-amount">
              <h4>₦${Number(transaction.amount).toLocaleString("en-NG")}</h4>
              <small>${transaction.status}</small>
            </div>

          </div>
        `;
      })
      .join("");
  }

  displayRecentTransactions();

  /* =====================================
     11. LOGOUT FUNCTIONALITY
  ===================================== */

  logoutBtn.addEventListener("click", () => {
    localStorage.removeItem("lupaCurrentUser");

    window.location.replace("lupa-bank.html");
  });
}

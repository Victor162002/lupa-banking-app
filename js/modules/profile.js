// IMPORT STORAGE FUNCTIONS
import { getCurrentUser, getUsers, saveUsers } from "./storage.js";

// SELECT PROFILE INFORMATION ELEMENTS
const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const profileAccountNumber = document.getElementById("profile-account-number");

const updateNameForm = document.getElementById("update-name-form");
const newNameInput = document.getElementById("new-name");
const nameMessage = document.getElementById("name-message");

// SELECT CHANGE PASSWORD FORM ELEMENTS
const changePasswordForm = document.getElementById("change-password-form");
const currentPasswordInput = document.getElementById("current-password");
const newPasswordInput = document.getElementById("new-password");
const confirmPasswordInput = document.getElementById("confirm-password");
const passwordMessage = document.getElementById("password-message");

// GET THE CURRENTLY LOGGED-IN USER
const currentUser = getCurrentUser();

// CHECK IF A USER IS LOGGED IN
if (!currentUser) {
  window.location.href = "lupa-bank.html";
}

// DISPLAY USER INFORMATION
profileName.textContent = currentUser.fullName;

profileEmail.textContent = currentUser.email;

profileAccountNumber.textContent = currentUser.accountNumber;

// HANDLE NAME UPDATE
updateNameForm.addEventListener("submit", (event) => {
  event.preventDefault();

  // GET THE NEW NAME
  const newName = newNameInput.value.trim();
});

const newName = newNameInput.value.trim();

// IMPORT STORAGE FUNCTIONS
import { getCurrentUser, getUsers, saveUsers } from "./storage.js";

// CHECK IF A USER IS ALREADY LOGGED IN
window.addEventListener("pageshow", () => {
  if (!getCurrentUser()) {
    window.location.replace("../lupa-bank.html");
  }
});
// SELECT PROFILE INFORMATION ELEMENTS
const profileName = document.getElementById("profile-name");
const profileEmail = document.getElementById("profile-email");
const profileAccountNumber = document.getElementById("profile-account-number");

// SELECT UPDATE NAME FORM ELEMENTS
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
} else {
  // DISPLAY USER INFORMATION
  profileName.textContent = currentUser.fullName;
  profileEmail.textContent = currentUser.email;
  profileAccountNumber.textContent = currentUser.accountNumber;

  // HANDLE NAME UPDATE
  updateNameForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const newName = newNameInput.value.trim();

    if (newName === "") {
      nameMessage.textContent = "Please enter your name.";
      return;
    }

    const users = getUsers();

    const userIndex = users.findIndex((user) => {
      return user.email === currentUser.email;
    });

    if (userIndex === -1) {
      nameMessage.textContent = "User account not found.";
      return;
    }

    users[userIndex].fullName = newName;

    saveUsers(users);

    profileName.textContent = newName;
    currentUser.fullName = newName;

    nameMessage.textContent = "Your name has been updated successfully!";

    updateNameForm.reset();
  });

  // HANDLE PASSWORD CHANGE
  changePasswordForm.addEventListener("submit", (event) => {
    event.preventDefault();

    const currentPassword = currentPasswordInput.value;
    const newPassword = newPasswordInput.value;
    const confirmPassword = confirmPasswordInput.value;

    // CHECK CURRENT PASSWORD
    if (currentPassword !== currentUser.password) {
      passwordMessage.textContent = "Current password is incorrect.";
      return;
    }

    // CHECK NEW PASSWORD LENGTH
    if (newPassword.length < 6) {
      passwordMessage.textContent =
        "New password must contain at least 6 characters.";
      return;
    }

    // CHECK IF NEW PASSWORDS MATCH
    if (newPassword !== confirmPassword) {
      passwordMessage.textContent = "New passwords do not match.";
      return;
    }

    // PREVENT USING THE SAME PASSWORD
    if (newPassword === currentPassword) {
      passwordMessage.textContent =
        "Your new password must be different from the current password.";
      return;
    }

    // GET ALL REGISTERED USERS
    const users = getUsers();

    const userIndex = users.findIndex((user) => {
      return user.email === currentUser.email;
    });

    if (userIndex === -1) {
      passwordMessage.textContent = "User account not found.";
      return;
    }

    // SAVE NEW PASSWORD
    users[userIndex].password = newPassword;

    saveUsers(users);

    currentUser.password = newPassword;

    passwordMessage.textContent =
      "Your password has been changed successfully!";

    changePasswordForm.reset();
  });
}

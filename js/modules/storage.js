// =====================================
// 1. GET REGISTERED USERS
// =====================================

export function getUsers() {
  return JSON.parse(localStorage.getItem("lupaUsers")) || [];
}

// =====================================
// 2. SAVE REGISTERED USERS
// =====================================

export function saveUsers(users) {
  localStorage.setItem("lupaUsers", JSON.stringify(users));
}

// =====================================
// 3. GET CURRENTLY LOGGED-IN USER
// =====================================

export function getCurrentUser() {
  const currentEmail = localStorage.getItem("lupaCurrentUser");

  const users = getUsers();

  const currentUser = users.find((user) => user.email === currentEmail);

  return currentUser;
}

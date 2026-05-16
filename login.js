const userStoreKey = "phulpankharu-user";
const usersStoreKey = "phulpankharu-users";

const userLoginForm = document.querySelector("#userLoginForm");
const userLoginMessage = document.querySelector("#userLoginMessage");
const userLogout = document.querySelector("#userLogout");

function loadUser() {
  const savedUser = JSON.parse(localStorage.getItem(userStoreKey) || "null");
  userLogout.hidden = !savedUser;
  if (!savedUser) return;

  userLoginForm.elements.name.value = savedUser.name || "";
  userLoginForm.elements.phone.value = savedUser.phone || "";
  userLoginForm.elements.address.value = savedUser.address || "";
  userLoginMessage.textContent = `Logged in as ${savedUser.name}.`;
}

userLoginForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = new FormData(userLoginForm);
  const user = {
    name: data.get("name"),
    phone: data.get("phone"),
    address: data.get("address"),
    savedAt: new Date().toISOString()
  };

  localStorage.setItem(userStoreKey, JSON.stringify(user));
  const users = JSON.parse(localStorage.getItem(usersStoreKey) || "[]");
  const existingIndex = users.findIndex((item) => item.phone === user.phone);
  if (existingIndex >= 0) {
    users[existingIndex] = user;
  } else {
    users.unshift(user);
  }
  localStorage.setItem(usersStoreKey, JSON.stringify(users));
  userLogout.hidden = false;
  userLoginMessage.textContent = "Login details saved. You can continue shopping.";
});

userLogout.addEventListener("click", () => {
  localStorage.removeItem(userStoreKey);
  userLoginForm.reset();
  userLogout.hidden = true;
  userLoginMessage.textContent = "Logged out.";
});

loadUser();

// ================== FIREBASE SETUP ================== //
import { initializeApp } from "https://www.gstatic.com/firebasejs/11.0.1/firebase-app.js";
import { 
  getAuth, 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  signOut, 
  onAuthStateChanged, 
  updateProfile 
} from "https://www.gstatic.com/firebasejs/11.0.1/firebase-auth.js";

// 🔹 Paste your Firebase config here
const firebaseConfig = {
  apiKey: "AIza...yourKey",
  authDomain: "myshop-web.firebaseapp.com",
  projectId: "myshop-web",
  storageBucket: "myshop-web.appspot.com",
  messagingSenderId: "1234567890",
  appId: "1:1234567890:web:abcd1234"
};

// 🔹 Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);


// ================== HELPERS ================== //
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}
function isValidPassword(password) {
  return password.length >= 6;
}


// ================== SWITCH FORMS ================== //
document.getElementById("show-signup").addEventListener("click", () => {
  document.getElementById("login-form").style.display = "none";
  document.getElementById("signup-form").style.display = "block";
});
document.getElementById("show-login").addEventListener("click", () => {
  document.getElementById("signup-form").style.display = "none";
  document.getElementById("login-form").style.display = "block";
});


// ================== SIGNUP ================== //
document.getElementById("signup-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const name = document.getElementById("signup-name").value.trim();
  const email = document.getElementById("signup-email").value.trim();
  const password = document.getElementById("signup-password").value;
  const confirm = document.getElementById("signup-confirm").value;
  const errorEl = document.getElementById("signup-error");

  errorEl.textContent = "";

  if (!isValidEmail(email)) {
    errorEl.textContent = "Invalid email format.";
    return;
  }
  if (!isValidPassword(password)) {
    errorEl.textContent = "Password must be at least 6 characters.";
    return;
  }
  if (password !== confirm) {
    errorEl.textContent = "Passwords do not match.";
    return;
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(userCredential.user, { displayName: name });

    alert("Signup successful!");
    window.location.href = "index.html";
  } catch (error) {
    errorEl.textContent = error.message;
  }
});


// ================== LOGIN ================== //
document.getElementById("login-form").addEventListener("submit", async (e) => {
  e.preventDefault();

  const email = document.getElementById("login-email").value.trim();
  const password = document.getElementById("login-password").value;
  const errorEl = document.getElementById("login-error");

  errorEl.textContent = "";

  try {
    await signInWithEmailAndPassword(auth, email, password);
    alert("Login successful!");
    window.location.href = "index.html";
  } catch (error) {
    errorEl.textContent = "Invalid email or password.";
  }
});


// ================== SESSION LISTENER ================== //
onAuthStateChanged(auth, (user) => {
  if (user) {
    console.log("✅ Logged in:", user.displayName || user.email);
  } else {
    console.log("🚪 Logged out");
  }
});

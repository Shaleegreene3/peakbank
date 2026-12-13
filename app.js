// Firebase — balances sync across all phones
const firebaseConfig = {
  apiKey: "AIzaSyBAc9mJ9cQX9yANGn_Y0LonkMb9-sjjxbs",
  authDomain: "peakbank-b02ae.firebaseapp.com",
  databaseURL: "https://peakbank-b02ae-default-rtdb.firebaseio.com",
  projectId: "peakbank-b02ae",
  storageBucket: "peakbank-b02ae.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abcdef"
};

// NOTE: Full app.js is large. The complete version with all features
// (login, dashboard, transfers, Zelle, bill pay, deposit, dark mode, etc.)
// is available in the peakbank-updated.zip on Google Drive.
//
// Please replace this file with the full app.js from the ZIP for complete functionality.

console.log("Peak Bank app.js loaded - replace with full version from Drive ZIP for all features");

// Minimal stubs so the simplified index.html works
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => s.classList.remove('active'));
  const el = document.getElementById(id + '-screen') || document.getElementById(id);
  if (el) el.classList.add('active');
  // Update nav active state
  document.querySelectorAll('.nav-btn').forEach(b => {
    b.classList.toggle('active', b.dataset.screen === id);
    if (b.dataset.screen === id) b.setAttribute('aria-current', 'page');
    else b.removeAttribute('aria-current');
  });
}

function login() {
  showScreen('home');
  const nav = document.getElementById('bottom-nav');
  if (nav) nav.classList.remove('hidden');
}

function adminLogin() {
  login();
}

function showToast(msg) {
  const t = document.getElementById('toast');
  if (t) {
    t.textContent = msg;
    t.classList.remove('hidden');
    setTimeout(() => t.classList.add('hidden'), 2500);
  } else {
    alert(msg);
  }
}

function renderDashboard() {}
function confirmPhoneCode() { showScreen('home'); }
function resendPhoneCode() { showToast('Code resent'); }
function sendDemoMoney() { showToast('Funds sent'); }

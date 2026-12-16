// Top right button on every page: "Sign up / Log in", or "Sign out" for someone who is signed in.
// tips.html (assets/account.js) does the real login and sets cl_member; this only shows it.
function showLogin() {
  let member = false;
  try { member = !!(localStorage.getItem('cl_member') || sessionStorage.getItem('cl_member')); } catch {}
  const a = document.querySelector('.login');
  a.textContent = member ? 'Sign out' : 'Sign up / Log in';
  a.href = member ? 'tips.html#logout' : 'tips.html#join';
}
showLogin();
addEventListener('storage', showLogin);  // logged in or out in another tab
addEventListener('pageshow', showLogin); // came here with the Back button

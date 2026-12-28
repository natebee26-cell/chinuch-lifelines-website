// Membership-card pop-up (main page): name, email and password make the free account
// right here, without going to the Tips page. Same Firebase project and the same steps
// as assets/account.js, which still does log in, log out and "forgot password" on tips.html.
// These values are public by design.
const CONFIG = {
  apiKey: 'AIzaSyAJbTu8y500GjsH7c27hPDLAEOwVv6HNFg',
  authDomain: 'membership-login-for-website.firebaseapp.com',
  projectId: 'membership-login-for-website',
  appId: '1:174275655274:web:3e89f915eaa026b5b7fc13',
};
const SDK = 'https://www.gstatic.com/firebasejs/12.9.0/';
const LIST = '263077390663059'; // the free email list in Jotform (the daily tip people)
const ERRORS = {
  'auth/email-already-in-use': 'This email already has a membership. Please log in instead.',
  'auth/invalid-email': "That email doesn't look right. Please check it.",
  'auth/weak-password': 'Please choose a longer password, at least 8 characters.',
  'auth/password-does-not-meet-requirements': 'Please choose a longer password, at least 8 characters.',
  'auth/too-many-requests': 'Too many tries. Please wait a few minutes and try again.',
  'auth/network-request-failed': "We couldn't connect. Please check your internet and try again.",
};

const pop = document.getElementById('join'), form = document.getElementById('join-form');
const note = document.getElementById('join-note'), cardName = document.getElementById('pass-name');
const say = (text) => { note.textContent = text; note.hidden = !text; };
const isMember = () => { try { return !!(localStorage.getItem('cl_member') || sessionStorage.getItem('cl_member')); } catch { return false; } };

// The login code is fetched when the card first opens, so the page itself stays light.
let ready;
const load = () => ready ||= (async () => {
  const app = await import(SDK + 'firebase-app.js'), fb = await import(SDK + 'firebase-auth.js');
  return { fb, auth: fb.getAuth(app.initializeApp(CONFIG)) };
})().catch((err) => { ready = null; throw err; });

// Members don't need "Unlock": their buttons take them straight to the tips.
function buttons() {
  if (!isMember()) return;
  document.querySelectorAll('a[href="#join"]').forEach((a) => { a.href = 'tips.html'; (a.querySelector('.label') || a).textContent = 'Watch all the tips'; }); // the tip card keeps its picture
}

function open() {
  if (isMember()) { location.href = 'tips.html'; return; }
  pop.showModal();
  form.fullname.focus();
  load().catch(() => {});
}

// The card shows their name as they type it.
form.fullname.addEventListener('input', () => { cardName.textContent = form.fullname.value.trim() || 'Your name here'; });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const button = form.querySelector('button'), label = button.textContent;
  const name = form.fullname.value.trim(), email = form.email.value.trim();
  say(''); button.disabled = true; button.textContent = 'One moment…';
  try {
    const { fb, auth } = await load();
    await fb.setPersistence(auth, fb.browserLocalPersistence);
    const { user } = await fb.createUserWithEmailAndPassword(auth, email, form.password.value);
    await fb.updateProfile(user, { displayName: name }).catch(() => {});
    // Adds them to the daily tip list. The membership works even if this fails.
    fetch('https://submit.jotform.com/submit/' + LIST + '/', { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ formID: LIST, q3_email: email }) }).catch(() => {});
    try { localStorage.setItem('cl_member', '1'); } catch {}
    window.trackMember?.(user.uid); // visit count for the dashboard (assets/track.js)
    window.showLogin?.(); // top button becomes "Sign out" (assets/login.js)
    buttons();
    form.reset();
    // "Congratulations" + join the WhatsApp tips group (assets/whatsapp.js); it closes this card
    if (window.whatsAppPop) window.whatsAppPop('membership'); else location.href = 'tips.html';
  } catch (err) {
    say(ERRORS[err.code] || "The sign-up isn't available right now. Please try again soon.");
  }
  button.disabled = false; button.textContent = label;
});

document.addEventListener('click', (e) => {
  if (e.target.closest('a[href="#join"]')) { e.preventDefault(); open(); }
});
pop.addEventListener('click', (e) => { if (e.target === pop) pop.close(); });
pop.querySelector('.x').onclick = () => pop.close();
buttons();
if (/^#(join|signup)$/.test(location.hash)) open(); // #signup: links to the old email-list pop-up

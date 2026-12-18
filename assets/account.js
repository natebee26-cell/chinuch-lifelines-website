// Tips login: accounts (name, email, password) are kept in Firebase, only for signing in.
// The tips themselves stay on this site, in assets/tips/. These values are public by design.
const CONFIG = {
  apiKey: 'AIzaSyAJbTu8y500GjsH7c27hPDLAEOwVv6HNFg',
  authDomain: 'membership-login-for-website.firebaseapp.com',
  projectId: 'membership-login-for-website',
  appId: '1:174275655274:web:3e89f915eaa026b5b7fc13',
};
const SDK = 'https://www.gstatic.com/firebasejs/12.9.0/';
const LIST = '263077390663059'; // the free members list in Jotform (Basic members = the daily tip people)

const $ = (id) => document.getElementById(id);
const box = $('account'), form = $('account-form'), note = $('account-note');
const grid = $('tips-grid'), list = $('tips-list');
let mode = 'join', auth, fb, joining = false, remember;

const WORDS = {
  join: ['Become a free <em>member</em>', "Free membership: watch all the video tips, and get Rabbi Brezak's daily tip by email.", 'Create my free membership'],
  login: ['Welcome <em>back</em>', 'Log in to watch all the tips.', 'Log in'],
  reset: ['Forgot your <em>password?</em>', "Enter your email and we'll send you a link to choose a new one.", 'Send me the link'],
};
const ERRORS = {
  'auth/email-already-in-use': 'This email already has an account. Please log in instead.',
  'auth/invalid-email': "That email doesn't look right. Please check it.",
  'auth/weak-password': 'Please choose a longer password, at least 8 characters.',
  'auth/password-does-not-meet-requirements': 'Please choose a longer password, at least 8 characters.',
  'auth/invalid-credential': "The email or password isn't right. Please try again.",
  'auth/user-disabled': 'This account is closed. Please contact us.',
  'auth/too-many-requests': 'Too many tries. Please wait a few minutes and try again.',
  'auth/network-request-failed': "We couldn't connect. Please check your internet and try again.",
};
const say = (text, bad) => { note.textContent = text; note.hidden = !text; note.classList.toggle('bad', !!bad); };

function show(next) {
  mode = next;
  const [title, lead, button] = WORDS[mode];
  $('account-title').innerHTML = title;
  $('account-lead').textContent = lead;
  form.querySelector('button').textContent = button;
  $('row-name').hidden = form.fullname.disabled = mode !== 'join';
  $('row-password').hidden = form.password.disabled = mode === 'reset';
  form.password.autocomplete = mode === 'join' ? 'new-password' : 'current-password';
  form.password.minLength = mode === 'join' ? 8 : 0;
  $('password-hint').hidden = mode !== 'join';
  $('row-remember').hidden = mode === 'reset';
  box.querySelectorAll('[data-mode]').forEach((b) => { b.hidden = b.dataset.mode === mode || (b.dataset.mode === 'reset' && mode === 'join'); });
  say('');
}

// Visitors see each tip's picture and title with a lock; members get the real players.
function draw(member) {
  const tips = list.content.cloneNode(true);
  if (!member) tips.querySelectorAll('.tip').forEach((tip) => {
    const video = tip.querySelector('video'), b = document.createElement('button');
    b.type = 'button'; b.className = 'locked';
    b.setAttribute('aria-label', 'Members only. Join free to watch: ' + tip.querySelector('h2').textContent);
    const img = new Image(); img.src = video.getAttribute('poster'); img.alt = '';
    b.append(img);
    b.onclick = () => { box.scrollIntoView(); form.elements[mode === 'join' ? 'fullname' : 'email'].focus({ preventScroll: true }); };
    video.replaceWith(b);
    tip.querySelector('.share')?.remove(); // sharing is for members
  });
  grid.classList.toggle('visitors', !member); // shows the Members only stamp
  grid.replaceChildren(tips);
}

function state(user) {
  if (joining) return; // the name is still being saved
  box.hidden = !!user;
  $('member').hidden = !user;
  if (user) $('member-name').textContent = user.displayName ? 'Welcome, ' + user.displayName + '!' : 'Welcome!';
  // Tells every page to show "Sign out" instead of "Sign up / Log in" (assets/login.js)
  try {
    const short = remember === undefined ? sessionStorage.getItem('cl_member') : !remember;
    localStorage.removeItem('cl_member'); sessionStorage.removeItem('cl_member');
    if (user) (short ? sessionStorage : localStorage).setItem('cl_member', '1');
  } catch {}
  showLogin();
  draw(!!user);
}

async function submit(e) {
  e.preventDefault();
  const button = form.querySelector('button'), label = button.textContent;
  const email = form.email.value.trim(), password = form.password.value;
  if (!auth) return say("The login isn't available right now. Please try again soon.", true);
  say(''); button.disabled = true; button.textContent = 'One moment…';
  try {
    if (mode !== 'reset') {
      // Without "Remember me" the login ends when the browser tab is closed.
      remember = form.remember.checked;
      await fb.setPersistence(auth, remember ? fb.browserLocalPersistence : fb.browserSessionPersistence);
    }
    if (mode === 'join') {
      joining = true;
      const { user } = await fb.createUserWithEmailAndPassword(auth, email, password);
      await fb.updateProfile(user, { displayName: form.fullname.value.trim() }).catch(() => {});
      joining = false;
      // Adds them to the daily tip list. The account works even if this fails.
      fetch('https://submit.jotform.com/submit/' + LIST + '/', { method: 'POST', mode: 'no-cors', body: new URLSearchParams({ formID: LIST, q3_email: email }) }).catch(() => {});
      state(user);
      // "Congratulations" + join the WhatsApp tips group pop-up (assets/whatsapp.js)
      window.whatsAppPop?.('membership');
    } else if (mode === 'login') {
      await fb.signInWithEmailAndPassword(auth, email, password);
    } else {
      await fb.sendPasswordResetEmail(auth, email);
      say('If this email has an account, a link is on its way. Please check your spam folder too.');
    }
    form.password.value = '';
  } catch (err) {
    joining = false;
    say(ERRORS[err.code] || 'Something went wrong. Please try again.', true);
  }
  button.disabled = false;
  if (button.textContent === 'One moment…') button.textContent = label;
}

show(location.hash === '#login' ? 'login' : 'join');
draw(false);
box.querySelectorAll('[data-mode]').forEach((b) => { b.onclick = () => show(b.dataset.mode); });
addEventListener('hashchange', () => { if (/^#(login|join)$/.test(location.hash)) { show(location.hash.slice(1)); box.scrollIntoView(); } });
form.addEventListener('submit', submit);
const logout = async () => { await fb.signOut(auth); show('login'); say("You're signed out."); };
document.querySelector('.login').onclick = (e) => {
  e.preventDefault();
  if (auth && auth.currentUser) return logout();
  show('join'); box.scrollIntoView();
};

try {
  const app = await import(SDK + 'firebase-app.js');
  fb = await import(SDK + 'firebase-auth.js');
  auth = fb.getAuth(app.initializeApp(CONFIG));
  // "Sign out" on the other pages comes here as tips.html#logout
  if (location.hash === '#logout') {
    history.replaceState(null, '', '#login');
    await auth.authStateReady();
    await logout();
  }
  fb.onAuthStateChanged(auth, state);
} catch (err) { console.warn(err); }

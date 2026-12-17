// "Congratulations, you're signed up!" pop-up: shown right after someone joins the
// free email list or makes a free account. It invites them to the WhatsApp tips group
// so they also get the daily tip on their phone.
// Use: window.whatsAppPop() after the free email list, window.whatsAppPop('membership') after a new account
(() => {
  const GROUP = 'https://chat.whatsapp.com/HStVmq0aOeCJZrthQWiVLO';
  const QR = new URL('whatsapp-group-qr.svg', document.currentScript.src).href; // same link as GROUP

  const css = `
  .wa-pop { border: 0; padding: 0; background: transparent; width: min(520px, calc(100% - 24px)); max-width: none; max-height: calc(100dvh - 24px); }
  .wa-pop *, .wa-pop *::before, .wa-pop *::after { box-sizing: border-box; }
  .wa-pop::backdrop { background: rgba(13,21,18,.6); }
  .wa-pop .box { position: relative; background: var(--green); color: #fff; border-radius: var(--r); padding: 48px 26px 30px; text-align: center; }
  .wa-pop .x { position: absolute; top: 14px; right: 14px; width: 38px; height: 38px; border-radius: 50%; border: 0; background: rgba(255,255,255,.14); color: #fff; font-size: 1.4rem; line-height: 1; cursor: pointer; }
  .wa-pop .done { display: inline-block; font-size: .8rem; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; background: var(--yellow); color: var(--green-deep); border-radius: 999px; padding: 6px 14px; }
  .wa-pop h2 { font-size: clamp(2rem, 4.4vw, 2.7rem); margin-top: 16px; color: #fff; }
  .wa-pop .phone-art { display: block; width: 64px; height: 64px; margin: 22px auto 0; border-radius: 50%; background: #25d366; padding: 14px; box-shadow: 0 0 0 8px rgba(37,211,102,.18); animation: wa-ring 2.4s ease-in-out infinite; }
  @keyframes wa-ring { 0%, 70%, 100% { transform: rotate(0); } 75% { transform: rotate(-12deg); } 80% { transform: rotate(12deg); } 85% { transform: rotate(-8deg); } 90% { transform: rotate(6deg); } }
  @media (prefers-reduced-motion: reduce) { .wa-pop .phone-art { animation: none; } }
  .wa-pop h3 { font-size: clamp(1.5rem, 3.4vw, 1.9rem); margin-top: 16px; color: #fff; }
  .wa-pop p { color: rgba(255,255,255,.85); margin: 10px auto 0; max-width: 26em; }
  .wa-pop .join { margin-top: 22px; width: 100%; background: #25d366; color: #fff; box-shadow: 0 10px 24px -10px rgba(37,211,102,.9); }
  .wa-pop .join:hover { background: #2ee073; }
  /* Computers: a QR code to scan with the phone, so they stay on the website */
  .wa-pop .scan { display: none; }
  @media (hover: hover) and (pointer: fine) and (min-width: 700px) {
    .wa-pop .scan { display: flex; align-items: center; gap: 18px; margin: 22px auto 0; padding: 14px; max-width: 380px; background: rgba(255,255,255,.08); border-radius: 18px; text-align: left; }
    .wa-pop .scan img { width: 132px; height: 132px; border-radius: 10px; background: #fff; flex: none; }
    .wa-pop .scan b { display: block; font-size: 1.05rem; }
    .wa-pop .scan span { color: rgba(255,255,255,.8); font-size: .92rem; }
    .wa-pop .join { width: auto; margin-top: 16px; padding: 12px 22px; font-size: .95rem; background: var(--yellow); color: var(--green-deep); box-shadow: 0 10px 24px -10px rgba(242,193,78,.8); }
    .wa-pop .join:hover { background: #f5cb66; }
    .wa-pop .join svg path { fill: var(--green-deep); }
    .wa-pop .join .on-phone { display: none; }
  }
  .wa-pop .join .on-computer { display: none; }
  @media (hover: hover) and (pointer: fine) and (min-width: 700px) { .wa-pop .join .on-computer { display: inline; } }
  .wa-pop .later { margin-top: 14px; background: none; border: 0; color: rgba(255,255,255,.7); font: inherit; font-size: .9rem; text-decoration: underline; cursor: pointer; }
  @media (max-width: 480px) { .wa-pop .box { padding: 44px 18px 24px; } .wa-pop .phone-art { width: 54px; height: 54px; padding: 11px; margin-top: 16px; } .wa-pop h3 { margin-top: 12px; } }
  `;
  const icon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5l-.6-.3z"/></svg>';

  let pop;

  function build() {
    const style = document.createElement('style');
    style.textContent = css;
    document.head.append(style);
    pop = document.createElement('dialog');
    pop.className = 'wa-pop';
    pop.setAttribute('aria-labelledby', 'wa-title');
    pop.innerHTML = `
      <div class="box">
        <button class="x" type="button" aria-label="Close">×</button>
        <span class="done">🎉 Congratulations!</span>
        <h2 id="wa-title">You're signed up for the <em>free tips!</em></h2>
        <span class="phone-art">${icon}</span>
        <h3>Get the daily tip on <em>WhatsApp</em></h3>
        <p>Every day, a short tip from Rabbi Brezak comes straight to your phone. One minute to listen, ready whenever you are, and your whole day of parenting feels easier.</p>
        <div class="scan">
          <img src="${QR}" alt="QR code to join the WhatsApp tips group" width="132" height="132">
          <div><b>Scan with your phone</b><span>Open your phone's camera and point it at the code to join the WhatsApp tips group.</span></div>
        </div>
        <a class="pill pill-lg join" href="${GROUP}" target="_blank" rel="noopener">${icon.replace('<svg', '<svg width="22" height="22"')} <span class="on-phone">Join the WhatsApp group</span><span class="on-computer">Or sign up on this computer</span></a>
        <button class="later" type="button">No thanks, email is enough</button>
      </div>`;
    document.body.append(pop);
    pop.querySelector('.x').onclick = () => pop.close();
    pop.querySelector('.later').onclick = () => pop.close();
    pop.querySelector('.join').addEventListener('click', () => setTimeout(() => pop.close(), 300));
    pop.addEventListener('click', (e) => { if (e.target === pop) pop.close(); });
  }

  window.whatsAppPop = (kind) => {
    if (!pop) build();
    pop.querySelector('#wa-title').innerHTML = kind === 'membership'
      ? "You're signed up for your free <em>membership!</em>"
      : "You're signed up for the <em>free tips!</em>";
    document.querySelectorAll('dialog[open]').forEach((d) => { if (d !== pop) d.close(); });
    pop.showModal();
    pop.querySelector('.x').focus();
  };
})();

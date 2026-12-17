// "You're signed up!" pop-up: shown right after someone joins the free email list
// or makes a free account. It asks for their phone number so they can also get the
// daily tip on WhatsApp. Numbers go to the Jotform form "Website: WhatsApp daily tips".
// Use: window.whatsAppPop(email, source)
(() => {
  const FORM = '263503995796071';
  const GROUP = 'https://chat.whatsapp.com/HStVmq0aOeCJZrthQWiVLO';

  const css = `
  .wa-pop { border: 0; padding: 0; background: transparent; width: min(520px, calc(100% - 24px)); max-width: none; max-height: calc(100dvh - 24px); }
  .wa-pop *, .wa-pop *::before, .wa-pop *::after { box-sizing: border-box; }
  .wa-pop [hidden] { display: none !important; }
  .wa-pop::backdrop { background: rgba(13,21,18,.6); }
  .wa-pop .box { position: relative; background: var(--green); color: #fff; border-radius: var(--r); padding: 48px 26px 30px; text-align: center; }
  .wa-pop .x { position: absolute; top: 14px; right: 14px; width: 38px; height: 38px; border-radius: 50%; border: 0; background: rgba(255,255,255,.14); color: #fff; font-size: 1.4rem; line-height: 1; cursor: pointer; }
  .wa-pop .done { display: inline-block; font-size: .8rem; font-weight: 600; letter-spacing: .04em; text-transform: uppercase; background: var(--yellow); color: var(--green-deep); border-radius: 999px; padding: 6px 14px; }
  .wa-pop h2 { font-size: clamp(2rem, 4.4vw, 2.7rem); margin-top: 16px; color: #fff; }
  .wa-pop .phone-art { display: block; width: 64px; height: 64px; margin: 22px auto 0; border-radius: 50%; background: #25d366; padding: 14px; box-sizing: border-box; box-shadow: 0 0 0 8px rgba(37,211,102,.18); animation: wa-ring 2.4s ease-in-out infinite; }
  @keyframes wa-ring { 0%, 70%, 100% { transform: rotate(0); } 75% { transform: rotate(-12deg); } 80% { transform: rotate(12deg); } 85% { transform: rotate(-8deg); } 90% { transform: rotate(6deg); } }
  @media (prefers-reduced-motion: reduce) { .wa-pop .phone-art { animation: none; } }
  .wa-pop h3 { font-size: clamp(1.5rem, 3.4vw, 1.9rem); margin-top: 16px; color: #fff; }
  .wa-pop p { color: rgba(255,255,255,.85); margin: 10px auto 0; max-width: 26em; }
  .wa-pop form { margin-top: 20px; display: grid; gap: 10px; }
  .wa-pop .row { display: flex; gap: 8px; min-width: 0; }
  .wa-pop select, .wa-pop input { font: inherit; font-size: 1rem; border: 0; border-radius: 14px; padding: 14px 12px; background: #fff; color: var(--ink); min-width: 0; }
  .wa-pop select { flex: 0 0 auto; width: 6.2em; }
  .wa-pop input { flex: 1 1 0; width: 100%; }
  .wa-pop form .pill { width: 100%; }
  .wa-pop .wa-note { margin: 4px auto 0; font-weight: 600; color: #fff; }
  .wa-pop .wa-note.bad { color: var(--yellow); }
  .wa-pop .later { margin-top: 14px; background: none; border: 0; color: rgba(255,255,255,.7); font: inherit; font-size: .9rem; text-decoration: underline; cursor: pointer; }
  .wa-pop .thanks { display: grid; justify-items: center; gap: 4px; }
  .wa-pop .thanks .pill { margin-top: 16px; background: #25d366; color: #fff; }
  @media (max-width: 480px) { .wa-pop .box { padding: 44px 18px 24px; } .wa-pop .phone-art { width: 54px; height: 54px; padding: 11px; margin-top: 16px; } .wa-pop h3 { margin-top: 12px; } }
  .wa-pop .small { font-size: .82rem; color: rgba(255,255,255,.65); }
  `;
  const icon = '<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="#fff" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3zm0 23.6c-2 0-3.9-.5-5.6-1.5l-.4-.2-3.9 1 1-3.8-.3-.4A10.6 10.6 0 1 1 16 26.6zm5.8-7.9c-.3-.2-1.9-.9-2.2-1-.3-.1-.5-.2-.7.2l-1 1.2c-.2.2-.4.2-.7.1a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.5s1.1 2.9 1.2 3.1c.2.2 2.1 3.2 5.1 4.5 1.9.8 2.6.9 3.6.7.6-.1 1.9-.8 2.1-1.5.3-.7.3-1.3.2-1.5l-.6-.3z"/></svg>';

  let pop, form, note, email = '', source = '';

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
        <div class="ask">
          <span class="done">🎉 Congratulations!</span>
          <h2 id="wa-title">You're signed up for the <em>free tips!</em></h2>
          <span class="phone-art">${icon}</span>
          <h3>Get the daily tip on <em>WhatsApp</em></h3>
          <p>Every day, a short tip from Rabbi Brezak comes straight to your phone. One minute to listen, ready whenever you are, and your whole day of parenting feels easier.</p>
          <form novalidate>
            <div class="row">
              <label class="sr" for="wa-code">Country code</label>
              <select id="wa-code" name="code">
                <option value="+1">🇺🇸 +1</option>
                <option value="+972">🇮🇱 +972</option>
                <option value="+44">🇬🇧 +44</option>
                <option value="+32">🇧🇪 +32</option>
                <option value="+61">🇦🇺 +61</option>
                <option value="+27">🇿🇦 +27</option>
                <option value="">Other</option>
              </select>
              <label class="sr" for="wa-phone">WhatsApp phone number</label>
              <input id="wa-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel-national" placeholder="Your phone number" required>
            </div>
            <p class="wa-note" role="status" hidden></p>
            <button class="pill pill-cta pill-lg">Yes! Send me the daily tip</button>
          </form>
          <button class="later" type="button">No thanks, email is enough</button>
        </div>
        <div class="thanks" hidden>
          <span class="done">✓ You're all set</span>
          <h2>See you on <em>WhatsApp!</em></h2>
          <p>We'll add your number to the daily tips. To start right away, tap below to join the WhatsApp tips group.</p>
          <a class="pill pill-lg" href="${GROUP}" target="_blank" rel="noopener">${icon.replace('<svg', '<svg width="22" height="22"')} Join the WhatsApp group</a>
          <p class="small">Save our number so the tips always come through.</p>
        </div>
      </div>`;
    document.body.append(pop);
    form = pop.querySelector('form');
    note = pop.querySelector('.wa-note');
    pop.querySelector('.x').onclick = () => pop.close();
    pop.querySelector('.later').onclick = () => pop.close();
    pop.addEventListener('click', (e) => { if (e.target === pop) pop.close(); });
    form.code.onchange = () => {
      form.phone.placeholder = form.code.value ? 'Your phone number' : 'Number with country code, e.g. +33…';
      form.phone.focus();
    };
    form.addEventListener('submit', send);
  }

  const say = (text, bad) => { note.textContent = text; note.hidden = !text; note.classList.toggle('bad', !!bad); };

  async function send(e) {
    e.preventDefault();
    const typed = form.phone.value.trim();
    const digits = typed.replace(/\D/g, '');
    if (digits.length < 7 || digits.length > 15) return say('Please check the number. It looks too short or too long.', true);
    // "Other": they type the country code themselves. A number typed with + keeps its own code.
    // A local 0 in front (054…, 07…) is dropped after the country code.
    const phone = typed.startsWith('+') || !form.code.value ? '+' + digits : form.code.value + ' ' + digits.replace(/^0+/, '');
    const button = form.querySelector('button');
    const label = button.textContent;
    button.disabled = true; button.textContent = 'Saving…'; say('');
    const data = new URLSearchParams({ formID: FORM, q2_whatsapp: phone, q3_email: email, q4_source: source });
    const stop = new AbortController();
    const timer = setTimeout(() => stop.abort(), 12000);
    try {
      const res = await fetch('https://submit.jotform.com/submit/' + FORM + '/', { method: 'POST', body: data, signal: stop.signal });
      if (!res.ok || !/thank/i.test(await res.text())) throw new Error('not saved');
      pop.querySelector('.ask').hidden = true;
      pop.querySelector('.thanks').hidden = false;
    } catch {
      const mail = 'mailto:admin@chinuch-lifelines.org?subject=' + encodeURIComponent('WhatsApp daily tips') + '&body=' + encodeURIComponent('Please add me to the WhatsApp daily tips. My number: ' + phone);
      note.textContent = "We couldn't save that. Please ";
      const link = document.createElement('a');
      link.href = mail; link.textContent = 'email us your number';
      note.append(link, ' instead.');
      note.hidden = false; note.classList.add('bad');
    }
    clearTimeout(timer);
    button.disabled = false; button.textContent = label;
  }

  window.whatsAppPop = (mail, from) => {
    if (!pop) build();
    email = mail || ''; source = from || '';
    form.reset(); say('');
    pop.querySelector('.ask').hidden = false;
    pop.querySelector('.thanks').hidden = true;
    document.querySelectorAll('dialog[open]').forEach((d) => { if (d !== pop) d.close(); });
    pop.showModal();
    form.phone.focus();
  };
})();

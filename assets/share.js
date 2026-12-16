// Share and Embed buttons. <div class="share" data-tip="01" data-title="...">
document.addEventListener('click', async (e) => {
  const b = e.target.closest('.share button');
  if (!b) return;
  const { tip, title } = b.parentNode.dataset;
  const url = 'https://chinuch-lifelines.org/tip/' + tip;
  const code = `<iframe src="${url}?embed" title="${title}" style="width:100%;max-width:640px;aspect-ratio:8/5;border:0;border-radius:16px" allow="fullscreen" allowfullscreen loading="lazy"></iframe>`;
  const embed = 'embed' in b.dataset;
  // Phones open their own share menu (WhatsApp, email...); computers copy the link.
  if (!embed && navigator.share && matchMedia('(pointer: coarse)').matches) {
    try { await navigator.share({ title, url }); } catch {}
    return;
  }
  const label = b.dataset.label || (b.dataset.label = b.textContent);
  try {
    await navigator.clipboard.writeText(embed ? code : url);
    b.textContent = embed ? 'Code copied!' : 'Link copied!';
    setTimeout(() => { b.textContent = label; }, 2000);
  } catch { prompt(embed ? 'Copy this code:' : 'Copy this link:', embed ? code : url); }
});

"""Makes the share page of every tip (tip/01.html ...) from the list in tips.html,
and adds the Share / Embed buttons to new tips in that list.
Run after adding a tip:  python3 tools/build_tips.py"""
import html, pathlib, re

ROOT = pathlib.Path(__file__).resolve().parent.parent
SITE = 'https://chinuch-lifelines.org/'
PAGE = '''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Parenting Made Easier</title>
<meta name="description" content="{about}">
<meta name="theme-color" content="#16231d">
<link rel="canonical" href="{site}tip/{no}">
<meta property="og:type" content="video.other">
<meta property="og:site_name" content="Chinuch LifeLines">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{about}">
<meta property="og:url" content="{site}tip/{no}">
<meta property="og:image" content="{site}{poster}">
<meta property="og:image:width" content="854">
<meta property="og:image:height" content="480">
<meta name="twitter:card" content="summary_large_image">
<script>if (self !== top || /[?&]embed\\b/.test(location.search)) document.documentElement.className = 'embed';</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/tip.css?v=1">
<link rel="stylesheet" href="../assets/share.css?v=1">
</head>
<body>
<header class="tip-top"><a href="../index.html"><img src="../assets/logo-light.webp" width="1123" height="363" alt="Chinuch LifeLines"></a></header>
<main>
  <video controls playsinline preload="none" poster="../{poster}"><source src="../{video}" type="video/mp4"></video>
  <div class="about">
    <span class="no">Parenting Made Easier · Tip {no}</span>
    <h1>{title}</h1>
    <p>Short, practical parenting tips from Rabbi Dov Brezak. Join free to watch all the tips and get a new one every day by email.</p>
    <a class="pill" href="../tips.html#join">Join free</a>
    <div class="share" data-tip="{no}" data-title="{title}"><button type="button">Share</button><button type="button" data-embed>Embed</button></div>
  </div>
</main>
<div class="bar"><span>{title}</span><a href="{site}tips#join" target="_blank" rel="noopener">More free tips</a></div>
<script src="../assets/share.js?v=1"></script>
<script src="../assets/track.js?v=6" defer></script>
</body>
</html>
'''

tips = ROOT / 'tips.html'
page = tips.read_text()
start = page.index('<template id="tips-list">')
end = page.index('</template>', start)

def one(match):
    tip = match.group(0)
    no = re.search(r'class="no">Tip (\d+)<', tip).group(1)
    title = html.escape(html.unescape(re.search(r'<h2>(.*?)</h2>', tip).group(1)))
    poster = re.search(r'poster="(.*?)"', tip).group(1)
    video = re.search(r'<source src="(.*?)"', tip).group(1)
    for f in (poster, video):
        assert (ROOT / f.split('?')[0]).exists(), 'missing file: ' + f
    (ROOT / 'tip').mkdir(exist_ok=True)
    (ROOT / 'tip' / (no + '.html')).write_text(PAGE.format(
        no=no, title=title, poster=poster, video=video, site=SITE,
        about='A one-minute parenting tip from Rabbi Dov Brezak. Tap to watch.'))
    print('tip/%s.html  %s' % (no, title))
    if 'class="share"' not in tip:
        buttons = '          <div class="share" data-tip="%s" data-title="%s"><button type="button">Share</button><button type="button" data-embed>Embed</button></div>\n' % (no, title)
        tip = re.sub(r'(<span class="len">.*?</span>\n)', lambda m: m.group(1) + buttons, tip)
    return tip

block = re.sub(r'<article class="tip">.*?</article>', one, page[start:end], flags=re.S)
tips.write_text(page[:start] + block + page[end:])

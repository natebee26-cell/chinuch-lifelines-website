"""Makes the share page of every tip (tip/01.html ...) from the list in tips.html,
adds the Share / Download / Embed buttons to new tips in that list, and makes the share page
of the free video on the main page (MAIN_VIDEO below, Share only).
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
<link rel="canonical" href="{site}tip/{slug}">
<meta property="og:type" content="video.other">
<meta property="og:site_name" content="Chinuch LifeLines">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{about}">
<meta property="og:url" content="{site}tip/{slug}">
<meta property="og:image" content="{site}{poster}">
<meta property="og:image:width" content="{width}">
<meta property="og:image:height" content="{height}">
<meta name="twitter:card" content="summary_large_image">
<script>if (self !== top || /[?&]embed\\b/.test(location.search)) document.documentElement.className = 'embed';</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../assets/tip.css?v=2">
<link rel="stylesheet" href="../assets/share.css?v=1">
</head>
<body>
<header class="tip-top"><a href="../index.html"><img src="../assets/logo-light.webp" width="1123" height="363" alt="Chinuch LifeLines"></a></header>
<main>
  {player}
  <div class="about">
    <span class="no">{label}</span>
    <h1>{title}</h1>
    <p>Short, practical parenting tips from Rabbi Dov Brezak. Join free to watch all the tips and get a new one every day by email.</p>
    <a class="pill" href="../tips.html#join">Join free</a>
    <div class="share" data-tip="{slug}" data-title="{title}"><button type="button">Share</button>{embed}</div>
  </div>
</main>
<div class="bar"><span>{title}</span><a href="{site}tips#join" target="_blank" rel="noopener">More free tips</a></div>
<script src="../assets/share.js?v=1"></script>
<script src="../assets/track.js?v=6" defer></script>
</body>
</html>
'''

# The free video on the main page (index.html). It plays from Vimeo.
MAIN_VIDEO = dict(slug='where-are-you-going', title='Where Are You Going?', vimeo='1243465882',
                  poster='assets/email/video01-where-are-you-going-plain.jpg', width=1200, height=675)

EMBED = '<button type="button" data-embed>Embed</button>'

def write(slug, title, poster, player, label, width=854, height=480, embed=EMBED):
    assert (ROOT / poster.split('?')[0]).exists(), 'missing file: ' + poster
    (ROOT / 'tip').mkdir(exist_ok=True)
    (ROOT / 'tip' / (slug + '.html')).write_text(PAGE.format(
        slug=slug, title=title, poster=poster, player=player, label=label, width=width, height=height, embed=embed, site=SITE,
        about='A one-minute parenting tip from Rabbi Dov Brezak. Tap to watch.'))
    print('tip/%s.html  %s' % (slug, title))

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
    assert (ROOT / video.split('?')[0]).exists(), 'missing file: ' + video
    write(no, title, poster, label='Parenting Made Easier · Tip ' + no,
          player='<video controls playsinline preload="none" poster="../%s"><source src="../%s" type="video/mp4"></video>' % (poster, video))
    if 'class="share"' not in tip:
        buttons = '          <div class="share" data-tip="%s" data-title="%s"><button type="button">Share</button><a href="%s" download="Chinuch LifeLines - %s" aria-label="Download Tip %s: %s">Download</a><button type="button" data-embed>Embed</button></div>\n' % (no, title, video, video.split('?')[0].split('/')[-1], no, title)
        tip = re.sub(r'(<span class="len">.*?</span>\n)', lambda m: m.group(1) + buttons, tip)
    return tip

block = re.sub(r'<article class="tip">.*?</article>', one, page[start:end], flags=re.S)
tips.write_text(page[:start] + block + page[end:])

v = MAIN_VIDEO
write(v['slug'], v['title'], v['poster'], label='Parenting Made Easier', width=v['width'], height=v['height'], embed='',
      player='<iframe class="player" src="https://player.vimeo.com/video/%s?title=0&amp;byline=0&amp;portrait=0" title="%s" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe>' % (v['vimeo'], v['title']))

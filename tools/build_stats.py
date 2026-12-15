"""Builds the numbers for the hidden stats page and the dashboard.

Usage:
  python3 tools/build_stats.py OUT_JSON JOTFORM_JSON WEBINARS_JSON PH_1 PH_7 PH_30 PH_90 [HISTORY_JSON] [RANGES_JSON]

OUT_JSON       The page's data.json (s/why08jx1zk/data.json).
JOTFORM_JSON   The Jotform `search` answer (form list with submission_count).
WEBINARS_JSON  Array of {"webinar", "sold", "revenue_usd"} since Nov 8, 2026,
               or "-" to keep the list already in OUT_JSON (when Jotform's
               analysis tool failed).
PH_1 .. PH_90  PostHog execute-sql answers for the last 1, 7, 30 and 90 days
               (text holding the "kind|label|sub|n|users|val" table).
HISTORY_JSON   Form totals saved at each run (default tools/form_history.json).
               This run's totals are added to it.
RANGES_JSON    Where to also write the per-range form counts on their own
               (for the Claude dashboard); optional.

Sales and sign-ups per time range = each form's total now minus its total at
the saved run closest to (and not after) the start of the range. When no saved
run is that old, the oldest one (the start of Nov 8, 2026) is used and the row
says so in "since". Only totals, never names, emails or phone numbers.
"""
import json
import os
import sys
from datetime import datetime, timedelta, timezone

RANGES = (1, 7, 30, 90)
ISO = '%Y-%m-%dT%H:%M:%SZ'


def posthog_rows(path):
    text = open(path, encoding='utf-8').read()
    try:  # the answer may be JSON with a "results" string
        cut = text.find('{"conversation_id"')
        j = json.loads(text[:cut] if cut > 0 else text)
        if isinstance(j, dict) and isinstance(j.get('results'), str):
            text = j['results']
    except ValueError:
        pass
    lines = text.split('\n')
    head = next(i for i, l in enumerate(lines) if l.strip() == 'kind|label|sub|n|users|val')
    rows = []
    for line in lines[head + 1:]:
        if not line.strip():
            break
        p = line.split('|')
        if len(p) < 6:
            continue
        val, users, n, sub, kind = float(p.pop()), int(float(p.pop())), int(float(p.pop())), p.pop(), p.pop(0)
        rows.append({'kind': kind, 'label': '|'.join(p), 'sub': sub, 'n': n, 'users': users, 'val': val})
    return rows


def load_json(path, default):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except (OSError, ValueError):
        return default


def form_ranges(forms, history, now):
    """Rows {days, id, title, submissions, since} for every range."""
    snaps = sorted(history, key=lambda s: s['at'])
    out = []
    for days in RANGES:
        start = now - timedelta(days=days)
        older = [s for s in snaps if datetime.strptime(s['at'], ISO).replace(tzinfo=timezone.utc) <= start]
        base = older[-1] if older else (snaps[0] if snaps else {'at': now.strftime(ISO), 'counts': {}})
        # The saved total must sit close to the start of the range (or be the very first
        # one, Nov 8): otherwise e.g. "24 hours" would really mean "since a week ago".
        age = (now - datetime.strptime(base['at'], ISO).replace(tzinfo=timezone.utc)).total_seconds() / 86400
        exact = (not older) or age <= days + max(0.5, days * 0.25)
        for f in forms:
            # A form that did not exist yet at the saved run started from 0.
            before = base['counts'].get(f['id'], 0)
            out.append({'days': days, 'id': f['id'], 'title': f['title'],
                        'submissions': max(0, f['submissions'] - before), 'since': base['at'],
                        'exact': exact})
    return out


def main(out, jf_path, web_path, ph1, ph7, ph30, ph90, hist_path='tools/form_history.json', ranges_out=None):
    now = datetime.now(timezone.utc).replace(microsecond=0)
    jf = json.load(open(jf_path, encoding='utf-8'))
    if isinstance(jf, str):
        jf = json.loads(jf)
    if jf.get('is_success') is False:
        raise SystemExit('Jotform answer failed: ' + str(jf.get('error')))
    forms = [{'id': str(f['id']), 'title': str(f.get('title', '')).strip(),
              'submissions': int(f.get('submission_count') or 0),
              'updated': str(f.get('updated_at', ''))[:10]}
             for f in ((jf.get('data') or {}).get('results') or [])]
    if not forms:
        raise SystemExit('Jotform answer has no forms')

    old = load_json(out, {})
    if web_path == '-':
        webinars = old.get('webinars_sold', [])
    else:
        webinars = [{'webinar': str(w.get('webinar', '')), 'sold': int(w.get('sold') or 0),
                     'revenue_usd': float(w.get('revenue_usd') or 0)}
                    for w in json.load(open(web_path, encoding='utf-8'))]

    history = load_json(hist_path, [])
    history.append({'at': now.strftime(ISO), 'counts': {f['id']: f['submissions'] for f in forms}})
    with open(hist_path, 'w', encoding='utf-8') as f:
        json.dump(history, f, separators=(',', ':'))
        f.write('\n')

    ranges = form_ranges(forms, history[:-1] or history, now)
    data = {
        'updated': now.strftime(ISO),
        'behavior': {'1': posthog_rows(ph1), '7': posthog_rows(ph7), '30': posthog_rows(ph30), '90': posthog_rows(ph90)},
        'forms': forms,
        'form_ranges': ranges,
        'webinars_sold': webinars,
        'webinars_updated': (old.get('webinars_updated') if web_path == '-' else now.strftime(ISO)) or old.get('updated'),
    }
    with open(out, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, separators=(',', ':'))
    if ranges_out:
        with open(ranges_out, 'w', encoding='utf-8') as f:
            json.dump(ranges, f, ensure_ascii=False, separators=(',', ':'))
    print('wrote', out, '| forms', len(forms), '| saved runs', len(history),
          '| webinars', 'kept' if web_path == '-' else len(webinars),
          '| new per range', {d: sum(r['submissions'] for r in ranges if r['days'] == d) for d in RANGES})


if __name__ == '__main__':
    main(*sys.argv[1:10])

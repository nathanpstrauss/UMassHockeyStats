"""Read the UMass Hockey Blog RSS feed and write blog_posts.json for the home page.

The browser can't read the Substack feed directly (no cross-origin header),
so this runs in GitHub Actions and commits the JSON.

Dry run by default: prints what it would write.
  python3 blog_feed.py            # dry run
  python3 blog_feed.py --apply    # writes blog_posts.json
Python standard library only.
"""
import html
import json
import re
import sys
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime

FEED_URL = 'https://umasshockeyblog.substack.com/feed'
OUT = 'blog_posts.json'
KEEP = 6  # posts stored; the home page shows the first 3


def clean(text):
    text = html.unescape(text or '')
    text = re.sub(r'<[^>]+>', '', text)
    return re.sub(r'\s+', ' ', text).strip()


def main():
    apply = '--apply' in sys.argv
    req = urllib.request.Request(FEED_URL, headers={'User-Agent': 'umasshockeystats.com blog feed'})
    with urllib.request.urlopen(req, timeout=30) as r:
        xml = r.read()
    root = ET.fromstring(xml)
    items = root.findall('./channel/item')
    if not items:
        # An empty feed is treated as a failure, so the existing file is kept.
        sys.exit('Feed returned no posts; blog_posts.json left unchanged.')

    posts = []
    for it in items[:KEEP]:
        enc = it.find('enclosure')
        image = enc.attrib.get('url', '') if enc is not None and enc.attrib.get('type', '').startswith('image') else ''
        # Ask Substack's image CDN for a 640px-wide copy (about 1/10 the file size).
        if image.startswith('https://substackcdn.com/image/fetch/') and ',w_' not in image:
            image = image.replace(',f_auto', ',w_640,c_limit,f_auto', 1)
        pub = it.findtext('pubDate') or ''
        try:
            date = parsedate_to_datetime(pub).date().isoformat()
        except (TypeError, ValueError):
            date = ''
        posts.append({
            'title': clean(it.findtext('title')),
            'subtitle': clean(it.findtext('description')),
            'date': date,
            'url': (it.findtext('link') or '').strip(),
            'image': image,
        })

    out = {'source': FEED_URL, 'posts': posts}
    text = json.dumps(out, ensure_ascii=False, indent=2) + '\n'
    if apply:
        with open(OUT, 'w', encoding='utf-8') as f:
            f.write(text)
        print('Wrote %s (%d posts)' % (OUT, len(posts)))
    else:
        print(text)
        print('Dry run. Use --apply to write %s.' % OUT)


if __name__ == '__main__':
    main()

"""Run from any directory with Python 3. No third-party packages."""
import re
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'amdesignpro'
skill = (root / 'SKILL.md').read_text(encoding='utf8')
assert skill.startswith('---\nname: amdesignpro\ndescription: ')
for link in re.findall(r'\]\(([^)]+)\)', skill):
    target = (root / link).resolve()
    assert root in target.parents and target.is_file(), link
for file in root.rglob('*'):
    if file.is_file():
        content = file.read_text(encoding='utf8')
        assert not re.search(r'/home/|/Users/|TODO|/tmp/', content), file

def luminance(rgb):
    channels = [int(rgb[i:i+2], 16)/255 for i in (0, 2, 4)]
    linear = [n/12.92 if n <= .04045 else ((n+.055)/1.055)**2.4 for n in channels]
    return sum(x*y for x,y in zip(linear, (.2126,.7152,.0722)))

def ratio(a,b):
    lo,hi = sorted((luminance(a),luminance(b)))
    return (hi+.05)/(lo+.05)

css = (root/'assets/am.css').read_text()
roles = set(re.findall(r'(--am-[\w-]+):',css))
assert set(re.findall(r'var\((--am-[\w-]+)',css)) <= roles
checks = []
for block in css.split('}')[:2]:
    tokens = dict(re.findall(r'--am-([\w-]+):#([0-9a-f]+)', block))
    for key,value in tokens.items():
        if len(value)==3:
            tokens[key]=''.join(c*2 for c in value)
    for bg in ['canvas','paper','mint','peach','lilac']:
        for fg in ['ink','muted']:
            checks.append(ratio(tokens[bg],tokens[fg]))
        assert ratio(tokens[bg],tokens['focus'])>=3, bg
    checks.append(ratio(tokens['action'],tokens['on-action']))
pairs = re.findall(r'#([0-9A-F]{6}) / #([0-9A-F]{6})',(root/'references/foundations.md').read_text())
assert len(pairs)==8
checks.extend(ratio(a,b) for a,b in pairs)
assert min(checks)>=4.5, min(checks)
print(f'{len(checks)} solid text pairs, minimum {min(checks):.2f}:1. Links, focus colors and scope passed.')

# Portable library assets must resolve from an extracted skill, without the repo.
import json
from html.parser import HTMLParser
from urllib.parse import urlsplit

system = root / 'assets/system'
class LocalAssets(HTMLParser):
    def __init__(self, file):
        super().__init__()
        self.file = file
    def handle_starttag(self, tag, attrs):
        for key, raw in attrs:
            if key in ('src', 'href') and raw:
                uri = urlsplit(raw)
                assert not uri.scheme and not uri.netloc, raw
                if uri.path:
                    path = (self.file.parent / uri.path).resolve()
                    assert root in path.parents and path.is_file(), path

for html in root.rglob('*.html'):
    LocalAssets(html).feed(html.read_text())
for sheet in system.glob('*.css'):
    for asset in re.findall(r'@import url\("(.+?)"\)',sheet.read_text()):
        assert (sheet.parent/asset).is_file(), asset
for doc in root.rglob('*.md'):
    for ref in re.findall(r'\]\(([^)]+)\)',doc.read_text()):
        assert (doc.parent/ref).is_file(), ref
contract = json.loads((system/'tokens.json').read_text())
for name,(bg,fg,night,ink) in contract['primitive']['colors'].items():
    assert min(ratio(bg[1:],fg[1:]), ratio(night[1:],ink[1:])) >= 4.5, name
for mode,roles in contract['semantic']['surface'].items():
    for bg in ['canvas','paper','mint','lilac','peach']:
        for fg in ['ink','muted']:
            assert ratio(roles[bg][1:],roles[fg][1:])>=4.5,(mode,bg,fg)
generated = (system/'tokens.css').read_text()
all_css = css + ''.join(f.read_text() for f in system.glob('*.css'))
assert set(re.findall(r'var\((--am-[\w-]+)',all_css)) <= set(re.findall(r'(--am-[\w-]+):',all_css))
for alias in contract['component'].values():
    assert '--am-'+alias+':' in generated,alias
print('Local assets, component aliases, surface colors and five light/dark palettes passed.')

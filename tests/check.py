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

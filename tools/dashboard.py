"""Bundle Madar or Pood's local CSS and JS into one portable no-network HTML file."""
import json
import re
import sys
from pathlib import Path

root = Path(__file__).resolve().parents[1] / 'amdesignpro/assets/system'

def css(name):
    text = (root / name).read_text(encoding='utf8')
    return re.sub(r'@import url\("([^"]+)"\);', lambda m: css(m[1]), text)

def script(match):
    text = (root / match[1]).read_text(encoding='utf8')
    if match[1] == 'dashboard.js':
        text = text.replace('<a href="glass.html">باز کردن استودیوی شیشه</a>', '')
    assert '</script' not in text.lower()
    return '<script>\n'+text+'\n</script>'

source = 'pood.html' if '--pood' in sys.argv[2:] else 'dashboard.html'
page = (root/source).read_text(encoding='utf8')
version = json.loads((root / 'tokens.json').read_text(encoding='utf8'))['version']
page = page.replace('<a href="index.html">کتابخانهٔ AMDesignPro</a>', f'<small>AMDesignPro · {version}</small>')
page = re.sub(r'<link rel="stylesheet" href="([^"]+)">', lambda m: '<style>\n'+css(m[1])+'\n</style>', page)
page = re.sub(r'<script src="([^"]+)"></script>', script, page)
assert not re.search(r'@import|<script src=|<link rel="stylesheet"',page)
Path(sys.argv[1]).write_text(page,encoding='utf8')

"""Build just the three public demo pages into a fresh directory."""
from pathlib import Path
import re
import sys

SOURCE = Path(__file__).resolve().parents[1] / 'amdesignpro/assets/system'
PAGES = ('index.html', 'pood.html', 'dashboard.html')


def inline_css(path):
    return re.sub(r'@import url\("([^"]+)"\);',
                  lambda m: inline_css(path.parent / m[1]), path.read_text(encoding='utf8'))


def inline_script(match):
    code = (SOURCE / match[1]).read_text(encoding='utf8')
    if match[1] == 'dashboard.js':
        code = code.replace('<a href="glass.html">باز کردن استودیوی شیشه</a>', '')
    if match[1] == 'gallery.js':
        code = code.replace('</script>', r'<\/script>')
    if '</script' in code.lower():
        raise ValueError(match[1])
    return '<script>\n' + code + '\n</script>'


def render(name):
    html = (SOURCE / name).read_text(encoding='utf8')
    if name == 'index.html':
        # Local workshop and developer references stay in the skill bundle.
        html = re.sub(r'<a href="(?!#|pood\.html"|dashboard\.html")[^"]+">[^<]*</a>', '', html)
        html = html.replace('<script src="studio.js"></script>', '')
    elif name == 'pood.html':
        html = html.replace('<span dir="ltr">AMDesignPro</span>',
                            '<a href="index.html">گالری AMDesignPro</a>')
    html = re.sub(r'<link rel="stylesheet" href="([^"]+)">',
                  lambda m: '<style>\n' + inline_css(SOURCE / m[1]) + '\n</style>', html)
    html = re.sub(r'<script src="([^"]+)"></script>', inline_script, html)
    for link in re.findall(r'<a [^>]*href="([^"]+)"', html):
        if not link.startswith('#') and link not in PAGES:
            raise ValueError(f'{name} contains an unpublished link {link}')
    if re.search(r'@import|<script src=|<link rel="stylesheet"', html):
        raise ValueError(f'{name} has external dependencies')
    return html


if __name__ == '__main__':
    dest = Path(sys.argv[1])
    dest.mkdir(exist_ok=True, parents=True)
    if any(dest.iterdir()):
        raise SystemExit('Use an empty output directory')
    for page in PAGES:
        (dest / page).write_text(render(page), encoding='utf8')
    (dest / '.nojekyll').touch()

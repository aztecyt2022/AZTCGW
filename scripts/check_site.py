from pathlib import Path
from html.parser import HTMLParser
import re, json
class Site(HTMLParser):
    def __init__(self):
        super().__init__()
        self.ids=set()
        self.links=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:
            assert a['id'] not in self.ids, a['id']
            self.ids.add(a['id'])
        for key in ('href','src'):
            if key in a: self.links.append(a[key])
s=Site()
s.feed(Path('index.html').read_text())
for link in s.links:
    if link.startswith('#'): assert link[1:] in s.ids, link
    if link.startswith('assets/'): assert Path(link).is_file(), link
for file in ('assets/v2/site.js','assets/account/account.js','assets/v2/downloads.js'):
    for id in re.findall(r"\$\('([^']+)'\)",Path(file).read_text()):
        assert id in s.ids,(file,id)
posts=json.loads(Path('blog/posts.json').read_text())
assert len({p['id'] for p in posts})==len(posts)
assert not Path('account-backend').exists()
print('HTML identifiers, anchors, local assets, script selectors and blog IDs passed.')

from urllib.parse import urlsplit
files=json.loads(Path('assets/v2/downloads.json').read_text())['files']
assert len({p['id'] for p in files})==len(files)
for p in files:
    assert p['status'] in ('available','pending')
    if p['status']=='available':
        u=urlsplit(p['url'])
        assert u.scheme=='https' and u.hostname=='www.dropbox.com' and not u.username and not u.password and re.fullmatch(r'/(?:scl/fi|s)/[^/]+/[^/]+',u.path)
    else: assert not p['url']
print('Dropbox-only manifest validated.')

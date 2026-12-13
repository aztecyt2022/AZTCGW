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
for file in ('assets/v2/site.js','assets/account/account.js'):
    for id in re.findall(r"\$\('([^']+)'\)",Path(file).read_text()):
        assert id in s.ids,(file,id)
posts=json.loads(Path('blog/posts.json').read_text())
assert len({p['id'] for p in posts})==len(posts)
assert not Path('account-backend').exists()
print('HTML identifiers, anchors, local assets, script selectors and blog IDs passed.')

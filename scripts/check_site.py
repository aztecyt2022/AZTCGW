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
    if link.startswith('assets/'): assert Path(link.split('?',1)[0]).is_file(), link
for file in ('assets/v2/site.js','assets/account/account.js','assets/v2/downloads.js','assets/v2/ribbon.js'):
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
    assert p['status'] in ('available','pending','locked')
    assert p['host'] in ('github','dropbox','github-release')
    if p['status']=='available':
        if p['host']=='github':
            assert re.fullmatch(r'downloads/R3D_AC1D/V1\.76/R3D_BO1_MP_ZM_\d{3}\.prx',p['url'])
            file=Path(p['url'])
            assert file.is_file() and file.name==p['filename'] and file.stat().st_size==p['bytes']
        elif p['host']=='github-release':
            assert (p['id']=='vsh-ps4-v392' and p['url']=="https://github.com/aztecyt2022/VHS-PS4/releases/download/VSH_PS4_6/VSH_PS4_V3.9.2.bin" and p['bytes']==8319685) or (p['id']=='r3d-orb1s-os-plus-v100' and p['url']=="https://github.com/aztecyt2022/R3D-ORB1S-OS-/releases/download/R3D0RB1S0S%2B/R3D_ORB1S.V1.00.pkg" and p['bytes']==125960192) or (p['id']=='r3d-k1t-v227' and p['url']=="https://github.com/aztecyt2022/R3D-K1T/releases/download/V2.27/R3D_K1T_V2.27.pkg" and p['bytes']==205258752 or (p['id']=='r3d_bo2_mp_zm_110' and p['url']=="https://github.com/aztecyt2022/Black-ops-2-mod-menu/releases/download/R3DAC1D_356_0852/R3D_BO2_MP_ZM_110.prx" and p['bytes']==306288) or (p['id']=='r3d_bo2_mp_zm_111' and p['url']=="https://github.com/aztecyt2022/Black-ops-2-mod-menu/releases/download/R3DAC1D_356_0852/R3D_BO2_MP_ZM_111.prx" and p['bytes']==306288) or (p['id']=='r3d_bo1_mp_zm_108' and p['url']=="https://github.com/aztecyt2022/Black-Ops-1-Mod-menu/releases/download/COD-BO1-MOD2/R3D_BO1_MP_ZM_108.prx" and p['bytes']==415376) or (p['id']=='r3d_bo1_mp_zm_109' and p['url']=="https://github.com/aztecyt2022/Black-Ops-1-Mod-menu/releases/download/COD-BO1-MOD2/R3D_BO1_MP_ZM_109.prx" and p['bytes']==415376))
        else:
            u=urlsplit(p['url'])
            assert u.scheme=='https' and u.hostname=='www.dropbox.com' and not u.username and not u.password and re.fullmatch(r'/(?:scl/fi|s)/[^/]+/[^/]+',u.path)
    else: assert not p['url']
print('GitHub assets and Dropbox manifest validated.')

for p in files:
    assert p['releaseVersion'] and 'version' not in p
    if p['filename'].endswith('.prx'):
        assert all(p.get(k) for k in ('gameVersion','mpVersion','zmVersion','loaderVersion','versionNote'))
    else: assert p['appVersion']==p['releaseVersion']
print('Separate app, game and menu version labels validated.')

cat=json.loads(Path('catalog.json').read_text())
assert cat['files']==files
assert len(cat['previews'])==3
assert all(Path(p['img']).is_file() for p in cat['previews'])
assert cat['posts']==posts
print('Ribbon catalogue and preview metadata validated.')

assert not any(p['id'] in ('r3d-v183','r3d-v177') for p in files)
k1t=next(p for p in files if p['id']=='r3d-k1t-v227')
assert k1t['status']=='available' and k1t['url']=="https://github.com/aztecyt2022/R3D-K1T/releases/download/V2.27/R3D_K1T_V2.27.pkg"
assert k1t['appVersion']=='2.27' and k1t['filename']=='R3D_K1T_V2.27.pkg' and k1t['bytes']==205258752
vsh=next(p for p in files if p['id']=='vsh-ps4-v392')
assert vsh['status']=='available' and vsh['bytes']==8319685 and vsh['filename']=='VSH_PS4_V3.9.2.bin'
aub=next(p for p in files if p['id']=='ps4-aub-v122')
assert aub['status']=='pending' and not aub['url']
print('R3D K1T V2.27 and VSH PS4 V3.9.2 published; PS4 A.U.B V1.22 withdrawn.')

asset=Path('assets/v2/orbis-atlas-hd.webp').read_bytes()
assert asset[:4]==b'RIFF' and asset[8:12]==b'WEBP'
assert len(asset)==46428
assert asset[12:16]==b'VP8 ' and asset[23:26]==b'\x9d\x01\x2a'
assert int.from_bytes(asset[26:28],'little') & 0x3fff == 768
assert int.from_bytes(asset[28:30],'little') & 0x3fff == 384
assert 'id="settings"' in Path('index.html').read_text()
assert len(re.findall(r'data-preset="[^"]+"',Path('index.html').read_text()))==8
print('ORBIS icon asset and eight theme presets validated.')

for id in re.findall(r"\$\('([^']+)'\)",Path('assets/v2/console-451.js').read_text()):
    assert id in s.ids, ('console',id)
print('Console compatibility script identifiers validated.')

html=Path('index.html').read_text()
for image in re.findall(r'data-src="([^"]+)"',html):
    assert Path(image).is_file(),image
assert len(re.findall(r'data-src="assets/r3d/app-previews/[^"]+"',html))==4
assert not re.search(r'<img[^>]+\ssrc="assets/r3d/app-previews/',html)
print('Preview images deferred until showcase navigation.')

console=Path('assets/v2/console-451.js').read_text()
assert "canvas.getContext" not in console
assert "function shade(hex,percent)" in console
assert "D.body.style.backgroundColor=a" in console
assert "write('aztec-theme',theme)" in console
print('Console theme and static background configuration validated.')

assert cat['history']==json.loads(Path('assets/v2/downloads.json').read_text())['history']
assert "title:'R3D AC1D',sub:'Loader UI'" not in Path('assets/v2/ribbon.js').read_text()
assert "views=['home','projects','downloads','blog','lab','support','account','settings']" in console
assert "['R3D AC1D','apps','r3d']" not in console
print('Eight-tab navigation and synchronized release history validated.')

assert 'id="download-files-view"' in html and 'id="download-history-view" hidden' in html
assert '#downloads-history' in console and '#downloads-history' in Path('assets/v2/ribbon.js').read_text()
assert set(p['project'] for p in cat['history'])==set(["R3D ORB1S OS+","R3D K1T / R3D AC1D","VSH PS4","PS4 A.U.B","R3D AC1D — Black Ops I","R3D AC1D — Black Ops II"])
print('Separate history view and project changelog groups validated.')

assert all(p['source']!='github' and (p['source']!='development' or len(p.get('body',[]))>=2) for p in posts)
blog_builder=Path('scripts/build_blog.py').read_text()
assert 'def releases(' not in blog_builder and 'def website_changes(' not in blog_builder
assert 'id="clear-cache"' in html and 'clearing this will delete your account' in html
for source in [Path('assets/account/account.js').read_text(),console]:
    assert 'clearing this will delete your account' in source and 'location.reload()' in source
    assert 'localStorage.clear()' not in source
print('Editorial articles and scoped cache reset validated.')

for p in ['index.html','blog/posts.json','blog/sources.json','catalog.json','assets/v2/feed.json','assets/v2/site.js','assets/v2/ribbon.js','assets/v2/console-451.js','scripts/build_blog.py']:
    assert 'facebook' not in Path(p).read_text().lower(), p
print('Disconnected social-source links and feed records removed.')

assert all(p.get('channel') in ('Public release','Archived release set','Private test') for p in files)
orb=next(p for p in files if p['id']=='r3d-orb1s-os-plus-v100')
assert orb['sha256']=='4241037b9fd608733fe79bb778588cd5da82e2351af5d59657fb2de3ea382c1f'
for id in ['projects','compatibility-centre','lab','support','home-announcements','settings-advanced','download-project','download-channel','text-size','panel-density','wave-speed']:
    assert id in s.ids,id
for js in [Path('assets/v2/ribbon.js').read_text(),console]:
    assert 'data-text-size' in js and 'data-panel-density' in js
assert "$('wave-speed').disabled=true" in console
print('Hub sections, download filters, public release checksum and appearance settings validated.')

assert 'support-known-bugs' in s.ids
assert "title:'Known Bugs'" in Path('assets/v2/ribbon.js').read_text()
assert "['Known Bugs','error','support-known-bugs']" in console
print('Known Bugs panel and both browser navigation entries validated.')

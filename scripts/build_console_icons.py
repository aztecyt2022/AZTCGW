"""Generate independent lossless PNG icons from the verified 96px source cells."""
from pathlib import Path
from PIL import Image
import sys
names = ["home","apps","download","journal","user","settings","github","youtube","facebook","dropbox","prx","pkg","lock","history","favorites","search","themes","brightness","audio","delete","error","ok","play","pause","red","blue","green","purple","gold","ice","midnight","light"]
dest = Path(sys.argv[1])
dest.mkdir(parents=True, exist_ok=True)
with Image.open('assets/v2/orbis-atlas-hd.webp') as img:
    assert img.size == (768,384)
    for i,name in enumerate(names):
        x,y=(i%8)*96,(i//8)*96
        tile=img.crop((x,y,x+96,y+96)).convert('RGB')
        tile.save(dest/(name+'.png'),optimize=True)
        assert tile.size == (96,96)
assert len(list(dest.glob('*.png')))==32
print('32 independent 96 x 96 PNG icons generated.')

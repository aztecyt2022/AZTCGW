"""Create small, old-browser-compatible previews; preserve the original full images."""
from pathlib import Path
from PIL import Image
import sys
dest=Path(sys.argv[1])
dest.mkdir(parents=True,exist_ok=True)
for name in ('mod-manager','theme-selector','ac1d-toxic'):
    source=Path('assets/r3d/app-previews')/(name+'.png')
    with Image.open(source) as im:
        im=im.convert('RGB')
        im.thumbnail((480,270),Image.Resampling.LANCZOS)
        out=dest/(name+'-console.jpg')
        im.save(out,'JPEG',quality=76,optimize=True,progressive=False)
        assert im.width<=480 and im.height<=270 and out.stat().st_size<80000
        print(name,source.stat().st_size,'->',out.stat().st_size,'bytes')

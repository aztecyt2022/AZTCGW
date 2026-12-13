"""Combine the validated release manifest and generated public feed for the ribbon UI."""
import json
import sys
from pathlib import Path
root=Path(__file__).resolve().parents[1]
target=Path(sys.argv[1])
feed=json.loads(Path(sys.argv[2]).read_text())
manifest=json.loads((root/'assets/v2/downloads.json').read_text())
base=json.loads((root/'catalog.json').read_text())
assert isinstance(feed['posts'],list) and isinstance(manifest['files'],list)
for p in base['previews']:
    assert p['img'].startswith('assets/r3d/app-previews/') and (root/p['img']).is_file()
target.write_text(json.dumps({**manifest,**feed,'previews':base['previews']},ensure_ascii=False,indent=2)+'\n')

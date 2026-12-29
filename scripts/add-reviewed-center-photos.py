"""Rebuild 15 reviewed Wikimapia photos after add-gogolya-photos.py.
Run from repo root. Reviewed original SHA256, dimensions, source and privacy
redaction rectangles are in docs/sources/wikimapia-center-2026-12-29.json.
No images are fetched from any non-free provider.
"""
import hashlib
import io
import json
import urllib.request
from pathlib import Path
from PIL import Image,ImageOps,ImageFilter

root=Path('assets/photos')
atlas_path=root/'contact-atlas.jpg'
atlas=Image.open(atlas_path).convert('RGB')
assert atlas.size==(1280,936),'Expected 66-image atlas; run add-gogolya-photos.py first'
refs=json.loads(Path('docs/sources/wikimapia-center-2026-12-29.json').read_text())
assert len(refs)==15
new_atlas=Image.new('RGB',(1280,1144),(14,20,27))
new_atlas.paste(atlas,(0,0))
for i,r in enumerate(refs,66):
    pid=r['id']
    req=urllib.request.Request(r['original'],headers={'User-Agent':'Belorechensk 3D CC image research'})
    with urllib.request.urlopen(req,timeout=30) as resp:
        data=resp.read()
    assert hashlib.sha256(data).hexdigest()==r['sourceSha256'],f'Original has changed: {pid}'
    img=Image.open(io.BytesIO(data)).convert('RGB')
    img.thumbnail((1024,1024),Image.Resampling.LANCZOS)
    assert img.size==(r['width'],r['height']),f'Wrong mask geometry: {pid}'
    for b in map(tuple,r['redactions']):
        crop=img.crop(b).filter(ImageFilter.GaussianBlur(max(5,round(img.width/100))))
        crop=crop.resize((max(1,crop.width//16),max(1,crop.height//16)),Image.Resampling.BOX).resize(crop.size,Image.Resampling.NEAREST)
        img.paste(crop,b[:2])
    img.save(root/f'wikimapia-{pid}.jpg',quality=85,optimize=True)
    new_atlas.paste(ImageOps.fit(img,(160,104),Image.Resampling.LANCZOS),((i%8)*160,(i//8)*104))
new_atlas.save(atlas_path,quality=85,optimize=True)
print('Built all 81 thumbnails, 15 new full-size JPGs.')

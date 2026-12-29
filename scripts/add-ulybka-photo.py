"""Rebuild reviewed CC BY-SA 3.0 image of Ulybka after 82-image package."""
import hashlib,io,urllib.request
from pathlib import Path
from PIL import Image,ImageFilter,ImageOps
root=Path('assets/photos')
url='https://photos.wikimapia.org/p/00/04/73/19/43_full.jpg'
req=urllib.request.Request(url,headers={'User-Agent':'Belorechensk 3D CC image research'})
with urllib.request.urlopen(req,timeout=30) as r: data=r.read()
assert hashlib.sha256(data).hexdigest()=='4affef15ffc9ae1d646632141c1c02b65270b50e1926f96c0380b918f9f766e7'
im=Image.open(io.BytesIO(data)).convert('RGB');im.thumbnail((1024,1024),Image.Resampling.LANCZOS)
assert im.size==(1024,768)
# Слева рекламный портрет и прохожие: скрываем крупной мозаикой.
for b in [(0,287,89,401),(0,390,114,578)]:
 crop=im.crop(b).filter(ImageFilter.GaussianBlur(10))
 crop=crop.resize((max(1,crop.width//18),max(1,crop.height//18)),Image.Resampling.BOX).resize(crop.size,Image.Resampling.NEAREST)
 im.paste(crop,b[:2])
atlas=Image.open(root/'contact-atlas.jpg').convert('RGB')
assert atlas.size==(1280,1144),'Expected 82-image atlas'
im.save(root/'wikimapia-4731943.jpg',quality=85,optimize=True)
atlas.paste(ImageOps.fit(im,(160,104),Image.Resampling.LANCZOS),(320,1040))
atlas.save(root/'contact-atlas.jpg',quality=85,optimize=True)

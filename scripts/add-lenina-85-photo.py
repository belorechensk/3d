"""Rebuild the reviewed CC BY-SA 3.0 photograph of Lenina 85 after 81-image pack."""
import hashlib,io,urllib.request
from pathlib import Path
from PIL import Image,ImageFilter,ImageOps
root=Path('assets/photos')
url='https://photos.wikimapia.org/p/00/03/70/11/86_full.jpg'
req=urllib.request.Request(url,headers={'User-Agent':'Belorechensk 3D CC image research'})
with urllib.request.urlopen(req,timeout=30) as r: data=r.read()
assert hashlib.sha256(data).hexdigest()=='12c7a92c9efec9cbcaed2663361537321dc829c0968e413dc9630103094e86f9'
im=Image.open(io.BytesIO(data)).convert('RGB')
im.thumbnail((1024,1024),Image.Resampling.LANCZOS)
assert im.size==(1024,683)
# Люди и ребёнок у цоколя слева (исходный кадр 3264×2176; маска после уменьшения).
b=(10,469,83,538)
crop=im.crop(b).filter(ImageFilter.GaussianBlur(10))
crop=crop.resize((max(1,crop.width//16),max(1,crop.height//16)),Image.Resampling.BOX).resize(crop.size,Image.Resampling.NEAREST)
im.paste(crop,b[:2])
atlas=Image.open(root/'contact-atlas.jpg').convert('RGB')
assert atlas.size==(1280,1144),'Run the 81-image pack first'
im.save(root/'wikimapia-3701186.jpg',quality=85,optimize=True)
atlas.paste(ImageOps.fit(im,(160,104),Image.Resampling.LANCZOS),(160,1040))
atlas.save(root/'contact-atlas.jpg',quality=85,optimize=True)
print('Added image 82 (Lenina 85).')

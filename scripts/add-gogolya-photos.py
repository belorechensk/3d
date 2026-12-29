"""Rebuild the five reviewed CC BY-SA Wikimapia images from their originals.
Run in the repository root with Python/Pillow. Original checksums prevent
accidental application of face/plate masks to a changed image.
"""
import hashlib
import io
import urllib.request
from pathlib import Path
from PIL import Image, ImageFilter, ImageOps

# id, sha256 of source, faces/plates (pixel coordinates, intentionally generous)
FRAMES = [
 (1042566, "c9f91f48c6764e4b42be05dae62add48c70fb666e585cfcc8f398142640acdcf", []),
 (1042568, "29d6950959d72290a9ff8e7ab724bda34b1324790d9010b094335d2c3c884cfc", []),
 (1042533, "7837bd50549ddc5b9fd19b565d85918e8df17e1b345552551e513b4a67d82d46",
  [(469,249,504,277),(330,245,360,271),(228,238,249,266),(405,244,461,274),(527,270,549,292)]),
 (1042622, "35909fe0410a7f861d8c3c294091c143c330fecc110bd245c8831f3519b477f7",
  [(227,319,255,344),(449,308,485,336),(564,333,600,352),(0,332,20,352),(64,308,96,345)]),
 (159652, "5878cc1624e0ae2743eef6049f78775c9912cbff5b747d5c1c69a099160d867f",
  [(119,268,138,286),(143,267,166,286),(195,255,216,278),(55,248,114,278),(185,247,198,265),(541,246,568,266),(237,264,270,285),(371,249,408,267)]),
]
root = Path("assets/photos")
atlas_path = root / "contact-atlas.jpg"
atlas = Image.open(atlas_path).convert("RGB")
assert atlas.size == (1280,832), "expected atlas containing 61 images (8 rows)"
new_atlas = Image.new("RGB", (1280,936), (14,20,27))
new_atlas.paste(atlas, (0,0))
for index,(pid,digest,boxes) in enumerate(FRAMES,61):
    s = f"{pid:010d}"
    path = "/".join(s[i:i+2] for i in range(0,10,2))
    url = f"https://photos.wikimapia.org/p/{path}_big.jpg"
    with urllib.request.urlopen(urllib.request.Request(url,headers={"User-Agent":"Belorechensk 3D CC image research"}),timeout=20) as resp:
        content=resp.read()
    assert hashlib.sha256(content).hexdigest()==digest, f"changed source: {pid}"
    img=Image.open(io.BytesIO(content)).convert("RGB")
    for b in boxes:
        crop=img.crop(b)
        crop=crop.filter(ImageFilter.GaussianBlur(6))
        # Downsampling removes recoverable detail at small face/plate sizes.
        crop=crop.resize((max(1,crop.width//10),max(1,crop.height//10)),Image.Resampling.BOX).resize(crop.size,Image.Resampling.NEAREST)
        img.paste(crop,b[:2])
    img.save(root/f"wikimapia-{pid}.jpg",quality=86,optimize=True)
    thumb=ImageOps.fit(img,(160,104),Image.Resampling.LANCZOS)
    new_atlas.paste(thumb,((index%8)*160,(index//8)*104))
new_atlas.save(atlas_path,quality=85,optimize=True)

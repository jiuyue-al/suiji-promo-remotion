import sys, glob, os
from PIL import Image, ImageDraw
d = sys.argv[1]; out = sys.argv[2]; cols = int(sys.argv[3]) if len(sys.argv) > 3 else 3
fps = 60
files = sorted(glob.glob(os.path.join(d, '*.jp*g')) + glob.glob(os.path.join(d, '*.png')))
tw = 640
ims = []
for f in files:
    im = Image.open(f).convert('RGB'); im.thumbnail((tw, tw))
    ims.append((f, im))
w, h = ims[0][1].size
rows = (len(ims) + cols - 1) // cols
sheet = Image.new('RGB', (cols * w + (cols - 1) * 6, rows * (h + 22)), 'white')
dr = ImageDraw.Draw(sheet)
for i, (f, im) in enumerate(ims):
    x = (i % cols) * (w + 6); y = (i // cols) * (h + 22)
    sheet.paste(im, (x, y + 22))
    num = ''.join(c for c in os.path.basename(f) if c.isdigit())
    lab = f"f{num}  t={int(num)/fps:.2f}s" if num else os.path.basename(f)
    dr.text((x + 4, y + 5), lab, fill='black')
sheet.save(out, quality=88)
print(out, sheet.size)

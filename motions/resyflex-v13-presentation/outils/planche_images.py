import sys, glob
from PIL import Image, ImageDraw
pat, out, cols, w = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
fs = sorted(glob.glob(pat), key=lambda f: float(f.split('_t')[1][:-4]))
ims = [Image.open(f) for f in fs]; h = int(ims[0].height * w / ims[0].width)
rows = (len(ims) + cols - 1) // cols
sh = Image.new('RGB', (cols * (w + 8), rows * (h + 30)), 'white'); d = ImageDraw.Draw(sh)
for i, (f, im) in enumerate(zip(fs, ims)):
    x = (i % cols) * (w + 8); y = (i // cols) * (h + 30); sh.paste(im.resize((w, h)), (x, y + 26)); d.text((x + 4, y + 6), f.split('_t')[1][:-4], fill='black')
sh.save(out, quality=85); print(sh.size)

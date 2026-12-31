# contact sheet of stills: python scripts/sheet.py out.jpg cols width a.jpg b.jpg ...
import sys, os
from PIL import Image, ImageDraw
out, cols, w, *fs = sys.argv[1:]; cols, w = int(cols), int(w); h = w * 16 // 9
S = Image.new("RGB", (cols * w, -(-len(fs) // cols) * h))
for i, p in enumerate(fs):
    im = Image.open(p).convert("RGB").resize((w, h), Image.LANCZOS); d = ImageDraw.Draw(im); d.rectangle([0, 0, 40, 13], fill="black"); d.text((3, 1), os.path.basename(p).split(".")[0][-4:], fill="yellow"); S.paste(im, (i % cols * w, i // cols * h))
S.save(out, quality=88)

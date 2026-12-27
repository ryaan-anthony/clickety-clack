"""Checks the emulator screenshots: the room is drawn full screen, taps do something, and the railway is kept."""
import os, sys
from PIL import Image, ImageChops, ImageStat
im = {f[:-4]: Image.open("shots/" + f).convert("RGB") for f in sorted(os.listdir("shots")) if f.endswith(".png")}
bad = []
for n, i in im.items():
    w, h = i.size; px = list(i.resize((108, 108)).getdata())
    rug = sum(b > r + 25 and g > r + 15 for r, g, b in px) / len(px)
    colours = len(set((r // 16, g // 16, b // 16) for r, g, b in px))
    print(f"{n}: {w}x{h} rug {rug:.0%}, {colours} colours")
    if colours < 40 or rug < .08: bad.append(n + " looks wrong")
def tray(i): w, h = i.size; return i.crop((0, int(h * .9), w, h))
def diff(a, b, f=lambda i: i): return sum(ImageStat.Stat(ImageChops.difference(f(im[a]), f(im[b]))).mean) / 3
for a, b, least, why, f in [("1-build", "2-piece", 1, "tapping a piece did nothing", lambda i: i), ("2-piece", "3-play", 5, "the play switch did nothing", tray), ("3-play", "4-moved", 1, "dragging did nothing", lambda i: i)]:
    d = diff(a, b, f); print(f"{a} to {b}: {d:.1f}")
    if d < least: bad.append(why)
d = diff("5-resumed", "6-restarted", tray); print(f"tray after restart: {d:.1f}")
if d > 4: bad.append("play mode was not kept after a restart")
print("FAIL: " + "; ".join(bad) if bad else "PASS"); sys.exit(bool(bad))

#!/usr/bin/env python3
"""Reusable chroma-key border floodfill + despill sprite cutout tool for Tam Quốc Béo."""
import sys, os, collections
from PIL import Image

def color_dist(c1, c2):
    return ((c1[0]-c2[0])**2 + (c1[1]-c2[1])**2 + (c1[2]-c2[2])**2) ** 0.5

def cutout_sprite(src_path, dst_path, mode="green"):
    im = Image.open(src_path).convert("RGBA")
    im.thumbnail((512, 512), Image.Resampling.LANCZOS)
    w, h = im.size
    px = im.load()
    corners = [px[2,2][:3], px[w-3,2][:3], px[2,h-3][:3], px[w-3,h-3][:3]]
    bg = tuple(sum(c[i] for c in corners)//4 for i in range(3))

    def is_bg(c):
        if color_dist(c, bg) < 88:
            return True
        if mode == "magenta" and c[0] > 180 and c[2] > 165 and c[1] < 110:
            return True
        if mode == "green" and c[1] > 180 and c[0] < 120 and c[2] < 120:
            return True
        return False

    visited = bytearray(w * h)
    q = collections.deque()
    for x in range(w):
        for y in (0, h - 1):
            idx = y * w + x
            if not visited[idx] and is_bg(px[x, y][:3]):
                visited[idx] = 1; q.append((x, y))
    for y in range(h):
        for x in (0, w - 1):
            idx = y * w + x
            if not visited[idx] and is_bg(px[x, y][:3]):
                visited[idx] = 1; q.append((x, y))
    while q:
        x, y = q.popleft()
        px[x, y] = (0, 0, 0, 0)
        for nx, ny in ((x+1,y),(x-1,y),(x,y+1),(x,y-1)):
            if 0 <= nx < w and 0 <= ny < h:
                idx = ny * w + nx
                if not visited[idx] and is_bg(px[nx, ny][:3]):
                    visited[idx] = 1; q.append((nx, ny))

    for y in range(1, h-1):
        for x in range(1, w-1):
            r, g, b, a = px[x, y]
            if a == 0: continue
            if px[x+1,y][3]==0 or px[x-1,y][3]==0 or px[x,y+1][3]==0 or px[x,y-1][3]==0:
                if mode == "magenta" and r > g + 35 and b > g + 35:
                    cap = min(r, b, g + 18)
                    px[x, y] = (min(r, cap), g, min(b, cap), int(a * 0.7))
                elif mode == "green" and g > r + 35 and g > b + 35:
                    px[x, y] = (r, min(g, max(r, b) + 12), b, int(a * 0.7))

    bbox = im.getbbox()
    if bbox: im = im.crop(bbox)
    im.thumbnail((286, 286), Image.Resampling.LANCZOS)
    canvas = Image.new("RGBA", (300, 300), (0, 0, 0, 0))
    canvas.paste(im, ((300 - im.width) // 2, 300 - im.height - 4), im)
    os.makedirs(os.path.dirname(dst_path), exist_ok=True)
    canvas.save(dst_path, "WEBP", quality=84, method=6)
    print(f"Saved {dst_path} ({os.path.getsize(dst_path)//1024} KB)")

if __name__ == "__main__":
    if len(sys.argv) < 4:
        print("Usage: cutout.py <src> <dst.webp> <magenta|green>")
        sys.exit(1)
    cutout_sprite(sys.argv[1], sys.argv[2], sys.argv[3])

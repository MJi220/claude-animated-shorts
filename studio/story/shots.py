# Writes shots.json (shots, crossfades, flash, planned cuts) for ../templates/scripts/short_qa.py
# usage: python3 story/shots.py out.json [bored|plate]
import json, re, sys
s = open(f"src/videos/{sys.argv[2] if len(sys.argv) > 2 else 'bored'}/story.ts").read(); total = int(re.search(r"TOTAL = (\d+)", s)[1])
shots = [{"id": int(i), "a": int(a), "b": total if b == "TOTAL" else int(b)} for i, a, b in re.findall(r"id: (\d+), a: (\d+), b: (\d+|TOTAL)", s)]
xf = [[a["a"] - int(n) // 2, a["a"] + int(n) // 2] for i, n in re.findall(r"(\d+): (\d+)", re.search(r"XFADE[^{]*\{([^}]*)\}", s)[1]) for a in shots if a["id"] == int(i)]
cuts = [[int(f), int(f)] for f in re.findall(r"f: (\d+), cut: true", s)]
json.dump({"shots": shots, "xfade": xf, "flash": [int(re.search(r"FLASH_AT = (\d+)", s)[1]) + k for k in (0, 6)], "planned": cuts}, open(sys.argv[1], "w")); print(len(shots), xf, cuts)

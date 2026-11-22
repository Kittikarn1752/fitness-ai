import json, sys, re
d = json.load(open(sys.argv[1], encoding="utf-8"))
recs = d if isinstance(d, list) else d.get("exercises", d)
print("type", type(d).__name__, "count", len(recs))
print(json.dumps(recs[0], ensure_ascii=False)[:900])
pats = sys.argv[2:]
for p in pats:
    rx = re.compile(p, re.I)
    hits = [r for r in recs if rx.search(r["name"])]
    print(f"\n== {p}: {len(hits)}")
    for r in hits[:8]:
        a = r.get("animation") or {}
        print(r["id"], "|", r["name"], "|", r.get("equipment"), "|", r.get("target"), "|", r.get("mediaStatus"), "|", (a.get("frames") or a.get("basePath") or str(a)[:80]))

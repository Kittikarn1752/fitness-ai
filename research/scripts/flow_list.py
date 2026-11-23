import json, sys, re
recs = json.load(open(sys.argv[1], encoding="utf-8"))
rx = re.compile(sys.argv[2], re.I)
eq = sys.argv[3] if len(sys.argv) > 3 else None
for r in recs:
    if r.get("mediaStatus") != "custom-svg": continue
    if eq and r.get("equipment") != eq: continue
    if rx.search(r["name"]):
        print(r["id"], "|", r["name"], "|", r["equipment"], "|", r["target"], "|", ",".join(r.get("secondaryMuscles", [])))

# -*- coding: utf-8 -*-
"""Builds roadmaps.ar.json from the English data plus the Arabic overrides in i18n.json.

Only fields that have a translation are overridden; everything else (ids, covers,
icons, resource URLs, and any stop text not translated yet) stays as it is, so the
Arabic site never renders an empty page.
"""
import json, io

en = json.load(open("roadmaps.json", encoding="utf-8"))
i18n = json.load(open("i18n.json", encoding="utf-8"))
tracks = i18n.get("tracks", {})
stops_ar = i18n.get("stops", {})

out = []
missing = []
for t in en:
    t = json.loads(json.dumps(t))  # deep copy
    tr = tracks.get(t["id"])
    if tr:
        for k in ("title", "description", "outcome", "level", "duration"):
            if tr.get(k):
                t[k] = tr[k]
    else:
        missing.append(t["id"])
    for i, s in enumerate(t.get("stops", [])):
        st = stops_ar.get("%s:%d" % (t["id"], i))
        if not st:
            continue
        for k in ("title", "skill", "detail", "task", "portfolio", "requirement", "duration"):
            if st.get(k):
                s[k] = st[k]
        if st.get("tasks"):
            s["tasks"] = st["tasks"]
        if st.get("resources"):
            for j, r in enumerate(s.get("resources", [])):
                if j < len(st["resources"]) and st["resources"][j]:
                    r["label"] = st["resources"][j]
        if s.get("certificate") and isinstance(s["certificate"], dict) and st.get("cert_note"):
            s["certificate"]["note"] = st["cert_note"]
        s["translated"] = True
    out.append(t)

with open("roadmaps.ar.json", "w", encoding="utf-8") as f:
    f.write(json.dumps(out, ensure_ascii=False, indent=2) + "\n")

# profile page: same shape as profile.json, overridden path by path
try:
    prof_en = json.load(open("profile.json", encoding="utf-8"))
except FileNotFoundError:
    prof_en = None
if prof_en is not None:
    prof = json.loads(json.dumps(prof_en))
    def put(obj, path, val):
        parts = path.replace("[", ".").replace("]", "").split(".")
        cur = obj
        for p in parts[:-1]:
            cur = cur[int(p)] if isinstance(cur, list) else cur[p]
        last = parts[-1]
        if isinstance(cur, list):
            cur[int(last)] = val
        else:
            cur[last] = val
    pcount = 0
    for path, val in i18n.get("profile", {}).items():
        try:
            put(prof, path, val)
            pcount += 1
        except (KeyError, IndexError, ValueError):
            print("profile path skipped:", path)
    with open("profile.ar.json", "w", encoding="utf-8") as f:
        f.write(json.dumps(prof, ensure_ascii=False, indent=2) + "\n")
    print("profile strings translated:", pcount, "of", len(i18n.get("profile", {})))

done_tracks = len([t for t in en if t["id"] in tracks])
print("tracks translated:", done_tracks, "of", len(en))
print("tracks without any translation:", missing)
print("stops translated:", len(stops_ar))
print("bytes:", len(open("roadmaps.ar.json", encoding="utf-8").read()))

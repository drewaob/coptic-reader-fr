#!/usr/bin/env python3
"""messe13.json (diapos FR brutes) -> data/clergy.json : prières du clergé + texte intégral par diapositive."""
import json, re, sys
SRC, OUT = sys.argv[1], sys.argv[2]
KEEP = set("à a y ô o en au du de le la ou et un il je ne ni me te se ce on tu si es l' d' j' n' s' c' qu' m' t' ai as va".split())
SECTIONS = [  # (id, titre, première, dernière diapo)
 ("action-de-grace", "Prière de l’Action de grâce", 5, 9),
 ("encens", "Oraisons de l’encens (veille et aube)", 10, 11),
 ("benediction-finale", "Bénédiction finale (longue)", 45, 48),
 ("preparation", "Prière de la préparation", 50, 51),
 ("agneau", "Procession de l’Agneau", 52, 53),
 ("evangile", "Oraison de l’Évangile", 67, 69),
 ("voile", "Oraison du voile", 71, 71),
 ("paix", "Oraison pour la paix", 72, 81),
 ("reconciliation-basile", "Prière de la réconciliation (Basile)", 82, 84),
 ("careme", "Implorations pour le Carême", 353, 357),
 ("reconciliation-2", "Prière de la réconciliation (1)", 358, 362),
 ("reconciliation-3", "Prière de la réconciliation (2)", 363, 364),
]
def clean(t):
    t = re.sub(r"\(cid:\d+\)", " ", t)
    out = []
    for w in t.split():
        core = re.sub(r"[^\wÀ-ÿ’']", "", w)
        if len(core) <= 2 and core.lower() not in KEEP and not re.search(r"[A-Za-zÀ-ÿ]{3}", w):
            if not re.fullmatch(r"[.,;:!?»«\-–]+", w):
                continue
        out.append(w)
    s = " ".join(out)
    s = re.sub(r"\s+([,.;:!?»])", r"\1", s)
    return re.sub(r"\s{2,}", " ", s).strip()
slides = {}
for s in json.load(open(SRC, encoding="utf8")):
    txt = clean(" ".join(x["t"] for x in s["l"]))
    if len(txt) > 12: slides[s["n"]] = txt
sec = []
for sid, title, a, b in SECTIONS:
    sec.append({"id": sid, "title": title, "slides": [[n, slides[n]] for n in range(a, b + 1) if n in slides]})
full = [[n, t] for n, t in sorted(slides.items())]
json.dump({"source": "Messe V13.1 (diaporama du diocèse), colonne française", "sections": sec, "full": full},
          open(OUT, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
print(len(sec), "sections,", len(full), "diapos")

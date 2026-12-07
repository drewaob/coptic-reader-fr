#!/usr/bin/env python3
"""Extrait l'Agpia (PDF du diocèse, psaumes Septante) vers data/agpia.json.

Ne garde que le texte français (polices Calibri*). Les polices coptes
(AvvaMarcos, ArialCoptic, SegoeUIHistoric, CSAvvaShenouda) sont ignorées.
Usage : python3 -I build_agpia.py <agpia.pdf> <sortie.json>
"""
import json, re, sys
import pdfplumber

HOURS = [
    ("introduction", "Introduction de chaque heure", 10, 16),
    ("aube", "Prière de l’aube", 17, 50),
    ("tierce", "Prière de la 3ᵉ heure", 51, 70),
    ("sexte", "Prière de la 6ᵉ heure", 71, 90),
    ("none", "Prière de la 9ᵉ heure", 91, 110),
    ("vepres", "Prière de la 11ᵉ heure", 111, 126),
    ("complies", "Prière de la 12ᵉ heure", 127, 144),
    ("voile", "Prière de la fermeture du voile", 145, 156),
    ("minuit", "Prière de minuit", 157, 191),
    ("absolution", "Prière d’absolution pour les prêtres", 192, 202),
    ("diverses", "Prières diverses", 203, 215),
]
FOOT = re.compile(r"\|\s*\d+\s*$")
COPTIC_FONTS = ("avva", "arialcoptic", "segoeui", "csavva")


def page_lines(page):
    """Regroupe les caractères Calibri par ligne -> (texte, gras, italique, centré)."""
    chars = [c for c in page.chars if not any(f in c["fontname"].lower() for f in COPTIC_FONTS)]
    # les colonnes coptes/FR cohabitent à l'intro : on garde la colonne par x
    rows = {}
    for c in chars:
        rows.setdefault(round(c["top"] / 3), []).append(c)
    out = []
    w = page.width
    for k in sorted(rows):
        cs = sorted(rows[k], key=lambda c: c["x0"])
        txt = ""
        last = None
        for c in cs:
            if last is not None and c["x0"] - last["x1"] > c["size"] * 0.14:
                txt += " "
            txt += c["text"]
            last = c
        txt = re.sub(r"\s+", " ", txt).strip()
        if not txt:
            continue
        bold = sum("Bold" in c["fontname"] for c in cs) / len(cs) > 0.6
        ital = sum("Italic" in c["fontname"] for c in cs) / len(cs) > 0.6
        x0, x1 = cs[0]["x0"], cs[-1]["x1"]
        centered = abs((x0 + x1) / 2 - w / 2) < w * 0.06 and (x1 - x0) < w * 0.7
        size = max(c["size"] for c in cs)
        out.append(dict(t=txt, b=bold, i=ital, c=centered, s=size, y=cs[0]["top"]))
    return out


def clean_blocks(lines):
    """Lignes -> blocs : h (titre), r (rubrique italique), p (paragraphe)."""
    blocks, buf = [], []

    def flush():
        nonlocal buf
        if buf:
            txt = " ".join(buf)
            txt = re.sub(r"\s+([;:!?»])", r" \1", txt)
            txt = txt.replace("- ", "-") if False else txt
            blocks.append({"k": "p", "t": txt})
            buf = []

    for ln in lines:
        t = ln["t"]
        if FOOT.search(t) or re.fullmatch(r"\d+", t):
            continue
        if re.fullmatch(r"(ème|ᵉ|ère|er|e|èm)", t) or t.startswith("Psaume Page") or t.startswith("Début du psaume"):
            continue
        if ln["i"] and not ln["b"] and ln["c"]:
            flush()
            blocks.append({"k": "r", "t": t})
        elif ln["c"] and (ln["b"] or ln["s"] > 12.5) and len(t) < 70 and not t[0].islower():
            flush()
            blocks.append({"k": "h", "t": t})
        elif ln["i"] and (ln["c"] or len(t) < 90):
            flush()
            blocks.append({"k": "r", "t": t})
        elif ln["b"] and len(t) < 80 and re.match(r"^(Psaume|Évangile|Épître|Épitre|Actes|Litanie|Gloire|Alléluia)", t):
            flush()
            blocks.append({"k": "h", "t": t})
        else:
            buf.append(t)
            if re.search(r"[\.!?»:]$", t) and len(t) < 45:
                flush()
    flush()
    # fusion des titres consécutifs vides de sens + suppression doublons
    res = []
    for b in blocks:
        if res and b["k"] == "r" and res[-1]["k"] == "r":
            res[-1]["t"] += " " + b["t"]
        elif res and res[-1] == b:
            continue
        else:
            res.append(b)
    return res


def main(pdf, out):
    book = {"id": "agpia", "title": "La Sainte Agpia — Prières des Heures", "source":
            "Diocèse copte orthodoxe de Paris et du Nord de la France — psaumes de la Septante (trad. R.P. Placide Deseille)",
            "hours": []}
    with pdfplumber.open(pdf) as doc:
        for hid, title, a, b in HOURS:
            sections, cur = [], {"title": None, "blocks": []}
            for pn in range(a, b + 1):
                page = doc.pages[pn - 1]
                blocks = clean_blocks(page_lines(page))
                for bl in blocks:
                    if bl["k"] == "h":
                        if bl["t"].strip().lower() == title.lower() or bl["t"].lower().startswith(("prière de", "introduction de")):
                            continue  # en-tête courant
                        if cur["blocks"]:
                            sections.append(cur)
                        cur = {"title": bl["t"], "blocks": []}
                    else:
                        cur["blocks"].append(bl)
                cur["blocks"].append({"k": "pb", "n": pn}) if False else None
            if cur["blocks"] or cur["title"]:
                sections.append(cur)
            # fusionne les sections sans titre au début
            for i, s in enumerate(sections):
                if not s["title"]:
                    s["title"] = title if i == 0 else "…"
            book["hours"].append({"id": hid, "title": title, "pages": [a, b], "sections": sections})
    drop = re.compile(r"^((?:- [IVXL]+ - )?)([A-ZÉ]) ([a-zéèêàâîôûçœ])")
    for h in book["hours"]:
        for sec in h["sections"]:
            if sec["title"].startswith("Psaume") or sec["title"].startswith("Gloire"):
                for bl in sec["blocks"]:
                    if bl["k"] == "p":
                        bl["t"] = drop.sub(lambda m: m.group(1) + m.group(2) + m.group(3), bl["t"])
    json.dump(book, open(out, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    n = sum(len(s["blocks"]) for h in book["hours"] for s in h["sections"])
    print("heures:", len(book["hours"]), "sections:", sum(len(h["sections"]) for h in book["hours"]), "blocs:", n)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

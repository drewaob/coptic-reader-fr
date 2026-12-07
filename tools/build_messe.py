#!/usr/bin/env python3
"""Extrait la colonne française du diaporama « Messe V13.1 » -> data/messe13.json (une entrée par diapositive)."""
import json, re, sys
import pdfplumber

STOP = set("le la les de des du un une et en que qui est à au aux pour par sur dans ce cette ces nous vous ton ta tes notre nos votre ses son sa Il il Elle ne pas se tu je te me ô Ô amen Seigneur Dieu avec ou car afin dont comme mon ma mes qu'il d'une".split())
ARABIC_FONT = ("calibri", "tahoma", "arial", "times", "aptos", "comic")


def is_french(words):
    ws = [w.strip(".,;:!?«»()'’").lower() for w in words]
    ws = [w for w in ws if w]
    if len(ws) < 2:
        return False
    sw = sum(1 for w in ws if w in STOP)
    odd = sum(1 for w in words if re.search(r"[@+8#\\\[\]{}|~]", w))
    return sw / len(ws) > 0.18 and odd / len(ws) < 0.15


def columns(chars):
    chars = sorted(chars, key=lambda c: c["x0"])
    cols, cur, last = [], [], None
    for c in chars:
        if last is not None and c["x0"] - last > 28:
            cols.append(cur); cur = []
        cur.append(c); last = max(last or 0, c["x1"]) if cur[:-1] else c["x1"]
        last = c["x1"] if not cur[:-1] else max(last, c["x1"])
    if cur: cols.append(cur)
    return cols


def lines(chars):
    rows = {}
    for c in chars:
        rows.setdefault(round(c["top"] / 4), []).append(c)
    out = []
    for k in sorted(rows):
        cs = sorted(rows[k], key=lambda c: c["x0"]); t = ""; last = None
        for c in cs:
            if last is not None and c["x0"] - last["x1"] > c["size"] * 0.2: t += " "
            t += c["text"]; last = c
        t = re.sub(r"\s+", " ", t).strip()
        if t: out.append((t, sum("Bold" in c["fontname"] for c in cs) / len(cs) > .5, max(c["size"] for c in cs)))
    return out


def main(pdf, out):
    slides = []
    with pdfplumber.open(pdf) as d:
        for i, pg in enumerate(d.pages, 1):
            try:
                chars = [c for c in pg.chars if not any(f in c["fontname"].lower() for f in ("avva", "athanasius", "arialcoptic"))]
            except Exception:
                continue
            chars = [c for c in chars if c["text"].strip() and not re.match(r"[؀-ۿﭐ-﻿]", c["text"])]
            keep = []
            for col in columns(chars):
                lns = lines(col)
                words = " ".join(l[0] for l in lns).split()
                # ignorer le texte arabe/copte translittéré résiduel
                if is_french(words):
                    keep.append((col[0]["x0"], lns))
            keep.sort()
            txt = []
            for _, lns in keep:
                for t, b, s in lns:
                    txt.append({"t": t, "b": b, "s": round(s)})
            if txt: slides.append({"n": i, "l": txt})
    json.dump(slides, open(out, "w", encoding="utf8"), ensure_ascii=False, separators=(",", ":"))
    print("diapos:", len(slides))

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])

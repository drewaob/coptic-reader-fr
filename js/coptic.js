/* Calendrier copte : date copte, Pâques orthodoxe, fêtes, jeûnes et temps liturgiques. */
(function (G) {
  const EPOCH = 103605; // RD du 1er Tout de l'an 1 (ère des martyrs)
  const MONTHS = ["Tout", "Babah", "Hatour", "Kiahk", "Toubah", "Amshir", "Baramhat", "Baramoudah",
    "Bashans", "Baounah", "Abib", "Misra", "Nasie"];
  const MONTHS_AR = ["توت", "بابه", "هاتور", "كيهك", "طوبة", "أمشير", "برمهات", "برمودة", "بشنس", "بؤونة", "أبيب", "مسرى", "نسئ"];
  const DAYS = ["dimanche", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi"];
  const GREG_MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

  const rd = (y, m, d) => Math.floor(Date.UTC(y, m - 1, d) / 864e5) + 719163;
  const fromRd = (r) => { const t = new Date((r - 719163) * 864e5); return [t.getUTCFullYear(), t.getUTCMonth() + 1, t.getUTCDate()]; };
  const fixed = (y, m, d) => EPOCH - 1 + 365 * (y - 1) + Math.floor(y / 4) + 30 * (m - 1) + d;

  function toCoptic(y, m, d) {
    const r = rd(y, m, d);
    const cy = Math.floor((4 * (r - EPOCH) + 1463) / 1461);
    const cm = Math.floor((r - fixed(cy, 1, 1)) / 30) + 1;
    const cd = r + 1 - fixed(cy, cm, 1);
    return { y: cy, m: cm, d: cd };
  }
  const fromCoptic = (cy, cm, cd) => fromRd(fixed(cy, cm, cd));

  // Pâques orthodoxe (calendrier julien -> grégorien), valable 1900-2099
  function easter(y) {
    const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7;
    const mo = Math.floor((d + e + 114) / 31), da = ((d + e + 114) % 31) + 1;
    return rd(y, mo, da) + 13;
  }

  const dow = (r) => new Date((r - 719163) * 864e5).getUTCDay();
  const fmtG = (r, withDay) => { const [y, m, d] = fromRd(r); return (withDay ? DAYS[dow(r)] + " " : "") + d + (d === 1 ? "er " : " ") + GREG_MONTHS[m - 1] + " " + y; };
  const fmtC = (c) => c.d + " " + MONTHS[c.m - 1] + " " + c.y;
  const iso = (r) => { const [y, m, d] = fromRd(r); return y + "-" + String(m).padStart(2, "0") + "-" + String(d).padStart(2, "0"); };
  const parseIso = (s) => { const [y, m, d] = s.split("-").map(Number); return rd(y, m, d); };
  const ord = (i) => i + (i === 1 ? "er" : "e");

  // Année liturgique copte (1er Tout -> Nasie) qui contient la date r
  const copticYearOf = (r) => toCoptic(...fromRd(r)).y;

  function feasts(cy) {
    const E = easter(fromRd(rd(...fromCoptic(cy, 8, 1)))[0]);
    const out = [];
    const add = (r, name, kind) => out.push({ r, name, kind });
    const f = (m, d) => rd(...fromCoptic(cy, m, d));
    add(f(1, 1), "Nouvel An copte (Nayrouz)", "fete");
    add(f(1, 17), "Fête de la Croix", "fete");
    add(f(3, 16), "Début du jeûne de la Nativité", "jeune");
    const k1 = f(4, 1), s1 = k1 - dow(k1);
    for (let i = 0; i < 4; i++) add(s1 + 7 * i, `${ord(i + 1)} dimanche de Kiahk`, "dimanche");
    const nat = rd(fromRd(f(1, 1))[0] + 1, 1, 7); // 25 déc. julien = 7 janv. grégorien
    add(nat - 2, "Paramon de la Nativité", "fete");
    add(nat, "Nativité du Seigneur", "fete");
    add(f(5, 6), "Circoncision", "fete");
    add(f(5, 10), "Paramon de la Théophanie", "fete");
    add(f(5, 11), "Théophanie (Baptême du Christ)", "fete");
    add(f(5, 13), "Noces de Cana", "fete");
    add(f(6, 8), "Présentation du Seigneur au Temple", "fete");
    add(E - 69, "Jeûne de Jonas", "jeune");
    add(E - 66, "Pâque de Jonas", "fete");
    add(E - 57, "Samedi avant le Grand Carême", "dimanche");
    add(E - 56, "Dimanche avant le Grand Carême", "dimanche");
    add(E - 55, "Début du Grand Carême", "jeune");
    for (let i = 1; i <= 6; i++) add(E - 56 + 7 * i, `${ord(i)} dimanche du Grand Carême`, "dimanche");
    add(f(7, 10), "Fête de l’Invention de la Croix", "fete");
    add(f(7, 29), "Annonciation", "fete");
    add(E - 8, "Samedi de Lazare", "fete");
    add(E - 7, "Dimanche des Rameaux", "fete");
    ["Lundi", "Mardi", "Mercredi"].forEach((n, i) => add(E - 6 + i, n + " de la Semaine Sainte", "semaine"));
    add(E - 3, "Jeudi de l’Alliance (Jeudi Saint)", "semaine");
    add(E - 2, "Vendredi Saint", "semaine");
    add(E - 1, "Samedi de la Lumière", "semaine");
    add(E, "Résurrection (Pâques)", "fete");
    add(E + 1, "2ᵉ jour de la Résurrection", "fete");
    add(E + 7, "Dimanche de Thomas", "dimanche");
    for (let i = 2; i <= 6; i++) add(E + 7 * i, `${i}ᵉ dimanche de la Pentecôte`, "dimanche");
    add(f(9, 24), "Entrée du Seigneur en Égypte", "fete");
    add(E + 39, "Ascension", "fete");
    add(E + 49, "Pentecôte", "fete");
    add(E + 50, "Début du jeûne des Apôtres", "jeune");
    add(f(11, 5), "Fête des Apôtres", "fete");
    add(f(12, 1), "Début du jeûne de la Vierge", "jeune");
    add(f(12, 13), "Transfiguration", "fete");
    add(f(12, 16), "Assomption de la Vierge Marie", "fete");
    return out.sort((a, b) => a.r - b.r);
  }

  // Temps liturgique de la date r
  function season(r) {
    const c = toCoptic(...fromRd(r));
    const E = easter(fromRd(rd(...fromCoptic(c.y, 8, 1)))[0]);
    if (r >= E - 69 && r <= E - 66) return { id: "jonas", fr: "Jeûne de Jonas" };
    if (r >= E - 55 && r <= E - 8) return { id: "careme", fr: "Grand Carême" };
    if (r >= E - 7 && r <= E - 1) return { id: "semaine", fr: "Semaine Sainte" };
    if (r >= E && r <= E + 49) return { id: "pentecote", fr: "Cinquantaine pascale" };
    if (r >= E + 50 && (c.m < 11 || (c.m === 11 && c.d < 5))) return { id: "apotres", fr: "Jeûne des Apôtres" };
    if (c.m === 12 && c.d <= 15) return { id: "vierge", fr: "Jeûne de la Vierge" };
    const nat = rd(fromRd(rd(...fromCoptic(c.y, 1, 1)))[0] + 1, 1, 7);
    if (r < nat && c.m === 4) return { id: "kiahk", fr: "Mois de Kiahk (Jeûne de la Nativité)" };
    if (r < nat && (c.m === 3 && c.d >= 16)) return { id: "nativite-jeune", fr: "Jeûne de la Nativité" };
    if (r >= nat && (c.m === 4 || (c.m === 5 && c.d <= 13))) return { id: "nativite", fr: "Temps de la Nativité et de la Théophanie" };
    if (c.m === 1 && c.d <= 17) return { id: "nayrouz", fr: "Temps du Nouvel An copte" };
    return { id: "standard", fr: "Temps ordinaire" };
  }

  G.Cop = { copticYearOf, MONTHS, MONTHS_AR, DAYS, GREG_MONTHS, rd, fromRd, toCoptic, fromCoptic, easter, feasts, season, fmtC, fmtG, dow, iso, parseIso };
})(window);

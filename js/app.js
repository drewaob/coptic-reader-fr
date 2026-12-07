/* Lecteur Copte — Diocèse de Paris et du Nord de la France. Application statique (aucune dépendance). */
(function () {
"use strict";
const C = window.Cop;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const ROLE = { priest: "Prêtre", deacon: "Diacre", people: "Peuple", bishop: "Évêque" };

/* ---------- réglages & stockage ---------- */
const LS = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} } };
const S = Object.assign({ fs: 20, theme: "parchment", cop: true, fr: true, ar: true, stack: false, slides: false, cf: "noto", anaphora: "auto", bishop: false, date: null }, LS.get("cr.settings", {}));
const save = () => LS.set("cr.settings", S);
function applySettings() {
  document.documentElement.dataset.theme = S.theme;
  document.documentElement.style.setProperty("--fs", S.fs + "px");
  const CF = { noto: '"Noto Sans Coptic","Coptic1","Arial Coptic"', c1: '"Coptic1","Noto Sans Coptic","Arial Coptic"', arial: '"Arial Coptic","Noto Sans Coptic","Coptic1"' }[S.cf] || '"Noto Sans Coptic"';
  document.documentElement.style.setProperty("--cop", CF + ",sans-serif");
  document.documentElement.style.setProperty("--ui", '"DCO","EB Garamond",' + CF + ",Georgia,serif");
  const m = $('meta[name=theme-color]'); if (m) m.content = S.theme === "dark" ? "#3b0704" : "#690C07";
}

/* ---------- icônes ---------- */
const P = {
  cross: '<path d="M12 3v18M4 12h16"/><path d="M12 3l-2 2h4zM12 21l-2-2h4zM3 12l2-2v4zM21 12l-2-2v4z"/>',
  sun: '<circle cx="12" cy="14" r="4"/><path d="M12 4v3M4 14H2M22 14h-2M5.5 7.5L7 9M18.5 7.5L17 9M3 20h18"/>',
  dove: '<path d="M4 14c4 0 6-2 8-5 1 3 3 4 6 4-1 3-4 6-8 6-3 0-5-1-6-5z"/><path d="M12 9c0-3 1-5 3-6M18 13l3 2"/>',
  book: '<path d="M4 5c3-1 6-1 8 1 2-2 5-2 8-1v14c-3-1-6-1-8 1-2-2-5-2-8-1z"/><path d="M12 6v14"/>',
  lamp: '<path d="M12 3c2 3 3 5 0 8-3-3-2-5 0-8z"/><path d="M8 21h8M9 21v-6h6v6"/>',
  moon: '<path d="M20 14A8 8 0 1 1 10 4a6.5 6.5 0 0 0 10 10z"/>',
  censer: '<path d="M12 2v5M9 7h6l2 6a5 5 0 0 1-10 0z"/><path d="M8 21h8M10 17h4"/>',
  chalice: '<path d="M7 4h10c0 5-2 8-5 8S7 9 7 4z"/><path d="M12 12v6M8 21h8M10 18h4"/>',
  veil: '<path d="M3 4h18M5 4c2 4 2 10 0 16M19 4c-2 4-2 10 0 16M9 4c1 4 1 10 0 16M15 4c-1 4-1 10 0 16"/>',
  psalter: '<path d="M5 20c0-6 3-10 7-10s7 4 7 10"/><path d="M8 20V12M12 20V9M16 20V12M4 6l16 0"/>',
  calendar: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M9 3v4M15 3v4"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
  settings: '<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',
  search: '<circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  back: '<path d="M19 12H5M11 6l-6 6 6 6"/>',
  star: '<path d="M12 3l2.7 6 6.3.6-4.8 4.3 1.5 6.3L12 17l-5.7 3.2 1.5-6.3L3 9.6 9.3 9z"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"/>',
  archive: '<rect x="3" y="4" width="18" height="5"/><path d="M5 9v10h14V9M10 13h4"/>',
  mitre: '<path d="M5 20h14M7 20V10l5-7 5 7v10M12 9v6M9.5 12h5"/>',
  scroll: '<path d="M8 4h11v13a3 3 0 0 1-3 3H6a3 3 0 0 0 3-3V4zM8 4a3 3 0 0 0-3 3v1h3"/><path d="M12 9h4M12 13h4"/>',
  print: '<path d="M7 9V3h10v6M7 17H4v-7h16v7h-3M7 14h10v7H7z"/>',
  text: '<path d="M4 7V5h16v2M9 19h6M12 5v14"/>',
};
const svg = (n, cls = "") => `<svg viewBox="0 0 24 24" class="${cls}" aria-hidden="true">${P[n] || ""}</svg>`;
document.body.insertAdjacentHTML("afterbegin", `<svg width="0" height="0" style="position:absolute"><symbol id="i-cross" viewBox="0 0 24 24">${P.cross}</symbol></svg>`);

/* ---------- données ---------- */
const cache = new Map();
async function jget(url) {
  if (cache.has(url)) return cache.get(url);
  const p = fetch(url).then((r) => { if (!r.ok) throw new Error(url + " " + r.status); return r.json(); });
  cache.set(url, p); p.catch(() => cache.delete(url));
  return p;
}
const D = (p) => jget("data/" + p);
const BOOKS = {
  "divine-liturgie": { t: "Divine Liturgie", route: "liturgie" },
  "psalmodie-annuelle": { t: "Psalmodie annuelle", route: "psalmodie" },
  "hymnes-communion-saints": { t: "Hymnes et glorifications", route: "hymnes" },
  "psalmodie-kiahk": { t: "Psalmodie de Kiahk", route: "kiahk" },
};
const loadedBooks = {};
async function loadBook(id) {
  if (loadedBooks[id]) return loadedBooks[id];
  const idx = await D(`books/${id}/index.json`);
  const files = await Promise.all(idx.files.map((f) => D(`books/${id}/${f}`)));
  const variants = {}, choices = { ...idx.choices };
  files.forEach((f) => { Object.assign(choices, f.choices || {}); for (const [k, v] of Object.entries(f.variants)) variants[k] = v.blocks; });
  return (loadedBooks[id] = { id, idx, variants, choices });
}

/* ---------- date, contexte du jour, synaxaire ---------- */
const todayRd = () => { const n = new Date(); return C.rd(n.getFullYear(), n.getMonth() + 1, n.getDate()); };
const curRd = () => (S.date != null ? S.date : todayRd());
const dd = (rd) => { const [y, m, d] = C.fromRd(rd); return String(d).padStart(2, "0") + "-" + String(m).padStart(2, "0") + "-" + y; };
const krCache = {};
async function kreadings(rd, lang = 1) {
  const key = lang + ":" + rd;
  if (krCache[key]) return krCache[key];
  const lk = "cr.kr." + key, saved = LS.get(lk);
  const p = (async () => {
    try {
      const r = await fetch(`https://api.katameros.app/readings/gregorian/${dd(rd)}?languageId=${lang}&bibleId=${lang}`);
      if (!r.ok) throw new Error(r.status);
      const j = await r.json(); LS.set(lk, j); trimKr(lk); return j;
    } catch (e) { if (saved) return saved; throw e; }
  })();
  krCache[key] = p; p.catch(() => delete krCache[key]);
  return p;
}
function trimKr(newest) {
  try {
    const keys = Object.keys(localStorage).filter((k) => k.startsWith("cr.kr."));
    if (keys.length > 40) keys.filter((k) => k !== newest).slice(0, keys.length - 40).forEach((k) => localStorage.removeItem(k));
  } catch {}
}
function synaxTitles(j) {
  const out = [];
  for (const s of j?.sections || []) for (const ss of s.subSections || []) if (/synax/i.test(ss.title || "")) for (const r of ss.readings || []) if (r.title) out.push(r.title.replace(/\.$/, ""));
  return out;
}
const SAINT_STOP = new Set("martyre saint saints sainte saintes departement dormition apparition commemoration pape eveque patriarche alexandrie ville enfant enfants pere peres moine moines ermite avec dans pour dont consecration eglise reliques translation transfert miracle apotre apotres disciple prophete celebration naissance nativite memoire ordination mort lettre christ jesus seigneur notre dieu vierge marie evangeliste anges bienheureux bienheureuse abba anba martyrs archeveque monastere desert entree sortie fete jour mois annee premier grand grande hommes femmes cent cinquante vingt quatre trois deux douze soixante trente quarante pitie roi reine jean".split(" "));
function saintTokens(titles) {
  const t = new Set();
  for (const x of titles) norm(x).split(/[^a-z0-9]+/).forEach((w) => { if (w.length >= 4 && !SAINT_STOP.has(w)) t.add(w); });
  return t;
}
const OCC_MAP = [ // [clé occasion, id de section communion]
  ["nayrouz", "nayrouz"], ["cross", "croix"], ["kiahk", "kiahk"], ["nativity_paramoun", "paramoun-nativite"], ["nativity", "nativite"],
  ["circumcision", "circoncision"], ["epiphany_paramoun", "paramoun-theophanie"], ["epiphany", "theophanie"], ["cana", "cana"],
  ["jonah", "ninive"], ["presentation", "entree-temple"], ["lent", "careme"], ["annunciation", "annonciation"], ["lazarus", "lazare"],
  ["palm_sunday", "rameaux"], ["holy_saturday", "samedi-saint"], ["resurrection", "resurrection"], ["thomas_sunday", "resurrection"],
  ["ascension", "ascension"], ["pentecost", "pentecote-apotres"], ["apostles_fast", "pentecote-apotres"], ["apostles_feast", "pentecote-apotres"],
  ["egypt", "entree-egypte"], ["transfiguration", "transfiguration"], ["virgin", "vierge"], ["month29", "vingt-neuf"],
];
function occasionsFor(r) {
  const c = C.toCoptic(...C.fromRd(r)), E = C.easter(C.fromRd(C.rd(...C.fromCoptic(c.y, 8, 1)))[0]);
  const nat = C.rd(C.fromRd(C.rd(...C.fromCoptic(c.y, 1, 1)))[0] + 1, 1, 7), o = [];
  const w = C.dow(r);
  if (r >= E - 69 && r <= E - 66) o.push("jonah");
  if (r >= E - 55 && r <= E - 9) { o.push("lent", w === 0 || w === 6 ? "lent_weekends" : "lent_weekdays"); }
  if (r === E - 8) o.push("lazarus");
  if (r === E - 7) o.push("palm_sunday");
  if (r === E - 1) o.push("holy_saturday");
  if (r === E - 3) o.push("holy_thursday");
  if (r >= E && r < E + 39) o.push("resurrection");
  if (r === E + 7) o.push("thomas_sunday");
  if (r >= E + 39 && r < E + 49) o.push("ascension");
  if (r === E + 49) o.push("pentecost");
  if (r >= E + 50 && (c.m < 11 || (c.m === 11 && c.d < 5))) o.push("apostles_fast");
  if (c.m === 11 && c.d === 5) o.push("apostles_feast");
  if (c.m === 1 && c.d <= 16) o.push("nayrouz");
  if ((c.m === 1 && c.d >= 17) && c.d <= 21 || (c.m === 7 && c.d === 10)) o.push("cross");
  if (c.m === 4 && r < nat) o.push("kiahk");
  if (r === nat - 2) o.push("nativity_paramoun");
  if (r >= nat && (c.m === 4 || (c.m === 5 && c.d <= 5))) o.push("nativity");
  if (c.m === 5 && c.d === 6) o.push("circumcision");
  if (c.m === 5 && c.d === 10) o.push("epiphany_paramoun");
  if (c.m === 5 && (c.d === 11 || c.d === 12)) o.push("epiphany");
  if (c.m === 5 && c.d === 13) o.push("cana");
  if (c.m === 6 && c.d === 8) o.push("presentation");
  if (c.m === 7 && c.d === 29) o.push("annunciation");
  if (c.m === 9 && c.d === 24) o.push("egypt");
  if (c.m === 12 && c.d === 13) o.push("transfiguration");
  if (c.m === 12 && c.d <= 16) o.push("virgin");
  if (c.d === 29 && c.m !== 4) o.push("month29");
  return o;
}
const OCC_LABEL = { lent: "Grand Carême", jonah: "Jeûne de Ninive", lazarus: "Samedi de Lazare", palm_sunday: "Dimanche des Rameaux", holy_saturday: "Samedi saint", holy_thursday: "Jeudi Saint", resurrection: "Temps pascal", thomas_sunday: "Dimanche de Thomas", ascension: "Ascension", pentecost: "Pentecôte", apostles_fast: "Jeûne des Apôtres", apostles_feast: "Fête des Apôtres", nayrouz: "Nayrouz", cross: "Fête de la Croix", kiahk: "Kiahk", nativity_paramoun: "Paramoun de la Nativité", nativity: "Nativité", circumcision: "Circoncision", epiphany_paramoun: "Paramoun de la Théophanie", epiphany: "Théophanie", cana: "Noces de Cana", presentation: "Présentation au Temple", annunciation: "Annonciation", egypt: "Entrée en Égypte", transfiguration: "Transfiguration", virgin: "Jeûne de la Vierge", month29: "29 du mois copte" };
const ctxCache = {};
async function contextFor(r) {
  const k = r + "|" + S.anaphora + "|" + S.bishop;
  if (ctxCache[k]) return ctxCache[k];
  const c = C.toCoptic(...C.fromRd(r)), occ = occasionsFor(r), w = C.dow(r);
  let titles = [];
  try { titles = synaxTitles(await kreadings(r)); } catch {}
  const fixed = [];
  if (c.d === 12) fixed.push("michel");
  if (c.d === 21) fixed.push("vierge");
  const ana = S.anaphora !== "auto" ? S.anaphora : (occ.some((x) => ["nativity", "nativity_paramoun", "epiphany", "epiphany_paramoun", "resurrection", "ascension", "pentecost", "thomas_sunday"].includes(x)) ? "gregory" : (occ.includes("lent") ? "cyril" : "basil"));
  return (ctxCache[k] = { r, c, occ, titles, tokens: saintTokens(titles), fixed, tune: w <= 2 ? "adam" : "watos", ana, bishop: S.bishop, season: C.season(r) });
}
function matchOption(o, ctx) {
  if (o.axis === "occasion") return ctx.occ.includes(o.key) ? 3 : 0;
  if (o.axis === "anaphora") return o.key === ctx.ana ? 3 : 0;
  if (o.axis === "presence") return ctx.bishop ? 3 : 0;
  if (o.axis === "tune") return o.key === ctx.tune ? 3 : 0;
  if (o.axis) return 0;
  const lab = norm(o.label?.fr || "");
  if (!lab) return 0;
  for (const f of ctx.fixed) if (lab.includes(f)) return 2;
  for (const t of ctx.tokens) if (lab.includes(t)) return 2;
  return 0;
}

/* ---------- moteur du lecteur trilingue ---------- */
const LANGS = ["cop", "fr", "ar"];
const active = () => LANGS.filter((l) => S[l]);
const pickTxt = (t) => (t ? t.fr || t.ar || t.cop || "" : "");
const selKey = (b, cid) => `cr.sel.${b}.${cid}`;
function chosenVariant(book, cid, ctx) {
  const ch = book.choices[cid]; if (!ch) return null;
  const man = LS.get(selKey(book.id, cid), null);
  if (man !== null) return man === "" ? null : ch.options.find((o) => o.v === man) || null;
  let best = null, bs = 0;
  for (const o of ch.options) { const s = ctx ? matchOption(o, ctx) : 0; if (s > bs) { bs = s; best = o; } }
  if (!best) { const ann = ch.options.find((o) => o.axis === "default" && o.key === "annual"); if (ann && ctx && !ctx.occ.length) best = ann; }
  return best;
}
const verses = (l, t) => (l === "cop" && !t.includes("\n") ? t.replace(/([:;.])[ \t]+(?=\S)/g, "$1\n") : t);
function rows(b) {
  const act = active();
  if (!act.length) return "";
  // pas de colonne vide : si le bloc n'a pas de copte (ou d'arabe…), on n'affiche que les langues présentes
  const has = act.filter((l) => b.p.some((r) => r[l] && String(r[l]).trim()));
  const langs = has.length ? has : act;
  const cols = S.stack ? "1fr" : langs.map(() => "minmax(0,1fr)").join(" ");
  return b.p.map((row, i) => {
    const cells = langs.map((l) => `<div class="cell ${l}" lang="${l === "cop" ? "cop" : l}" ${l === "ar" ? 'dir="rtl"' : ""}>${esc(verses(l, row[l] || ""))}</div>`).join("");
    const role = i === 0 && b.r ? `<div class="role">${ROLE[b.r] || ""}</div>` : "";
    return `<div class="row-b ${b.k} r-${b.r || ""}" style="grid-template-columns:${cols}">${role}${cells}</div>`;
  }).join("");
}
function blocksHTML(book, blocks, ctx, depth = 0) {
  let out = "", skip = 0;
  for (const b of blocks) {
    if (skip && b.s < skip && depth === 0) continue;
    if (skip && b.s >= skip) skip = 0;
    if (b.k === "c") {
      const ch = book.choices[b.id]; if (!ch) continue;
      const sel = chosenVariant(book, b.id, ctx);
      const man = LS.get(selKey(book.id, b.id), null);
      const label = (o) => esc(pickTxt(o.label));
      out += `<details class="choice" data-cid="${esc(b.id)}"><summary><span class="cl">${esc(pickTxt(ch.title) || "Variante")}</span> <b>${sel ? label(sel) : "Texte principal"}</b>${man === null && sel ? " <i>(du jour)</i>" : ""}</summary><div class="chips">` +
        `<button class="chip" data-v="" aria-pressed="${!sel}">Texte principal</button>` +
        ch.options.map((o) => `<button class="chip" data-v="${esc(o.v)}" aria-pressed="${sel?.v === o.v}">${label(o)}</button>`).join("") + `</div></details>`;
      if (sel && book.variants[sel.v]) {
        out += blocksHTML(book, book.variants[sel.v], ctx, depth + 1);
        const meta = book.idx.variants[sel.v];
        if (meta?.resume && depth === 0) skip = meta.resume;
      }
    } else if (b.k === "h") {
      const t = active().map((l) => b.t[l]).filter(Boolean);
      const txt = (t.length ? t : [pickTxt(b.t)]).join(" — ");
      out += `<h4 ${S.ar && !S.fr ? 'dir="rtl"' : ""}>${esc(txt)}</h4>`;
    } else if (b.k === "a") {
      out += rows({ k: "a", p: [b.t] });
    } else if (b.p) out += rows(b);
  }
  return out;
}
/* ---- volet de droite (sections), ouvrable en glissant depuis le bord droit ---- */
const tocOpen = (on) => { document.body.classList.toggle("tocon", on); $("#tocDrawer").setAttribute("aria-hidden", !on); };
function setToc(cfg) {
  const btn = $("#tocBtn"); tocOpen(false);
  if (!cfg) { btn.hidden = true; return; }
  btn.hidden = false; btn.innerHTML = svg("list");
  $("#tocNav").innerHTML = cfg.groups.map((g) => (g.title ? `<div class="g">${esc(g.title)}</div>` : "") + g.items.map((i) => i.href ? `<a href="${esc(i.href)}"${/^https?:/.test(i.href) ? ' target="_blank" rel="noopener"' : ""}>${esc(i.t)}</a>` : `<a href="#" data-sec="${esc(i.id)}">${esc(i.t)}</a>`).join("")).join("");
  $$("#tocNav a[data-sec]").forEach((a) => a.onclick = (e) => {
    e.preventDefault(); tocOpen(false);
    const id = a.dataset.sec;
    if (document.querySelector(".reader.slides")) {
      const h = document.getElementById("sec-" + id), nx = h && h.nextElementSibling;
      if (nx) nx.dispatchEvent(new CustomEvent("goto"));
    } else document.getElementById("sec-" + id)?.scrollIntoView({ behavior: "smooth" });
  });
  $$("#tocNav a[href]").forEach((a) => a.addEventListener("click", () => tocOpen(false)));
  const tools = $("#tocTools");
  const chip = (k, l) => `<button class="chip" data-t="${k}" aria-pressed="${!!S[k]}">${l}</button>`;
  tools.innerHTML = `<div class="tl"><span>Taille du texte</span><span><button class="btn ghost" data-fs="-1" aria-label="Réduire">A−</button><button class="btn ghost" data-fs="1" aria-label="Agrandir">A+</button></span></div>
    <div class="tl"><span>Langues</span><span class="chips">${chip("cop", "Copte")}${chip("fr", "Français")}${chip("ar", "Arabe")}${chip("stack", "Empilé")}</span></div>
    <div class="tl"><span>Police copte</span><span class="chips">${[["noto", "Noto"], ["c1", "Coptic1"], ["arial", "Arial"]].map(([k, l]) => `<button class="chip" data-cf="${k}" aria-pressed="${S.cf === k}">${l}</button>`).join("")}</span></div>
    <div class="tl"><span>Mode diapo</span><span class="chips">${chip("slides", S.slides ? "Activé" : "Désactivé")}</span></div>`;
  $$("[data-fs]", tools).forEach((b) => b.onclick = () => { S.fs = Math.min(34, Math.max(14, S.fs + (+b.dataset.fs) * 2)); save(); applySettings(); });
  $$("[data-cf]", tools).forEach((b) => b.onclick = () => { S.cf = b.dataset.cf; save(); applySettings(); $$("[data-cf]", tools).forEach((x) => x.setAttribute("aria-pressed", x.dataset.cf === S.cf)); });
  $$("[data-t]", tools).forEach((b) => b.onclick = () => {
    const k = b.dataset.t; S[k] = !S[k]; if (!active().length) S.fr = true; save();
    $$("[data-t]", tools).forEach((x) => { x.setAttribute("aria-pressed", !!S[x.dataset.t]); if (x.dataset.t === "slides") x.textContent = S.slides ? "Activé" : "Désactivé"; });
    cfg.repaint && cfg.repaint();
  });
}
async function renderBookPart(bookId, partId, secId, override) {
  const book = await loadBook(bookId);
  const part = override || book.idx.parts.find((p) => p.id === partId) || book.idx.parts[0];
  const ctx = await contextFor(curRd());
  const paint = (view) => {
    const body = part.sections.map((s) => `<h3 id="sec-${esc(s.id)}">${esc(active().map((l) => s.title[l]).filter(Boolean).join(" — ") || pickTxt(s.title))}</h3>${blocksHTML(book, s.blocks, ctx)}`).join("");
    view.innerHTML = `<div class="reader ${S.stack ? "stack" : ""}">${body}</div>`;
    bindReader(view, paint);
    const groups = part.groups || [{ items: part.sections.map((s) => ({ id: s.id, t: pickTxt(s.title) })) }];
    setToc({ groups, repaint: () => paint(view) });
    if (S.slides) buildSlides(view);
  };
  return { paint, part, book, secId };
}
function buildSlides(view) {
  const rd = $(".reader", view); if (!rd) return;
  rd.classList.add("slides");
  const items = []; let h = "";
  let pend = [];
  [...rd.children].forEach((el) => {
    if (el.tagName === "H3") { h = el.textContent; el.classList.add("is-h"); }
    else if (el.classList.contains("choice")) pend.push(el);   // le sélecteur de variante suit la diapo suivante
    else { el.dataset.h = h; pend.forEach((c) => el.prepend(c)); pend = []; items.push(el); }
  });
  if (!items.length) return;
  const key = "cr.slide." + location.hash; let i = Math.min(+(sessionStorage.getItem(key) || 0), items.length - 1);
  const head = document.createElement("div"); head.className = "slide-h"; rd.prepend(head);
  const nav = document.createElement("div"); nav.className = "slidebar";
  nav.innerHTML = `<button data-d="-1" aria-label="Précédent">‹</button><span></span><button data-d="1" aria-label="Suivant">›</button>`; view.append(nav);
  const show = (n) => {
    i = Math.max(0, Math.min(items.length - 1, n));
    items.forEach((e, k) => e.classList.toggle("cur", k === i));
    head.textContent = items[i].dataset.h || ""; $("span", nav).textContent = (i + 1) + " / " + items.length;
    sessionStorage.setItem(key, i); scrollTo(0, 0);
  };
  $$("button", nav).forEach((b) => b.onclick = () => show(i + (+b.dataset.d)));
  items.forEach((el, k) => el.addEventListener("goto", () => show(k)));
  let x0 = null, y0 = 0;
  rd.addEventListener("touchstart", (e) => { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
  rd.addEventListener("touchend", (e) => { if (x0 === null) return; const dx = e.changedTouches[0].clientX - x0, dy = Math.abs(e.changedTouches[0].clientY - y0); x0 = null; if (Math.abs(dx) > 50 && dy < Math.abs(dx) * 0.7) show(i + (dx < 0 ? 1 : -1)); }, { passive: true });
  buildSlides.key = (e) => { if ($(".slidebar")) { if (e.key === "ArrowRight") show(i + 1); else if (e.key === "ArrowLeft") show(i - 1); } };
  show(i);
}
addEventListener("keydown", (e) => buildSlides.key && buildSlides.key(e));
function fontBtns() { return `<button class="btn ghost" data-fs="-1" aria-label="Réduire">A−</button><button class="btn ghost" data-fs="1" aria-label="Agrandir">A+</button><button class="btn ghost" data-lang="1" aria-label="Langues">Aa</button>`; }
function bindReader(view, repaint) {
  $$(".choice .chip", view).forEach((b) => b.onclick = () => {
    const cid = b.closest(".choice").dataset.cid, bid = location.hash.split("/")[2];
    LS.set(selKey(bid, cid), b.dataset.v); const y = scrollY; repaint(view); scrollTo(0, y);
  });
  $$("[data-fs]", view).forEach((b) => b.onclick = () => { S.fs = Math.min(34, Math.max(14, S.fs + (+b.dataset.fs) * 2)); save(); applySettings(); });
  $$("[data-lang]", view).forEach((b) => b.onclick = () => langSheet(view, repaint));
}
function langSheet(view, repaint) {
  const el = document.createElement("div"); el.className = "notice";
  el.innerHTML = `<b>Langues affichées</b><div class="chips">${[["cop", "Copte"], ["fr", "Français"], ["ar", "Arabe"]].map(([l, n]) => `<button class="chip" data-l="${l}" aria-pressed="${S[l]}">${n}</button>`).join("")}<button class="chip" data-st="1" aria-pressed="${S.stack}">Empilé</button></div>`;
  view.prepend(el);
  $$(".chip", el).forEach((b) => b.onclick = () => { if (b.dataset.l) S[b.dataset.l] = !S[b.dataset.l]; else S.stack = !S.stack; if (!active().length) S.fr = true; save(); repaint(view); });
}

/* ---------- routage ---------- */
const view = $("#view");
const routes = [];
const route = (re, fn) => routes.push([re, fn]);
function bar(title, opts = {}) {
  return `<div class="bar"><button class="iconbtn" onclick="history.length>1?history.back():location.hash='#/'" aria-label="Retour">${svg("back")}</button><h2>${esc(title)}</h2>` +
    (opts.star !== false ? `<button class="iconbtn" id="starBtn" aria-label="Signet">${svg("star")}</button>` : "") +
    `<a class="iconbtn" href="#/recherche" aria-label="Recherche">${svg("search")}</a></div>`;
}
function setView(html, compact = true) {
  setToc(null);
  $("#top").classList.toggle("compact", compact);
  view.innerHTML = html; scrollTo(0, 0);
}
function tile(href, label, icon, c1, c2, sub = "") {
  return `<a class="tile" href="${href}"><div class="img">${svg(icon)}</div><div>${esc(label)}${sub ? `<small>${esc(sub)}</small>` : ""}</div></a>`;
}
function wireStar(title) {
  const b = $("#starBtn"); if (!b) return;
  const list = () => LS.get("cr.bm", []);
  const on = () => list().some((x) => x.h === location.hash);
  const paint = () => b.style.color = on() ? "#c8962a" : "";
  paint();
  b.onclick = () => { let l = list(); if (on()) l = l.filter((x) => x.h !== location.hash); else l.push({ t: title, h: location.hash }); LS.set("cr.bm", l); paint(); toast(on() ? "Signet ajouté" : "Signet retiré"); };
}
function toast(t) { const e = $("#toast"); e.textContent = t; e.classList.add("on"); clearTimeout(toast.t); toast.t = setTimeout(() => e.classList.remove("on"), 1600); }
const loading = (m = "Chargement…") => `<p style="padding:20px"><span class="spin"></span>${m}</p>`;
const errorHTML = (e) => `<div class="notice">Impossible de charger ce contenu (${esc(e.message || e)}). Vérifiez votre connexion et réessayez.</div>`;

/* ---- accueil ---- */
route(/^$/, async () => {
  const r = curRd(), c = C.toCoptic(...C.fromRd(r)), se = C.season(r);
  setView(`<div class="hero"><div class="k">${S.date == null ? "Aujourd’hui" : "Date choisie"}</div><div class="d">${C.fmtG(r, true)}</div><div class="s">${c.d} ${C.MONTHS[c.m - 1]} ${c.y} · ${esc(se.fr)}</div><div class="cm" id="cm"></div><div style="margin-top:10px"><a class="btn ghost" style="color:#fff;border-color:#fff" href="#/calendrier">Changer la date</a></div></div>
  <div class="grid">
  ${tile("#/agpia", "Agpia", "censer", 0, 0, "Prières des heures")}
  ${tile("#/psalmodie", "Psalmodie", "psalter", 0, 0, "Louange et psalies")}
  ${c.m === 4 || (c.m === 3 && c.d >= 28) ? tile("#/kiahk", "Louange de Kiahk", "psalter", 0, 0, "Mois de Kiahk") : ""}
  ${tile("#/bible", "Bible", "book", 0, 0, "Louis Segond 1910")}
  ${tile("#/liturgies", "Liturgies", "chalice", 0, 0, "Basile, Grégoire, Cyrille")}
  ${tile("#/lectures", "Lectures", "scroll", 0, 0, "Vêpres, matines, messe")}
  ${tile("#/hymnes", "Mélodies", "psalter", 0, 0, "Doxologies et hymnes")}
  ${tile("#/index", "Index", "list", 0, 0, "Fêtes, jeûnes, saints…")}
  ${tile("#/clerge", "Clergé", "mitre", 0, 0, "Prières du célébrant")}
  ${tile("#/special", "Spécial", "cross", 0, 0, "Baptême, funérailles, Pascha…")}
  </div>`, false);
  paintCommem();
});
function paintCommem() { const e = $("#cm"); if (e) e.innerHTML = window.__commem ? `<b>Synaxaire</b> — ${esc(window.__commem)}` : ""; }

/* ---- rites spéciaux (PDF du diocèse) ---- */
route(/^special$/, async () => {
  const g = await D("special.json");
  setView(`<div class="panel">${bar("Spécial", { star: false })}<div class="grid">${g.map((x) => tile("#/special/" + x.id, x.name, x.icon, 0, 0, x.items.length + " document" + (x.items.length > 1 ? "s" : ""))).join("")}</div></div>`);
});
route(/^special\/([\w-]+)$/, async ([, id]) => {
  const g = (await D("special.json")).find((x) => x.id === id);
  setView(`<div class="panel">${bar(g?.name || "Rites", { star: false })}<div class="list">${(g?.items || []).map((i) => i.file
    ? `<div class="docrow"><a href="#/texte/${esc(i.file)}">${esc(i.name)}<small>Lire le texte · ${i.np} pages</small></a><a class="pdfb" href="${esc(i.url)}" target="_blank" rel="noopener">PDF</a></div>`
    : `<div class="docrow"><a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.name)}<small>Document PDF</small></a><a class="pdfb" href="${esc(i.url)}" target="_blank" rel="noopener">PDF</a></div>`).join("")}</div></div>`);
});
/* texte brut d'un document (extrait du PDF, colonne française) */
const ROLE_RE = /^(Le prêtre|Le Prêtre|Le diacre|Le Diacre|L[’']assemblée|L[’']évêque|L[’']archiprêtre|Le peuple|Le Peuple|Le lecteur|Le chœur|Les diacres|Le célébrant)\b/;
route(/^texte\/([\w-]+)$/, async ([, slug]) => {
  setView(loading());
  try {
    const sp = await D("special.json"), it = sp.flatMap((g) => g.items.map((i) => ({ ...i, gid: g.id, gname: g.name }))).find((i) => i.file === slug);
    const d = await D("special/" + slug + ".json");
    const body = d.pages.map(([n, ps]) => `<h3 id="sec-p${n}">Page ${n}</h3>` + ps.map((t) => {
      const m = t.match(ROLE_RE);
      return `<div class="row-b v"><div class="cell fr">${m ? `<b class="who">${esc(m[0])}</b>` + esc(t.slice(m[0].length)) : esc(t)}</div></div>`;
    }).join("")).join("");
    setView(`<div class="panel">${bar(d.name)}<p class="pdfline"><a class="btn ghost" href="${esc(it?.url || "#")}" target="_blank" rel="noopener">Ouvrir le PDF original</a></p><div id="rd"><div class="reader ${S.stack ? "stack" : ""}">${body}</div></div></div>`);
    wireStar(d.name);
    const view = $("#rd"), N = d.pages.map((p) => p[0]), groups = [];
    for (let k = 0; k < N.length; k += 20) groups.push({ id: "p" + N[k], t: "Pages " + N[k] + " – " + N[Math.min(k + 19, N.length - 1)] });
    const repaint = () => { $(".reader", view).className = "reader " + (S.stack ? "stack" : ""); $$(".slidebar", view).forEach((x) => x.remove()); $$(".slide-h", view).forEach((x) => x.remove()); if (S.slides) buildSlides(view); };
    setToc({ groups: [{ title: "Document", items: [{ href: it?.url || "#", t: "Ouvrir le PDF original" }] }, { title: "Aller à", items: groups }], repaint });
    if (S.slides) buildSlides(view);
  } catch (e) { setView(errorHTML(e)); }
});

/* ---- Agpia ---- */
const HOUR_ICONS = { introduction: ["cross", "#7a1a1a", "#d79b4a"], aube: ["sun", "#c9822b", "#f1d27a"], tierce: ["dove", "#5b2a2a", "#e8a24a"], sexte: ["cross", "#5a3a2a", "#b97a4a"], none: ["cross", "#6a3a14", "#e0a030"], vepres: ["lamp", "#444a7a", "#9aa5d8"], complies: ["moon", "#554466", "#b098c8"], voile: ["veil", "#8a6a20", "#d8b050"], minuit: ["moon", "#1c2a44", "#6d86b8"], absolution: ["mitre", "#6b2020", "#c0803a"], diverses: ["book", "#3a4a3a", "#8aa88a"] };
route(/^agpia$/, async () => {
  try {
    const a = await D("agpia.json");
    setView(`<div class="panel">${bar("Agpia", { star: false })}<div class="grid">${a.hours.map((h) => { const i = HOUR_ICONS[h.id] || HOUR_ICONS.diverses; return tile("#/agpia/" + h.id, h.title.replace("Prière de la ", "").replace("Prière de l’", "").replace("Prière ", "Prières ").replace("Introduction de chaque heure", "Introduction").replace("fermeture du voile", "Voile"), i[0], i[1], i[2]); }).join("")}</div></div>`);
  } catch (e) { setView(errorHTML(e)); }
});
route(/^agpia\/([\w-]+)$/, async ([, id]) => {
  setView(loading());
  try {
    const a = await D("agpia.json"), h = a.hours.find((x) => x.id === id); if (!h) return setView(errorHTML("Heure inconnue"));
    const paint = () => {
      setView(`<div class="panel">${bar(h.title)}<div class="toc"><select id="tocSel">${h.sections.map((s, i) => `<option value="${i}">${esc(s.title)}</option>`).join("")}</select>${fontBtns().replace(/<button[^>]*data-lang[^>]*>.*?<\/button>/, "")}</div><div class="reader">${h.sections.map((s, i) => `<h3 id="s${i}">${esc(s.title)}</h3>${s.blocks.map((b) => b.k === "r" ? `<div class="rub">${esc(b.t)}</div>` : `<p>${esc(b.t)}</p>`).join("")}`).join("")}</div></div>`);
      $("#tocSel").onchange = (e) => document.getElementById("s" + e.target.value)?.scrollIntoView({ behavior: "smooth" });
      $$("[data-fs]").forEach((b) => b.onclick = () => { S.fs = Math.min(34, Math.max(14, S.fs + (+b.dataset.fs) * 2)); save(); applySettings(); });
      wireStar(h.title);
    };
    paint();
  } catch (e) { setView(errorHTML(e)); }
});

/* ---- livres (liturgie, psalmodie, hymnes) ---- */
function bookIndexPage(bookId, art) {
  return async () => {
    setView(loading());
    try {
      const book = await loadBook(bookId), ctx = await contextFor(curRd());
      const extra = bookId === "divine-liturgie" ? await dayCard(ctx) : bookId === "hymnes-communion-saints" ? await doxoSuggest(ctx, book) : "";
      setView(`<div class="panel">${bar(BOOKS[bookId].t, { star: false })}${extra}<div class="list">${book.idx.parts.map((p) => `<a href="#/livre/${bookId}/${p.id}"><span>${esc(pickTxt(p.title))}</span><small>${p.sections.length} sections</small></a>`).join("")}</div></div>`);
    } catch (e) { setView(errorHTML(e)); }
  };
}
route(/^(?:liturgie|liturgies)$/, async () => {
  setView(loading());
  try {
    const ctx = await contextFor(curRd());
    setView(`<div class="panel">${bar("Liturgies", { star: false })}${await dayCard(ctx)}
    <div class="sec">1 · Office de l’encens</div><div class="grid">
    ${tile("#/livre/divine-liturgie/encens", "Vêpres et Matines", "censer", 0, 0, "Office de l’encens")}
    </div>
    <div class="sec">2 · Liturgie du Verbe</div><div class="grid">
    ${tile("#/livre/divine-liturgie/verbe", "Liturgie du Verbe", "book", 0, 0, "Offertoire, lectures et chants")}
    </div>
    <div class="sec">3 · Liturgie des Croyants</div><div class="grid">
    ${tile("#/anaphore/basil", "Saint Basile", "chalice", 0, 0, "Liturgie des Croyants")}
    ${tile("#/anaphore/gregory", "Saint Grégoire", "chalice", 0, 0, "Liturgie des Croyants")}
    ${tile("#/anaphore/cyril", "Saint Cyrille", "chalice", 0, 0, "Liturgie des Croyants")}
    </div></div>`);
  } catch (e) { setView(errorHTML(e)); }
});
route(/^anaphore\/(basil|gregory|cyril)$/, ([, a]) => { S.anaphora = a; save(); Object.keys(ctxCache).forEach((k) => delete ctxCache[k]); location.replace("#/livre/divine-liturgie/croyants"); });
route(/^psalmodie(?:\/(\w+))?$/, async ([, dayKey]) => {
  setView(loading());
  try {
    const book = await loadBook("psalmodie-annuelle"), P = Object.fromEntries(book.idx.parts.map((p) => [p.id, p]));
    // La louange de minuit se prie la nuit qui précède le jour : le lundi, on prie la psalie du mardi.
    const DAYS = C.DAYS, r = curRd(), tonight = DAYS[(C.dow(r) + 1) % 7], dk = dayKey || tonight, di = Math.max(0, DAYS.indexOf(dk));
    const dim = (id) => P.dimanche.sections.find((x) => x.id === id);
    const day = di === 0 ? P.dimanche.sections : [...P.semaine.sections.filter((x) => x.id.startsWith(dk) || (di >= 3 && x.id === "conclusion-theotokies-watos")),
      ...(di < 3 ? [dim("conclusion-theotokies-adam")] : []), dim("conclusion-prieres")].filter(Boolean);
    const part = { id: "jour", title: { fr: "Psalmodie du " + dk }, sections: [...P.louange.sections, ...day],
      groups: [{ title: "Louange de minuit", items: P.louange.sections.map((x) => ({ id: x.id, t: pickTxt(x.title) })) },
        { title: "Psalies et Théotokies — " + dk, items: day.map((x) => ({ id: x.id, t: pickTxt(x.title) })) },
        { title: "Autre jour", items: DAYS.map((d) => ({ href: "#/psalmodie/" + d, t: d[0].toUpperCase() + d.slice(1) + (d === tonight ? " (cette nuit)" : "") })) }] };
    const R = await renderBookPart("psalmodie-annuelle", "jour", null, part);
    setView(`<div class="panel">${bar("Psalmodie — psalie du " + dk, { star: false })}<div id="rd"></div></div>`);
    R.paint($("#rd"));
  } catch (e) { setView(errorHTML(e)); }
});
route(/^kiahk(?:\/(\w+))?$/, async ([, dayKey]) => {
  setView(loading());
  try {
    const book = await loadBook("psalmodie-kiahk"), P = Object.fromEntries(book.idx.parts.map((p) => [p.id, p]));
    const DAYS = C.DAYS, r = curRd(), tonight = DAYS[(C.dow(r) + 1) % 7], dk = dayKey && P[dayKey] ? dayKey : tonight;
    const day = P[dk].sections;
    const part = { id: "jour", title: { fr: "Louange de Kiahk — " + dk }, sections: [...P.louange.sections, ...day, ...P.complements.sections],
      groups: [{ title: "Louange de minuit (Hos)", items: P.louange.sections.map((x) => ({ id: x.id, t: pickTxt(x.title) })) },
        { title: "Psalies et Théotokies — " + dk, items: day.map((x) => ({ id: x.id, t: pickTxt(x.title) })) },
        { title: "Compléments (samedi, Watos)", items: P.complements.sections.map((x) => ({ id: x.id, t: pickTxt(x.title) })) },
        { title: "Autre jour", items: DAYS.map((d) => ({ href: "#/kiahk/" + d, t: d[0].toUpperCase() + d.slice(1) + (d === tonight ? " (cette nuit)" : "") })) }] };
    const R = await renderBookPart("psalmodie-kiahk", "jour", null, part);
    setView(`<div class="panel">${bar("Louange de Kiahk — psalie du " + dk, { star: false })}<div id="rd"></div></div>`);
    R.paint($("#rd"));
  } catch (e) { setView(errorHTML(e)); }
});
route(/^hymnes$/, bookIndexPage("hymnes-communion-saints"));
route(/^livre\/([\w-]+)\/([\w-]+)(?:\?s=([\w-]+))?$/, async ([, bid, pid, sec]) => {
  setView(loading());
  try {
    const R = await renderBookPart(bid, pid, sec);
    setView(`<div class="panel">${bar(BOOKS[bid].t + " — " + pickTxt(R.part.title))}<div id="rd"></div></div>`);
    R.paint($("#rd")); wireStar(pickTxt(R.part.title));
    if (sec) setTimeout(() => { document.getElementById("sec-" + sec)?.scrollIntoView(); const s = $("#tocSel"); if (s) s.value = sec; }, 50);
  } catch (e) { setView(errorHTML(e)); }
});
async function dayCard(ctx) {
  const anaN = { basil: "Basile", gregory: "Grégoire", cyril: "Cyrille" };
  return `<div class="notice"><b>Pour le ${C.fmtG(ctx.r, true)}</b> — ${esc(ctx.season.fr)}${ctx.occ.length ? " (" + ctx.occ.filter((o) => OCC_LABEL[o]).map((o) => OCC_LABEL[o]).join(", ") + ")" : ""}.<br>Anaphore : <b>${anaN[ctx.ana]}</b> · ${ctx.tune === "adam" ? "mélodie Adam" : "mélodie Watos"}${ctx.titles.length ? "<br>Synaxaire : " + ctx.titles.map(esc).join(" ; ") : ""}<br><small>Les variantes du jour (fêtes, saints, anaphore) sont présélectionnées dans le texte ; modifiables à tout moment. Anaphore et présence de l’évêque : <a href="#/reglages">Réglages</a>.</small></div>`;
}
async function doxoSuggest(ctx, book) {
  const items = [];
  const comm = book.idx.parts.find((p) => p.id === "communion"), saints = book.idx.parts.find((p) => p.id === "cantiques-saints");
  const ids = ctx.occ.map((o) => (OCC_MAP.find((m) => m[0] === o) || [])[1]).filter(Boolean);
  if (!ids.length) ids.push("annuel");
  [...new Set(ids)].forEach((id) => { const s = comm.sections.find((x) => x.id === id); if (s) items.push([`#/livre/${book.id}/communion?s=${id}`, pickTxt(s.title), "Chant de la communion"]); });
  saints.sections.forEach((s) => { const lab = norm(pickTxt(s.title)); if (ctx.fixed.some((f) => lab.includes(f)) || [...ctx.tokens].some((t) => lab.includes(t))) items.push([`#/livre/${book.id}/cantiques-saints?s=${s.id}`, pickTxt(s.title), "Cantique du saint du jour"]); });
  return `<div class="notice"><b>Du jour — ${C.fmtG(ctx.r, true)}</b>${ctx.titles.length ? "<br>Synaxaire : " + ctx.titles.map(esc).join(" ; ") : ""}</div><div class="list">${items.map((i) => `<a href="${i[0]}"><span>${esc(i[1])}</span><small>${i[2]}</small></a>`).join("")}</div>`;
}

/* ---- clergé ---- */
route(/^clerge$/, async () => {
  setView(loading());
  try {
    const c = await D("clergy.json"), T = Object.fromEntries(c.sections.map((x) => [x.id, x.title]));
    const rows = [
      ["#/agpia/absolution", "Absolution des prêtres"], ["#/clerge/paix", "Litanies (oraison pour la paix)"], ["#/special/onction", "Guérison des malades"],
      ["#/clerge/agneau", "Procession de l’Agneau"], ["#/clerge/evangile", "Oraison de l’Évangile"], ["#/clerge/voile", "Prière du voile"],
      ["#/agpia/diverses", "Confession"], ["#/clerge/careme", "Implorations du Grand Carême"], ["#/special/funerailles", "Prière à la tombe"],
      ["#/clerge/benediction-finale", "Bénédiction"], ["#/clerge/preparation", T.preparation], ["#/clerge/action-de-grace", T["action-de-grace"]],
      ["#/clerge/encens", T.encens], ["#/clerge/reconciliation-basile", T["reconciliation-basile"]], ["#/clerge/reconciliation-2", T["reconciliation-2"]], ["#/clerge/reconciliation-3", T["reconciliation-3"]],
    ];
    setView(`<div class="panel">${bar("Clergé", { star: false })}<div class="list">${rows.map(([h, t]) => `<a href="${h}">${esc(t)}</a>`).join("")}<a href="#/clerge/_full"><b>Messe V13.1 — texte français intégral</b><small>${c.full.length} diapositives</small></a></div></div>`);
  } catch (e) { setView(errorHTML(e)); }
});
route(/^clerge\/([\w-]+)$/, async ([, id]) => {
  setView(loading());
  try {
    const c = await D("clergy.json");
    const sl = id === "_full" ? c.full : (c.sections.find((s) => s.id === id) || {}).slides || [];
    const title = id === "_full" ? "Messe V13.1" : c.sections.find((s) => s.id === id)?.title;
    setView(`<div class="panel">${bar(title)}<div id="rd"></div></div>`);
    const paint = () => {
      const act = active(), hasCop = sl.some((x) => x[2]), langs = [hasCop && act.includes("cop") ? "cop" : null, act.includes("fr") || !act.length ? "fr" : null].filter(Boolean);
      const cols = S.stack ? "1fr" : langs.map(() => "minmax(0,1fr)").join(" ");
      $("#rd").innerHTML = `${hasCop && S.cop !== false ? `<div class="notice" style="font-size:.8em">Copte converti automatiquement depuis le diaporama : à vérifier avant usage liturgique.</div>` : ""}<div class="reader ${S.stack ? "stack" : ""}">${sl.map(([n, t, k]) => `<div class="row-b v" id="d${n}" style="grid-template-columns:${cols}">${langs.map((l) => `<div class="cell ${l}" lang="${l}">${esc(l === "cop" ? k || "" : t)}</div>`).join("")}</div>`).join("")}</div>`;
    };
    paint();
    setToc({ groups: [{ title: "Clergé", items: [{ href: "#/clerge", t: "Retour à la liste" }, ...c.sections.map((x) => ({ href: "#/clerge/" + x.id, t: x.title })), { href: "#/clerge/_full", t: "Messe V13.1 intégrale" }] }], repaint: paint });
    wireStar(title);
  } catch (e) { setView(errorHTML(e)); }
});

/* ---- Bible ---- */
route(/^bible$/, async () => {
  const idx = await D("bible/index.json");
  const grp = (t, n) => `<div class="sec">${n}</div><div class="list">${idx.filter((b) => b.testament === t).map((b) => `<a href="#/bible/${b.id}">${esc(b.name)}</a>`).join("")}</div>`;
  setView(`<div class="panel">${bar("Bible", { star: false })}${grp("AT", "Ancien Testament")}${grp("NT", "Nouveau Testament")}</div>`);
});
route(/^bible\/(\d+)$/, async ([, id]) => {
  const idx = await D("bible/index.json"), b = idx.find((x) => x.id == id);
  setView(`<div class="panel">${bar(b.name, { star: false })}<div class="chap">${Array.from({ length: b.chapters }, (_, i) => `<a href="#/bible/${id}/${i + 1}">${i + 1}</a>`).join("")}</div></div>`);
});
route(/^bible\/(\d+)\/(\d+)$/, async ([, id, ch]) => {
  setView(loading());
  const idx = await D("bible/index.json"), b = idx.find((x) => x.id == id), d = await D(`bible/${id}.json`), n = +ch;
  const prev = n > 1 ? `#/bible/${id}/${n - 1}` : null, next = n < b.chapters ? `#/bible/${id}/${n + 1}` : null;
  setView(`<div class="panel">${bar(`${b.name} ${n}`)}<div class="toc">${fontBtns().replace(/<button[^>]*data-lang[^>]*>.*?<\/button>/, "")}</div><div class="reader">${d[n - 1].map(([v, t]) => `<p><span class="num">${v}</span>${esc(t)}</p>`).join("")}</div><div class="psnav"><a class="btn ghost" ${prev ? `href="${prev}"` : "disabled"}>← Précédent</a><a class="btn ghost" href="#/bible/${id}">Chapitres</a><a class="btn ghost" ${next ? `href="${next}"` : "disabled"}>Suivant →</a></div></div>`);
  $$("[data-fs]").forEach((x) => x.onclick = () => { S.fs = Math.min(34, Math.max(14, S.fs + (+x.dataset.fs) * 2)); save(); applySettings(); });
  wireStar(`${b.name} ${n}`);
});

/* ---- lectures du jour (Katameros) ---- */
function cleanHtml(h) {
  const d = new DOMParser().parseFromString(h || "", "text/html");
  d.querySelectorAll("script,iframe,object,embed,style,link").forEach((e) => e.remove());
  d.querySelectorAll("*").forEach((e) => [...e.attributes].forEach((a) => { if (/^on/i.test(a.name) || /javascript:/i.test(a.value)) e.removeAttribute(a.name); }));
  return d.body.innerHTML;
}
/* lecture française et arabe côte à côte, verset par verset (même numéro = même ligne) */
function pairReading(f, a) {
  const row = (x, y, cls = "") => `<div class="pair ${cls}"><div class="cell fr">${x || ""}</div><div class="cell ar" dir="rtl" lang="ar">${y || ""}</div></div>`;
  let out = "";
  if (f.title || a.title) out += row(f.title ? `<h4>${esc(f.title)}</h4>` : "", a.title ? `<h4>${esc(a.title)}</h4>` : "");
  if (f.introduction || a.introduction) out += row(f.introduction ? `<div class="intro">${esc(f.introduction)}</div>` : "", a.introduction ? `<div class="intro">${esc(a.introduction)}</div>` : "");
  const PF = f.passages || [], PA = a.passages || [], n = Math.max(PF.length, PA.length);
  for (let i = 0; i < n; i++) {
    const pf = PF[i], pa = PA[i];
    out += row(pf ? `<div class="ref">${esc(pf.bookTranslation)} ${esc(pf.ref || pf.chapter)}</div>` : "", pa ? `<div class="ref">${esc(pa.bookTranslation)} ${esc(pa.ref || pa.chapter)}</div>` : "");
    const vf = new Map((pf?.verses || []).map((v) => [v.number, v])), va = new Map((pa?.verses || []).map((v) => [v.number, v]));
    const nums = [...new Set([...(pf?.verses || []).map((v) => v.number), ...(pa?.verses || []).map((v) => v.number)])];
    const vt = (v) => v ? `<p><span class="num">${v.number}</span>${esc((v.text || "").trim())}</p>` : "";
    nums.forEach((k) => { out += row(vt(vf.get(k)), vt(va.get(k)), "v"); });
  }
  if (f.html || a.html) out += row(f.html ? cleanHtml(f.html) : "", a.html ? cleanHtml(a.html) : "");
  if (f.conclusion || a.conclusion) out += row(f.conclusion ? `<div class="concl">${esc(f.conclusion)}</div>` : "", a.conclusion ? `<div class="concl">${esc(a.conclusion)}</div>` : "");
  return `<div class="kt kpair">${out}</div>`;
}
function readingHTML(r) {
  const ps = (r.passages || []).map((p) => `<div class="ref">${esc(p.bookTranslation)} ${esc(p.ref || p.chapter)}</div>${(p.verses || []).map((v) => `<p><span class="num">${v.number}</span>${esc((v.text || "").trim())}</p>`).join("")}`).join("");
  return `<div class="kt">${r.title ? `<h4>${esc(r.title)}</h4>` : ""}${r.introduction ? `<div class="intro">${esc(r.introduction)}</div>` : ""}${ps}${r.html ? `<div>${cleanHtml(r.html)}</div>` : ""}${r.conclusion ? `<div class="concl">${esc(r.conclusion)}</div>` : ""}</div>`;
}
route(/^lectures$/, async () => {
  const c = C.toCoptic(...C.fromRd(curRd()));
  setView(`<div class="panel">${bar("Lectures", { star: false })}<div class="grid">
  ${tile("#/lecture/1", "Vêpres", "censer", 0, 0, "Office de la veille")}
  ${tile("#/lecture/2", "Matines", "sun", 0, 0, "Office du matin")}
  ${tile("#/lecture/3", "Liturgie", "chalice", 0, 0, "Épîtres, Évangile, synaxaire")}
  ${tile("#/lecture/syn", "Synaxaire", "scroll", 0, 0, "Saints du jour")}
  ${tile("#/lecture/0", "Tout le jour", "book", 0, 0, "Toutes les lectures")}
  </div></div>`);
});
route(/^lecture\/(\w+)(?:\/(\d+))?$/, async ([, sec, rdStr]) => {
  const r = rdStr ? +rdStr : curRd();
  const T = { 1: "Vêpres", 2: "Matines", 3: "Liturgie", syn: "Synaxaire", 0: "Lectures du jour" }[sec] || "Lectures";
  setView(`<div class="panel">${bar(T, { star: false })}<div class="dates"><button class="btn ghost" id="dPrev">←</button><input type="date" id="dIn" value="${C.iso(r)}"><button class="btn ghost" id="dNext">→</button><button class="btn ghost" id="dNow">Aujourd’hui</button></div><div id="kr">${loading("Chargement des lectures…")}</div></div>`);
  const go = (x) => { location.hash = `#/lecture/${sec}/${x}`; };
  $("#dIn").onchange = (e) => e.target.value && go(C.parseIso(e.target.value));
  $("#dPrev").onclick = () => go(r - 1); $("#dNext").onclick = () => go(r + 1); $("#dNow").onclick = () => go(todayRd());
  try {
    const j = await kreadings(r), c = C.toCoptic(...C.fromRd(r));
    let ja = null; try { ja = await kreadings(r, 3); } catch {}   // 3 = arabe (Van Dyck)
    const draw = () => {
      const showFr = S.fr || !S.ar, showAr = S.ar && ja;
      const secs = (j.sections || []).map((x, xi) => [x, xi]).filter(([x]) => sec === "0" || sec === "syn" || String(x.id) === sec).map(([x, xi]) => {
        const xa = showAr ? (ja.sections || [])[xi] : null;
        const subs = (x.subSections || []).map((ss, si) => [ss, si]).filter(([ss]) => sec !== "syn" || /synax/i.test(ss.title || ""));
        if (!subs.length) return "";
        return `<div class="sec">${showFr ? esc(x.title) : ""}${showFr && xa ? " — " : ""}${xa ? `<span class="artxt" dir="rtl">${esc(xa.title || "")}</span>` : ""}</div>` + subs.map(([ss, si]) => {
          const sa = xa && (xa.subSections || [])[si];
          const rd = (ss.readings || []).map((rr, ri) => (showFr && sa && sa.readings && sa.readings[ri]) ? pairReading(rr, sa.readings[ri]) : (showFr ? readingHTML(rr) : "") + (sa && sa.readings && sa.readings[ri] && !showFr ? `<div class="ar-rd" dir="rtl" lang="ar">${readingHTML(sa.readings[ri])}</div>` : "")).join("");
          return `<h3>${showFr ? esc(ss.title) : ""}${showFr && sa ? " — " : ""}${sa ? `<span class="artxt" dir="rtl">${esc(sa.title || "")}</span>` : ""}</h3>${rd}`;
        }).join("");
      }).join("");
      $("#kr").innerHTML = `<div class="notice">${C.fmtG(r, true)} — ${c.d} ${C.MONTHS[c.m - 1]} ${c.y} · ${esc(C.season(r).fr)}${S.ar && !ja ? "<br><small>Texte arabe indisponible (connexion requise).</small>" : ""}</div><div class="reader">${secs || "<p>Aucune lecture pour cette section ce jour-là.</p>"}</div>`;
    };
    draw(); setPill(j);
    setToc({ groups: [{ title: "Lectures", items: [{ href: "#/lectures", t: "Vêpres, Matines, Liturgie…" }] }], repaint: draw });
  } catch (e) { $("#kr").innerHTML = errorHTML(e); }
});

/* ---- calendrier ---- */
route(/^calendrier$/, async () => {
  const r = curRd(), cy = C.copticYearOf(r), list = C.feasts(cy);
  setView(`<div class="panel">${bar("Calendrier", { star: false })}<div class="sec">Choisir la date</div><div class="dates"><input type="date" id="dIn" value="${C.iso(r)}"><button class="btn ghost" id="dLive">Aujourd’hui (direct)</button></div>
  <div class="notice">${S.date == null ? "Date en direct" : "Date fixée"} : ${C.fmtG(r, true)} — ${C.fmtC(C.toCoptic(...C.fromRd(r)))} · ${esc(C.season(r).fr)}</div>
  <div class="sec">Fêtes et temps de l’année copte ${cy}</div><div class="list">${list.map((f) => `<button class="row" data-r="${f.r}">${esc(f.name)}<small>${C.fmtG(f.r, true)} — ${C.fmtC(C.toCoptic(...C.fromRd(f.r)))}</small></button>`).join("")}</div></div>`);
  $("#dIn").onchange = (e) => { if (e.target.value) { S.date = C.parseIso(e.target.value); save(); location.hash = "#/"; } };
  $("#dLive").onclick = () => { S.date = null; save(); location.hash = "#/"; };
  $$("button.row").forEach((b) => b.onclick = () => { S.date = +b.dataset.r; save(); location.hash = "#/"; });
});
route(/^index$/, async () => {
  setView(`<div class="panel">${bar("Index", { star: false })}<div class="list">
  <a href="#/index/fete">Fêtes</a><a href="#/index/jeune">Jeûnes</a><a href="#/index/dimanche">Dimanches</a><a href="#/index/semaine">Semaine Sainte</a>
  <a href="#/livre/hymnes-communion-saints/cantiques-saints">Saints</a><a href="#/livre/hymnes-communion-saints/glorification">Doxologies</a>
  <a href="#/livre/psalmodie-annuelle/dimanche">Psalies</a></div></div>`);
});
route(/^index\/(fete|jeune|dimanche|semaine)$/, async ([, k]) => {
  const N = { fete: "Fêtes", jeune: "Jeûnes", dimanche: "Dimanches", semaine: "Semaine Sainte" }[k];
  const l = C.feasts(C.copticYearOf(curRd())).filter((f) => f.kind === k);
  setView(`<div class="panel">${bar(N, { star: false })}<div class="list">${l.map((f) => `<button class="row" data-r="${f.r}">${esc(f.name)}<small>${C.fmtG(f.r, true)}</small></button>`).join("")}</div></div>`);
  $$("button.row").forEach((b) => b.onclick = () => { S.date = +b.dataset.r; save(); location.hash = "#/"; });
});

/* ---- bibliothèque PDF du diocèse ---- */
const CATS = { messe: "Messe", chants: "Chants", fetes: "Fêtes", laVieDesSaints: "Vie des saints", lecturesDimanche: "Lectures du dimanche", lecturesSemaine: "Lectures de la semaine", livresSpirituels: "Livres spirituels", sacrementAutresRites: "Sacrements et autres rites", semaineSainte: "Semaine Sainte", tasbeha: "Tasbeha" };
route(/^bibliotheque(?:\/(\w+))?$/, async ([, cat]) => {
  const d = await D("biblio.json");
  if (!cat) return setView(`<div class="panel">${bar("Bibliothèque PDF", { star: false })}<div class="list">${Object.entries(CATS).map(([k, n]) => `<a href="#/bibliotheque/${k}">${n}<small>${d.filter((x) => x.cat === k).length} documents</small></a>`).join("")}</div></div>`);
  setView(`<div class="panel">${bar(CATS[cat] || cat, { star: false })}<div class="list">${d.filter((x) => x.cat === cat).map((x) => `<a href="${esc(x.pdf)}" target="_blank" rel="noopener">${esc(x.name)}</a>`).join("")}</div></div>`);
});

/* ---- signets, réglages, à propos ---- */
route(/^signets$/, () => {
  const l = LS.get("cr.bm", []);
  setView(`<div class="panel">${bar("Signets", { star: false })}<div class="list">${l.map((b, i) => `<a href="${esc(b.h)}">${esc(b.t)}</a>`).join("") || '<p class="notice">Aucun signet. Touchez l’étoile dans un texte pour en ajouter.</p>'}</div></div>`);
});
route(/^reglages$/, () => {
  const opt = (k, v, l) => `<button class="chip" data-k="${k}" data-v="${v}" aria-pressed="${S[k] === v}">${l}</button>`;
  setView(`<div class="panel">${bar("Réglages", { star: false })}
  <div class="setting">Taille du texte <input type="range" min="14" max="34" step="2" value="${S.fs}" id="fs"></div>
  <div class="setting">Thème <span class="chips">${opt("theme", "parchment", "Parchemin")}${opt("theme", "light", "Clair")}${opt("theme", "dark", "Sombre")}</span></div>
  <div class="setting">Langues <span class="chips"><button class="chip" data-t="cop" aria-pressed="${S.cop}">Copte</button><button class="chip" data-t="fr" aria-pressed="${S.fr}">Français</button><button class="chip" data-t="ar" aria-pressed="${S.ar}">Arabe</button><button class="chip" data-t="stack" aria-pressed="${S.stack}">Empilé</button></span></div>
  <div class="setting">Police copte <span class="chips">${opt("cf", "noto", "Noto")}${opt("cf", "c1", "Coptic1")}${opt("cf", "arial", "Arial")}</span></div>
  <div class="setting">Mode diapo <span class="chips"><button class="chip" data-t="slides" aria-pressed="${S.slides}">${S.slides ? "Activé" : "Désactivé"}</button></span></div>
  <div class="setting">Anaphore <span class="chips">${opt("anaphora", "auto", "Auto")}${opt("anaphora", "basil", "Basile")}${opt("anaphora", "gregory", "Grégoire")}${opt("anaphora", "cyril", "Cyrille")}</span></div>
  <div class="setting">Évêque présent <span class="chips"><button class="chip" data-t="bishop" aria-pressed="${S.bishop}">${S.bishop ? "Oui" : "Non"}</button></span></div>
  <div class="setting">Hors ligne <button class="btn" id="offline">Télécharger tout</button></div><div id="offMsg" class="notice" style="display:none"></div></div>`);
  $("#fs").oninput = (e) => { S.fs = +e.target.value; save(); applySettings(); };
  $$("[data-k]").forEach((b) => b.onclick = () => { S[b.dataset.k] = b.dataset.v; save(); applySettings(); Object.keys(ctxCache).forEach((k) => delete ctxCache[k]); routeNow(); });
  $$("[data-t]").forEach((b) => b.onclick = () => { S[b.dataset.t] = !S[b.dataset.t]; if (!active().length) S.fr = true; save(); Object.keys(ctxCache).forEach((k) => delete ctxCache[k]); routeNow(); });
  $("#offline").onclick = downloadAll;
});
async function downloadAll() {
  const m = $("#offMsg"); m.style.display = "block"; m.textContent = "Téléchargement…";
  try {
    const list = await (await fetch("data/manifest.json")).json();
    const c = await caches.open("cr-data-v1"); let n = 0;
    for (const u of list) { try { const r = await fetch(u); if (r.ok) await c.put(u, r); } catch {} m.textContent = `Téléchargement… ${++n}/${list.length}`; }
    m.textContent = "Contenu disponible hors ligne.";
  } catch (e) { m.textContent = "Échec : " + e.message; }
}
route(/^apropos$/, () => setView(`<div class="panel">${bar("À propos", { star: false })}<div class="reader" style="font-size:17px"><p><b>Lecteur Copte</b> — Église copte orthodoxe, Diocèse de Paris et du Nord de la France.</p><p>Sources : Agpia (PDF du diocèse, psaumes de la Septante, trad. P. Placide Deseille) ; Bible Louis Segond 1910 ; livres liturgiques (Messe V3.9, Psalmodie V5.2, Hymnes V2.2) et bibliothèque de biblio.copte.fr ; prières du clergé (Messe V13.1) ; lectures et synaxaire : katameros.app.</p><p>Application d’étude : tout texte doit être vérifié avant usage liturgique.</p></div></div>`));

/* ---- recherche plein texte ---- */
route(/^recherche$/, () => {
  setView(`<div class="panel">${bar("Recherche", { star: false })}<input class="search" id="q" placeholder="Rechercher (min. 3 lettres)…" autofocus><div class="chips" id="scopes">${[["agpia", "Agpia"], ["livres", "Livres"], ["clerge", "Clergé"], ["bible", "Bible"]].map(([k, n]) => `<button class="chip on" data-s="${k}">${n}</button>`).join("")}</div><div id="res"></div></div>`);
  $$("#scopes .chip").forEach((b) => b.onclick = () => b.classList.toggle("on"));
  let tok = 0, tm;
  $("#q").oninput = (e) => { clearTimeout(tm); tm = setTimeout(() => runSearch(e.target.value, ++tok, () => tok), 350); };
});
async function runSearch(q, my, cur) {
  const res = $("#res"); q = norm(q.trim()); if (q.length < 3) { res.innerHTML = ""; return; }
  const scopes = $$("#scopes .chip.on").map((b) => b.dataset.s), hits = []; const add = (h) => { if (hits.length < 150) hits.push(h); };
  const hl = (t) => { const i = norm(t).indexOf(q); if (i < 0) return esc(t.slice(0, 160)); const a = Math.max(0, i - 50); return esc(t.slice(a, i)) + "<mark>" + esc(t.slice(i, i + q.length)) + "</mark>" + esc(t.slice(i + q.length, i + q.length + 90)); };
  const show = (msg) => { if (cur() !== my) return; res.innerHTML = (msg ? `<p>${msg}</p>` : "") + hits.map((h) => `<a class="hit" href="${h.h}"><b>${esc(h.t)}</b>${h.x}</a>`).join("") + (!hits.length && !msg ? "<p>Aucun résultat.</p>" : ""); };
  show('<span class="spin"></span>Recherche…');
  try {
    if (scopes.includes("agpia")) { const a = await D("agpia.json"); a.hours.forEach((h) => h.sections.forEach((s) => s.blocks.forEach((b) => { if (b.t && norm(b.t).includes(q)) add({ t: `Agpia — ${h.title} — ${s.title}`, h: "#/agpia/" + h.id, x: hl(b.t) }); }))); show("…"); }
    if (scopes.includes("clerge")) { const c = await D("clergy.json"); c.sections.forEach((s) => s.slides.forEach(([n, t]) => { if (norm(t).includes(q)) add({ t: "Clergé — " + s.title, h: "#/clerge/" + s.id, x: hl(t) }); })); show("…"); }
    if (scopes.includes("livres")) for (const [id, meta] of Object.entries(BOOKS)) { const b = await loadBook(id); b.idx.parts.forEach((p) => p.sections.forEach((s) => s.blocks.forEach((bl) => (bl.p || []).forEach((row) => { const t = row.fr || ""; if (t && norm(t).includes(q)) add({ t: `${meta.t} — ${pickTxt(s.title)}`, h: `#/livre/${id}/${p.id}?s=${s.id}`, x: hl(t) }); })))); if (cur() !== my) return; show("…"); }
    if (scopes.includes("bible")) { const idx = await D("bible/index.json"); for (const b of idx) { const d = await D(`bible/${b.id}.json`); d.forEach((ch, ci) => ch.forEach(([v, t]) => { if (norm(t).includes(q)) add({ t: `${b.name} ${ci + 1}:${v}`, h: `#/bible/${b.id}/${ci + 1}`, x: hl(t) }); })); if (cur() !== my) return; if (hits.length >= 150) break; } }
    show("");
  } catch (e) { res.innerHTML = errorHTML(e); }
}

/* ---------- menu, pastille, démarrage ---------- */
const MENU = [["#/", "Accueil", "cross"], ["#/lectures", "Lectures", "scroll"], ["#/psalmodie", "Psalmodie annuelle", "psalter"], ["#/kiahk", "Louange de Kiahk", "psalter"], ["#/bible", "Bible", "book"], ["#/recherche", "Recherche", "search"], ["#/signets", "Signets", "bookmark"], ["#/calendrier", "Calendrier", "calendar"], ["#/lecture/syn", "Calendrier du synaxaire", "scroll"], ["#/bibliotheque", "Bibliothèque PDF", "archive"], ["#/reglages", "Réglages", "settings"], ["#/apropos", "À propos", "info"]];
$("#drawerNav").innerHTML = MENU.map(([h, n, i]) => `<a href="${h}">${svg(i)}${n}</a>`).join("");
const menu = (on) => { document.body.classList.toggle("menu", on); $("#drawer").setAttribute("aria-hidden", !on); };
$("#menuBtn").onclick = () => menu(!document.body.classList.contains("menu"));
$("#scrim").onclick = () => menu(false);
$("#drawer").onclick = (e) => { if (e.target.closest("a")) menu(false); };
function markTab() { const h = location.hash || "#/"; $$("#drawerNav a").forEach((a) => { const t = a.getAttribute("href"); a.classList.toggle("on", t === "#/" ? (h === "#/" || h === "" || h === "#") : h.startsWith(t)); }); }
$("#brand").onclick = () => (location.hash = "#/");
function setPill(j) { const t = synaxTitles(j); window.__commem = t.join(" ; "); paintCommem(); }
async function pill() { try { setPill(await kreadings(curRd())); } catch { window.__commem = ""; paintCommem(); } }
function routeNow() {
  const h = location.hash.replace(/^#\/?/, "");
  for (const [re, fn] of routes) { const m = h.match(re); if (m) { Promise.resolve(fn(m)).catch((e) => setView(errorHTML(e))); return; } }
  location.hash = "#/";
}
window.addEventListener("hashchange", () => { routeNow(); markTab(); });
window.__cr = { contextFor, chosenVariant, loadBook, curRd };
applySettings(); routeNow(); markTab(); pill();
if ("serviceWorker" in navigator && location.protocol.startsWith("http")) navigator.serviceWorker.register("sw.js").catch(() => {});

/* ---- gestes : glisser depuis le bord pour ouvrir les volets ---- */
(() => {
  let x0 = null, y0 = 0, w = innerWidth;
  addEventListener("touchstart", (e) => { const t = e.touches[0]; x0 = t.clientX; y0 = t.clientY; w = innerWidth; }, { passive: true });
  addEventListener("touchend", (e) => {
    if (x0 === null) return; const t = e.changedTouches[0], dx = t.clientX - x0, dy = Math.abs(t.clientY - y0); const sx = x0; x0 = null;
    if (Math.abs(dx) < 60 || dy > Math.abs(dx) * 0.7) return;
    const B = document.body.classList;
    if (B.contains("tocon")) { if (dx > 0) tocOpen(false); return; }
    if (B.contains("menu")) { if (dx < 0) menu(false); return; }
    if (dx < 0 && sx > w - 40 && !$("#tocBtn").hidden) tocOpen(true);
    else if (dx > 0 && sx < 40) menu(true);
  }, { passive: true });
  $("#tocBtn").onclick = () => tocOpen(true);
  $("#scrim").addEventListener("click", () => tocOpen(false));
})();
})();

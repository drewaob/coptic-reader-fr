# Lecteur Copte — Diocèse de Paris et du Nord de la France

Application web (PWA, hors ligne) inspirée de *Coptic Reader*, pour la liturgie de l'Église copte orthodoxe en France.

## Lancer
```bash
cd coptic-reader-fr && python3 -m http.server 8765   # puis http://localhost:8765
```
Aucune dépendance. Déployable tel quel sur n'importe quel hébergement statique (HTTPS requis pour l'installation PWA).

## Contenu
| Section | Source |
|---|---|
| Agpia (11 offices) | PDF du diocèse, psaumes Septante (`tools/build_agpia.py`) |
| Bible | Louis Segond 1910 (bolls.life), 66 livres |
| Liturgie, Psalmodie, Hymnes (copte / français / arabe) | reader.copte.workers.dev (Messe V3.9, Psalmodie V5.2, Hymnes V2.2) |
| Clergé | Messe V13.1, colonne française (`tools/build_messe.py`, `tools/build_clergy.py`) |
| Lectures du jour + synaxaire | API katameros.app (Louis Segond), mises en cache |
| Bibliothèque PDF + Rites et Semaine Sainte (baptême, mariage, onction, funérailles, consécrations, prosternation, lakkan de la Théophanie, Semaine Sainte…) | catalogue de biblio.copte.fr, PDF ouverts en ligne (525 Mo, non embarqués) |
| Identité visuelle | logos et polices DCO / Arial Coptic de copte.fr/ressources (`img/`, `fonts/dco/`) |

## Logique « du jour » (comme Coptic Reader)
`js/coptic.js` calcule date copte, Pâques, fêtes et temps liturgiques ; `contextFor()` dans `js/app.js` en déduit les occasions
(Carême, Nativité, Kiahk, 29 du mois…), l'anaphore (Basile/Grégoire/Cyrille, modifiable), la mélodie (Adam/Watos) et, via le
synaxaire Katameros, les saints du jour. Les variantes des livres (axes `occasion`, `anaphora`, `tune`, `presence`, ou nom du saint)
sont présélectionnées ; chaque choix reste modifiable manuellement.

## À vérifier
- Extraction PDF automatique (Agpia, Messe V13.1) : relire avant usage liturgique.
- Louis Segond n'inclut pas les deutérocanoniques.
- Droits : textes du diocèse / biblio.copte.fr — vérifier l'autorisation de diffusion avant publication.

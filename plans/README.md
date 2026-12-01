# Pläne

Jeder Meilenstein bekommt eine Datei `Mx-<kurzname>.md`. Sie entsteht aus einer Diskussion und ist so geschrieben, dass eine **neue Claude-Code-Sitzung** sie ohne Rückfragen umsetzen kann:

> „Setze `plans/Mx-<kurzname>.md` um.“

Entscheidungen im Plan sind verbindlich und werden bei der Umsetzung nicht neu verhandelt. Fehlt etwas, trifft die Sitzung eine Annahme und trägt sie in `docs/assumptions.md` ein.

## Vorlage

```markdown
# Mx: <Titel>

> Anleitung: Neue Sitzung starten, „Setze `plans/Mx-….md` um“. Entscheidungen in Abschnitt 1 sind getroffen.

## 0. Zuerst lesen
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (nächste freie Nummer), `docs/content-guide.md` (bei Inhalten).
2. Betroffene Dateien: …
3. Ausgangslage: `git status` sauber, `npm test`, `npm run validate`, `npm run build` grün; Anzahl Tests notieren.

## 1. Entscheidungen (verbindlich)
| Thema | Entscheidung |
|---|---|

## 2. Zielbild
Was der Spieler danach sieht/kann. Datenformen (Schema-Änderungen), Regeln.

## 3. Schritte
1. …

## 4. Tests
Neue/angepasste Tests, Regel-Erinnerungen.

## 5. Doku
`docs/architecture.md` (Module, Fortschritt, Entscheidungen Mx), `docs/assumptions.md`, `CLAUDE.md` (Konventionen, Status), ggf. `docs/content-guide.md`.

## 6. Abnahme
- [ ] `npm test`, `npm run validate`, `npm run build` grün
- [ ] Im Browser auf Handybreite (390 px) geprüft
- [ ] Doku im selben Commit aktualisiert

## 7. Nicht bauen
…
```

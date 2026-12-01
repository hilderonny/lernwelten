# M2: Inhalts-Werkzeuge und Startwelten-Vorbereitung

> Anleitung: Neue Claude-Code-Sitzung starten, „Setze `plans/M2-inhalte.md` um“. Die Entscheidungen in Abschnitt 1 sind getroffen und werden nicht neu verhandelt. Fehlendes als Annahme in `docs/assumptions.md` festhalten.

## 0. Zuerst lesen
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (nächste freie Nummer), `docs/content-guide.md`, `docs/inhalte-erstellen.md`.
2. `.claude/skills/welt-gliedern/SKILL.md`, `.claude/skills/lektionen-erstellen/SKILL.md` (existieren bereits, siehe Schritt 6).
3. `src/content/schema.js`, `src/content/index.js`, `src/components/exercises/ExerciseView.vue`, `src/lib/grade.js`, `scripts/lib/check-content.mjs`, `scripts/generate-lesson.mjs`, `test/*.test.js`.
4. Ausgangslage: `git status` sauber, `npm test`, `npm run validate`, `npm run build` grün; Anzahl Tests notieren.

## 1. Entscheidungen (verbindlich)
| Thema | Entscheidung |
|---|---|
| Autor der Inhalte | **Claude-Code-Sitzungen schreiben Inhalte direkt** als JSON ins Repo, gesteuert über die Projekt-Skills `/welt-gliedern` und `/lektionen-erstellen`. Kein API-Key nötig. |
| API-Skript | `scripts/generate-lesson.mjs` bleibt als optionales Werkzeug (Massenerzeugung später), wird aber nicht ausgebaut. Es liest künftig ebenfalls die Gliederung, falls vorhanden (nur Kontext im Prompt). |
| Inhalte in M2 | M2 baut nur Werkzeuge. Die vier Startwelten (`python`, `latein`, `geschichte`, `ki-grundlagen`) werden **danach** in eigenen Sitzungen per Skill erstellt (siehe `docs/inhalte-erstellen.md`). |
| Gliederung | Neue Datei `src/content/worlds/<id>/outline.json`, Schema `Outline` in `schema.js`: `{ worldId, units: [{ id, title, lessons: [{ id, title, topic, goals: string[] }] }] }`. Wird von der App **nicht** geladen. Units und Lektions-IDs in `world.json` müssen exakt der Gliederung entsprechen (gleiche IDs, gleiche Reihenfolge). Lektionsdateien dürfen fehlen (noch nicht erstellt), aber es darf keine Lektionsdatei ohne Gliederungseintrag geben. |
| Fehlende Lektionen | Die App zeigt Gliederungs-Lektionen ohne Datei nicht an: `world.json` listet nur Lektionen, deren Datei existiert. (`check-content` prüft: jede in `world.json` gelistete Lektion hat eine Datei; Reihenfolge in `world.json` ist eine Teilfolge der Gliederung.) |
| Code in Aufgaben | Jede Aufgabe bekommt optional `code` (String, als Codeblock unter der Frage) und optional `format: 'text' \| 'code'` (Standard `text`; `code` = Antwortelemente wie Optionen, Lückentext, Reihenfolge-Elemente, Zuordnungen in Monospace). Keine Syntaxhervorhebung. Codeblock scrollt intern horizontal, die Seite nie. |
| Prüf-Vorschau | Route `#/review` nur im Dev-Modus (`import.meta.env.DEV`), fehlt im Produktions-Build. Zeigt Welten → Abschnitte → Lektionen (auch Gliederungs-Lektionen ohne Datei, als „fehlt noch“) → alle Aufgaben mit Lösung, Erklärung und Prüfhinweisen aus `checkExercise`. Filter nach Welt per Query (`#/review?world=python`). |
| Fachregeln | Im Content-Guide je Fach ein Abschnitt: **Python** (Python 3, nur Lesen/Verstehen/Vorhersagen, Ausgaben exakt, Einstieg `print`, Variablen, Datentypen), **Latein** (Schullatein 1. Lernjahr, ohne Längenzeichen, Übersetzungen in `input` mit mehreren Varianten), **Geschichte** (Lehrplan Kl. 6/7, Start: Frühe Hochkulturen/Ägypten, Antikes Griechenland; Rom später), **KI-Grundlagen** (was ist KI, wie Modelle lernen, Grenzen, verantwortungsvoller Umgang, herstellerneutral). |
| Deployment | GitHub Pages über `.github/workflows/deploy.yml`: bei Push auf `main` → `npm ci`, `npm test`, `npm run validate`, `npm run build`, Upload `dist/` (`actions/upload-pages-artifact`, `actions/deploy-pages`). Owner aktiviert Pages („Source: GitHub Actions“). |
| Optik | Noch kein Pixel-Look (M3). Neue UI-Elemente nur mit Design-Tokens. |
| Beispielwelten | `web-basics` und `physics-mechanics` bleiben, bis die erste Startwelt existiert; der Skill `/lektionen-erstellen` entfernt sie nicht. Entfernen erfolgt per Hand-Auftrag, wenn der Owner es sagt. |

## 2. Zielbild
- Neue Sitzung: `/welt-gliedern python` → Sitzung fragt kurz nach Wünschen, legt `world.json` + `outline.json` an, zeigt die Gliederung, ändert nach Rückmeldung, committet.
- Neue Sitzung: `/lektionen-erstellen python` → schreibt alle fehlenden Lektionen der Gliederung, prüft (`validate`, `test`), korrigiert, trägt sie in `world.json` ein, committet.
- `npm run dev` → `#/review?world=python` zum Durchsehen.
- Code-Aufgaben sind auf 390 px lesbar.

## 3. Schritte
1. **Schema:** `code`/`format` in allen Aufgabentypen, `Outline`-Schema. `ExerciseView.vue`: Codeblock (`<pre><code>`) + Monospace bei `format: 'code'`. Beispielaufgabe mit Code in `web-basics` ergänzen.
2. **`check-content.mjs`:** Gliederung validieren; Konsistenzregeln aus Abschnitt 1; Fixtures in `test/fixtures/` für positive und negative Fälle.
3. **Content-Guide:** Fachabschnitte + Abschnitt „Gliederung“ (Lernpfad, Progression, 3–8 Lektionen je Abschnitt, Ziele als überprüfbare Aussagen „Du kannst …“).
4. **Prüf-Vorschau** `src/views/ReviewView.vue` (Dev-Route). Gliederung im Dev-Modus per `import.meta.glob('./worlds/*/outline.json')` laden (nur in der Review-Ansicht).
5. **`generate-lesson.mjs`:** Gliederung als zusätzlichen Kontext einbinden (falls vorhanden). Sonst unverändert.
6. **Skills prüfen und anpassen:** `.claude/skills/welt-gliedern/SKILL.md` und `.claude/skills/lektionen-erstellen/SKILL.md` sind bereits geschrieben. Nach der Umsetzung mit Schema, Befehlen und Review-Route abgleichen und ggf. korrigieren. Ebenso `docs/inhalte-erstellen.md`.
7. **Deployment-Workflow** anlegen.
8. **Probelauf:** `/welt-gliedern` gedanklich mit einer Mini-Welt `test-probe` durchspielen (Dateien anlegen, validieren, Review ansehen), danach Probewelt wieder löschen.

## 4. Tests
- Schema/Rendering: `code`/`format` (Verdrahtungstest bleibt grün; neuer Test: `ExerciseView.vue` enthält Codeblock-Rendering).
- `check-content`: Gliederung ↔ Welt (Fixtures: konsistent, falsche Reihenfolge, Lektion ohne Gliederungseintrag, gelistete Lektion ohne Datei).
- Review-Route nicht im Produktions-Build (Test prüft, dass der Router-Eintrag an `import.meta.env.DEV` hängt, oder Build-Ausgabe enthält `ReviewView` nicht).

## 5. Doku
`docs/architecture.md` (Content-Werkzeuge, Outline, Review-Route, Deployment, Fortschritt, Entscheidungen M2), `docs/content-guide.md`, `docs/inhalte-erstellen.md`, `docs/assumptions.md`, `CLAUDE.md` (Befehle, Skills, Status), `README.md`.

## 6. Abnahme
- [ ] `npm test`, `npm run validate`, `npm run build` grün
- [ ] Review-Route fehlt im Produktions-Build
- [ ] Codeaufgabe auf 390 px lesbar
- [ ] Skills und Anleitung passen zur Umsetzung
- [ ] Doku im selben Commit aktualisiert

## 7. Nicht bauen
Pixel-Optik, Karte, Währung, Hör-/Bildaufgaben, Codeausführung, Laufzeit-KI, Inhalte der Startwelten (eigene Sitzungen).

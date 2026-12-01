# M2: Inhalts-Pipeline und Startwelten

> Anleitung: Neue Claude-Code-Sitzung starten, „Setze `plans/M2-inhalte.md` um“. Die Entscheidungen in Abschnitt 1 sind getroffen und werden nicht neu verhandelt. Fehlendes als Annahme in `docs/assumptions.md` festhalten.

## 0. Zuerst lesen
1. `CLAUDE.md`, `docs/architecture.md`, `docs/assumptions.md` (nächste freie Nummer), `docs/content-guide.md`.
2. `src/content/schema.js`, `src/content/index.js`, `src/components/exercises/ExerciseView.vue`, `src/lib/grade.js`, `scripts/generate-lesson.mjs`, `scripts/lib/check-content.mjs`, `test/*.test.js`.
3. Ausgangslage: `git status` sauber, `npm test`, `npm run validate`, `npm run build` grün; Anzahl Tests notieren.
4. Für echte Generierung wird `ANTHROPIC_API_KEY` gebraucht. Fehlt er, alles bauen und mit einem Mock testen, die Generierung selbst aber dem Owner überlassen (Befehle in der Abschlussmeldung nennen).

## 1. Entscheidungen (verbindlich)
| Thema | Entscheidung |
|---|---|
| Startwelten | `python` (Programmieren), `latein` (Sprache), `geschichte` (Schule), `ki-grundlagen` (KI). Zielalter je 12 (Empfehlung 11–14). |
| Umfang zunächst | Je Welt 2 Abschnitte à 4 Lektionen = 8 Lektionen, 6–10 Aufgaben je Lektion. |
| Beispielwelten | `web-basics` und `physics-mechanics` werden entfernt, sobald die Startwelten da sind. |
| Ablauf | Zweistufig: (1) **Gliederung** erzeugen → Owner prüft/ändert `outline.json` → (2) **Lektionen** aus der Gliederung erzeugen → Owner prüft in der Vorschau → Commit. |
| Gliederung | Neue Datei `src/content/worlds/<id>/outline.json` (nicht in der App geladen): Abschnitte mit Lektionen `{ id, title, topic, goals[] }`. `world.json` wird daraus erzeugt bzw. aktualisiert (Units/Lektions-IDs), Theme und Texte bleiben bei erneutem Lauf erhalten. |
| Kontext für Lektionen | Beim Erzeugen einer Lektion bekommt das Modell Gliederung der Welt, Titel/Ziele der vorherigen Lektionen und die Begriffe, die bereits eingeführt wurden (Lektions-`intro`s), damit nichts doppelt oder vorgreifend erklärt wird. |
| Generierung | Sequenziell je Welt (Reihenfolge des Pfads), vorhandene Lektionen werden übersprungen (`--force` erzeugt neu). Modell `claude-opus-5-5`, Structured Output gegen das Zod-Schema, Fallback bei Ablehnung wie im bestehenden Skript. |
| Code in Aufgaben | Jede Aufgabe bekommt optional `code` (String, wird als Codeblock unter der Frage gezeigt) und optional `format: 'text' \| 'code'` (Standard `text`; `code` = Antwortelemente wie Optionen, Lückentext, Reihenfolge-Elemente, Zuordnungen in Monospace). Keine Syntaxhervorhebung. |
| Python | Python 3, nur Lesen/Verstehen/Vorhersagen von Code (keine Ausführung). Ausgaben in Aufgaben müssen exakt stimmen. Themen beginnen bei `print`, Variablen, Datentypen. |
| Latein | Schullatein ab erstem Lernjahr, ohne Längenzeichen (Makronen). Vokabeln, Formen, kurze Übersetzungen; Übersetzungen in `input` mit mehreren zulässigen Varianten. |
| Geschichte | Lehrplan Klasse 6/7: Abschnitt 1 Frühe Hochkulturen/Ägypten, Abschnitt 2 Antikes Griechenland. (Rom folgt später und passt zu Latein.) |
| KI-Grundlagen | Was ist KI, wie lernen Modelle (anschaulich), was KI kann und nicht kann, verantwortungsvoller Umgang (Fakten prüfen, Datenschutz, Urheberrecht). Herstellerneutral. |
| Prüf-Vorschau | Route `#/review` nur im Dev-Modus (`import.meta.env.DEV`), nicht im Produktions-Build: alle Welten → Lektionen → alle Aufgaben mit Lösung und Erklärung auf einer Seite, mit Prüfergebnissen von `checkExercise`. |
| Deployment | GitHub Pages über GitHub Actions (`.github/workflows/deploy.yml`): bei Push auf `main` → `npm ci`, `npm test`, `npm run validate`, `npm run build`, Upload von `dist/`. Der Owner aktiviert Pages in den Repo-Einstellungen („Source: GitHub Actions“). |
| Optik | Noch keine Pixel-Umgestaltung (kommt in M3). Neue UI-Elemente (Codeblock, Vorschau) schlicht und mit Design-Tokens, damit M3 sie leicht umstellen kann. |

## 2. Zielbild
- `npm run outline -- --world python --title "Python-Insel" --category programming --age 11-14 --units 2 --lessons 4 --brief "Einstieg in Python für 12-Jährige"` erzeugt `world.json` (inkl. Theme-Farben, Emoji-Icon, Beschreibung) und `outline.json`.
- `npm run generate:world -- --world python` erzeugt alle fehlenden Lektionen der Gliederung.
- `npm run generate -- …` (Einzel-Lektion) bleibt erhalten und nutzt, falls vorhanden, die Gliederung für Kontext.
- `npm run dev` → `#/review` zeigt alle Inhalte zum Prüfen.
- Die vier Welten sind spielbar; Codeaufgaben werden lesbar in Monospace dargestellt.

## 3. Schritte
1. **Schema:** `code` und `format` in alle Aufgabentypen (`schema.js`). `Outline`-Schema ergänzen. `ExerciseView.vue` zeigt `code` als `<pre><code>` und rendert Antwortelemente bei `format: 'code'` in Monospace. Tests für beides.
2. **Gemeinsame Generator-Bibliothek** `scripts/lib/claude.mjs`: Client, Aufruf mit Structured Output, Fehlerbehandlung (Ablehnung, `max_tokens`), Laden des Content-Guides. `generate-lesson.mjs` darauf umstellen.
3. **`scripts/generate-outline.mjs`** + npm-Skript `outline`. Eigener Abschnitt „Gliederung“ im Content-Guide (Lernpfad, sinnvolle Progression, Lektionsgrößen).
4. **`scripts/generate-world.mjs`** + npm-Skript `generate:world` (Kontext wie in Abschnitt 1, Fortschrittsausgabe, Abbruch bei erster ungültiger Lektion mit klarer Meldung).
5. **`check-content.mjs`:** Gliederung und `world.json` konsistent (gleiche Lektions-IDs/Reihenfolge), Lektion ohne Gliederungseintrag = Fehler, sobald eine Gliederung existiert.
6. **Content-Guide** um Fach-Abschnitte für Python, Latein, Geschichte, KI ergänzen (Regeln aus Abschnitt 1).
7. **Prüf-Vorschau** `src/views/ReviewView.vue` (nur Dev-Route).
8. **Startwelten erzeugen** (mit API-Schlüssel): Gliederungen erzeugen, dem Owner zeigen bzw. committen, dann Lektionen. Ohne Schlüssel: Schritt dokumentieren und auslassen. Beispielwelten erst entfernen, wenn mindestens eine Startwelt vorhanden ist.
9. **Deployment-Workflow** anlegen.

## 4. Tests
- Schema: `code`/`format` optional, Rendering-Abdeckung (bestehender Verdrahtungstest bleibt grün).
- `check-content`: Gliederung ↔ Welt (positiv/negativ mit Fixtures in `test/fixtures/`).
- Generator-Bibliothek mit gemocktem Client (keine echten API-Aufrufe in Tests): Ablehnung, `max_tokens`, ungültiges JSON → klare Fehler.

## 5. Doku
`docs/architecture.md` (Content-Pipeline, Outline, Review-Route, Deployment, Fortschritt, Entscheidungen M2), `docs/content-guide.md`, `docs/assumptions.md`, `CLAUDE.md` (Befehle, Status), `README.md` (Befehle).

## 6. Abnahme
- [ ] `npm test`, `npm run validate`, `npm run build` grün
- [ ] Review-Route fehlt im Produktions-Build
- [ ] Codeaufgabe auf 390 px Breite lesbar (kein horizontales Scrollen der Seite; Codeblock darf intern scrollen)
- [ ] Doku im selben Commit aktualisiert

## 7. Nicht bauen
Pixel-Optik, Karte, Währung, Hör-/Bildaufgaben, Codeausführung, Laufzeit-KI.

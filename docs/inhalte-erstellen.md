# Anleitung: Welten und Lektionen erstellen lassen

Diese Anleitung richtet sich an dich als Owner (deshalb auf Deutsch). Alle Inhalte schreibt eine Claude-Code-Sitzung direkt ins Repository. Du brauchst keinen API-Key; es läuft über dein Claude-Abo.

> Einmalig für die Veröffentlichung: Im GitHub-Repository unter **Settings → Pages → Source** „GitHub Actions“ auswählen.

## Überblick

```
1. /welt-gliedern <id>       → Gliederung (Abschnitte, Lektionsthemen, Lernziele) – du gibst frei
2. /lektionen-erstellen <id> → Lektionen schreiben, prüfen, eintragen
3. Prüfen in der Vorschau    → Rückmeldung, Korrekturen
4. Zusammenführen            → Branch nach main, GitHub Pages veröffentlicht
```

**Warum zwei Skills?** `/welt-gliedern` legt fest, *was* gelernt wird (`world.json`: Name, Farben, Alter, Abschnitte; `outline.json`: Lektionen mit Thema und Lernzielen). `/lektionen-erstellen` schreibt danach die Inhalte (`lessons/<id>.json`: Lernkarten und Aufgaben) und trägt sie in `world.json` ein – erst dann erscheinen sie in der App. Die Gliederung ist schnell geändert, Lektionen nicht; deshalb gibst du zuerst die Gliederung frei.

Eine **neue Sitzung pro Schritt** ist empfohlen, aber nicht nötig: Sie hält den Kontext klein und spart Tokens. Ist die Sitzung noch kurz, kannst du einfach weitermachen.

## 1. Neue Welt gliedern

Neue Sitzung im Repository starten und eingeben:

```
/welt-gliedern python
```

Optional gleich mit Wünschen, dann entfällt die Rückfrage:

```
/welt-gliedern latein – Schullatein 1. Lernjahr, Alter 12, 2 Abschnitte à 4 Lektionen, Schwerpunkt Grundwortschatz und a-/o-Deklination
```

Die Sitzung legt `world.json` und `outline.json` an und zeigt dir die Gliederung als Tabelle. Du kannst sie beliebig ändern lassen („Lektion 3 und 4 tauschen“, „mehr zu Schleifen“). Erst wenn du zustimmst, wird committet.

**Die Gliederung ist der wichtigste Prüfpunkt.** Hier entscheidest du, was gelernt wird. Fehler in der Gliederung ziehen sich durch alle Lektionen.

## 2. Lektionen erstellen

Neue Sitzung:

```
/lektionen-erstellen python
```

Varianten:

| Eingabe | Wirkung |
|---|---|
| `/lektionen-erstellen python` | alle noch fehlenden Lektionen der Welt |
| `/lektionen-erstellen python u2` | nur Abschnitt `u2` |
| `/lektionen-erstellen python print-basics variables` | nur diese Lektionen |
| `/lektionen-erstellen python variables – bitte neu schreiben, zu schwer` | vorhandene Lektion überschreiben |

Jede Lektion wechselt zwischen **Lernkarten** (erklären eine Idee, oft mit Beispiel und „Merke“-Satz) und Aufgaben, die genau das abfragen. Die Sitzung schreibt die Dateien, prüft sie automatisch (`npm run validate`, `npm test`), korrigiert Fehler und nennt dir am Ende Stellen, bei denen sie unsicher war.

## 3. Prüfen

Auf deinem Rechner:

```
git pull
npm install
npm run dev
```

Dann im Browser `http://localhost:5173/#/review?world=python` öffnen: Gliederung, alle Lernkarten und Aufgaben mit Lösung und Erklärung auf einer Seite. Lektionen ohne Datei stehen dort als „fehlt noch“, Prüfwarnungen mit ⚠. Achte besonders darauf, dass jede Aufgabe vorher auf einer Lernkarte erklärt wurde. Ohne `?world=…` siehst du alle Welten. Die Prüfseite gibt es nur im Entwicklungsserver, nicht in der veröffentlichten App. Zum Ausprobieren wie ein Spieler einfach die Welt normal öffnen.

Rückmeldungen gibst du in derselben Sitzung (oder einer neuen) ganz normal: „In `variables` ist Aufgabe e4 mehrdeutig“, „Lektion `loops` braucht mehr Beispiele“.

## 4. Veröffentlichen

Wenn alles passt, den Arbeitsbranch nach `main` zusammenführen (Pull Request). GitHub Actions (`.github/workflows/deploy.yml`) testet, prüft die Inhalte, baut und veröffentlicht auf GitHub Pages. Schlägt ein Schritt fehl, wird nichts veröffentlicht.

## Bestehende Welten erweitern

Gleicher Ablauf wie bei einer neuen Welt – du sagst nur dazu, was neu kommen soll:

| Ziel | Vorgehen |
|---|---|
| Neuer Abschnitt | `/welt-gliedern python – neuer Abschnitt Schleifen, 4 Lektionen` → freigeben → `/lektionen-erstellen python u3` |
| Lektion einfügen | `/welt-gliedern python – in u2 nach comparisons eine Lektion zu Strings vergleichen` → freigeben → `/lektionen-erstellen python <neue-id>` |
| Lektion überarbeiten | `/lektionen-erstellen python if-else – bitte neu schreiben, …` (ID bleibt gleich) |
| Folgewelt | `/welt-gliedern python-2` – sie wird erst nach `python` freigeschaltet (`unlock.afterWorld`) |

Ohne weitere Angabe schreibt `/lektionen-erstellen <welt>` nur Lektionen, die noch keine Datei haben – nach einer Erweiterung also genau die neuen. Bestehende Lektionen behalten ID und Position.

## Weitere Aufträge (ohne eigenen Skill)

Diese kannst du einer Sitzung einfach in Worten geben:
- „Füge der Welt `geschichte` einen dritten Abschnitt zum Römischen Reich hinzu.“ → die Sitzung nutzt `/welt-gliedern` für die Erweiterung, danach `/lektionen-erstellen geschichte u3`.
- „Entferne die Beispielwelten `web-basics` und `physics-mechanics`.“
- „Prüfe alle Lektionen der Welt `latein` auf Grammatikfehler.“
- „Ändere den Content-Guide: Erklärungen sollen höchstens einen Satz lang sein.“ → wirkt auf alle künftigen Lektionen.

## Gut zu wissen

- **IDs bleiben stabil.** Der Name beim Skill (`python`) ist die **Welt-ID**: Ordnername und Schlüssel im Spielstand, kurz, klein, englisch, mit Bindestrichen. Lektions-IDs (`if-else`) sind Dateinamen, Abschnitte heißen `u1`, `u2`, … Spielstände merken sich Welt und Lektionen über ihre ID, deshalb fertige Lektionen nur umbenennen oder löschen, wenn du es ausdrücklich willst. Den angezeigten Namen (`title`) kannst du jederzeit ändern.
- **Altersangaben** sind nur Empfehlungen; jeder darf alles spielen.
- **Altersgerecht:** Die Sitzungen schreiben für das untere Ende der Altersspanne. Unter 14 bekommt jeder abstrakte Begriff eine Alltags-Analogie (z. B. Variable = Kiste), die in der ganzen Welt gleich bleibt. Regeln: `docs/content-guide.md` → „Age-appropriate teaching“; die Analogien jeder Welt stehen dort unter „Subject rules“.
- **Qualität:** Die KI prüft ihre Antworten selbst, trotzdem gilt: Lektionen vor dem Veröffentlichen ansehen, besonders Fakten (Geschichte) und Grammatik (Latein).
- **Optional mit API-Key:** `npm run generate` erzeugt einzelne Lektionen über die Anthropic-API (kostet nach Verbrauch). Für den normalen Ablauf nicht nötig.

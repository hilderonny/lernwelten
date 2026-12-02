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

Jeder Schritt in einer **eigenen, neuen Sitzung**. So bleibt jede Sitzung klein und konzentriert; alles Nötige steht in `CLAUDE.md`, im Content-Guide und in den Skills.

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

## Weitere Aufträge (ohne eigenen Skill)

Diese kannst du einer Sitzung einfach in Worten geben:
- „Füge der Welt `geschichte` einen dritten Abschnitt zum Römischen Reich hinzu.“ → die Sitzung nutzt `/welt-gliedern` für die Erweiterung, danach `/lektionen-erstellen geschichte u3`.
- „Entferne die Beispielwelten `web-basics` und `physics-mechanics`.“
- „Prüfe alle Lektionen der Welt `latein` auf Grammatikfehler.“
- „Ändere den Content-Guide: Erklärungen sollen höchstens einen Satz lang sein.“ → wirkt auf alle künftigen Lektionen.

## Gut zu wissen

- **IDs bleiben stabil.** Spielstände merken sich Lektionen über ihre ID. Umbenennen oder Löschen fertiger Lektionen nur, wenn du es ausdrücklich willst.
- **Altersangaben** sind nur Empfehlungen; jeder darf alles spielen.
- **Altersgerecht:** Die Sitzungen schreiben für das untere Ende der Altersspanne. Unter 14 bekommt jeder abstrakte Begriff eine Alltags-Analogie (z. B. Variable = Kiste), die in der ganzen Welt gleich bleibt. Regeln: `docs/content-guide.md` → „Age-appropriate teaching“.
- **Qualität:** Die KI prüft ihre Antworten selbst, trotzdem gilt: Lektionen vor dem Veröffentlichen ansehen, besonders Fakten (Geschichte) und Grammatik (Latein).
- **Optional mit API-Key:** `npm run generate` erzeugt einzelne Lektionen über die Anthropic-API (kostet nach Verbrauch). Für den normalen Ablauf nicht nötig.

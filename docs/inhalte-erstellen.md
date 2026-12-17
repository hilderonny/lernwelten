# Anleitung: Welten, Gebiete und Lektionen erstellen lassen

Diese Anleitung richtet sich an dich als Owner (deshalb auf Deutsch). Alle Inhalte schreibt eine Claude-Code-Sitzung direkt ins Repository. Du brauchst keinen API-Key; es läuft über dein Claude-Abo.

> Du arbeitest in einer eigenen Kopie (Fork) für deine Klasse? Dann beginne mit [`eigene-instanz.md`](eigene-instanz.md) und vergiss nicht, neue Welten in `src/instance.json` einzutragen.

> Einmalig für die Veröffentlichung: Im GitHub-Repository unter **Settings → Pages → Source** „GitHub Actions“ auswählen.

## Begriffe

| Begriff | Bedeutung | Beispiel |
|---|---|---|
| **Welt** | ein Themenbereich | Python, Geschichte, KI |
| **Gebiet** | ein Lernpfad innerhalb einer Welt; kann andere Gebiete voraussetzen (auch aus anderen Welten) | Python → „Einsteiger“, „Fortgeschritten“ |
| **Lektion** | eine Spielrunde aus Lernkarten und Aufgaben; Lektionen eines Gebiets werden nacheinander freigeschaltet | „Variablen“ |

Welten sind immer offen. Gesperrt sein können nur Gebiete (z. B. „Fortgeschritten“ erst nach „Einsteiger“). Altersangaben stehen am Gebiet und sind nur Empfehlungen.

## Überblick

```
1. /welt-gliedern <welt>                 → Welt, Gebiete und Gebiets-Items anlegen – du gibst frei
2. /gebiet-gliedern <welt> <gebiet>      → Gliederung eines Gebiets (Lektionen, Lernziele) – du gibst frei
3. /lektionen-erstellen <welt> <gebiet>  → Lektionen schreiben, prüfen, eintragen
4. Prüfen in der Vorschau                → Rückmeldung, Korrekturen
5. Zusammenführen                        → Branch nach main, GitHub Pages veröffentlicht
```

**Warum drei Skills?** Jeder Schritt legt etwas fest, das du prüfen solltest, bevor der nächste darauf aufbaut:
- `/welt-gliedern` legt fest, *welche Lernpfade* es gibt (`world.json`: Name, Farben, Biom der Karte; `areas/<gebiet>/area.json`: Titel, Alter, Voraussetzungen).
- `/gebiet-gliedern` legt fest, *was* in einem Gebiet gelernt wird (`outline.json`: Lektionen mit Thema und Lernzielen).
- `/lektionen-erstellen` schreibt die Inhalte (`lessons/<id>.json`: Lernkarten und Aufgaben) und trägt sie in `area.json` ein – erst dann erscheinen sie in der App.

**Gebiets-Sitzungen:** Nach der Freigabe einer Welt kann die Sitzung (in der Cloud) für jedes Gebiet eine eigene Sitzung starten, z. B. „1. Geographie Europas: basics“. Die Sitzungen starten alle gleichzeitig, melden sich aber nur bereit und warten auf dein **Go** – vorher schreiben, committen und pushen sie nichts. Nach deinem Go holt die Sitzung zuerst den neuesten Stand des Branches, macht dann die Gliederung und – sobald du sie freigibst – gleich die Lektionen samt Bildern für die Lernkarten. Gib das Go in der Reihenfolge der Nummern, jeweils wenn die vorige Sitzung fertig ist. Lokal nennt dir die Sitzung stattdessen die Befehle.

## 1. Welt anlegen

```
/welt-gliedern python
```

Optional gleich mit Wünschen, dann entfällt die Rückfrage:

```
/welt-gliedern python – Gebiete „Einsteiger“ (11–14) und „Fortgeschritten“ (12–15, nach Einsteiger)
```

Die Sitzung legt `world.json` und für jedes Gebiet eine `area.json` an und zeigt dir die Gebiete als Tabelle. Erst wenn du zustimmst, wird committet.

**Gebiets-Items:** Für jedes neue Gebiet schlägt die Sitzung außerdem einen Avatar-Gegenstand vor (Name, Platz, Idee), den man zusammen mit dem Abzeichen bekommt. Regeln: genau einer pro Gebiet (auch für Nebengebiete), innerhalb einer Welt jeder auf einem anderen Platz (Oberteil, Unterteil, Kopf, Accessoire, Begleiter, Fahrzeug, Hintergrund – nie Frisur), damit die ganze Welt ein tragbares Set ergibt; kein Name doppelt; Fahrzeuge sind Dinge, auf denen die Figur steht (keine Reittiere). Gezeichnet wird erst, wenn du die Vorschläge freigegeben hast. Ansehen kannst du sie im Style-Guide (`#/styleguide`, Abschnitte „Ausrüstung ab Level 11 und Gebiets-Items“ und „Welt-Sets“). Fehlt einem Gebiet sein Item, schlägt `npm test` fehl.

## 2. Gebiet gliedern

```
/gebiet-gliedern python basics
```

`basics` ist die Gebiets-ID (steht in der Tabelle aus Schritt 1). Die Sitzung zeigt dir die Lektionen mit Lernzielen; du kannst beliebig ändern lassen („Lektion 3 und 4 tauschen“, „mehr zu Schleifen“).

**Die Gliederung ist der wichtigste Prüfpunkt.** Hier entscheidest du, was gelernt wird. Fehler in der Gliederung ziehen sich durch alle Lektionen.

## 3. Lektionen erstellen

```
/lektionen-erstellen python basics
```

| Eingabe | Wirkung |
|---|---|
| `/lektionen-erstellen python basics` | alle noch fehlenden Lektionen des Gebiets |
| `/lektionen-erstellen python basics print variables` | nur diese Lektionen |
| `/lektionen-erstellen python basics variables – bitte neu schreiben, zu schwer` | vorhandene Lektion überschreiben |

Jede Lektion wechselt zwischen **Lernkarten** (erklären eine Idee, oft mit Beispiel und „Merke“-Satz) und Aufgaben, die genau das abfragen. Die Sitzung prüft automatisch (`npm run validate`, `npm test`), korrigiert Fehler und nennt dir am Ende Stellen, bei denen sie unsicher war.

## 4. Prüfen

Auf deinem Rechner:

```
git pull
npm install
npm run dev
```

Dann im Browser `http://localhost:5173/#/review?world=python&area=basics` öffnen: Gliederung, alle Lernkarten und Aufgaben mit Lösung und Erklärung auf einer Seite. Lektionen ohne Datei stehen dort als „fehlt noch“, Prüfwarnungen mit ⚠. Achte besonders darauf, dass jede Aufgabe vorher auf einer Lernkarte erklärt wurde. Ohne `&area=…` siehst du alle Gebiete der Welt, ohne Parameter alle Welten. Die Prüfseite gibt es nur im Entwicklungsserver. Zum Ausprobieren wie ein Spieler einfach Welt und Gebiet normal öffnen.

Rückmeldungen gibst du ganz normal: „In `variables` ist Aufgabe e4 mehrdeutig“, „Lektion `loops` braucht mehr Beispiele“.

## 5. Veröffentlichen

Wenn alles passt, den Arbeitsbranch nach `main` zusammenführen (Pull Request). GitHub Actions (`.github/workflows/deploy.yml`) testet, prüft die Inhalte, baut und veröffentlicht auf GitHub Pages. Schlägt ein Schritt fehl, wird nichts veröffentlicht.

## Bestehende Welten erweitern

| Ziel | Vorgehen |
|---|---|
| Neues Gebiet | `/welt-gliedern python – neues Gebiet „Spiele programmieren“ nach Einsteiger` → freigeben → `/gebiet-gliedern python games` → `/lektionen-erstellen python games` |
| Gebiet mit Voraussetzung aus anderer Welt | `/welt-gliedern ki – neues Gebiet „KI mit Python“, setzt python/basics voraus` |
| Lektionen an ein Gebiet anhängen | `/gebiet-gliedern python basics – zwei Lektionen zu Schleifen ans Ende` → freigeben → `/lektionen-erstellen python basics` |
| Lektion einfügen | `/gebiet-gliedern python basics – nach comparisons eine Lektion zu Strings vergleichen` → freigeben → `/lektionen-erstellen python basics <neue-id>` |
| Lektion überarbeiten | `/lektionen-erstellen python basics if-else – bitte neu schreiben, …` (ID bleibt gleich) |

Ohne weitere Angabe schreibt `/lektionen-erstellen <welt> <gebiet>` nur Lektionen, die noch keine Datei haben – nach einer Erweiterung also genau die neuen.

## Weitere Aufträge (ohne eigenen Skill)

- „Prüfe alle Lektionen der Welt `latein` auf Grammatikfehler.“
- „Ändere den Content-Guide: Erklärungen sollen höchstens einen Satz lang sein.“ → wirkt auf alle künftigen Lektionen.
- „Gib dem Gebiet `python/advanced` eine eigene Akzentfarbe.“

## Gut zu wissen

- **IDs bleiben stabil.** Welt-, Gebiets- und Lektions-IDs (`python`, `basics`, `if-else`) sind Ordner- bzw. Dateinamen und Schlüssel im Spielstand: kurz, klein, englisch, mit Bindestrichen. Fertige Gebiete und Lektionen deshalb nur umbenennen oder löschen, wenn du es ausdrücklich willst. Angezeigte Namen (`title`) kannst du jederzeit ändern.
- **Altersangaben** sind nur Empfehlungen; jeder darf alles spielen.
- **Altersgerecht:** Die Sitzungen schreiben für das untere Ende der Altersspanne des Gebiets. Unter 14 bekommt jeder abstrakte Begriff eine Alltags-Analogie (z. B. Variable = Kiste), die in der ganzen Welt gleich bleibt. Regeln: `docs/content-guide.md` → „Age-appropriate teaching“; die Analogien jeder Welt stehen dort unter „Subject rules“.
- **Qualität:** Die KI prüft ihre Antworten selbst, trotzdem gilt: Lektionen vor dem Veröffentlichen ansehen, besonders Fakten (Geschichte) und Grammatik (Latein).
- **Optional mit API-Key:** `npm run generate -- --world <welt> --area <gebiet> --id <lektion> --topic "…" --add` erzeugt einzelne Lektionen über die Anthropic-API (kostet nach Verbrauch). Für den normalen Ablauf nicht nötig.

## Karten-Look (Biome) und Pixel-Art

Jedes Gebiet erscheint als begehbare Pixel-Karte. Ihr Aussehen bestimmt das **Biom** der Welt (`theme.biome` in `world.json`: `jungle`, `roman`, `desert`, `tech` oder `library` für Innenräume); ein Gebiet kann es in seinem `theme` überschreiben. Die Karte selbst wird automatisch erzeugt – nichts zu zeichnen.

Das **Abzeichen** eines Gebiets zeigt ein eigenes 16×16-Pixel-Symbol (`badgeIcon` in `area.json`, gezeichnet mit `/pixel-art`, angelehnt an das Emoji des Gebiets) und Punkte für die Stufe (Position des Gebiets in der Welt). `/welt-gliedern` zeichnet das Symbol für jedes neue Gebiet gleich mit; du prüfst es im Style-Guide (`#/styleguide`, Abschnitt „Abzeichen“). Fehlt ein Symbol, schlägt `npm test` fehl.

**Bilder auf Lernkarten:** Eine Lernkarte kann über dem Titel eine 64×48-Pixel-Illustration zeigen (`image` mit `sprite` und Alt-Text). Bilder gehören immer zu einer Welt und liegen in `src/pixel/sprites/illustrations/<welt>.js`. `/lektionen-erstellen` setzt sie nur ein, wo ein Bild beim Verstehen hilft, und zeichnet sie gleich mit; einzeln geht es mit `/pixel-art illustration <welt> <name>` (z. B. `/pixel-art illustration rom domus`). Bestehende Lektionen bekommst du bebildert z. B. mit: „Ergänze in `rom/alltag` Bilder auf den Lernkarten, wo sie helfen.“ Prüfen im Style-Guide (Abschnitt „Illustrationen“) und auf der Review-Seite. Audio gibt es bewusst nicht (die App wird oft unterwegs in lauter Umgebung genutzt).

Passt kein Biom zum Thema, meldet `/welt-gliedern` das. Neue Biome, Avatar-Gegenstände oder Icons entstehen mit dem Skill `/pixel-art` (z. B. `/pixel-art biome ocean`). Ansehen und prüfen im Entwicklungsserver unter `#/styleguide`.

**Einheitlicher Look:** Neue Biome, Abzeichen-Symbole und Erfolgs-Icons müssen zum Bestand passen. Die verbindlichen Vorgaben stehen im Skill `/pixel-art` („Consistency rules“), ein Teil wird von `npm test` geprüft. Kurz:
- **Biom:** eigene Hintergrundfarbe (keine zwei Biome gleich); 3 Bodenvarianten, nahtloser Weg und „Wasser“; mindestens 4 Deko-Objekte mit dunkler Kontur; Wahrzeichen 32×32. Die Weg-Knoten sind überall gleich geformt (offen gelb, gesperrt grau), erledigt mit roter Fahne auf einem Stein in der Farbe des Bioms.
- **Abzeichen-Symbol:** ein einzelnes, kräftiges Objekt, das das 16×16-Feld füllt, mit dunkler Kontur und 2–5 Farben. Seine Hauptfarbe (die häufigste Farbe) hebt sich vom Biom-Hintergrund und vom Ring des Abzeichens ab, kommt in keinem anderen Abzeichen derselben Welt vor, passt zum Emoji des Gebiets und kommt in keinem anderen Gebiet vor.
- **Erfolgs-Icon:** wie ein Abzeichen-Symbol, aber nur in Rot und Gelb (plus Grautöne), damit die graue „noch nicht verdient“-Version funktioniert.

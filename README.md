# Lernwelten

**Lernwelten** ist eine spielerische Lern-App (Progressive Web App) für Kinder,
Jugendliche und alle, die gern Neues lernen. In thematischen **Welten** –
Programmieren, Schulfächer, Sprachen, KI-Kompetenz und mehr – folgst du
**Lernpfaden** aus kurzen Lektionen, sammelst Erfahrungspunkte, steigst Level
auf und schaltest Kleidung, Begleiter, Fahrzeuge und Hintergründe für deinen Pixel-Avatar frei. Jeder Lernpfad ist eine
begehbare Pixel-Karte – vom Dschungel bis zur Wüstenpyramide.

▶️ **Jetzt spielen: <https://hilderonny.github.io/lernwelten/#/>**

Die App läuft komplett im Browser, auch offline, ohne Anmeldung und ohne
Server. Dein Spielstand bleibt auf deinem Gerät.

<table>
  <tr>
    <td><img src="docs/screenshots/home.png" width="240" alt="Startseite mit den Welten"></td>
    <td><img src="docs/screenshots/map.png" width="240" alt="Pixel-Karte eines Lernpfads mit Avatar"></td>
    <td><img src="docs/screenshots/learn.png" width="240" alt="Lernkarte mit Pixel-Illustration"></td>
  </tr>
  <tr>
    <td align="center">Welten</td>
    <td align="center">Lernpfad als Karte</td>
    <td align="center">Lernkarte</td>
  </tr>
  <tr>
    <td><img src="docs/screenshots/exercise.png" width="240" alt="Übung mit Rückmeldung"></td>
    <td><img src="docs/screenshots/profile.png" width="240" alt="Seite „Ich“ mit Pixel-Avatar"></td>
    <td><img src="docs/screenshots/achievements.png" width="240" alt="Erfolge mit Fortschritt"></td>
  </tr>
  <tr>
    <td align="center">Übung</td>
    <td align="center">Ich (Profil und Avatar)</td>
    <td align="center">Erfolge</td>
  </tr>
</table>

## Fair spielen – ohne Druck

Lernwelten verzichtet bewusst auf die üblichen Tricks von Spiele-Apps:

- keine Käufe, keine Werbung, kein Konto
- keine Tageslimits, keine Wartezeiten, keine Streaks
- Herzen gelten nur innerhalb einer Lektion und füllen sich durch richtiges Antworten wieder auf
- Altersangaben sind Empfehlungen, niemals Sperren
- Pausieren wird nie bestraft

## Welten

| Welt | Lernpfade |
|---|---|
| 🐍 **Python-Labor** | Grundlagen, Datenstrukturen, Funktionen, Algorithmen |
| 🌐 **Web-Werkstatt** (HTML/CSS) | Erste Seite, Links & Bilder, CSS, eigene Website |
| 🏛️ **Rom – vom Dorf zum Weltreich** | Ursprünge, Alltag, Republik, Kaiserzeit, Erbe, Inschriften |
| 📜 **Salve! Latein mit Quintus und Livia** | Salve, Forum, Thermen, Fabulae |
| 🤖 **KI verstehen** | Wie KI lernt, Sprachmodelle, Arbeiten mit KI, KI und Gesellschaft |
| 🐾 **Tierschutz** | Grundlagen, Alltag, Gesellschaft |
| 🧙 **Grammatikus und die verhexte Bibliothek** (Deutsch) | Wortarten, Verben, Fälle, Satzbau, Satzzeichen, Nebengeschichte „Der Plapperspiegel“ (Jugendsprache) |
| 🇪🇺 **Geographie Europas** | Europa entdecken, Länder und Hauptstädte, Landschaften, Klima und Natur, Menschen und Wirtschaft, Nebengebiet „Rekorde und Flaggen“ |

Insgesamt über 300 Lektionen. Jede Lektion wechselt zwischen **Lernkarten**
(erst erklären) und **Übungen** (dann üben): Auswahl, Mehrfachauswahl,
Wahr/Falsch, Lückentext, Reihenfolge, Zuordnen und Freitext – auf Wunsch mit
Code-Beispielen. Lernkarten können eine Pixel-Illustration zeigen. Ton gibt es
bewusst nicht: alles funktioniert auch unterwegs ohne Kopfhörer.

Unten am Bildschirm führt eine Leiste zu den Seiten **Welten**, **Ich** (Name und Avatar), **Abzeichen**, **Erfolge** und **Mehr** (Weitergeben und Spielstand). „Welten“ bringt dich zurück in das Gebiet, in dem du zuletzt warst; nochmal antippen führt zur Weltenübersicht. In Lektionen ist sie ausgeblendet.

## Spielregeln

- **XP & Level:** 10 XP pro richtiger Antwort, +20 für eine fehlerfreie Lektion. Level schalten Lernpfade und Avatar-Gegenstände frei.
- **Herzen:** 3 pro Lektion, ab Level 5 vier, ab Level 10 fünf (mehr nie). Falsche Antwort −1, fünf richtige in Folge +1. Bei 0 beginnt die Lektion einfach neu.
- **Fehler** werden am Ende der Lektion noch einmal gestellt.
- **Sterne:** fehlerfrei 3, bis zu 2 Fehler 2, sonst 1 – Wiederholen verbessert die Sterne, bringt aber keine XP.
- **Karte:** Lektionen liegen als Stationen auf einem Weg und werden nacheinander freigeschaltet; am Ende wartet ein Wahrzeichen.
- **Abzeichen:** Wer alle Lektionen eines Gebiets abschließt, bekommt dessen Abzeichen (einmalig, mit kleiner Feier auf der Karte). Sterne spielen dafür keine Rolle. Alle Abzeichen stehen auf der Seite „Abzeichen“.
- **Level-up:** Nach der Lektion zeigt ein Dialog das neue Level, die dabei freigeschalteten Avatar-Gegenstände und ein zusätzliches Herz (Level 5 und 10).
- **Ausrüstung:** Neben Kleidung gibt es Begleiter (Tiere), Fahrzeuge und Hintergründe; ab Level 11 bringt jedes Level bis 20 eines davon.
- **Gebiets-Items:** Jedes Gebiet hat einen eigenen Gegenstand, den du zusammen mit seinem Abzeichen bekommst (z. B. Kasimir die Eule in der Satzwerkstatt). Die Gegenstände einer Welt ergeben zusammen ein komplettes Set.
- **Erfolge:** 12 Erfolge in drei Gruppen (Meilensteine, Perfektion, Entdecker), z. B. 10 Lektionen, ein Gebiet mit lauter 3 Sternen oder Lektionen in jeder Welt. Alle sind auf der Seite „Erfolge“ mit Fortschritt sichtbar, werden nie wieder entzogen und hängen nie von Zeit oder Tempo ab. Drei Erfolge schalten besondere Avatar-Gegenstände frei.
- **Keine Währung:** Es gibt keine Münzen und keinen Shop – Gegenstände gibt es nur über Level, Erfolge und Gebiete.
- **Spielstand übertragen:** per Export/Import einer JSON-Datei (unter „Mehr“).
- **Weitergeben:** Unter „Mehr“ steht ein QR-Code zur App – Freunde fotografieren ihn ab und können sofort mitspielen. „Link teilen“ verschickt den Link über das Teilen-Menü des Geräts (oder kopiert ihn).

## Entwicklung

Voraussetzung: Node.js ≥ 22.

```bash
npm install
npm run dev        # Entwicklungsserver
npm run build      # Produktions-Build nach dist/
npm test           # Tests (Vitest)
npm run validate   # alle Inhalte gegen die Schemas prüfen
```

Technik: Vue 3 · Vite · Pinia · Vue Router · vite-plugin-pwa · Zod · Vitest.
Schriften: Jersey 10 (Überschriften), Handjet (Text) und JetBrains Mono (Code) (SIL Open Font License, über `@fontsource`).
Ein Push auf `main` veröffentlicht die App automatisch über GitHub Pages.

### Projektstruktur

```
src/content/schema.js        Zod-Schemas (gemeinsam für App und Skripte)
src/content/worlds/<w>/      world.json + areas/<a>/{area.json, outline.json, lessons/*.json}
src/content/items.js         Avatar-Gegenstände (verweisen auf Pixel-Sprites)
src/content/achievements.js  Erfolge
src/pixel/                   Palette, Sprites als Text, Biome, Rasterisierer, Avatar, Abzeichen
src/map/                     Kartengenerator und -zeichnung
src/lib/progression.js       Spielregeln: XP, Level, Herzen je Level, Freischaltungen, Abzeichen, Erfolge
src/lib/grade.js             Antwortprüfung
src/lib/share.js             App-Link und Teilen
src/stores/game.js           Spielstand (localStorage, Export/Import)
src/views/, src/components/  Oberfläche
scripts/                     Inhaltsgenerierung und -validierung, QR-Code (make-qr.mjs)
```

## Inhalte erstellen

Lektionen werden in Claude-Code-Sitzungen mit Projekt-Skills geschrieben und
als statisches JSON ausgeliefert – die App selbst ruft keine KI auf:

1. `/welt-gliedern <welt>` – Welt und Lernpfade anlegen
2. `/gebiet-gliedern <welt> <pfad>` – Lehrplan eines Lernpfads
3. `/lektionen-erstellen <welt> <pfad>` – Lektionen schreiben und validieren

Alle Inhalte werden vor der Veröffentlichung geprüft, im Entwicklungsserver
unter `#/review?world=<id>&area=<id>`. Optional erzeugt
`npm run generate` Lektionen direkt über die Anthropic-API
(benötigt `ANTHROPIC_API_KEY`). Pixel-Art (Biome, Gegenstände, Icons, Illustrationen) entsteht
mit `/pixel-art`, Vorschau unter `#/styleguide`. Anleitung: [`docs/inhalte-erstellen.md`](docs/inhalte-erstellen.md).

## Eigene Lernwelten für deine Klasse

Lehrkräfte können Lernwelten **forken** und mit Claude Code eigene Welten zu ihrem Lehrplan schreiben lassen, ganz ohne Programmierkenntnisse. Die Kopie läuft kostenlos auf GitHub Pages; für Claude Code braucht man einen kostenpflichtigen Claude-Tarif.

- Schritt für Schritt: [`docs/eigene-instanz.md`](docs/eigene-instanz.md) (GitHub-Konto, Fork, Veröffentlichung, Claude, erste eigene Welt)
- In der Kopie: Skill `/instanz-einrichten` wählt die angezeigten Welten, eine Zeile unter dem Namen (z. B. „Klasse 7b – Biologie“) und den QR-Code für die eigene Adresse (`src/instance.json`).
- Ausgeblendete Welten bleiben im Repository, damit „Sync fork“ Neuerungen ohne Konflikte übernimmt.

## Dokumentation

- [`docs/architecture.md`](docs/architecture.md) – Module, Mechanismen, Entscheidungen, Fortschritt
- [`docs/content-guide.md`](docs/content-guide.md) – Regeln für Lektionsinhalte
- [`docs/assumptions.md`](docs/assumptions.md) – nummerierte Annahmen
- [`plans/`](plans/) – Meilensteinpläne
- [`CLAUDE.md`](CLAUDE.md) – Konventionen für Claude-Code-Sitzungen

## Lizenz

[0BSD](LICENSE) – frei nutzbar, veränderbar und weitergebbar, ohne Bedingungen.

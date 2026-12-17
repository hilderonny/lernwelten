# Anleitung: Deine eigenen Lernwelten für deine Klasse

> Stand der Klickpfade: geprüft am 17.12.2026. Die Oberflächen von GitHub und Claude ändern sich manchmal. Wenn ein Knopf anders heißt, such nach einem ähnlichen Wort an derselben Stelle.

Mit dieser Anleitung bekommst du **deine eigene Kopie von Lernwelten** mit eigener Webadresse, und Claude schreibt dir Welten zu deinem Lehrplan. Du musst nicht programmieren können. Die Lernwelt **„Lehrwerkstatt“** in der App erklärt die Begriffe dazu Schritt für Schritt; diese Anleitung ist der Klickzettel daneben.

**Am besten am Computer mit zwei Tabs:** in einem diese Anleitung (oder die App), im anderen GitHub bzw. Claude.

**Was es kostet:** GitHub und die Veröffentlichung über GitHub Pages sind kostenlos. Für Claude Code brauchst du einen **kostenpflichtigen Claude-Tarif** (Details auf claude.ai unter „Pricing“). Die App selbst speichert nichts auf einem Server; Spielstände bleiben auf dem Gerät der Lernenden.

**Datenschutz:** Gib Claude **keine Daten deiner Schülerinnen und Schüler** (Namen, Noten, Fotos). Für Lerninhalte braucht Claude nur Lehrplan, Thema und Altersstufe.

## Das Bild dazu: ein eigenes Schulbuch drucken lassen

| Begriff | Im Bild |
|---|---|
| Repository („Repo“) | die Druckvorlage des Buchs mit allen Seiten |
| Fork | deine eigene Kopie der Druckvorlage |
| Commit | eine gespeicherte Änderung mit kurzer Notiz |
| Branch | eine Entwurfsmappe neben der fertigen Fassung (`main`) |
| Pull Request | du legst den Entwurf zur Freigabe vor |
| GitHub Pages | die Druckerei: macht aus `main` die Webseite |
| Claude | der Setzer, der nach deinen Anweisungen schreibt |
| Du | die Lektorin bzw. der Lektor: du prüfst und gibst frei |

## 1. GitHub-Konto anlegen

1. Öffne github.com und wähle **Sign up**. Benutzername, E-Mail, Passwort.
2. Richte die **Zwei-Faktor-Anmeldung** ein (GitHub fordert sie an): Profilbild → **Settings** → **Password and authentication**.

**Woran du merkst, dass es geklappt hat:** Du bist angemeldet und siehst oben rechts dein Profilbild.

## 2. Lernwelten forken

1. Öffne github.com/hilderonny/lernwelten.
2. Klicke oben rechts auf **Fork** → **Create fork**. Den Namen kannst du ändern (z. B. `bio-7b`); er wird Teil deiner Webadresse.

**Woran du merkst, dass es geklappt hat:** Oben steht `<dein-name>/<name>` und darunter „forked from hilderonny/lernwelten“.

## 3. Veröffentlichung einschalten

1. In deinem Fork: Reiter **Actions**. In Forks sind Abläufe zuerst ausgeschaltet. Klicke auf **I understand my workflows, go ahead and enable them**.
2. Reiter **Settings** → links **Pages** → bei **Source** „**GitHub Actions**“ wählen.
3. Reiter **Actions** → links **Deploy to GitHub Pages** → **Run workflow** → **Run workflow**.

**Woran du merkst, dass es geklappt hat:** Nach ein paar Minuten hat der Lauf einen grünen Haken. Unter **Settings → Pages** steht „Your site is live at `https://<dein-name>.github.io/<name>/`“. Das ist deine Adresse.

## 4. Claude einrichten

1. Öffne claude.ai/code und melde dich mit deinem Claude-Konto an.
2. Folge der Aufforderung, **GitHub zu verbinden**. GitHub fragt nach deiner Erlaubnis.
3. Installiere die **Claude GitHub App** und erlaube ihr den Zugriff auf deinen Fork (am sichersten: „Only select repositories“ → deinen Fork auswählen).

**Woran du merkst, dass es geklappt hat:** Auf claude.ai/code kannst du deinen Fork als Repository auswählen.

## 5. Erste Sitzung: deine Instanz einrichten

1. Starte auf claude.ai/code eine neue Sitzung mit deinem Fork.
2. Schreibe: `/instanz-einrichten`
3. Claude fragt dich nach deiner Webadresse (aus Schritt 3), welche vorhandenen Welten deine Klasse sehen soll und nach einer kurzen Zeile unter dem Namen (z. B. „Klasse 7b – Biologie“, **ohne** Schülernamen).
4. Claude speichert das auf einem **Branch** und sagt dir, wie du es nach `main` übernimmst (Pull Request erstellen → **Merge pull request**).

**Woran du merkst, dass es geklappt hat:** Nach dem Merge läuft die Veröffentlichung wieder (Reiter **Actions**). Danach zeigt deine Adresse nur noch deine Welten und deine Zeile unter „Lernwelten“.

> Ausgeblendete Welten bleiben im Repo, sie werden nur nicht angezeigt. Das ist Absicht: So kannst du später Neuerungen vom Original ohne Konflikte übernehmen (Schritt 9).

## 6. Eine eigene Welt planen

In einer Sitzung mit deinem Fork, nacheinander:

```
/welt-gliedern <welt-id>                 → Welt und Gebiete (Lernpfade) – du gibst frei
/gebiet-gliedern <welt-id> <gebiet-id>   → Lektionen eines Gebiets mit Lernzielen – du gibst frei
/lektionen-erstellen <welt-id> <gebiet-id> → Lektionen schreiben
```

Die `welt-id` ist ein kurzes Wort ohne Umlaute und Leerzeichen, z. B. `zellbiologie`. Gib Claude gleich mit, was es braucht: Fach, Klassenstufe, Lehrplanthemen, was die Klasse schon kann. Beispiel:

> /welt-gliedern zellbiologie – Biologie Klasse 7, Gymnasium. Themen laut Lehrplan: Zelle, Mikroskop, Einzeller, Zellteilung. Die Klasse hat noch nie mikroskopiert.

**Gut steuern:**
- **Erst planen, dann schreiben.** Jeder Skill hält vor dem nächsten Schritt an. Lies den Vorschlag wirklich, bevor du freigibst.
- **Konkret nachsteuern:** „Lektion 3 ist zu schwer, teile sie in zwei“ wirkt besser als „mach es besser“.
- **Fakten prüfen.** Claude kann sich irren. Du bist die Fachperson.
- Wird eine Sitzung sehr lang oder verwirrt, starte eine **neue Sitzung**; alles Wichtige steht im Repo.

Mehr zu Welten, Gebieten und Lektionen: `docs/inhalte-erstellen.md`.

## 7. Prüfen

Bitte Claude: „Starte die Vorschau und zeig mir die Lektionen von `<welt>/<gebiet>`.“ Alternativ siehst du alles nach dem Merge auf deiner Webseite. Notiere Korrekturen und gib sie Claude als Liste.

## 8. Veröffentlichen

Claude arbeitet auf einem Branch. Wenn du zufrieden bist: Pull Request erstellen (oder Claude bitten, einen zu erstellen) → **Merge pull request**. Die Veröffentlichung läuft automatisch.

**Woran du merkst, dass es geklappt hat:** Grüner Haken unter **Actions**, die neue Welt erscheint auf deiner Webseite (eventuell die Seite einmal neu laden).

## 9. Neuerungen vom Original übernehmen

Auf der Startseite deines Forks: **Sync fork** → **Update branch**. Gibt es einen Konflikt, bitte Claude in einer Sitzung: „Übernimm die Änderungen von hilderonny/lernwelten in meinen Fork und löse Konflikte.“

## 10. Im Unterricht

- Teile die Adresse oder den QR-Code (Seite **Mehr** in der App).
- Die App lässt sich wie eine App installieren („Zum Startbildschirm hinzufügen“).
- Jedes Gerät hat **ein lokales Profil**, ohne Konto. Gerätewechsel: **Mehr → Exportieren/Importieren**.
- Lernwelten ist zum Üben gedacht, nicht zum Bewerten: Es gibt keine Klassenübersicht und keine Ergebnisse, die bei dir ankommen.

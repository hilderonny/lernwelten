---
name: instanz-einrichten
description: Set up a teacher's own Lernwelten instance in a fork – which worlds it shows, an optional tagline and the QR code for its own GitHub Pages URL (src/instance.json, src/pixel/sprites/qr.js). Use when someone runs Lernwelten from a fork and asks to set it up, choose or hide worlds, change the tagline, or fix the share QR code. No argument.
---

# Instanz einrichten

Goal: a fork of Lernwelten that shows only the worlds the teacher wants, under their own URL. The person is usually a **teacher without programming experience**: talk to them in **German, informal „du“, short steps, no jargon** (explain a term in half a sentence when you need it). Guide for humans: `docs/eigene-instanz.md`.

## 1. Read first
- `src/instance.json`, schema `Instance` in `src/content/schema.js`, `src/content/instance.js`.
- World ids and titles: `src/content/worlds/*/world.json` (folder name = id).
- `git remote -v` to guess the Pages URL: `https://<owner>.github.io/<repo>/` (lower-case owner; a repo named `<owner>.github.io` is served at `https://<owner>.github.io/`).

## 2. Ask (one message)
Offer defaults they can just confirm:
- **Webadresse**: the guessed Pages URL. Ask them to compare it with *Settings → Pages* („Your site is live at …“).
- **Welten**: numbered list of all worlds (title + one-line description). Default: `lehrwerkstatt` is useful for colleagues, not pupils; propose only the worlds they name, or „alle“. Their own worlds created later must be added here too (`/welt-gliedern` does not do this) – tell them.
- **Zeile unter dem Namen** (optional, ≤ 60 characters, e.g. „Klasse 7b – Biologie“). Remind them: no pupils' names or other personal data.

## 3. Write
1. `src/instance.json`: `{ "worlds": "all" }` or `{ "worlds": ["id", …], "tagline": "…" }` (list = display order). Never delete world folders, never edit upstream worlds, `CLAUDE.md` or `README.md`: hiding keeps „Sync fork“ free of conflicts.
2. QR code: `npm run qr -- <url>` (URL must start with `https://` and end with `/`).
3. `npm install` if needed, then `npm test`, `npm run validate`, `npm run build` – all green.
4. Commit („Set up instance: …“) and push to the branch this session was told to use.

## 4. Tell them what happens next (German, numbered, short)
1. On GitHub: open the fork → banner „Compare & pull request“ (or tab *Pull requests* → *New pull request*, base `main`, compare = the branch) → *Create pull request* → *Merge pull request* → *Confirm merge*. Offer to create the pull request yourself if your tools allow it.
2. Tab *Actions*: wait for the green tick of „Deploy to GitHub Pages“.
3. Open their URL (reload once). If Pages was never set up, point them to `docs/eigene-instanz.md`, sections 3 and 4.
4. Next step: their own world with `/welt-gliedern <welt-id>` – and afterwards add its id to `src/instance.json` (or run `/instanz-einrichten` again).

## Changing it later
Same skill: read the current `src/instance.json`, ask only what should change, regenerate the QR code only if the URL changed.

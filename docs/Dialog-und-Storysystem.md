---
tags: [7wege, story, dialogsystem, ocean, obsidian-canvas]
---

# Dialog-, Story- & OCEAN-Charakteranalysesystem (7Wege)

Dieses Dokument beschreibt die vollständige Architektur, den visuellen Autoren-Workflow in Obsidian Canvas, das psychometrische Big-Five-Modell (OCEAN) mit den sieben vogtländischen Archetypen sowie das Debug-Checkpoint-System zum schnellen Testen.

---

## 1. Gesamtüberblick & Spielfluss

Die Story von *7Wege* nutzt eine zusammenhängende Eröffnungs- und Endspiel-Dramaturgie:

1. **Spielstart auf Weg 7 (Torweg):** Begegnung mit **Lupo** ([[Canvas/Lupo.canvas]]). Nach seiner letzten Antwort flieht Lupo direkt in den Wald (`@autoAction: creature_flee`) – seine Warnung vor *„ER“* bezieht sich auf **Der Entscheider** (Weg 5).
2. **1. Gespräch mit Waldhüter Arvid (Kreuzung):** Schnoddriger Erstkontakt in [[Canvas/Arvid.canvas]]. Nach Abschluss (`arvid_bye`) feuert `event:unblock_path_7` – die Nebelwand auf Weg 7 lichtet sich.
3. **Truhen-Schutz vor der ersten Mission:** Versucht der Spieler die Schatztruhe zu öffnen, bevor eine Mission abgeschlossen wurde (`!flag.any_mission_solved`), greift Arvid mit einem ruppigen Schutzdialog (`@npc: chest`) ein.
4. **Entdeckung von Steintor & Torpilz (Weg 7):** Das Steintor ([[Canvas/Tor.canvas]]) ist stumm und fest verschlossen; der Spieler wundert sich über das plötzlich aufgetauchte Tor und spricht mit **Pilzling Glimmling** ([[Canvas/Torpilz.canvas]]), der die Frage schon kennt und zurück zu Arvid schickt (danach 5 zufällige schnoddrige Idle-Abfahrten via `@random: true`). Beide setzen `flag.gate_discovered=true`.
5. **2. Gespräch mit Arvid – Spielstart:** Bei Rückkehr zur Kreuzung stellt Arvid seine kryptische Übernachtungs-Frage (*gebrochenes Wort / unerreichbares Glück / eiskalte Nacht*) und gibt je nach Antwort die erste echte Mission (Weg 1, 2 oder 4) frei.
6. **Die Wegequests (Wege 1–6):** Mehrstufige, psychometrisch getarnte Entscheidungen ohne offensichtliche „Goldene Mitte“. Pilzlinge am Wegrand (z. B. [[Canvas/Morchel.canvas]] auf Weg 1) liefern die organische Ausgangslage und Gerüchte.
7. **Zweite-Chance-No-Go-System & Der Entscheider (Weg 5):**
   - **1. No-Go** (`@do: nogo:<grund>`): Der Spieler erhält eine zweite Chance (`hellMarks = 1`, Event `hell_mark_warning`). **Der Entscheider** ([[Canvas/Teufel.canvas]]) warnt ihn, und der Schatten wiegt im Finale am Steintor schwer.
   - **2. No-Go** (`hellMarks >= 2`): Sofortige Abkürzung zum Höllenschlund (`event:trigger_hell_ending`). Der Entscheider spricht das **Höllen-Ende** aus.
8. **Finale am Steintor (Weg 7):** Sobald alle 6 Wegequests gelöst sind (`flag.all_missions_solved`), öffnet sich das Steintor (klar bei `hellMarks == 0`, mit aschiger Glut bei `hellMarks == 1`) und enthüllt per `event:open_character_analysis` das vollständige OCEAN- & Archetypen-Profil.

---

## 2. Autoren-Workflow in Obsidian Canvas

Alle aktiven Story-Dialoge liegen im Ordner **`docs/Canvas/`** (in Obsidian: `7WEGE/Canvas/`).

### Aktive Canvas-Dateien
- [[Canvas/Arvid.canvas]] – Waldhüter Arvid (Erstkontakt, Missions-Frage, Truhen-Schutz, Events, Idle)
- [[Canvas/Lupo.canvas]] – Fabelwesen Lupo (Torweg-Einstieg mit direktem Abgang)
- [[Canvas/Morchel.canvas]] – Pilzling Morchel (Gerüchtebringer auf Weg 1)
- [[Canvas/Graumaennchen.canvas]] – Das Graumännchen (3-stufige Story am Silberstollen + No-Go)
- [[Canvas/Nixe.canvas]] – Die Nixe vom Spiegelteich (Weg 2)
- [[Canvas/Riese.canvas]] – Der Riese am Wehr (Weg 3)
- [[Canvas/Holzweibchen.canvas]] – Das Holzweibchen (Weg 4 + Jagdhütten-Sicht auf Weg 6)
- [[Canvas/Teufel.canvas]] – **Der Entscheider** (Weg 5, inkl. 1-No-Go-Warnung & 2-No-Go-Höllen-Ende)
- [[Canvas/WilderJaeger.canvas]] – Der Wilde Jäger (Weg 6)
- [[Canvas/Torpilz.canvas]] – Pilzling Glimmling (Torweg-Dialog + 5 zufällige Abfahrten)
- [[Canvas/Tor.canvas]] – Das stumme Steintor (Erstentdeckung, Zwischenstand, Finale)

### Karten-Regeln (Farbunabhängig & ohne Pfeil-Labels)
- **NPC-Karten** werden automatisch an einer Überschrift (`### ...`) oder Zitatzeile (`> ...`) erkannt – Farben in Obsidian sind frei wählbar (z. B. Gelb = Start, Cyan = Dialog, Lila = Prüfung, Grün = Abschluss, Orange = Idle, Rot = Gefahr/No-Go).
- **Spieler-Antwortkarten** enthalten schlichten Text ohne `###` und `>`. Verbindungspfeile bleiben ohne Text-Label, damit sich in Obsidian nichts überlappt.

### Unterstützte `@`-Direktiven in Canvas-Karten

| Direktive | Beispiel | Bedeutung |
| :--- | :--- | :--- |
| `@npc:` | `@npc: arvid` | Ordnet Start-/Event-Karten einem NPC-Router zu (z. B. `arvid`, `chest`, `tor`, `teufel`). |
| `@speaker:` / `@role:` | `@speaker: Waldhüter Arvid` | Überschreibt Sprechername bzw. Untertitel. |
| `@scene:` | `@scene: path1_graumaennchen` | Gruppiert Knoten zu einer Story-Szene. |
| `@storyManaged:` | `@storyManaged: true` | Verhindert vorzeitigen Abschluss bei Rückfragen; Abschluss nur über `complete:<scene>`. |
| `@priority:` | `@priority: 100` | Priorität im NPC-Einstiegs-Router (höhere Zahl gewinnt). |
| `@when:` | `@when: flag.gate_discovered && !flag.first_mission_started` | Bedingung für Einstieg oder Option. Unterstützt `flag.*`, `!flag.*`, `scene.*`, `item.*`, `ocean.O >= 60`, `hellMarks >= 1`, `archetype == chronist`, `&&`, `||`. |
| `@ocean:` | `@ocean: O+2, C+1, N-1` | Psychometrische Impulse für die Big-Five-Skalen (auf Spieler-Antwortkarten). |
| `@do:` | `@do: flag.path1_solved=true, complete:path1_graumaennchen, nogo:mine_sealed, event:unblock_path_7` | Löst Flags, Szenen-Abschlüsse, No-Go-Male oder Welt-Events aus. |
| `@summary:` | `@summary: Du hast am Silberstollen…` | Persönlicher Rückblick-Satz für die Charakteranalyse. |
| `@tag:` | `@tag: decision` / `explore` / `close` | Visuelle Hervorhebung im Dialog-UI. |
| `@repeatable:` | `@repeatable: true` | Dialog kann beliebig oft wiederholt werden (z. B. Idle-Knoten). |
| `@random:` | `@random: true` | Wählt bei mehreren `>`-Zeilen zufällig eine Variante aus (ohne direkte Wiederholung). |
| `@autoClose:` / `@autoNext:` / `@autoAction:` | `@autoClose: 2800` / `@autoAction: creature_flee 3800` | Automatisches Schließen, Weiterschalten oder Auslösen einer Aktion nach Millisekunden. |

### Kompilieren nach Änderungen in Obsidian
Nach jeder Bearbeitung in Obsidian Canvas einmal im Projektordner ausführen:
```powershell
node scripts/compile-dialogues.mjs
```
Das Skript (`scripts/compile-dialogues.mjs`) erzeugt automatisch:
1. `src/game/data/generated/canvasDialogues.generated.ts` (typsichere Dialog- & Router-Daten fürs Spiel)
2. [[OCEAN-Balance]] (`docs/OCEAN-Balance.md`) mit der aktuellen Verteilung aller `+`/`-`-Impulse über alle 5 Dimensionen.

---

## 3. Psychometrisches OCEAN-Modell & 7 vogtländische Archetypen

Die reine Auswertungslogik liegt Three.js-frei in `src/game/data/archetypes.ts`, `src/game/systems/StoryState.ts` und `src/game/systems/PersonalitySystem.ts`.

- **5 Big-Five-Dimensionen (`0–100`, neutral = `50`):**
  - **O** – Offenheit für Erfahrungen (*Neugierig & erfinderisch*)
  - **C** – Gewissenhaftigkeit (*Pflichtbewusst & gründlich*)
  - **E** – Extraversion / Tatendrang (*Direkt & tatkräftig*)
  - **A** – Verträglichkeit / Mitgefühl (*Empathisch & ausgleichend*)
  - **N** – Vorsicht & Umsicht (*Wachsam & risikoabwägend*)
- **7 vogtländische Sagen-Archetypen (5D-Vektor-Matching):**
  1. `🧭` **Der Waldgänger / Spurenleser** (`O+`)
  2. `⛏️` **Der Hüter / Bergmeister** (`C+`)
  3. `🎻` **Der Freigeist / Spielmann** (`E+`)
  4. `🌿` **Der Freund der Moosleute** (`A+`)
  5. `🕯️` **Der Wachsame / Grenzgänger** (`N+`)
  6. `📜` **Der Sagenkundige / Chronist** *(Kombi `O+ / C+`)*
  7. `⚖️` **Der Schlichter / Brückenbauer** *(Kombi `A+ / E+`)*

Die Darstellung erfolgt in `src/ui/CharacterAnalysisModal.ts` über ein natives **Inline-SVG-Spinnendiagramm**, 5 Detail-Balken und den Entscheidungs-Rückblick (aufrufbar im Steintor-Finale sowie jederzeit als Zwischenbilanz über **`✨`** im HUD oder Taste **`C`**).

---

## 4. Spielstand & Story-Testpunkte im Debug-Menü

- **Automatischer Spielstand (`src/game/systems/StoryStorage.ts`):** Der gesamte `StoryState` wird nach jeder Entscheidung unter `7wege_story_state_v1` im `localStorage` gesichert.
- **Testpunkte im Debug-Menü (`🪲 Debug` oben rechts → Tab `🧭 Testpunkte`):**
  Zeigt live den aktuellen Archetyp, OCEAN-Werte, No-Go-Zähler, gelöste Wege und Flags und bietet **9 Ein-Klick-Checkpoints** zum sofortigen Springen:
  1. `🏁 1. Spielstart (Weg 7 bei Lupo)` *(setzt Spielstand komplett zurück)*
  2. `🌲 2. Kreuzung – Erstkontakt mit Arvid`
  3. `🏛️ 3. Weg 7 – Vor Steintor & Torpilz`
  4. `❓ 4. Kreuzung – Arvids Missions-Frage`
  5. `⛏️ 5. Weg 1 – Morchel & Graumännchen`
  6. `🧜‍♀️ 6. Weg 2 – Nixe vom Spiegelteich`
  7. `🔥 7. Weg 5 – Der Entscheider (1 No-Go)`
  8. `💀 8. Höllen-Ende testen (2 No-Gos)`
  9. `✨ 9. Finale am Steintor (Charakteranalyse)`

---

## 5. Qualitätssicherung & Tests

Alle Kernmodule sind durch Vitest-Unit-Tests abgesichert (`tests/unit/PersonalityAndStorySystem.test.ts` + 7 weitere Suiten, insgesamt **100 Unit-Tests**):
```powershell
node ./node_modules/typescript/bin/tsc --noEmit
node ./node_modules/vitest/vitest.mjs run
```

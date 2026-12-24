# Übersicht aller aktuellen NPC-Dialoge (7 Wege)

Dieses Dokument bietet einen vollständigen Überblick über alle aktiven Dialogbäume, Sprechtexte und Antwortoptionen im Spiel.
Die technische Quelle im Code liegt unter [`src/game/data/npcDialogues.ts`](../src/game/data/npcDialogues.ts).

> [!TIP] Diese Datei ist per Junction direkt in Obsidian unter `WANDERLAND_OBS/7WEGE/Dialoge.md` eingebunden.
> **Visuelle Graphen in Obsidian:** Du kannst die Dialoge direkt als interaktiven, visuellen Canvas öffnen und editieren:
> - [[Lupo.canvas]] – Der pointierte Kurz-Dialogbaum von Lupo (automatische Übergänge & Abgang)
> - [[Arvid.canvas]] – Der kompakte Dialog von Waldhüter Arvid (1 Sprechknoten, 3 Antwort-Karten)

## Inhaltsverzeichnis

- [Waldhüter Arvid (Hüter der Schutzhütte & Wächter der Sieben Wege)](#waldh-ter-arvid)
- [Lupo (Hüterling auf dem Torweg)](#lupo)
- [Das Graumännchen (Hüter des alten Silberstollens)](#das-graum-nnchen)
- [Die Nixe vom Spiegelteich (Wächterin auf dem Stein im Teich)](#die-nixe-vom-spiegelteich)
- [Der Riese am Wehr (Wächter über Stausee und Quellwehr)](#der-riese-am-wehr)
- [Das Holzweibchen (Hüterin des Waldes im Holzfällerlager)](#das-holzweibchen)
- [Der Teufel (Herr des Höllenschlundes)](#der-teufel)
- [Der Wilde Jäger (Herr der Jagdhütte)](#der-wilde-j-ger)
- [Das geschlossene Tor (Uraltes Portal des Wanderlandes)](#das-geschlossene-tor)
- [Magischer Felsbrocken (Uraltes Hindernis auf dem Silberstollen-Pfad)](#magischer-felsbrocken)
- [Tiefe Wasserpfütze (Magische Barriere auf dem Nixenteich-Pfad)](#tiefe-wasserpf-tze)
- [Reißender Gebirgsbach (Tosende Wasserbarriere auf dem Quellenweg)](#rei-ender-gebirgsbach)
- [Uralter Baumstamm (Mächtiges Hindernis auf dem Holzfäller-Pfad)](#uralter-baumstamm)
- [Lodernde Flammenwand (Feurige Barriere auf dem Höllenschlund-Pfad)](#lodernde-flammenwand)
- [Verwunschenes Kräutergeländer (Zaubersperre auf dem Jägerpfad)](#verwunschenes-kr-utergel-nder)
- [Pilzling Morchel (Hüter der Felssporen auf Weg 1)](#pilzling-morchel)
- [Pilzling Pfiffer (Hüter der Feuchtsporen auf Weg 2)](#pilzling-pfiffer)
- [Pilzling Bovist (Hüter der Quellsporen auf Weg 3)](#pilzling-bovist)
- [Pilzling Trüffel (Hüter der Baumsporen auf Weg 4)](#pilzling-tr-ffel)
- [Pilzling Feuerkappe (Hüter der Glutsporen auf Weg 5)](#pilzling-feuerkappe)
- [Pilzling Kräuterhut (Hüter der Waldkräuter auf Weg 6)](#pilzling-kr-uterhut)
- [Pilzling Glimmling (Hüter der Tor-Aura auf Weg 7)](#pilzling-glimmling)

---

## Waldhüter Arvid
**Rolle / Ort:** Hüter der Schutzhütte & Wächter der Sieben Wege

### 1. Haupt-Einstiegsdialog (Phase 0: Erstkontakt)

#### Knoten: `root`

> **Waldhüter Arvid:** „Ach du Scheiße, was willst du denn hier?“

**Antwort-Optionen (Ich):**
- **1.** „Ich will ins Zinsbachtal.“ `-> arvid_zinsbachtal`
- **2.** „Ein Bier.“ `-> arvid_bier`
- **3.** „Geht dich gar nichts an, Penner!“ `-> arvid_penner`

#### Knoten: `arvid_zinsbachtal`

> **Waldhüter Arvid:** „Zinsbachtal, Ja, ich erinnere mich. Da war es schön. Damals.“

**Antwort-Optionen (Ich):**
- **1.** „Wie, damals? Nach meiner Karte ist es nur noch ein Katzensprung.“ `-> arvid_katzensprung`
- **2.** „Ja ja, früher war alles besser. Ich weiß.“ `-> arvid_frueher`

#### Knoten: `arvid_katzensprung`

> **Waldhüter Arvid:** „Katzensprung? Na das muss ja ne tolle Katze sein.“

**Antwort-Optionen (Ich):**
- **1.** „OK, ich geh dann mal lieber weiter. Schönen Tag noch.“ `-> arvid_bye`

#### Knoten: `arvid_frueher`

> **Waldhüter Arvid:** „Das weißt du also? Mal sehen was du noch so weißt.“

**Antwort-Optionen (Ich):**
- **1.** „OK, ich geh dann mal lieber weiter. Schönen Tag noch.“ `-> arvid_bye`

#### Knoten: `arvid_bier`

> **Waldhüter Arvid:** „Macht ein Euro!“

**Antwort-Optionen (Ich):**
- **1.** „Ein Schnäppchen, her damit!“ `-> arvid_bier_leer`
- **2.** „Was gibts denn für ne Sorte?“ `-> arvid_bier_leer`

#### Knoten: `arvid_bier_leer`

> **Waldhüter Arvid:** „Sorry ist keins mehr da. Hab gerade das letzte leer gemacht.“

**Antwort-Optionen (Ich):**
- **1.** „Ich habe noch zwei Flaschen im Rucksack. Ich gebe eine aus.“ `-> arvid_bier_ausgeben`

#### Knoten: `arvid_bier_ausgeben`

> **Waldhüter Arvid:** „Danke, sehr nett. Aber nein. Behalte sie lieber, du wirst sie brauchen. Glaubs mir.“

**Antwort-Optionen (Ich):**
- **1.** „OK, ich geh dann mal lieber weiter. Schönen Tag noch.“ `-> arvid_bye`

#### Knoten: `arvid_penner`

> **Waldhüter Arvid:** „Ein Satz heiße Ohren gefällig?“

**Antwort-Optionen (Ich):**
- **1.** „War nicht so gemeint. Hast du ein Bier über?“ `-> arvid_bier_leer`
- **2.** „Große Worte für ein Stück Gammelfleisch.“ `-> arvid_gammelfleisch`

#### Knoten: `arvid_gammelfleisch`

> **Waldhüter Arvid:** „Tja so wird das hier nichts. Du reitest dich gerade tief in die Scheiße Kleiner.“

**Antwort-Optionen (Ich):**
- **1.** „Wäre nicht das erste mal.“ `-> arvid_weiterbringt`

#### Knoten: `arvid_weiterbringt`

> **Waldhüter Arvid:** „Wenn du glaubst, dass dich das weiterbringt. Dann nur zu.“

**Antwort-Optionen (Ich):**
- **1.** „OK, ich geh dann mal lieber weiter. Schönen Tag noch.“ `-> arvid_bye`

#### Knoten: `arvid_bye`

> **Waldhüter Arvid:** „Wie du meinst. Viel Glück.“

*(Keine Buttons: Schließt nach ca. 2,2 s automatisch)*

---

### 2. Event: Nach dem Steintor (Arvid schickt dich los)

#### Knoten: `arvid_after_gate`

> **Waldhüter Arvid:** „Na? Das große Tor gefunden? Siehst du – so einfach spaziert man hier nicht durch. Wenn du weiterwillst, musst du einen der anderen Pfade versuchen. Stelle dir vor du müsstest heute hier übernachten. Sag mir eins, ohne lang zu überlegen: Was würdest du dann heute weniger gern erleben wollen – ein gebrochenes Wort, ein unerreichbares Glück oder eine eiskalte Nacht?“

**Antwort-Optionen (Ich):**
- **1.** „Ein gebrochenes Wort kann eine heile Welt zerstören.“ `-> arvid_mission_path1`
- **2.** „Das mit dem Glück klingt besonders übel.“ `-> arvid_mission_path2`
- **3.** „Eine eiskalte Nacht wäre nicht so toll. Ich habe nichts weiter dabei.“ `-> arvid_mission_path4`

#### Knoten: `arvid_mission_path1`

> **Waldhüter Arvid:** „Dann geh nach Norden. Da oben pocht es seit zwei Nächten. Der grüne Stein am Weganfang reagiert jetzt auf dich. In der Bergkurve hockt ein Pilz, der zu viel redet – aber hör ihm trotzdem zu.“

*(Weiter)* `-> arvid_send_odd`

#### Knoten: `arvid_mission_path2`

> **Waldhüter Arvid:** „Nordosten. Der türkise Stein am Pfadanfang lässt dich durch. Wenn der Nebel sich lichtet und etwas im Wasser funkelt – steck die Hände lieber in die Taschen.“

*(Weiter)* `-> arvid_send_odd`

#### Knoten: `arvid_mission_path4`

> **Waldhüter Arvid:** „Südosten. Der bernsteinfarbene Stein gibt dir den Pfad frei. Folge dem Geruch nach Rauch und frischem Harz. Viel Glück – du wirst es brauchen.“

*(Weiter)* `-> arvid_send_odd`

#### Knoten: `arvid_send_odd`

> **Waldhüter Arvid:** „Ach ja. Wenn dich unterwegs einer nach dem Datum fragt, sag lieber nichts.“

**Antwort-Optionen (Ich):**
- **1.** „Was ist denn das für ein Quatsch?“ `-> arvid_send_riddle`

#### Knoten: `arvid_send_riddle`

> **Waldhüter Arvid:** „Habe ich damals auch gesagt. Auf deiner Karte steht, wie weit es ist. Wie lange es her ist, steht da nicht.“

*(Weiter)* `-> arvid_send_end`

#### Knoten: `arvid_send_end`

> **Waldhüter Arvid:** „Da draußen ist manches noch nicht vorbei. Hör den Leuten einfach zu.“

---

### 3. Event: Nach Öffnen der Schatztruhe

#### Knoten: `arvid_after_chest`

> **Waldhüter Arvid:** „Sieh an, du hast die alte Truhe aufbekommen. Dann hast du jetzt das Licht.“

**Antwort-Optionen (Ich):**
- **1.** „Was fange ich mit dem Licht an?“ `-> arvid_chest_usage`
- **2.** „Gehörte der Kristall dir?“ `-> arvid_chest_mine`

#### Knoten: `arvid_chest_usage`

> **Waldhüter Arvid:** „Es leuchtet dir den Weg durch den tiefen Silberstollen im Norden. Aber pass auf das Graumännchen auf.“

**Antwort-Optionen (Ich):**
- **1.** „Verstanden, danke.“ `(Aktion: close)`

#### Knoten: `arvid_chest_mine`

> **Waldhüter Arvid:** „Nein, das hat der alte Hüter vor mir dagelassen. Nimm es mit – auf den finsteren Pfaden wirst du es brauchen.“

**Antwort-Optionen (Ich):**
- **1.** „Danke für den Hinweis.“ `(Aktion: close)`

---

### 4. Event: Nach Besuch des Riesen am Wehr (Weg 3)

#### Knoten: `arvid_after_giant`

> **Waldhüter Arvid:** „Du warst drüben am Wehr, stimmt's? Der alte Dickschädel hockt immer noch da.“

**Antwort-Optionen (Ich):**
- **1.** „Er will das Wehr für das dürre Tal nicht öffnen.“ `-> arvid_giant_wehr`
- **2.** „Ein imposanter Kerl.“ `-> arvid_giant_imposant`

#### Knoten: `arvid_giant_wehr`

> **Waldhüter Arvid:** „Verständlich. Wenn er die Schleusen öffnet, wird seine Quelle fortgespült. Keine leichte Wahl.“

**Antwort-Optionen (Ich):**
- **1.** „Ich denke darüber nach.“ `(Aktion: close)`

#### Knoten: `arvid_giant_imposant`

> **Waldhüter Arvid:** „Und stur wie die Felsen des Schwarzwaldes. Lass dich von ihm nicht einschüchtern.“

**Antwort-Optionen (Ich):**
- **1.** „Mach ich nicht.“ `(Aktion: close)`

---

### 5. Standard / Idle-Dialog (Wiederholtes Ansprechen – unendlich oft wiederholbar)

#### Knoten: `arvid_idle`

> **Waldhüter Arvid:** „Was lungerst du hier noch rum? Geh die Pfade erkunden!“

*(Wiederholbar: Bleibt dauerhaft aktiv, wenn kein neues Event anliegt)*

**Antwort-Optionen (Ich):**
- **1.** „Welchen Weg empfiehlst du mir?“ `-> arvid_idle_tipp`
- **2.** „Ich gehe ja schon.“ `-> arvid_idle_bye`

#### Knoten: `arvid_idle_tipp`

> **Waldhüter Arvid:** „Schau in dein Tagebuch. Ich bin nicht deine Sekretärin.“

**Antwort-Optionen (Ich):**
- **1.** „Ich sehe mich um.“ `(Aktion: close)`

#### Knoten: `arvid_idle_bye`

> **Waldhüter Arvid:** „Na also. Bewegung schadet dir nicht.“

*(Keine Buttons: Schließt nach ca. 2,0 s automatisch)*

---

## Lupo
**Rolle / Ort:** Hüterling auf dem Torweg

### Knoten: `creature_root`

> **Lupo:** „Oh je. Er wird dich fressen!“

**Antwort-Optionen (Ich):**
- **1.** „Wer?“ `-> creature_node_1`
- **2.** „Wer bist du denn?“ `-> creature_node_2`

### Knoten: `creature_node_1`

> **Lupo:** „Na ER!“

**Antwort-Optionen (Ich):**
- **1.** „Kenn ich nicht“ `-> creature_node_1_1`
- **2.** „Gehts genauer?“ `-> creature_node_1_2`

### Knoten: `creature_node_2`

> **Lupo:** „Lupo.“

**Antwort-Optionen (Ich):**
- **1.** „Ich meine, was bist du?“ `-> creature_node_2_1`
- **2.** „Wie der VW?“ `-> creature_node_2_2`

### Knoten: `creature_node_1_1`

> **Lupo:** „Das ist ein Problem.“

*(Keine Buttons: Schaltet nach ca. 2,0 s automatisch weiter zu `creature_final`)*

### Knoten: `creature_node_1_2`

> **Lupo:** „Lieber nicht.“

*(Keine Buttons: Schaltet nach ca. 2,0 s automatisch weiter zu `creature_final`)*

### Knoten: `creature_node_2_1`

> **Lupo:** „Deine Mutter du Nullchecker.“

*(Keine Buttons: Schaltet nach ca. 2,0 s automatisch weiter zu `creature_final`)*

### Knoten: `creature_node_2_2`

> **Lupo:** „Ja, du mich auch du Komiker.“

*(Keine Buttons: Schaltet nach ca. 2,0 s automatisch weiter zu `creature_final`)*

### Knoten: `creature_final`

> **Lupo:** „Viel Spaß noch hier, du Opfer!“

*(Keine Buttons: Nach ca. 2,4 s schließt das Gespräch automatisch und Lupo flieht in den Wald – `creature_flee`)*

---

## Das Graumännchen
**Rolle / Ort:** Hüter des alten Silberstollens

*Quelle: [[Canvas/Graumaennchen.canvas]]*

### Knoten: `grey_root` (Moment 1 – Am Stolleneingang)

> **Das Graumännchen:** „Bleib da stehen. Was willst du?“

**Antwort-Optionen (Ich):**
- **1.** „Unten sagen sie, es pocht. Ich wollte wissen, ob das stimmt.“ `-> grey_m1_a_re`
- **2.** „Kommt drauf an. Wem gehört der Stollen denn?“ `-> grey_m1_b_re`
- **3.** „Nichts. Ich bin falsch abgebogen.“ `-> grey_m1_c_re`
- **4.** „Du siehst aus, als hätte dich lange keiner was gefragt.“ `-> grey_m1_d_re`

### Knoten: `grey_m1_a_re` (Antwort 1a)

> **Das Graumännchen:** „Stimmt. Seit vorgestern Nacht. Du bist der Erste, der nachsehen kommt.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_story`

### Knoten: `grey_m1_b_re` (Antwort 1b)

> **Das Graumännchen:** „Auf dem Papier dem Steiger. Dem Berg, sagen sie unten. Mich hat keiner gefragt.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_story`

### Knoten: `grey_m1_c_re` (Antwort 1c)

> **Das Graumännchen:** „Hier biegt keiner falsch ab. Es geht nur bergauf.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_story`

### Knoten: `grey_m1_d_re` (Antwort 1d)

> **Das Graumännchen:** „Dreißig Jahre nicht. Ich habe mitgezählt.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_story`

### Knoten: `grey_story` (Was damals war)

> **Das Graumännchen:** „Da rein geht keiner mehr. Vor dreißig Jahren haben zwei hier nach Silber gegraben. Zu hastig. Die Decke kam runter.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_strap_discovery`

### Knoten: `grey_strap_discovery` (Moment 2 – Der Riemen)

> **Das Graumännchen:** „Einer kam raus. Im Dorf hat er gesagt, der andere ist tot und der Berg verflucht. Seitdem ist der Stollen verboten.“ (Neben dir liegt ein Stiefelriemen im Schnee. Er ist abgerissen und noch ganz neu.)

**Antwort-Optionen (Ich):**
- **1.** „(Den Riemen aufheben.) Der ist keine dreißig Jahre alt.“ `-> grey_m2_a_re`
- **2.** „(Den Fuß daraufstellen.) Und wenn sich einer nicht daran hält?“ `-> grey_m2_b_re`
- **3.** „(Nichts sagen und zuhören.)“ `-> grey_m2_c_re`

### Knoten: `grey_m2_a_re` (Antwort 2a)

> **Das Graumännchen:** „Zeig her. Nein. Ist er nicht. Dann ist wieder einer drin.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_knock_shown`

### Knoten: `grey_m2_b_re` (Antwort 2b)

> **Das Graumännchen:** „Dann hört man ihn. Wenn man will.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_knock_silent`

### Knoten: `grey_m2_c_re` (Antwort 2c)

> **Das Graumännchen:** „Du bist still. Das waren sie unten auch.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_knock_silent`

### Knoten: `grey_knock_shown` (Moment 3 – Das Pochen, Riemen gezeigt)

> **Das Graumännchen:** (Warme Luft kommt aus dem Stollen. Dann drei Schläge. Pause. Drei Schläge.) „Hörst du das? Unten sagen sie, das ist der Berg.“

**Antwort-Optionen (Ich):**
- **1.** „Der Berg zählt nicht bis drei.“ `-> grey_m3_shown_a_re`
- **2.** „Das glaubst du doch selber nicht.“ `-> grey_m3_shown_b_re`
- **3.** „Wie lange geht das schon so?“ `-> grey_m3_shown_c_re`

### Knoten: `grey_m3_shown_a_re` (Antwort 3a)

> **Das Graumännchen:** „Nein. Das tut er nicht.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_days_shown`

### Knoten: `grey_m3_shown_b_re` (Antwort 3b)

> **Das Graumännchen:** „Nein. Schon lange nicht mehr.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_days_shown`

### Knoten: `grey_m3_shown_c_re` (Antwort 3c)

> **Das Graumännchen:** „Zwei Nächte. Und es wird langsamer.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_days_shown`

### Knoten: `grey_days_shown` (Sechs Tage, Riemen gezeigt)

> **Das Graumännchen:** „Vor dreißig Jahren hat es genauso geklopft. Sechs Tage lang. Unten haben sie gesagt, das ist der Berg. Dann war es still.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_wood_shown`

### Knoten: `grey_wood_shown` (Das Holz am Eingang, Riemen gezeigt)

> **Das Graumännchen:** „Siehst du das Holz da am Eingang? Mehr hält den Stollen nicht. Und es ist morsch.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_danger_shown`

### Knoten: `grey_danger_shown` (Die Warnung, Riemen gezeigt)

> **Das Graumännchen:** „Drinnen ist es noch schlimmer. Seit dem Einsturz hält da keine Decke mehr. Wer da reingeht, der stirbt. Das ist sicher.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_beam_shown`

### Knoten: `grey_beam_shown` (Moment 4 – Die Rettung, Riemen gezeigt)

> **Das Graumännchen:** „Da drin lebt noch einer. Das wissen wir jetzt beide. Was machst du?“

**Antwort-Optionen (Ich):**
- **1.** „Ich gehe da jetzt rein, egal was passiert.“ `-> grey_res_shown_a`
- **2.** „Allein ist das viel zu gefährlich. Ich hole Hilfe aus dem Dorf.“ `-> grey_res_shown_b`
- **3.** „Da gehe ich nicht rein, das ist lebensgefährlich. Und sonst soll da auch keiner rein.“ `-> grey_res_shown_c`
- **4.** „Warum ich? Du bist doch hier der Bergmann.“ `-> grey_res_shown_d`

### Knoten: `grey_res_shown_a` (Ausgang 4a, Riemen gezeigt)

> **Das Graumännchen:** „Halt dich links. Rechts ist damals alles runtergekommen.“ (Du folgst dem Klopfen. Nach langer Zeit kommt ihr zu zweit heraus. Er hat Silber in der Tasche und wunde Hände.) „Ich war mir sicher, du stirbst da drin. Damals hat es sechs Tage geklopft, und keiner ist rein.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_after_alive`

### Knoten: `grey_idle_shown_a` (Später, nach 4a, Riemen gezeigt)

> **Das Graumännchen:** „Er hat gefragt, wie du heißt. Ich wusste es nicht.“

### Knoten: `grey_res_shown_b` (Ausgang 4b, Riemen gezeigt)

> **Das Graumännchen:** „Die kommen nicht. Damals ist auch keiner gekommen.“ (Du zeigst ihnen den Riemen. Sie kommen sofort, mit Seilen, und ziehen ihn zu zehnt heraus. Das Silber bleibt liegen.) „So viele. Und so schnell.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_after_alive`

### Knoten: `grey_idle_shown_b` (Später, nach 4b, Riemen gezeigt)

> **Das Graumännchen:** „Sie haben mir ein Brot dagelassen. Mir.“

### Knoten: `grey_res_shown_c` (Ausgang 4c, Riemen gezeigt)

> **Das Graumännchen:** „Dann ruf ihn wenigstens.“ (Du rufst, und jemand antwortet. Er hat im Dunkeln den Weg verloren. Jetzt kriecht er deiner Stimme nach, bis er draußen ist.) „Mehr hat es nicht gebraucht. Nur einen, der ruft.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_after_alive`

### Knoten: `grey_idle_shown_c` (Später, nach 4c, Riemen gezeigt)

> **Das Graumännchen:** „Er ist unten bei seiner Familie. Ohne Silber. Aber unten.“

### Knoten: `grey_res_shown_d` (Ausgang 4d, Riemen gezeigt)

> **Das Graumännchen:** „Das war ich mal. Gut, dann hole ich ihn. Mir passiert da drin nichts mehr.“ (Nach langer Zeit bringt es ihn heraus.)

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_after_alive`

### Knoten: `grey_idle_shown_d` (Später, nach 4d, Riemen gezeigt)

> **Das Graumännchen:** „Er lebt. Er hat mich angesehen, als würde er mich kennen.“

### Knoten: `grey_knock_silent` (Moment 3 – Das Pochen, Riemen verschwiegen)

> **Das Graumännchen:** (Warme Luft kommt aus dem Stollen. Dann drei Schläge. Pause. Drei Schläge.) „Hörst du das? Unten sagen sie, das ist der Berg.“

**Antwort-Optionen (Ich):**
- **1.** „Der Berg zählt nicht bis drei.“ `-> grey_m3_silent_a_re`
- **2.** „Das glaubst du doch selber nicht.“ `-> grey_m3_silent_b_re`
- **3.** „Wie lange geht das schon so?“ `-> grey_m3_silent_c_re`

### Knoten: `grey_m3_silent_a_re` (Antwort 3a)

> **Das Graumännchen:** „Nein. Das tut er nicht.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_days_silent`

### Knoten: `grey_m3_silent_b_re` (Antwort 3b)

> **Das Graumännchen:** „Nein. Schon lange nicht mehr.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_days_silent`

### Knoten: `grey_m3_silent_c_re` (Antwort 3c)

> **Das Graumännchen:** „Zwei Nächte. Und es wird langsamer.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_days_silent`

### Knoten: `grey_days_silent` (Sechs Tage, Riemen verschwiegen)

> **Das Graumännchen:** „Vor dreißig Jahren hat es genauso geklopft. Sechs Tage lang. Unten haben sie gesagt, das ist der Berg. Dann war es still.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_wood_silent`

### Knoten: `grey_wood_silent` (Das Holz am Eingang, Riemen verschwiegen)

> **Das Graumännchen:** „Siehst du das Holz da am Eingang? Mehr hält den Stollen nicht. Und es ist morsch.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_danger_silent`

### Knoten: `grey_danger_silent` (Die Warnung, Riemen verschwiegen)

> **Das Graumännchen:** „Drinnen ist es noch schlimmer. Seit dem Einsturz hält da keine Decke mehr. Wer da reingeht, der stirbt. Das ist sicher.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_beam_silent`

### Knoten: `grey_beam_silent` (Moment 4 – Die Rettung, Riemen verschwiegen)

> **Das Graumännchen:** „Jetzt hast du es selbst gehört. Und was machst du?“

**Antwort-Optionen (Ich):**
- **1.** „Ich gehe da jetzt rein, egal was passiert.“ `-> grey_res_silent_a`
- **2.** „Allein ist das viel zu gefährlich. Ich hole Hilfe aus dem Dorf.“ `-> grey_res_silent_b`
- **3.** „Da gehe ich nicht rein, das ist lebensgefährlich. Und sonst soll da auch keiner rein.“ `-> grey_res_nogo`
- **4.** „Warum ich? Du bist doch hier der Bergmann.“ `-> grey_res_silent_d`

### Knoten: `grey_res_silent_a` (Ausgang 4a, Riemen verschwiegen)

> **Das Graumännchen:** „Wozu? Unten sagen sie doch, das ist der Berg.“ (Du folgst dem Klopfen. Nach langer Zeit kommt ihr zu zweit heraus. Ihm fehlt ein Riemen am Stiefel.) „Den Riemen hattest du gesehen. Sag so etwas gleich.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_after_alive`

### Knoten: `grey_idle_silent_a` (Später, nach 4a, Riemen verschwiegen)

> **Das Graumännchen:** „Du schon wieder. Was hast du diesmal gesehen?“

### Knoten: `grey_res_silent_b` (Ausgang 4b, Riemen verschwiegen)

> **Das Graumännchen:** „Und was sagst du ihnen?“ (Du sagst nur, dass es klopft. Ein paar kommen mit, mit Lampen und Hacken. Sie holen den Mann heraus. Dann sehen sie das Silber.) „Jetzt wissen alle, wo es liegt.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_after_alive`

### Knoten: `grey_idle_silent_b` (Später, nach 4b, Riemen verschwiegen)

> **Das Graumännchen:** „Sie grüßen mich jetzt. Von weitem.“

### Knoten: `grey_res_nogo` (Ausgang 4c, Riemen verschwiegen – Fehltritt)

> **Das Graumännchen:** (Ihr bleibt draußen. Das Klopfen wird langsamer. Dann hört es auf.) „Das war nur der Berg. So sagt man doch.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_after_dead`

### Knoten: `grey_idle_silent_c` (Später, nach 4c, Riemen verschwiegen)

> **Das Graumännchen:** „Hier gibt es nichts mehr zu hören.“

### Knoten: `grey_res_silent_d` (Ausgang 4d, Riemen verschwiegen)

> **Das Graumännchen:** „Bergmann. So hat mich lange keiner genannt. Dann warten wir eben beide.“ (Ihr wartet. Das Klopfen wird immer langsamer. Da geht es doch hinein und bringt ihn heraus.) „Das war knapp.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_after_alive`

### Knoten: `grey_idle_silent_d` (Später, nach 4d, Riemen verschwiegen)

> **Das Graumännchen:** „Er ist an mir vorbeigelaufen und hat sich nicht umgedreht. Das kenne ich.“

### Knoten: `grey_after_alive` (Moment 5 – Die anderen, der Mann lebt)

> **Das Graumännchen:** „Der hier lebt. Aber morgen kommt der Nächste. Im Dorf haben sie Hunger, und hier liegt Silber. Da hält ein Verbot keinen auf. Es werden noch etliche hier sterben müssen.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_close_alive`

### Knoten: `grey_close_alive` (Moment 5 – Der Eingang, der Mann lebt)

> **Das Graumännchen:** „Ein paar Schläge gegen das Holz, und der Eingang stürzt ein. Dann stirbt hier keiner mehr. Aber an das Silber kommt auch keiner mehr. Was meinst du?“

**Antwort-Optionen (Ich):**
- **1.** „Schlag es raus.“ `-> grey_res5_alive_a`
- **2.** „Lass es stehen. Das sollen die im Dorf selber entscheiden.“ `-> grey_res5_alive_b`
- **3.** „Erst sollen sie die Decke abstützen. Dann können sie graben.“ `-> grey_res5_alive_c`

### Knoten: `grey_res5_alive_a` (Ausgang 5a, der Mann lebt)

> **Das Graumännchen:** (Ein paar Schläge, dann bricht der Eingang zusammen.) „So. Jetzt klopft hier keiner mehr.“

**Antwort-Optionen (Ich):**
- **1.** „Und was wird jetzt aus dir?“ `-> grey_bye_alive_a_re`

### Knoten: `grey_res5_alive_b` (Ausgang 5b, der Mann lebt)

> **Das Graumännchen:** „Dann stehe ich morgen wieder hier.“

**Antwort-Optionen (Ich):**
- **1.** „Und was wird jetzt aus dir?“ `-> grey_bye_alive_b_re`

### Knoten: `grey_res5_alive_c` (Ausgang 5c, der Mann lebt)

> **Das Graumännchen:** „Das dauert bis zum Frühjahr. So lange haben sie Hunger.“

**Antwort-Optionen (Ich):**
- **1.** „Und was wird jetzt aus dir?“ `-> grey_bye_alive_c_re`

### Knoten: `grey_after_dead` (Moment 5 – Die anderen, der Mann ist tot)

> **Das Graumännchen:** „Morgen kommt der Nächste. Im Dorf haben sie Hunger, und hier liegt Silber. Da hält ein Verbot keinen auf. Es werden noch etliche hier sterben müssen.“

**Antwort-Optionen (Ich):**
- **1.** „Weiter“ `-> grey_close_dead`

### Knoten: `grey_close_dead` (Moment 5 – Der Eingang, der Mann ist tot)

> **Das Graumännchen:** „Ein paar Schläge gegen das Holz, und der Eingang stürzt ein. Dann stirbt hier keiner mehr. Aber an das Silber kommt auch keiner mehr. Was meinst du?“

**Antwort-Optionen (Ich):**
- **1.** „Schlag es raus.“ `-> grey_res5_dead_a`
- **2.** „Lass es stehen. Das sollen die im Dorf selber entscheiden.“ `-> grey_res5_dead_b`
- **3.** „Erst sollen sie die Decke abstützen. Dann können sie graben.“ `-> grey_res5_dead_c`

### Knoten: `grey_res5_dead_a` (Ausgang 5a, der Mann ist tot)

> **Das Graumännchen:** (Ein paar Schläge, dann bricht der Eingang zusammen.) „Dann liegen da jetzt zwei.“

**Antwort-Optionen (Ich):**
- **1.** „Ich hätte reingehen müssen.“ `-> grey_bye_dead_a_re`
- **2.** „Es war zu gefährlich. Das hast du selbst gesagt.“ `-> grey_bye_dead_b_re`

### Knoten: `grey_res5_dead_b` (Ausgang 5b, der Mann ist tot)

> **Das Graumännchen:** „Dann stehe ich morgen wieder hier.“

**Antwort-Optionen (Ich):**
- **1.** „Ich hätte reingehen müssen.“ `-> grey_bye_dead_a_re`
- **2.** „Es war zu gefährlich. Das hast du selbst gesagt.“ `-> grey_bye_dead_b_re`

### Knoten: `grey_res5_dead_c` (Ausgang 5c, der Mann ist tot)

> **Das Graumännchen:** „Das dauert bis zum Frühjahr. So lange haben sie Hunger.“

**Antwort-Optionen (Ich):**
- **1.** „Ich hätte reingehen müssen.“ `-> grey_bye_dead_a_re`
- **2.** „Es war zu gefährlich. Das hast du selbst gesagt.“ `-> grey_bye_dead_b_re`

### Knoten: `grey_bye_alive_a_re` (Abschied nach 5a, der Mann lebt)

> **Das Graumännchen:** „Dreißig Jahre habe ich hier aufgepasst. Jetzt gibt es nichts mehr, worauf ich aufpassen muss.“

**Antwort-Optionen (Ich):**
- **1.** „Wie heißt du eigentlich?“ `-> grey_end_alive`

### Knoten: `grey_bye_alive_b_re` (Abschied nach 5b, der Mann lebt)

> **Das Graumännchen:** „Ich passe auf. Wie immer. Aber heute ist einer rausgekommen.“

**Antwort-Optionen (Ich):**
- **1.** „Wie heißt du eigentlich?“ `-> grey_end_alive`

### Knoten: `grey_bye_alive_c_re` (Abschied nach 5c, der Mann lebt)

> **Das Graumännchen:** „Ich zeige ihnen, wo sie das Holz hinstellen müssen. Das weiß keiner so gut wie ich.“

**Antwort-Optionen (Ich):**
- **1.** „Wie heißt du eigentlich?“ `-> grey_end_alive`

### Knoten: `grey_end_alive` (Ende, der Mann lebt)

> **Das Graumännchen:** „Veit. Das hat mich dreißig Jahre keiner gefragt.“ (Du gehst den Weg hinunter. Als du dich noch einmal umdrehst, steht es immer noch da und schaut dir nach.)

### Knoten: `grey_bye_dead_a_re` (Abschied a, der Mann ist tot)

> **Das Graumännchen:** „Ja. Aber das hat wenigstens mal einer gesagt.“

**Antwort-Optionen (Ich):**
- **1.** „Wie hat er geheißen?“ `-> grey_end_dead`

### Knoten: `grey_bye_dead_b_re` (Abschied b, der Mann ist tot)

> **Das Graumännchen:** „Ja. Das habe ich gesagt. Es stimmt ja auch.“

**Antwort-Optionen (Ich):**
- **1.** „Wie hat er geheißen?“ `-> grey_end_dead`

### Knoten: `grey_end_dead` (Ende, der Mann ist tot)

> **Das Graumännchen:** „Das weiß ich nicht. Frag unten im Dorf. Einer muss es ihnen sagen.“ (Du hebst den Riemen auf und steckst ihn ein. Unten wird ihn jemand erkennen.)

### Knoten: `grey_back_closed` (Erstes Wiedersehen, Eingang eingerissen)

> **Das Graumännchen:** „Es waren schon welche mit Hacken hier. Sie sind wieder umgekehrt. Hungrig, aber alle.“

### Knoten: `grey_back_open` (Erstes Wiedersehen, Eingang offen)

> **Das Graumännchen:** „Es waren schon wieder zwei hier. Ich zähle, wie viele reingehen. Und wie viele rauskommen.“

### Knoten: `grey_back_supported` (Erstes Wiedersehen, Decke wird abgestützt)

> **Das Graumännchen:** „Sie bringen Holz herauf. Keiner geht rein, bevor die Decke hält.“

### Knoten: `grey_idle` (Nach Abschluss, älterer Spielstand)

> **Das Graumännchen:** „Der Berg hat dein Wort gehört. Mehr sage ich dazu nicht.“

---

## Die Nixe vom Spiegelteich
**Rolle / Ort:** Wächterin auf dem Stein im Teich

### Knoten: `nixie_root`

> **Die Nixe vom Spiegelteich:** „Tritt näher ans Ufer, Wandernde… Siehst du das goldene Schimmern hier unten im klaren Wasser neben meinem Stein? Ein verlockender Schatz ruht auf dem Grund dieses Teichs – doch wisse: Wer nach ihm greift, weckt einen alten Fluch und ruft drohendes Unglück herbei.“

**Antwort-Optionen (Ich):**
- **1.** „Was für ein verlockender Schatz liegt dort unten im Teich?“ `-> nixie_treasure`
- **2.** „Welcher Fluch und welches Unglück sind mit dem Schatz verbunden?“ `-> nixie_curse`
- **3.** „Kann man das drohende Unglück abwenden, oder darf niemand den Schatz berühren?“ `-> nixie_temptation`
- **4.** „Ich trete lieber einen Schritt vom Ufer zurück. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `nixie_treasure`

> **Die Nixe vom Spiegelteich:** „Es ist ein uralter Hort aus lauterem Wassergold, geschmiedet zu einer Krone und einem Kelch, die jedem, der sie anblickt, Reichtum und Glanz ohne Mühe versprechen. Schon viele Wandernde sahen ihr Spiegelbild im Gold und vergaßen darüber alles, was ihnen lieb war.“

**Antwort-Optionen (Ich):**
- **1.** „Erzähl mir mehr über den Fluch, der auf diesem Gold liegt.“ `-> nixie_curse`
- **2.** „Wie soll ich mich gegenüber einer solchen Versuchung verhalten?“ `-> nixie_temptation`
- **3.** „Zurück zum Anfang unseres Gesprächs.“ `-> nixie_root`

### Knoten: `nixie_curse`

> **Die Nixe vom Spiegelteich:** „Der Schatz wurde einst in blindem Neid geraubt und im Teich versenkt. Seitdem haftet ihm ein schwerer Fluch an: Wer das Gold aus Eigennutz aus den Fluten hebt, dem verwandelt sich jeder Gewinn in bitteres Unglück – die Quellen im Wald versiegen, und Zwietracht legt sich über das ganze Land.“

**Antwort-Optionen (Ich):**
- **1.** „Gibt es einen Weg, mit dem Schatz und dem Fluch weise umzugehen?“ `-> nixie_temptation`
- **2.** „Zurück zur Übersicht.“ `-> nixie_root`

### Knoten: `nixie_temptation`

> **Die Nixe vom Spiegelteich:** „Das Wasser prüft das Herz jedes Einzelnen, der an dieses Ufer tritt. Das Gold funkelt zum Greifen nah vor dir im Teich. Wie entscheidest du dich angesichts des verlockenden Schatzes und des drohenden Unglücks?“

**Antwort-Optionen (Ich):**
- **1.** „Ich widerstehe der Verlockung – kein Reichtum ist es wert, Unglück über das Land zu bringen.“ `-> nixie_resolution_renounce`
- **2.** „Ich lasse den Schatz im Teich ruhen, damit das Wasser den Fluch für immer einschließt und hütet.“ `-> nixie_resolution_cleanse`
- **3.** „Die Verlockung ist zu groß – ich wage es trotzdem, nach dem Gold im Wasser zu greifen.“ `-> nixie_resolution_take`

### Knoten: `nixie_resolution_renounce`

> **Die Nixe vom Spiegelteich:** „Du hast ein klares Auge und ein freies Herz! Wer den schönen Schein durchschaut und dem verlockenden Gold entsagt, über den hat der Fluch keine Macht. Nimm meinen Segen des klaren Wassers mit auf deinen weiteren Weg.“

**Antwort-Optionen (Ich):**
- **1.** „Ich möchte dich noch etwas anderes fragen.“ `-> nixie_root`
- **2.** „Leb wohl, Nixe vom Spiegelteich! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `nixie_resolution_cleanse`

> **Die Nixe vom Spiegelteich:** „Weise gesprochen! Solange der Schatz unangetastet auf dem Grund des Teichs unter meiner Wacht verbleibt, schläft das drohende Unglück unter den Wellen und der Spiegelteich bleibt eine friedliche Quelle für den ganzen Wald.“

**Antwort-Optionen (Ich):**
- **1.** „Zurück zum Anfang unseres Gesprächs.“ `-> nixie_root`
- **2.** „Hab Dank für deine Warnung! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `nixie_resolution_take`

> **Die Nixe vom Spiegelteich:** „Halt ein! Kaum berühren deine Finger die kalte Wasseroberfläche, zieht ein dunkler Schatten über den Teich und die Wellen schlagen eisig gegen meinen Stein. Spürst du die Kälte des Fluchs? Zieh deine Hand zurück, solange das Unglück noch schläft!“

**Antwort-Optionen (Ich):**
- **1.** „Ich ziehe meine Hand rasch zurück und überdenke meine Wahl!“ `-> nixie_temptation`
- **2.** „Ich trete vom Wasser zurück. (Gespräch beenden)“ `(Aktion: close)`

---

## Der Riese am Wehr
**Rolle / Ort:** Wächter über Stausee und Quellwehr

### Knoten: `giant_root`

> **Der Riese am Wehr:** „Halt vor dem Wehr, kleines Menschenkind! Du stehst auf meiner Brücke über dem Quellbach. Siehst du das geschlossene Wehr und den kleinen Stausee dahinter? Eine Bergquelle versorgt von hier aus eigentlich das Tal. Ihre Freigabe könnte unten im Tal eine schwere Dürre lindern – doch wenn das Wehr geöffnet wird, zerstört das meine Heimat!“

**Antwort-Optionen (Ich):**
- **1.** „Wie steht es um die Quelle und die Dürre unten im Tal?“ `-> giant_source_drought`
- **2.** „Warum würde die Freigabe der Quelle deine Heimat zerstören?“ `-> giant_homeland`
- **3.** „Was soll mit dem geschlossenen Wehr geschehen – das Tal retten oder deine Heimat schützen?“ `-> giant_dilemma`
- **4.** „Ich blicke noch einen Moment auf das gestaute Wasser. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `giant_source_drought`

> **Der Riese am Wehr:** „Unter dieser Brücke floss einst ein breiter Bach ins Tal hinab. Seit Wochen hat es im Unterland keinen Tropfen geregnet: Die Felder verdorren, die Brunnen sind leer, und nur das klare Wasser aus meiner Bergquelle hier im Stausee könnte die Dürre im Tal noch lindern.“

**Antwort-Optionen (Ich):**
- **1.** „Und warum hältst du das Wehr an der Brücke dennoch geschlossen?“ `-> giant_homeland`
- **2.** „Lass uns nach einer Entscheidung für das Wehr suchen.“ `-> giant_dilemma`
- **3.** „Zurück zum Anfang unseres Gesprächs.“ `-> giant_root`

### Knoten: `giant_homeland`

> **Der Riese am Wehr:** „Dieser kleine Stausee und die Uferhöhlen unter den alten Baumwurzeln sind seit Jahrhunderten meine einzige Heimat! Das gestaute Wasser trägt das Wurzelwerk und schützt mein Felslager. Reißt man das Wehr auf, bricht das Ufer ein, die Flutwelle reißt mein Heim unter der Brücke fort und lässt nur nackten Schlamm zurück.“

**Antwort-Optionen (Ich):**
- **1.** „Wie können wir zwischen der Dürre im Tal und deiner Heimat entscheiden?“ `-> giant_dilemma`
- **2.** „Zurück zur Übersicht.“ `-> giant_root`

### Knoten: `giant_dilemma`

> **Der Riese am Wehr:** „Meine Hand ruht schwer auf dem eisernen Stellrad des Wehrs. Öffne ich es, lebt das Tal auf und meine Heimat vergeht. Halte ich es verschlossen, bleibt mein Heim bestehen, während das Tal verdorrt. Welchen Rat gibst du mir, Wandernde?“

**Antwort-Optionen (Ich):**
- **1.** „Heb das Wehr nur einen gemessenen Spalt weit an und stütze dein Ufer mit Felsblöcken – so fließt genug Wasser gegen die Dürre, ohne dass der Stausee einbricht.“ `-> giant_resolution_compromise`
- **2.** „Das Leben eines ganzen Tals wiegt schwerer – gib die Quelle vollständig frei, um die Dürre zu beenden.“ `-> giant_resolution_open`
- **3.** „Niemand darf gezwungen werden, seine eigene Heimat zu zerstören – lass das Wehr geschlossen.“ `-> giant_resolution_closed`

### Knoten: `giant_resolution_compromise`

> **Der Riese am Wehr:** „Bei den alten Felsen… daran hat mein schwerer Sinn noch nicht gedacht! Mit meiner Riesenkraft kann ich neue Steindämme vor meine Uferhöhle setzen und das Wehr Raste um Raste öffnen. So strömt der Bach wieder unter der Brücke ins dürre Tal, und mein kleiner Stausee bleibt dennoch erhalten!“

**Antwort-Optionen (Ich):**
- **1.** „Ich möchte dich noch etwas anderes zum Wehr fragen.“ `-> giant_root`
- **2.** „Möge das Wasser Tal und Heimat gleichermaßen bewahren! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `giant_resolution_open`

> **Der Riese am Wehr:** „Ein schmerzhafter, aber selbstloser Rat. Wenn das Tal gerettet wird, will ich den Verlust meiner alten Wohnstätte am Stausee tragen und mir höher oben im Gebirge eine neue Zuflucht suchen.“

**Antwort-Optionen (Ich):**
- **1.** „Lass uns die anderen Möglichkeiten noch einmal bedenken.“ `-> giant_dilemma`
- **2.** „Hab Dank für deine Größe, Hüter des Wehrs! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `giant_resolution_closed`

> **Der Riese am Wehr:** „Du sprichst aus Mitgefühl für meine Heimat. Doch solange das Wehr ganz geschlossen bleibt, lässt mir das Stöhnen des ausgetrockneten Tals unter der Brücke keine Ruhe.“

**Antwort-Optionen (Ich):**
- **1.** „Vielleicht gibt es doch einen Weg, dem Tal zu helfen.“ `-> giant_dilemma`
- **2.** „Ich lasse dich über das Wehr wachen. (Gespräch beenden)“ `(Aktion: close)`

---

## Das Holzweibchen
**Rolle / Ort:** Hüterin des Waldes im Holzfällerlager

### Knoten: `wood_woman_root`

> **Das Holzweibchen:** „Sei gegrüßt auf dieser geschlagenen Lichtung, Wandernde… Siehst du die vielen frischen Baumstümpfe und die hohen Scheitstapel hier im Holzfällerlager? Das Brennholz rettet die Dorfbewohner unten im Tal vor der bitteren Kälte – doch zu starke Fällungen gefährden den Wald und seine gesamte Umgebung!“

**Antwort-Optionen (Ich):**
- **1.** „Warum brauchen die Dorfbewohner so dringend so viel Brennholz?“ `-> wood_woman_village_cold`
- **2.** „Wie gefährden die starken Fällungen den Wald und seine Umgebung?“ `-> wood_woman_forest_danger`
- **3.** „Wie können wir die Dorfbewohner vor der Kälte schützen, ohne den Wald zu zerstören?“ `-> wood_woman_dilemma`
- **4.** „Ich sehe mich noch im Holzfällerlager um. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `wood_woman_village_cold`

> **Das Holzweibchen:** „Ein früher, schneidender Frost zieht aus den Bergen herab. In den Hütten des Dorfes frieren die Alten und die Kinder, und die Vorräte vom Vorjahr sind fast verbrannt. Darum rückten die Holzfäller mit Axt und Schrotsäge aus: Jedes Klafter Brennholz hier auf der Lichtung bedeutet Wärme und Überleben für die Familien im Dorf.“

**Antwort-Optionen (Ich):**
- **1.** „Und welchen Schaden richten die fortgesetzten Fällungen hier im Wald an?“ `-> wood_woman_forest_danger`
- **2.** „Lass uns überlegen, wie viel Holz geschlagen werden darf.“ `-> wood_woman_dilemma`
- **3.** „Zurück zum Anfang unseres Gesprächs.“ `-> wood_woman_root`

### Knoten: `wood_woman_forest_danger`

> **Das Holzweibchen:** „Schau auf die kahlen Stümpfe ringsum! Wenn die alten Schirmbäume alle auf einmal fallen, verliert der Waldboden seinen Halt: Bei Schneeschmelze und Regen rutscht die Erde ins Tal, der eisige Sturm fegt ungebremst durch die Schneisen, die Tiere verlieren ihren Schutz und die Lebensgeister der Bäume schwinden.“

**Antwort-Optionen (Ich):**
- **1.** „Welchen Ausweg gibt es zwischen der Kälte im Dorf und dem Schutz des Waldes?“ `-> wood_woman_dilemma`
- **2.** „Zurück zur Übersicht.“ `-> wood_woman_root`

### Knoten: `wood_woman_dilemma`

> **Das Holzweibchen:** „Die Holzfäller warten auf ein Zeichen, wie es auf dieser Lichtung weitergehen soll. Schlagen sie weiter wie bisher, übersteht das Dorf den Winter warm, aber der Wald und die Hänge ringsum nehmen schweren Schaden. Welchen Rat gibst du hier im Holzfällerlager?“

**Antwort-Optionen (Ich):**
- **1.** „Nur Bruch- und Dürrholz sowie einzelne Stämme mit Maß entnehmen, die Baumstümpfe segnen und im Frühjahr für jeden Stamm junge Bäume nachpflanzen.“ `-> wood_woman_resolution_balance`
- **2.** „Das Leben der frierenden Dorfbewohner geht vor – es muss so viel Brennholz geschlagen werden, bis alle Öfen versorgt sind.“ `-> wood_woman_resolution_village`
- **3.** „Die Fällungen müssen sofort gestoppt werden – kein weiterer Baum darf mehr der Axt zum Opfer fallen.“ `-> wood_woman_resolution_forest`

### Knoten: `wood_woman_resolution_balance`

> **Das Holzweibchen:** „Hab tausend Dank, du verständige Seele! Wer dem Wald nur nimmt, was er verkraftet, und ihm neues Leben zurückgibt, dem hilft auch das Holzweibchen: Ich lege meinen Moossegen auf die bereits gestapelten Scheite – sie werden im Dorf doppelt so lange glühen und wärmen, ohne dass der Hochwald kahlgeschlagen wird!“

**Antwort-Optionen (Ich):**
- **1.** „Ich möchte dich noch etwas anderes zum Holzfällerlager fragen.“ `-> wood_woman_root`
- **2.** „Mögen Dorf und Wald gemeinsam durch den Winter kommen! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `wood_woman_resolution_village`

> **Das Holzweibchen:** „Dein Herz schlägt für die frierenden Menschen im Tal. In diesem Winter wird niemand im Dorf unter der Kälte leiden – doch wenn der Frühling kommt, werden die kahlen Hänge und der verletzte Wald uns alle mahnen, wie teuer diese Wärme erkauft wurde.“

**Antwort-Optionen (Ich):**
- **1.** „Lass mich die anderen Möglichkeiten noch einmal abwägen.“ `-> wood_woman_dilemma`
- **2.** „Leb wohl, Holzweibchen! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `wood_woman_resolution_forest`

> **Das Holzweibchen:** „Die Bäume und die Tiere des Waldes atmen auf, wenn Axt und Säge schweigen. Doch vergiss nicht die Hütten unten im Tal – ganz ohne Brennholz wird die Kälte dort zur bitteren Prüfung werden.“

**Antwort-Optionen (Ich):**
- **1.** „Vielleicht finden wir doch einen Ausgleich für Dorf und Wald.“ `-> wood_woman_dilemma`
- **2.** „Behüte den Wald gut, Holzweibchen! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `wood_lodge_root`

> **Das Holzweibchen:** „Glaube dem stolzen Jäger kein bitteres Wort! Ja, ich pflückte von der Mondwurz aus seinem Garten – doch drüben im Brombeerdickicht lag eine junge Hirschkuh mit tief gerissener Flanke im Wundfieber! Ohne den Wurzelsaft wäre sie vor Morgengrauen verendet. Er sperrt Heilung hinter Zäunen ein, während der Wald leidet! Darf ein Zaun mehr wert sein als das lebendige Herz eines Geschöpfs?“

**Antwort-Optionen (Ich):**
- **1.** „Konntest du das Tier mit den Kräutern retten?“ `-> wood_lodge_life`
- **2.** „Verstehst du denn auch die Sorge des Jägers um seinen gehegten Garten?“ `-> wood_lodge_hunter_view`
- **3.** „Ich möchte hören, was der Wilde Jäger dazu entgegnet.“ `-> hunter_root`
- **4.** „Möge sich eine gerechte Einigung finden. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `wood_lodge_life`

> **Das Holzweibchen:** „Das Fieber sank und die Wunde schloss sich! Die Hirschkuh atmet und steht wieder auf eigenen Läufen. Der Garten des Jägers wird im nächsten Frühjahr neu austreiben – doch ein verstorbenes Waldwesen kehrt nie wieder.“

**Antwort-Optionen (Ich):**
- **1.** „Aber wie soll der Jäger dir vertrauen, wenn du im Dunkeln nimmst?“ `-> wood_lodge_hunter_view`
- **2.** „Lass mich mit dem Jäger sprechen.“ `-> hunter_root`
- **3.** „Ein edler Beweggrund, doch ein schwieriges Dilemma. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `wood_lodge_hunter_view`

> **Das Holzweibchen:** „Ich anerkenne seine Mühe um diesen Kräutergarten. Wäre der Jäger zugegen gewesen, hätte ich ihn um die Wurzeln gebeten. Wenn er mir vergibt, pflanze ich ihm im Frühling wilde Waldminze und Alant als Ausgleich an den Zaun.“

**Antwort-Optionen (Ich):**
- **1.** „Das ist ein faires Angebot. Ich trage es dem Wilden Jäger vor.“ `-> hunter_root`
- **2.** „Ich danke dir für deine ehrliche Sicht der Dinge. (Gespräch beenden)“ `(Aktion: close)`

---

## Der Teufel
**Rolle / Ort:** Herr des Höllenschlundes

### Knoten: `devil_root`

> **Der Teufel:** „Sieh an... Eine sterbliche Seele wagt sich bis an den Rand meines Höllenschlundes. Das Feuer brennt hier seit Anbeginn der Zeiten – und ich beobachte jeden Schritt auf den sieben Wegen.“

**Antwort-Optionen (Ich):**
- **1.** „Was ist das für ein Ort und warum brennt hier alles?“ `-> devil_about_chasm`
- **2.** „Bist du wahrhaftig der Teufel?“ `-> devil_about_identity`
- **3.** „Ich sehe mich erst einmal weiter um. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `devil_about_chasm`

> **Der Teufel:** „Dies ist der Schlund der Glut und der ewigen Prüfungen. Viele suchen Macht, viele fürchten das Feuer. Noch ist deine Stunde nicht gekommen, Wanderer – doch merke dir diesen Ort gut.“

**Antwort-Optionen (Ich):**
- **1.** „Wer bist du genau?“ `-> devil_about_identity`
- **2.** „Ich trete vorsichtig vom Kraterrand zurück. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `devil_about_identity`

> **Der Teufel:** „Man nennt mich den Versucher, den Fürsten der Glut, den Teufel. Noch trage ich dir keinen Handel an... doch wenn deine Reise voranschreitet, werden sich unsere Pfade erneut kreuzen.“

**Antwort-Optionen (Ich):**
- **1.** „Erzähl mir mehr über diesen flammenden Abgrund.“ `-> devil_about_chasm`
- **2.** „Ich werde wachsam bleiben. (Gespräch beenden)“ `(Aktion: close)`

---

## Der Wilde Jäger
**Rolle / Ort:** Herr der Jagdhütte

### Knoten: `hunter_root`

> **Der Wilde Jäger:** „Halt, Wanderer! Tritt nicht zwischen uns! Ich habe dieses Holzweibchen quer durch den Forst bis hierher an meine Jagdhütte verfolgt. Sie hat sich nachts in meinen umzäunten Kräutergarten geschlichen und die seltenen Heilsalben-Kräuter gestohlen! Ein Diebstahl bleibt ein Vergehen gegen die Ordnung des Waldes!“

**Antwort-Optionen (Ich):**
- **1.** „Welche Kräuter wirfst du dem Holzweibchen vor, gestohlen zu haben?“ `-> hunter_herbs`
- **2.** „Was forderst du nun von ihr als Sühne?“ `-> hunter_demand`
- **3.** „Ich möchte hören, was das Holzweibchen zu ihrer Verteidigung sagt.“ `-> wood_lodge_root`
- **4.** „Klärt euren Streit mit Bedacht. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `hunter_herbs`

> **Der Wilde Jäger:** „Es handelt sich um die seltene Mondwurz und den Königs-Salbei! Ich hege diesen Kräutergarten seit vielen Wintern mit eigenen Händen. Aus den Blättern bereite ich Wundsalben für mein Jagdgespann und die Dorfleute. Wenn jeder nimmt, was ihm beliebt, bricht die Jagdordnung zusammen!“

**Antwort-Optionen (Ich):**
- **1.** „Was verlangst du jetzt von ihr?“ `-> hunter_demand`
- **2.** „Lass mich die Gegenseite anhören.“ `-> wood_lodge_root`
- **3.** „Ich verstehe deinen Zorn. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `hunter_demand`

> **Der Wilde Jäger:** „Sie soll die restlichen Wurzeln sofort zurücklegen und geloben, diesen Zaun nie wieder heimlich zu überwinden! Ein Jäger achtet das Wild – aber er duldet keinen Raub in seinem eigenen Revier!“

**Antwort-Optionen (Ich):**
- **1.** „Ich rede mit dem Holzweibchen darüber.“ `-> wood_lodge_root`
- **2.** „Ich denke über deine Worte nach. (Gespräch beenden)“ `(Aktion: close)`

---

## Das geschlossene Tor
**Rolle / Ort:** Uraltes Portal des Wanderlandes

### Knoten: `gate_root`

> **Das geschlossene Tor:**  „Nur wer die Pfade erkannte und das Maß wahrte, tritt ein.“

**Antwort-Optionen (Ich):**
- **1.** „Das Schloss und die Siegelzeichen genauer untersuchen.“ `-> gate_lock_inspect`
- **2.** „Versuchen, an den Eisenketten und dem Riegel zu rütteln.“ `-> gate_chain_shake`
- **3.** „Die verwitterte Inschrift auf dem Torbogen betrachten.“ `-> gate_inscription`
- **4.** „Den Blick abwenden und den Rückweg bedenken. (Untersuchung beenden)“ `(Aktion: close)`

### Knoten: `gate_lock_inspect`

> **Das geschlossene Tor:** „Das Vorhängeschloss besitzt kein gewöhnliches Schlüsselloch. Stattdessen sind sieben kreisförmige Vertiefungen in das Metall eingelassen, die den sieben Wegen der Waldkreuzung gleichen. Sie scheinen auf eine Vollendung oder Erkenntnis zu warten, ehe sich der Mechanismus rührt.“

**Antwort-Optionen (Ich):**
- **1.** „Weitere Details des Tors ansehen.“ `-> gate_root`
- **2.** „Die Untersuchung beenden.“ `(Aktion: close)`

### Knoten: `gate_chain_shake`

> **Das geschlossene Tor:** „Du greifst nach den kalten Eisenketten und rüttelst daran. Ein dumpfer, schwerer Klang hallt durch die stillen Tannen, doch das Tor rührt sich keinen Millimeter. Rohe Kraft vermag hier nichts auszurichten.“

**Antwort-Optionen (Ich):**
- **1.** „Zurück zum Tor.“ `-> gate_root`
- **2.** „Die Untersuchung beenden.“ `(Aktion: close)`

### Knoten: `gate_inscription`

> **Das geschlossene Tor:** „Die Schriftzeichen sind tief in den Stein gehauen: „Wer das Gold der Nixe verschmäht, das Wort des Bergmanns ehrt, dem Riesen wie dem Dürstenden Gehör schenkt und das Leben im Wald bewahrt, der wird den Schlüssel in sich tragen.“ Arvids Worte über das Gewissen scheinen hier Gestalt angenommen zu haben.“

**Antwort-Optionen (Ich):**
- **1.** „Zurück zum Tor.“ `-> gate_root`
- **2.** „Die Untersuchung beenden.“ `(Aktion: close)`

---

## Magischer Felsbrocken
**Rolle / Ort:** Uraltes Hindernis auf dem Silberstollen-Pfad

### Knoten: `boulder_root`

> **Magischer Felsbrocken:** „Ein gewaltiger, bemooster Granitfelsen versperrt den gesamten Pfad hinauf zum Silberstollen. Durch den Stein ziehen sich feine, grün schimmernde Adern aus Kristallstaub. Am Fuße des Pfades dreht sich ein leuchtender Edelstein auf einem Steinsockel – eine uralte Resonanz scheint beide miteinander zu verbinden.“

**Antwort-Optionen (Ich):**
- **1.** „Die grün schimmernden Kristalladern genauer abtasten.“ `-> boulder_runes`
- **2.** „Verstehen, wie der Felsen beseitigt werden kann.“ `-> boulder_hint`
- **3.** „Vom Felsen zurücktreten. (Untersuchung beenden)“ `(Aktion: close)`

### Knoten: `boulder_runes`

> **Magischer Felsbrocken:** „Der Stein summt leise, wenn du deine Hand an die Adern legst. Seine Masse ist durch uralte Erdmagie im Boden verankert. Die Energie fließt geradewegs zum rotierenden grünen Edelstein am Eingang von Weg 1 hinab!“

**Antwort-Optionen (Ich):**
- **1.** „Wie lässt sich dieser Bann lösen?“ `-> boulder_hint`
- **2.** „Ich trete zurück. (Untersuchung beenden)“ `(Aktion: close)`

### Knoten: `boulder_hint`

> **Magischer Felsbrocken:** „Klicke einfach auf den rotierenden grünen Edelstein am Pfadanfang des 1. Weges! Eine Berührung dieses Leitkristalls wird die Resonanz auslösen und den Felsbrocken zerfallen lassen.“

**Antwort-Optionen (Ich):**
- **1.** „Alles klar, ich werde den Edelstein berühren! (Untersuchung beenden)“ `(Aktion: close)`

---

## Tiefe Wasserpfütze
**Rolle / Ort:** Magische Barriere auf dem Nixenteich-Pfad

### Knoten: `puddle_root`

> **Tiefe Wasserpfütze:** „Eine tiefe, schimmernde Wasserpfütze überschwemmt den gesamten Pfad in Richtung des Spiegelteichs. Das Wasser kräuselt sich in magischen Wellen und schimmert im Takt des rotierenden Edelsteins am Pfadanfang.“

**Antwort-Optionen (Ich):**
- **1.** „Erkunden, wie das Wasser abgelassen werden kann.“ `-> puddle_hint`
- **2.** „Vorsichtig vom Wasserrand zurücktreten. (Untersuchung beenden)“ `(Aktion: close)`

### Knoten: `puddle_hint`

> **Tiefe Wasserpfütze:** „Klicke auf den rotierenden Aquamarin-Edelstein am Eingang des 2. Weges! Eine Berührung des Kristalls entzieht der Pfütze die magische Flut und lässt das Wasser im Erdboden versickern.“

**Antwort-Optionen (Ich):**
- **1.** „Ich werde den Aquamarin berühren! (Untersuchung beenden)“ `(Aktion: close)`

---

## Reißender Gebirgsbach
**Rolle / Ort:** Tosende Wasserbarriere auf dem Quellenweg

### Knoten: `stream_root`

> **Reißender Gebirgsbach:** „Ein tosender, ungestümer Gebirgsbach stürzt quer über den Pfad und schneidet den Weg zur Brücke und zum Riesen ab. Weiße Gischtkronen tanzen auf den Wellen und tiefblaues Licht schimmert im Takt des rotierenden Kristalls am Weganfang.“

**Antwort-Optionen (Ich):**
- **1.** „Erkunden, wie der Bachlauf gebändigt werden kann.“ `-> stream_hint`
- **2.** „Vom reißenden Wasser zurückweichen. (Untersuchung beenden)“ `(Aktion: close)`

### Knoten: `stream_hint`

> **Reißender Gebirgsbach:** „Klicke auf den rotierenden saphirblauen Edelstein am Eingang des 3. Weges! Seine Kraft beruhigt die Fluten, lässt das Wasser im Kiesbett versickern und gibt den Pfad zum Wehr frei.“

**Antwort-Optionen (Ich):**
- **1.** „Ich berühre den blauen Saphir! (Untersuchung beenden)“ `(Aktion: close)`

---

## Uralter Baumstamm
**Rolle / Ort:** Mächtiges Hindernis auf dem Holzfäller-Pfad

### Knoten: `log_root`

> **Uralter Baumstamm:** „Ein gewaltiger, bemooster Eichenstamm liegt quer über dem Pfad zum Holzfällerlager. Entlang der Bruchkante leuchten feine, bernsteinfarbene Runenrisse, die mit dem Leitkristall am Wegeingang harmonieren.“

**Antwort-Optionen (Ich):**
- **1.** „Erfahren, wie der Stamm beiseite geräumt werden kann.“ `-> log_hint`
- **2.** „Vom Stamm zurücktreten. (Untersuchung beenden)“ `(Aktion: close)`

### Knoten: `log_hint`

> **Uralter Baumstamm:** „Klicke auf den rotierenden Bernsteinkristall am Eingang des 4. Weges! Die Resonanz des Kristalls löst die Versiegelung, lässt den Stamm zerfallen und gibt den Pfad zur Lichtung frei.“

**Antwort-Optionen (Ich):**
- **1.** „Verstanden, ich berühre den Bernsteinkristall! (Untersuchung beenden)“ `(Aktion: close)`

---

## Lodernde Flammenwand
**Rolle / Ort:** Feurige Barriere auf dem Höllenschlund-Pfad

### Knoten: `fire_root`

> **Lodernde Flammenwand:** „Eine lodernde Wand aus züngelnden Flammen und glühenden Kohlen riegelt den Pfad zum Höllenschlund ab. Die Hitze ist sengend, doch die Flammen pulsieren im Gleichklang mit dem rotierenden Rubinkristall an der Kreuzung.“

**Antwort-Optionen (Ich):**
- **1.** „Herausfinden, wie das Feuer gelöscht werden kann.“ `-> fire_hint`
- **2.** „Vor der Hitze zurückweichen. (Untersuchung beenden)“ `(Aktion: close)`

### Knoten: `fire_hint`

> **Lodernde Flammenwand:** „Klicke auf den rotierenden Rubinkristall am Eingang des 5. Weges! Eine Berührung bannt die Höllenglut und lässt die Flammen zischend zu harmloser Asche verpuffen.“

**Antwort-Optionen (Ich):**
- **1.** „Ich werde den Rubinkristall berühren! (Untersuchung beenden)“ `(Aktion: close)`

---

## Verwunschenes Kräutergeländer
**Rolle / Ort:** Zaubersperre auf dem Jägerpfad

### Knoten: `herbs_root`

> **Verwunschenes Kräutergeländer:** „Ein massives, gezimmertes Holzgeländer und dahinter wuchernde, mannshohe Zauberkräuter riegeln den Pfad zur Jagdhütte vollständig ab. Violett glühende Knospen schwingen im Gleichklang mit dem rotierenden Amethystkristall am Weganfang.“

**Antwort-Optionen (Ich):**
- **1.** „Herausfinden, wie das Geländer und die Kräuter weichen.“ `-> herbs_hint`
- **2.** „Vor den dichten Ranken zurücktreten. (Untersuchung beenden)“ `(Aktion: close)`

### Knoten: `herbs_hint`

> **Verwunschenes Kräutergeländer:** „Klicke auf den rotierenden violetten Amethyst-Edelstein am Eingang des 6. Weges! Seine Resonanz entlässt den Zauber, lässt das Geländer zur Seite weichen und die dichten Ranken sanft vergehen.“

**Antwort-Optionen (Ich):**
- **1.** „Ich werde den Amethystkristall berühren! (Untersuchung beenden)“ `(Aktion: close)`

---

## Pilzling Morchel
**Rolle / Ort:** Hüter der Felssporen auf Weg 1

*Quelle: [[Canvas/Morchel.canvas]]*

### Knoten: `mushroom_1_root` (Weg 1 – Vor der Mine)

> **Pilzling Morchel:** „Pst! Nicht so laut auftreten! Hörst du das? Vorgestern Nacht ist einer mit schweren Stiefeln hier vorbeigeschlichen. Seitdem pocht es da oben im alten Silberstollen!“

**Antwort-Optionen (Ich):**
- **1.** „Wer würde nachts heimlich hinauf zum Stollen schleichen?“ `-> mushroom_1_steps`
- **2.** „Was hat es mit diesem Pochen im Berg auf sich?“ `-> mushroom_1_knocking`
- **3.** „Geht es den Bergleuten unten im Tal so schlecht?“ `-> mushroom_1_village`

### Knoten: `mushroom_1_steps`

> **Pilzling Morchel:** „Einer aus dem Dorf, ganz sicher! Unten ist die obere Zeche taub geschlagen – wenn kein frisches Silber kommt, hungern die Familien. Aber im tiefen Nordstollen ist seit dem Einsturz vor dreißig Jahren alles verboten: kein Eisen, kein Licht, kein Schritt!“

### Knoten: `mushroom_1_knocking`

> **Pilzling Morchel:** „Unten sagen sie, das ist der Berg. Das haben sie vor dreißig Jahren auch gesagt. Zwei sind damals rein, einer kam raus. Und seitdem steht das Graumännchen da oben. Vorher hat es keiner gesehen.“

### Knoten: `mushroom_1_village`

> **Pilzling Morchel:** „Die Zeche steht vor dem Aus! Alle wissen, dass im gesperrten Nordstollen eine reiche Silberader liegt – aber da darf seit dem Einsturz keiner mehr rein. Oben am Stolleneingang wartet das Graumännchen. Pass auf, was du dort sagst!“

### Knoten: `mushroom_1_idle` (Nach dem Hinweis)

> **Pilzling Morchel:** „Geh vorsichtig hinauf zum Mundloch! Das Graumännchen riecht sofort, wenn jemand etwas verbirgt.“

---

## Pilzling Pfiffer
**Rolle / Ort:** Hüter der Feuchtsporen auf Weg 2

### Knoten: `mushroom_2_root`

> **Pilzling Pfiffer:** „*Plitsch, platsch!* Sei gegrüßt auf dem feuchten Nixenteich-Pfad! Ich bin Pfiffer. Wunderbar, wie das Wasser aus dem Felsenteich versickert ist! Weiter vorn lichtet sich der Nebel und gibt den Blick auf das stille Wasser frei!“

**Antwort-Optionen (Ich):**
- **1.** „Erzähl mir von der Nixe und dem Teich!“ `-> mushroom_2_nixe`
- **2.** „Gibt es Gefahren am Seeufer?“ `-> mushroom_2_aquamarin`
- **3.** „Danke, Pfiffer, ich passe auf! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_2_aquamarin`

> **Pilzling Pfiffer:** „Der türkise Aquamarin an der Kreuzung hält die Uferpfade trocken. Doch am Seeufer selbst trügt der Schein: Das Wasser ist spiegelglatt, aber unendlich tief. Gehe behutsam an den Steg heran!“

**Antwort-Optionen (Ich):**
- **1.** „Wer wartet denn mitten im See auf mich?“ `-> mushroom_2_nixe`
- **2.** „Ich werde vorsichtig treten. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_2_nixe`

> **Pilzling Pfiffer:** „Mitten im See sitzt die geheimnisvolle Nixe auf einem bemoosten Felsen. Auf dem Seegrund glänzt ein verlockender Schatz – doch nimm dich in Acht: Wer ihn unbedacht begehrt, wird von einem finsteren Fluch erfasst!“

**Antwort-Optionen (Ich):**
- **1.** „Wie kann ich dem Fluch entgehen?“ `-> mushroom_2_aquamarin`
- **2.** „Ich werde auf der Hut sein. Danke! (Gespräch beenden)“ `(Aktion: close)`

---

## Pilzling Bovist
**Rolle / Ort:** Hüter der Quellsporen auf Weg 3

### Knoten: `mushroom_3_root`

> **Pilzling Bovist:** „*Puff, puff!* Puh, welch herrlicher Ausblick kurz vor der Wehrbrücke! Ich bin Bovist. Der reißende Bach liegt hinter dir – siehst du dort drüben den antiken Rundbrunnen und den mächtigen Riesen?“

**Antwort-Optionen (Ich):**
- **1.** „Wer ist dieser Riese am Wehr?“ `-> mushroom_3_riese`
- **2.** „Warum ist das Wehr eigentlich geschlossen?“ `-> mushroom_3_saphir`
- **3.** „Danke für die Auskunft, Bovist! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_3_saphir`

> **Pilzling Bovist:** „Das Wehr hält das Quellwasser im antiken Brunnenbecken zurück. Unten im Tal herrscht bittere Dürre – doch wenn das Wehr geöffnet wird, verliert der Riese seine Heimat und die Quelle wird fortgespült!“

**Antwort-Optionen (Ich):**
- **1.** „Lässt sich mit dem Riesen reden?“ `-> mushroom_3_riese`
- **2.** „Ein schwerer Gewissenskonflikt... (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_3_riese`

> **Pilzling Bovist:** „Der Riese ist trotz seiner gewaltigen Statur kein Unhold – er liebt die Stille der Quelle und schützt das Wasser. Tritt über die Brücke und sprich ehrlich mit ihm!“

**Antwort-Optionen (Ich):**
- **1.** „Erzähl mir noch etwas über die Quelle.“ `-> mushroom_3_saphir`
- **2.** „Ich werde zur Brücke gehen. Danke! (Gespräch beenden)“ `(Aktion: close)`

---

## Pilzling Trüffel
**Rolle / Ort:** Hüter der Baumsporen auf Weg 4

### Knoten: `mushroom_4_root`

> **Pilzling Trüffel:** „*Schnüff, schnüff!* Mmmh, das duftet nach frischem Fichtenharz! Ich bin Trüffel. Toll, dass du den umgestürzten Stamm hinter dir gelassen hast! Der Pfad führt dich geradewegs zur Holzfällerlichtung.“

**Antwort-Optionen (Ich):**
- **1.** „Was geschieht im Holzfällerlager?“ `-> mushroom_4_weibchen`
- **2.** „Wer wacht über diesen Waldabschnitt?“ `-> mushroom_4_topas`
- **3.** „Danke, kleiner Trüffel! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_4_topas`

> **Pilzling Trüffel:** „Der sonnengelbe Topas an der Kreuzung erinnert daran, dass das Holz des Waldes Wärme spendet, aber Ehrfurcht verlangt. Achte auf das Knacken im Unterholz!“

**Antwort-Optionen (Ich):**
- **1.** „Wer wartet am Lagerfeuer auf mich?“ `-> mushroom_4_weibchen`
- **2.** „Ich setze meinen Weg fort. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_4_weibchen`

> **Pilzling Trüffel:** „Auf der Lichtung brennt das Feuer der Holzfäller. Dort wacht das geheimnisvolle Holzweibchen! Die Menschen frieren im Winter, doch wer den Wald kahl schlägt, zerstört die Heimat aller Tiere.“

**Antwort-Optionen (Ich):**
- **1.** „Erzähl mir noch etwas über den Wald.“ `-> mushroom_4_topas`
- **2.** „Ich werde mir das Lager ansehen. Danke! (Gespräch beenden)“ `(Aktion: close)`

---

## Pilzling Feuerkappe
**Rolle / Ort:** Hüter der Glutsporen auf Weg 5

### Knoten: `mushroom_5_root`

> **Pilzling Feuerkappe:** „*Uff!* Hier draußen vor dem Krater flirrt die Luft ganz gewaltig! Ich bin Feuerkappe. Du hast den feurigen Sperrwall durchquert – bewundernswert! Nur noch wenige Schritte über den Basalt, und du stehst am Abgrund des Höllenschlunds!“

**Antwort-Optionen (Ich):**
- **1.** „Wer herrscht in diesem flammenden Krater?“ `-> mushroom_5_teufel`
- **2.** „Wie gefährlich ist der Höllenschlund?“ `-> mushroom_5_rubin`
- **3.** „Danke, ich nehme mich in Acht! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_5_rubin`

> **Pilzling Feuerkappe:** „Der feuerrote Rubin hat dir den Pfad freigebrannt. Doch am Kraterrand brodelt die flüssige Lava unerbittlich. Halte Abstand zu den spitzen Obsidiankanten!“

**Antwort-Optionen (Ich):**
- **1.** „Was will der Teufel von den Wanderern?“ `-> mushroom_5_teufel`
- **2.** „Ich trete vorsichtig an den Rand. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_5_teufel`

> **Pilzling Feuerkappe:** „Inmitten des feurigen Schlundes thront der Teufel auf seinem Obsidianfelsen. Er lockt mit unermesslicher Macht und Reichtum – doch glaube keinem seiner süßen Versprechen!“

**Antwort-Optionen (Ich):**
- **1.** „Danke für die treue Warnung!“ `-> mushroom_5_rubin`
- **2.** „Ich lasse mich nicht verführen. (Gespräch beenden)“ `(Aktion: close)`

---

## Pilzling Kräuterhut
**Rolle / Ort:** Hüter der Waldkräuter auf Weg 6

### Knoten: `mushroom_6_root`

> **Pilzling Kräuterhut:** „*Hatschi!* Hier duftet es herrlich nach Thymian und Baldrian! Ich bin Kräuterhut. Prima, dass die dichten Fantasiepflanzen den Pfad freigegeben haben! Vor dir liegt der Weg zur Burg und zum Kräutergarten.“

**Antwort-Optionen (Ich):**
- **1.** „Wohin führt dieser geheimnisvolle Pfad?“ `-> mushroom_6_jaeger`
- **2.** „Was hat es mit den Heilkräutern auf sich?“ `-> mushroom_6_amethyst`
- **3.** „Gesundheit und danke, Kräuterhut! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_6_amethyst`

> **Pilzling Kräuterhut:** „Der violette Amethyst an der Kreuzung birgt die Weisheit der Heilung. An der Burg wachsen Kräuter, die selbst schwerste Wunden heilen können – doch wer bestimmt, wer sie pflücken darf?“

**Antwort-Optionen (Ich):**
- **1.** „Wer streitet denn dort oben an der Burg?“ `-> mushroom_6_jaeger`
- **2.** „Ich werde mir den Streit anhören. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_6_jaeger`

> **Pilzling Kräuterhut:** „Vor den Zinnen der Burg streiten der gestrenge Wilde Jäger und ein zweites Holzweibchen! Er wirft ihr Diebstahl vor, doch sie will nur verletzten Tieren helfen. Ein weiser Schiedsspruch wird dringend gebraucht!“

**Antwort-Optionen (Ich):**
- **1.** „Erzähl mir noch etwas über die Kräuter.“ `-> mushroom_6_amethyst`
- **2.** „Ich mache mich auf den Weg. Danke! (Gespräch beenden)“ `(Aktion: close)`

---

## Pilzling Glimmling
**Rolle / Ort:** Hüter der Tor-Aura auf Weg 7

### Knoten: `mushroom_7_root`

> **Pilzling Glimmling:** „*Psst...!* Wo willst du hin!“

**Antwort-Optionen (Ich):**
- **1.** „Ein sprechender Pilz? Wirklich?“ `-> mushroom_7_diskurs`
- **2.** „Dorthin zurück, woher ich gekommen bin.“ `-> mushroom_7_tor`
- **3.** „Dieses Tor war vorhin aber noch nicht da“ `-> mushroom_7_pruefungen`
- **4.** „Jetzt nicht, ich muss nachdenken! (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_7_diskurs`

> **Pilzling Glimmling:** „Ich seh also aus wie ein Pilz! Das ist ja entzückend“

**Antwort-Optionen (Ich):**
- **1.** „Schon mal in den Spiegel geschaut? Ja du bist definitiv ein Pilz!“ `-> mushroom_7_root`
- **2.** „Ich werde mir das Tor ansehen. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_7_tor`

> **Pilzling Glimmling:** „Ach, bist du da sicher? Ich glaube es war schon immer da!“

**Antwort-Optionen (Ich):**
- **1.** „Von mir aus. Aber wie bekomme ich das Teil auf?“ `-> mushroom_7_pruefungen`
- **2.** „Ich werde mir das Tor ansehen. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_7_pruefungen`

> **Pilzling Glimmling:** „Frag den Typen der an der Hütte rumhängt! Ach ja noch eins, es ist besser ihn nicht zu verärgern. Wenn du verstehst, was ich meine.“

**Antwort-Optionen (Ich):**
- **1.** „OK, ich rede noch mal mit ihm. (Gespräch beenden)“ `(Aktion: close)`

### Knoten: `mushroom_7_idle` *(Nach Abschluss des Hauptdialogs, unendlich oft wiederholbar)*

> **Pilzling Glimmling:** „Kümmer dich um deinen Scheiß!“

**Antwort-Optionen (Ich):**
- **1.** „Bin schon weg. (Gespräch beenden)“ `(Aktion: close)`

*(Schließt nach ca. 2,5 s automatisch)*

---


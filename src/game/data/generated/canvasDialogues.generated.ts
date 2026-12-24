// AUTOMATISCH GENERIERT aus docs/Canvas/*.canvas via `npm run compile:dialogues`.
// Bitte nicht manuell bearbeiten – Änderungen direkt in Obsidian Canvas vornehmen!

import type { DialogueNode } from '../npcDialogues';
import type { NpcEntryRule } from '../storyTypes';

export const CANVAS_DIALOGUE_NODES: Readonly<Record<string, DialogueNode>> = {
  "arvid_send_odd": {
    "id": "arvid_send_odd",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Ach ja. Wenn dich unterwegs einer nach dem Datum fragt, sag lieber nichts.",
    "options": [
      {
        "id": "opt_arvid_send_odd_1",
        "playerText": "Was ist denn das für ein Quatsch?",
        "nextNodeId": "arvid_send_riddle"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_send_riddle": {
    "id": "arvid_send_riddle",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Habe ich damals auch gesagt. Auf deiner Karte steht, wie weit es ist. Wie lange es her ist, steht da nicht.",
    "options": [
      {
        "id": "opt_arvid_send_riddle_1",
        "playerText": "Weiter",
        "nextNodeId": "arvid_send_end"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_send_end": {
    "id": "arvid_send_end",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Da draußen ist manches noch nicht vorbei. Hör den Leuten einfach zu.",
    "options": [
      {
        "id": "opt_arvid_send_end_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "arvid"
  },
  "root": {
    "id": "root",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Ach du Scheiße, was willst du denn hier?",
    "options": [
      {
        "id": "opt_root_1",
        "playerText": "Ich will ins Zinsbachtal.",
        "nextNodeId": "arvid_zinsbachtal",
        "ocean": {
          "O": 1,
          "C": 1
        },
        "summary": "Du hast Waldhüter Arvid direkt und zielstrebig nach dem Weg ins Zinsbachtal gefragt.",
        "tag": "decision"
      },
      {
        "id": "opt_root_2",
        "playerText": "Ein Bier.",
        "nextNodeId": "arvid_bier",
        "ocean": {
          "E": 1,
          "A": 1,
          "N": -1
        },
        "summary": "Du hast Arvid mit lockerem Humor und Gelassenheit um ein Bier gebeten.",
        "tag": "decision"
      },
      {
        "id": "opt_root_3",
        "playerText": "Geht dich gar nichts an, Penner!",
        "nextNodeId": "arvid_penner",
        "ocean": {
          "E": 1,
          "A": -2,
          "N": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "arvid_insulted",
            "value": true
          }
        ],
        "summary": "Du bist Waldhüter Arvid bei der ersten Begegnung schroff und provokant begegnet.",
        "tag": "decision"
      }
    ],
    "npcId": "arvid",
    "sceneId": "arvid_intro",
    "storyManaged": true
  },
  "arvid_zinsbachtal": {
    "id": "arvid_zinsbachtal",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Zinsbachtal, Ja, ich erinnere mich. Da war es schön. Damals.",
    "options": [
      {
        "id": "opt_arvid_zinsbachtal_1",
        "playerText": "Wie, damals? Nach meiner Karte ist es nur noch ein Katzensprung.",
        "nextNodeId": "arvid_katzensprung",
        "ocean": {
          "O": 1,
          "C": 1
        }
      },
      {
        "id": "opt_arvid_zinsbachtal_2",
        "playerText": "Ja ja, früher war alles besser. Ich weiß.",
        "nextNodeId": "arvid_frueher",
        "ocean": {
          "O": -1,
          "E": 1
        }
      }
    ],
    "npcId": "arvid"
  },
  "arvid_bier": {
    "id": "arvid_bier",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Macht ein Euro!",
    "options": [
      {
        "id": "opt_arvid_bier_1",
        "playerText": "Ein Schnäppchen, her damit!",
        "nextNodeId": "arvid_bier_leer",
        "ocean": {
          "E": 1
        }
      },
      {
        "id": "opt_arvid_bier_2",
        "playerText": "Was gibts denn für ne Sorte?",
        "nextNodeId": "arvid_bier_leer",
        "ocean": {
          "O": 1,
          "N": 1
        }
      }
    ],
    "npcId": "arvid"
  },
  "arvid_penner": {
    "id": "arvid_penner",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Ein Satz heiße Ohren gefällig?",
    "options": [
      {
        "id": "opt_arvid_penner_1",
        "playerText": "War nicht so gemeint. Hast du ein Bier über?",
        "nextNodeId": "arvid_bier_leer",
        "ocean": {
          "A": 2,
          "N": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "arvid_insulted",
            "value": false
          }
        ]
      },
      {
        "id": "opt_arvid_penner_2",
        "playerText": "Große Worte für ein Stück Gammelfleisch.",
        "nextNodeId": "arvid_gammelfleisch",
        "ocean": {
          "A": -2,
          "E": 1
        }
      }
    ],
    "npcId": "arvid"
  },
  "arvid_katzensprung": {
    "id": "arvid_katzensprung",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Katzensprung? Na das muss ja ne tolle Katze sein.",
    "options": [
      {
        "id": "opt_arvid_katzensprung_1",
        "playerText": "OK, ich geh dann mal lieber weiter. Schönen Tag noch.",
        "nextNodeId": "arvid_bye",
        "tag": "close"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_frueher": {
    "id": "arvid_frueher",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Das weißt du also? Mal sehen was du noch so weißt.",
    "options": [
      {
        "id": "opt_arvid_frueher_1",
        "playerText": "OK, ich geh dann mal lieber weiter. Schönen Tag noch.",
        "nextNodeId": "arvid_bye",
        "tag": "close"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_bier_leer": {
    "id": "arvid_bier_leer",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Sorry ist keins mehr da. Hab gerade das letzte leer gemacht.",
    "options": [
      {
        "id": "opt_arvid_bier_leer_1",
        "playerText": "Ich habe noch zwei Flaschen im Rucksack. Ich gebe eine aus.",
        "nextNodeId": "arvid_bier_ausgeben",
        "ocean": {
          "A": 2,
          "E": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "arvid_offered_beer",
            "value": true
          }
        ],
        "summary": "Du hast Arvid selbstlos ein Bier aus deinem Rucksack angeboten."
      }
    ],
    "npcId": "arvid"
  },
  "arvid_gammelfleisch": {
    "id": "arvid_gammelfleisch",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Tja so wird das hier nichts. Du reitest dich gerade tief in die Scheiße Kleiner.",
    "options": [
      {
        "id": "opt_arvid_gammelfleisch_1",
        "playerText": "Wäre nicht das erste mal.",
        "nextNodeId": "arvid_weiterbringt",
        "ocean": {
          "N": -1,
          "E": 1
        }
      }
    ],
    "npcId": "arvid"
  },
  "arvid_bier_ausgeben": {
    "id": "arvid_bier_ausgeben",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Danke, sehr nett. Aber nein. Behalte sie lieber, du wirst sie brauchen. Glaubs mir.",
    "options": [
      {
        "id": "opt_arvid_bier_ausgeben_1",
        "playerText": "OK, ich geh dann mal lieber weiter. Schönen Tag noch.",
        "nextNodeId": "arvid_bye",
        "tag": "close"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_weiterbringt": {
    "id": "arvid_weiterbringt",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Wenn du glaubst, dass dich das weiterbringt. Dann nur zu.",
    "options": [
      {
        "id": "opt_arvid_weiterbringt_1",
        "playerText": "OK, ich geh dann mal lieber weiter. Schönen Tag noch.",
        "nextNodeId": "arvid_bye",
        "tag": "close"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_bye": {
    "id": "arvid_bye",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Wie du meinst. Viel Glück.",
    "options": [],
    "npcId": "arvid",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "arvid_intro"
      },
      {
        "type": "setFlag",
        "key": "arvid_met",
        "value": true
      },
      {
        "type": "emitWorldEvent",
        "event": "unblock_path_7"
      }
    ],
    "autoAction": {
      "type": "close"
    },
    "autoAdvanceDelayMs": 2200
  },
  "arvid_after_gate": {
    "id": "arvid_after_gate",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Na? Das große Tor gefunden? Siehst du – so einfach spaziert man hier nicht durch. Wenn du weiterwillst, musst du einen der anderen Pfade versuchen. Stelle dir vor du müsstest heute hier übernachten. Sag mir eins, ohne lang zu überlegen: Was würdest du dann heute weniger gern erleben wollen – ein gebrochenes Wort, ein unerreichbares Glück oder eine eiskalte Nacht?",
    "options": [
      {
        "id": "opt_arvid_after_gate_1",
        "playerText": "Ein gebrochenes Wort kann eine heile Welt zerstören.",
        "nextNodeId": "arvid_mission_path1",
        "ocean": {
          "C": 1,
          "O": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "first_mission",
            "value": "path1"
          },
          {
            "type": "setFlag",
            "key": "first_mission_started",
            "value": true
          },
          {
            "type": "completeScene",
            "sceneId": "arvid_mission_start"
          },
          {
            "type": "emitWorldEvent",
            "event": "unlock_first_mission_1"
          }
        ],
        "summary": "Auf Arvids erste Frage hast du ein gebrochenes Wort als das schwerste Übel benannt.",
        "tag": "decision"
      },
      {
        "id": "opt_arvid_after_gate_2",
        "playerText": "Das mit dem Glück klingt besonders übel.",
        "nextNodeId": "arvid_mission_path2",
        "ocean": {
          "N": 1,
          "O": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "first_mission",
            "value": "path2"
          },
          {
            "type": "setFlag",
            "key": "first_mission_started",
            "value": true
          },
          {
            "type": "completeScene",
            "sceneId": "arvid_mission_start"
          },
          {
            "type": "emitWorldEvent",
            "event": "unlock_first_mission_2"
          }
        ],
        "summary": "Auf Arvids erste Frage hast du vor einem falschen Glanz am meisten gewarnt.",
        "tag": "decision"
      },
      {
        "id": "opt_arvid_after_gate_3",
        "playerText": "Eine eiskalte Nacht wäre nicht so toll. Ich habe nichts weiter dabei.",
        "nextNodeId": "arvid_mission_path4",
        "ocean": {
          "A": 1,
          "E": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "first_mission",
            "value": "path4"
          },
          {
            "type": "setFlag",
            "key": "first_mission_started",
            "value": true
          },
          {
            "type": "completeScene",
            "sceneId": "arvid_mission_start"
          },
          {
            "type": "emitWorldEvent",
            "event": "unlock_first_mission_4"
          }
        ],
        "summary": "Auf Arvids erste Frage war dir die Kälte einer langen Nacht am drängendsten.",
        "tag": "decision"
      }
    ],
    "npcId": "arvid",
    "sceneId": "arvid_mission_start",
    "storyManaged": true
  },
  "arvid_mission_path1": {
    "id": "arvid_mission_path1",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Dann geh nach Norden. Da oben pocht es seit zwei Nächten. Der grüne Stein am Weganfang reagiert jetzt auf dich. In der Bergkurve hockt ein Pilz, der zu viel redet – aber hör ihm trotzdem zu.",
    "options": [
      {
        "id": "opt_arvid_mission_path1_1",
        "playerText": "Weiter",
        "nextNodeId": "arvid_send_odd"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_mission_path2": {
    "id": "arvid_mission_path2",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Nordosten. Der türkise Stein am Pfadanfang lässt dich durch. Wenn der Nebel sich lichtet und etwas im Wasser funkelt – steck die Hände lieber in die Taschen.",
    "options": [
      {
        "id": "opt_arvid_mission_path2_1",
        "playerText": "Weiter",
        "nextNodeId": "arvid_send_odd"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_mission_path4": {
    "id": "arvid_mission_path4",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Südosten. Der bernsteinfarbene Stein gibt dir den Pfad frei. Folge dem Geruch nach Rauch und frischem Harz. Viel Glück – du wirst es brauchen.",
    "options": [
      {
        "id": "opt_arvid_mission_path4_1",
        "playerText": "Weiter",
        "nextNodeId": "arvid_send_odd"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_before_gate_idle": {
    "id": "arvid_before_gate_idle",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Was stehst du noch hier rum? Geh dich umschauen – da, wo du hergekommen bist, hat sich der Nebel gerade gelichtet.",
    "options": [
      {
        "id": "opt_arvid_before_gate_idle_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "arvid",
    "repeatable": true
  },
  "arvid_after_chest": {
    "id": "arvid_after_chest",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Sieh an, du hast die alte Truhe aufbekommen. Dann hast du jetzt das Licht.",
    "options": [
      {
        "id": "opt_arvid_after_chest_1",
        "playerText": "Was fange ich mit dem Licht an?",
        "nextNodeId": "arvid_chest_usage",
        "ocean": {
          "C": 1
        }
      },
      {
        "id": "opt_arvid_after_chest_2",
        "playerText": "Gehörte der Kristall dir?",
        "nextNodeId": "arvid_chest_mine",
        "ocean": {
          "O": 1,
          "A": 1
        }
      }
    ],
    "npcId": "arvid",
    "sceneId": "arvid_chest_event",
    "storyManaged": true
  },
  "arvid_chest_usage": {
    "id": "arvid_chest_usage",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Es leuchtet dir den Weg durch den tiefen Silberstollen im Norden. Aber pass auf das Graumännchen auf.",
    "options": [
      {
        "id": "opt_arvid_chest_usage_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "arvid",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "arvid_chest_event"
      }
    ]
  },
  "arvid_chest_mine": {
    "id": "arvid_chest_mine",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Nein, das hat der alte Hüter vor mir dagelassen. Nimm es mit – auf den finsteren Pfaden wirst du es brauchen.",
    "options": [
      {
        "id": "opt_arvid_chest_mine_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "arvid",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "arvid_chest_event"
      }
    ]
  },
  "arvid_idle": {
    "id": "arvid_idle",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Was lungerst du hier noch rum? Geh die Pfade erkunden!",
    "options": [
      {
        "id": "opt_arvid_idle_1",
        "playerText": "Welchen Weg empfiehlst du mir?",
        "nextNodeId": "arvid_idle_tipp"
      },
      {
        "id": "opt_arvid_idle_2",
        "playerText": "Ich gehe ja schon.",
        "nextNodeId": "arvid_idle_bye",
        "tag": "close"
      }
    ],
    "npcId": "arvid",
    "repeatable": true
  },
  "arvid_idle_tipp": {
    "id": "arvid_idle_tipp",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Schau in dein Tagebuch. Ich bin nicht deine Sekretärin.",
    "options": [
      {
        "id": "opt_arvid_idle_tipp_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "arvid"
  },
  "arvid_idle_bye": {
    "id": "arvid_idle_bye",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Na also. Bewegung schadet dir nicht.",
    "options": [],
    "npcId": "arvid",
    "autoAction": {
      "type": "close"
    },
    "autoAdvanceDelayMs": 2000
  },
  "arvid_after_giant": {
    "id": "arvid_after_giant",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Du warst drüben am Wehr, stimmt's? Der alte Dickschädel hockt immer noch da.",
    "options": [
      {
        "id": "opt_arvid_after_giant_1",
        "playerText": "Er will das Wehr nicht öffnen.",
        "nextNodeId": "arvid_giant_wehr"
      },
      {
        "id": "opt_arvid_after_giant_2",
        "playerText": "Ein imposanter Kerl.",
        "nextNodeId": "arvid_giant_imposant"
      }
    ],
    "npcId": "arvid",
    "sceneId": "arvid_giant_event",
    "storyManaged": true
  },
  "arvid_giant_wehr": {
    "id": "arvid_giant_wehr",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Verständlich. Wenn er die Schleusen öffnet, wird seine Quelle fortgespült. Keine leichte Wahl.",
    "options": [
      {
        "id": "opt_arvid_giant_wehr_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "arvid",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "arvid_giant_event"
      }
    ]
  },
  "arvid_giant_imposant": {
    "id": "arvid_giant_imposant",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Und stur wie die Felsen des Schwarzwaldes. Lass dich von ihm nicht einschüchtern.",
    "options": [
      {
        "id": "opt_arvid_giant_imposant_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "arvid",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "arvid_giant_event"
      }
    ]
  },
  "chest_locked_first": {
    "id": "chest_locked_first",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Ey! Finger weg da! Die Truhe geht dich gar nichts an. Ich sag dir schon, wann du sie öffnen darfst – und nicht eine Minute früher.",
    "options": [
      {
        "id": "opt_chest_locked_first_1",
        "playerText": "Schon gut, schon gut – ich wollte nur sehen, ob sie offen ist.",
        "nextNodeId": "chest_locked_calm",
        "ocean": {
          "A": 1,
          "N": 1
        }
      },
      {
        "id": "opt_chest_locked_first_2",
        "playerText": "Wieso? Was versteckst du denn da drin?",
        "nextNodeId": "chest_locked_curious",
        "ocean": {
          "O": 1,
          "E": 1
        }
      }
    ],
    "npcId": "chest",
    "sceneId": "chest_locked_intro",
    "storyManaged": true,
    "onEnter": [
      {
        "type": "setFlag",
        "key": "chest_tried",
        "value": true
      }
    ]
  },
  "chest_locked_calm": {
    "id": "chest_locked_calm",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Ist sie nicht. Und bleibt sie auch, bis du draußen eine Aufgabe erledigt hast.",
    "options": [],
    "npcId": "arvid",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "chest_locked_intro"
      }
    ],
    "autoAction": {
      "type": "close"
    },
    "autoAdvanceDelayMs": 2800
  },
  "chest_locked_curious": {
    "id": "chest_locked_curious",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Nichts, was dich jetzt schon was angeht. Geh erst mal deinen Weg, dann reden wir weiter.",
    "options": [],
    "npcId": "arvid",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "chest_locked_intro"
      }
    ],
    "autoAction": {
      "type": "close"
    },
    "autoAdvanceDelayMs": 2800
  },
  "chest_locked_repeat": {
    "id": "chest_locked_repeat",
    "speaker": "Waldhüter Arvid",
    "speakerRole": "Hüter der Schutzhütte & Wächter der Sieben Wege",
    "text": "Was hab ich gerade gesagt? Finger weg von der Truhe! Erst wenn du draußen eine Mission beendet hast, mach ich sie dir auf.",
    "options": [],
    "npcId": "chest",
    "repeatable": true,
    "autoAction": {
      "type": "close"
    },
    "autoAdvanceDelayMs": 3000
  },
  "grey_root": {
    "id": "grey_root",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Bleib da stehen. Was willst du?",
    "options": [
      {
        "id": "opt_grey_root_1",
        "playerText": "Unten sagen sie, es pocht. Ich wollte wissen, ob das stimmt.",
        "nextNodeId": "grey_m1_a_re",
        "ocean": {
          "O": 2,
          "C": -1,
          "A": -1
        },
        "summary": "Am Silberstollen hast du nach dem Pochen gefragt."
      },
      {
        "id": "opt_grey_root_2",
        "playerText": "Kommt drauf an. Wem gehört der Stollen denn?",
        "nextNodeId": "grey_m1_b_re",
        "ocean": {
          "C": 2,
          "O": -1,
          "A": -1
        },
        "summary": "Am Silberstollen hast du zuerst gefragt, wem er gehört."
      },
      {
        "id": "opt_grey_root_3",
        "playerText": "Nichts. Ich bin falsch abgebogen.",
        "nextNodeId": "grey_m1_c_re",
        "ocean": {
          "N": 2,
          "E": -2,
          "C": -1
        },
        "summary": "Am Silberstollen wolltest du nicht sagen, warum du gekommen bist."
      },
      {
        "id": "opt_grey_root_4",
        "playerText": "Du siehst aus, als hätte dich lange keiner was gefragt.",
        "nextNodeId": "grey_m1_d_re",
        "ocean": {
          "E": 2,
          "A": 2,
          "N": -2,
          "O": -1
        },
        "summary": "Am Silberstollen hast du zuerst das Graumännchen angesehen und dann den Berg."
      }
    ],
    "npcId": "graumaennchen",
    "sceneId": "path1_graumaennchen",
    "storyManaged": true
  },
  "grey_m1_a_re": {
    "id": "grey_m1_a_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Stimmt. Seit vorgestern Nacht. Du bist der Erste, der nachsehen kommt.",
    "options": [
      {
        "id": "opt_grey_m1_a_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_story"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m1_b_re": {
    "id": "grey_m1_b_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Auf dem Papier dem Steiger. Dem Berg, sagen sie unten. Mich hat keiner gefragt.",
    "options": [
      {
        "id": "opt_grey_m1_b_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_story"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m1_c_re": {
    "id": "grey_m1_c_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Hier biegt keiner falsch ab. Es geht nur bergauf.",
    "options": [
      {
        "id": "opt_grey_m1_c_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_story"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m1_d_re": {
    "id": "grey_m1_d_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Dreißig Jahre nicht. Ich habe mitgezählt.",
    "options": [
      {
        "id": "opt_grey_m1_d_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_story"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_story": {
    "id": "grey_story",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Da rein geht keiner mehr. Vor dreißig Jahren haben zwei hier nach Silber gegraben. Zu hastig. Die Decke kam runter.",
    "options": [
      {
        "id": "opt_grey_story_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_strap_discovery"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_strap_discovery": {
    "id": "grey_strap_discovery",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Einer kam raus. Im Dorf hat er gesagt, der andere ist tot und der Berg verflucht. Seitdem ist der Stollen verboten.“\n\n(Neben dir liegt ein Stiefelriemen im Schnee. Er ist abgerissen und noch ganz neu.)",
    "options": [
      {
        "id": "opt_grey_strap_discovery_1",
        "playerText": "(Den Riemen aufheben.) Der ist keine dreißig Jahre alt.",
        "nextNodeId": "grey_m2_a_re",
        "ocean": {
          "C": 1,
          "E": 1,
          "A": -1,
          "N": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "mine_strap",
            "value": "revealed"
          }
        ],
        "summary": "Du hast dem Graumännchen den Riemen gezeigt."
      },
      {
        "id": "opt_grey_strap_discovery_2",
        "playerText": "(Den Fuß daraufstellen.) Und wenn sich einer nicht daran hält?",
        "nextNodeId": "grey_m2_b_re",
        "ocean": {
          "O": 1,
          "A": 1,
          "C": -2
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "mine_strap",
            "value": "hidden"
          }
        ],
        "summary": "Du hast den Riemen gesehen und den Fuß daraufgestellt."
      },
      {
        "id": "opt_grey_strap_discovery_3",
        "playerText": "(Nichts sagen und zuhören.)",
        "nextNodeId": "grey_m2_c_re",
        "ocean": {
          "C": 1,
          "N": 1,
          "O": -1,
          "E": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "mine_strap",
            "value": "unspoken"
          }
        ],
        "summary": "Du hast den Riemen gesehen und nichts gesagt."
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m2_a_re": {
    "id": "grey_m2_a_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Zeig her. Nein. Ist er nicht. Dann ist wieder einer drin.",
    "options": [
      {
        "id": "opt_grey_m2_a_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_knock_shown"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m2_b_re": {
    "id": "grey_m2_b_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Dann hört man ihn. Wenn man will.",
    "options": [
      {
        "id": "opt_grey_m2_b_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_knock_silent"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m2_c_re": {
    "id": "grey_m2_c_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Du bist still. Das waren sie unten auch.",
    "options": [
      {
        "id": "opt_grey_m2_c_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_knock_silent"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_knock_shown": {
    "id": "grey_knock_shown",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "(Warme Luft kommt aus dem Stollen. Dann drei Schläge. Pause. Drei Schläge.)\n\n„Hörst du das? Unten sagen sie, das ist der Berg.“",
    "options": [
      {
        "id": "opt_grey_knock_shown_1",
        "playerText": "Der Berg zählt nicht bis drei.",
        "nextNodeId": "grey_m3_shown_a_re",
        "ocean": {
          "O": 2,
          "E": -1,
          "N": -1
        },
        "summary": "Dir ist aufgefallen, dass die Schläge einem Takt folgen."
      },
      {
        "id": "opt_grey_knock_shown_2",
        "playerText": "Das glaubst du doch selber nicht.",
        "nextNodeId": "grey_m3_shown_b_re",
        "ocean": {
          "E": 2,
          "O": -1,
          "C": -1,
          "A": -1
        },
        "summary": "Du hast dem Graumännchen nicht geglaubt, dass es nur der Berg ist."
      },
      {
        "id": "opt_grey_knock_shown_3",
        "playerText": "Wie lange geht das schon so?",
        "nextNodeId": "grey_m3_shown_c_re",
        "ocean": {
          "C": 1,
          "A": 1,
          "N": 1,
          "O": -1,
          "E": -1
        },
        "summary": "Du hast gefragt, wie lange es schon klopft."
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m3_shown_a_re": {
    "id": "grey_m3_shown_a_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Nein. Das tut er nicht.",
    "options": [
      {
        "id": "opt_grey_m3_shown_a_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_days_shown"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m3_shown_b_re": {
    "id": "grey_m3_shown_b_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Nein. Schon lange nicht mehr.",
    "options": [
      {
        "id": "opt_grey_m3_shown_b_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_days_shown"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m3_shown_c_re": {
    "id": "grey_m3_shown_c_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Zwei Nächte. Und es wird langsamer.",
    "options": [
      {
        "id": "opt_grey_m3_shown_c_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_days_shown"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_days_shown": {
    "id": "grey_days_shown",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Vor dreißig Jahren hat es genauso geklopft. Sechs Tage lang. Unten haben sie gesagt, das ist der Berg. Dann war es still.",
    "options": [
      {
        "id": "opt_grey_days_shown_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_wood_shown"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_wood_shown": {
    "id": "grey_wood_shown",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Siehst du das Holz da am Eingang? Mehr hält den Stollen nicht. Und es ist morsch.",
    "options": [
      {
        "id": "opt_grey_wood_shown_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_danger_shown"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_danger_shown": {
    "id": "grey_danger_shown",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Drinnen ist es noch schlimmer. Seit dem Einsturz hält da keine Decke mehr. Wer da reingeht, der stirbt. Das ist sicher.",
    "options": [
      {
        "id": "opt_grey_danger_shown_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_beam_shown"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_beam_shown": {
    "id": "grey_beam_shown",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Da drin lebt noch einer. Das wissen wir jetzt beide. Was machst du?",
    "options": [
      {
        "id": "opt_grey_beam_shown_1",
        "playerText": "Ich gehe da jetzt rein, egal was passiert.",
        "nextNodeId": "grey_res_shown_a",
        "ocean": {
          "O": 1,
          "E": 1,
          "A": 1,
          "C": -1,
          "N": -2
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_choice",
            "value": "honest"
          },
          {
            "type": "setFlag",
            "key": "path1_outcome",
            "value": "shown_a"
          },
          {
            "type": "setFlag",
            "key": "path1_rescue",
            "value": "alive"
          }
        ],
        "summary": "Du bist selbst in den Silberstollen gegangen."
      },
      {
        "id": "opt_grey_beam_shown_2",
        "playerText": "Allein ist das viel zu gefährlich. Ich hole Hilfe aus dem Dorf.",
        "nextNodeId": "grey_res_shown_b",
        "ocean": {
          "C": 1,
          "E": 1,
          "A": 1,
          "O": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_choice",
            "value": "village"
          },
          {
            "type": "setFlag",
            "key": "path1_outcome",
            "value": "shown_b"
          },
          {
            "type": "setFlag",
            "key": "path1_rescue",
            "value": "alive"
          }
        ],
        "summary": "Du hast die Leute aus dem Dorf zum Stollen geholt."
      },
      {
        "id": "opt_grey_beam_shown_3",
        "playerText": "Da gehe ich nicht rein, das ist lebensgefährlich. Und sonst soll da auch keiner rein.",
        "nextNodeId": "grey_res_shown_c",
        "ocean": {
          "C": 1,
          "N": 1,
          "O": -1,
          "A": -2
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_choice",
            "value": "sealed"
          },
          {
            "type": "setFlag",
            "key": "path1_outcome",
            "value": "shown_c"
          },
          {
            "type": "setFlag",
            "key": "path1_rescue",
            "value": "alive"
          }
        ],
        "summary": "Du hast gesagt, dass keiner in den Stollen gehen soll."
      },
      {
        "id": "opt_grey_beam_shown_4",
        "playerText": "Warum ich? Du bist doch hier der Bergmann.",
        "nextNodeId": "grey_res_shown_d",
        "ocean": {
          "O": 1,
          "N": 1,
          "C": -1,
          "E": -2
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_choice",
            "value": "refused"
          },
          {
            "type": "setFlag",
            "key": "path1_outcome",
            "value": "shown_d"
          },
          {
            "type": "setFlag",
            "key": "path1_rescue",
            "value": "alive"
          }
        ],
        "summary": "Du hast das Graumännchen gefragt, warum es nicht selbst hineingeht."
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_res_shown_a": {
    "id": "grey_res_shown_a",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Halt dich links. Rechts ist damals alles runtergekommen.“\n\n(Du folgst dem Klopfen. Nach langer Zeit kommt ihr zu zweit heraus. Er hat Silber in der Tasche und wunde Hände.)\n\n„Ich war mir sicher, du stirbst da drin. Damals hat es sechs Tage geklopft, und keiner ist rein.“",
    "options": [
      {
        "id": "opt_grey_res_shown_a_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_after_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_idle_shown_a": {
    "id": "grey_idle_shown_a",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Er hat gefragt, wie du heißt. Ich wusste es nicht.",
    "options": [
      {
        "id": "opt_grey_idle_shown_a_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "grey_res_shown_b": {
    "id": "grey_res_shown_b",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Die kommen nicht. Damals ist auch keiner gekommen.“\n\n(Du zeigst ihnen den Riemen. Sie kommen sofort, mit Seilen, und ziehen ihn zu zehnt heraus. Das Silber bleibt liegen.)\n\n„So viele. Und so schnell.“",
    "options": [
      {
        "id": "opt_grey_res_shown_b_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_after_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_idle_shown_b": {
    "id": "grey_idle_shown_b",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Sie haben mir ein Brot dagelassen. Mir.",
    "options": [
      {
        "id": "opt_grey_idle_shown_b_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "grey_res_shown_c": {
    "id": "grey_res_shown_c",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Dann ruf ihn wenigstens.“\n\n(Du rufst, und jemand antwortet. Er hat im Dunkeln den Weg verloren. Jetzt kriecht er deiner Stimme nach, bis er draußen ist.)\n\n„Mehr hat es nicht gebraucht. Nur einen, der ruft.“",
    "options": [
      {
        "id": "opt_grey_res_shown_c_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_after_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_idle_shown_c": {
    "id": "grey_idle_shown_c",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Er ist unten bei seiner Familie. Ohne Silber. Aber unten.",
    "options": [
      {
        "id": "opt_grey_idle_shown_c_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "grey_res_shown_d": {
    "id": "grey_res_shown_d",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Das war ich mal. Gut, dann hole ich ihn. Mir passiert da drin nichts mehr.“\n\n(Nach langer Zeit bringt es ihn heraus.)",
    "options": [
      {
        "id": "opt_grey_res_shown_d_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_after_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_idle_shown_d": {
    "id": "grey_idle_shown_d",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Er lebt. Er hat mich angesehen, als würde er mich kennen.",
    "options": [
      {
        "id": "opt_grey_idle_shown_d_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "grey_knock_silent": {
    "id": "grey_knock_silent",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "(Warme Luft kommt aus dem Stollen. Dann drei Schläge. Pause. Drei Schläge.)\n\n„Hörst du das? Unten sagen sie, das ist der Berg.“",
    "options": [
      {
        "id": "opt_grey_knock_silent_1",
        "playerText": "Der Berg zählt nicht bis drei.",
        "nextNodeId": "grey_m3_silent_a_re",
        "ocean": {
          "O": 2,
          "E": -1,
          "N": -1
        },
        "summary": "Dir ist aufgefallen, dass die Schläge einem Takt folgen."
      },
      {
        "id": "opt_grey_knock_silent_2",
        "playerText": "Das glaubst du doch selber nicht.",
        "nextNodeId": "grey_m3_silent_b_re",
        "ocean": {
          "E": 2,
          "O": -1,
          "C": -1,
          "A": -1
        },
        "summary": "Du hast dem Graumännchen nicht geglaubt, dass es nur der Berg ist."
      },
      {
        "id": "opt_grey_knock_silent_3",
        "playerText": "Wie lange geht das schon so?",
        "nextNodeId": "grey_m3_silent_c_re",
        "ocean": {
          "C": 1,
          "A": 1,
          "N": 1,
          "O": -1,
          "E": -1
        },
        "summary": "Du hast gefragt, wie lange es schon klopft."
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m3_silent_a_re": {
    "id": "grey_m3_silent_a_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Nein. Das tut er nicht.",
    "options": [
      {
        "id": "opt_grey_m3_silent_a_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_days_silent"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m3_silent_b_re": {
    "id": "grey_m3_silent_b_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Nein. Schon lange nicht mehr.",
    "options": [
      {
        "id": "opt_grey_m3_silent_b_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_days_silent"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_m3_silent_c_re": {
    "id": "grey_m3_silent_c_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Zwei Nächte. Und es wird langsamer.",
    "options": [
      {
        "id": "opt_grey_m3_silent_c_re_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_days_silent"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_days_silent": {
    "id": "grey_days_silent",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Vor dreißig Jahren hat es genauso geklopft. Sechs Tage lang. Unten haben sie gesagt, das ist der Berg. Dann war es still.",
    "options": [
      {
        "id": "opt_grey_days_silent_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_wood_silent"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_wood_silent": {
    "id": "grey_wood_silent",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Siehst du das Holz da am Eingang? Mehr hält den Stollen nicht. Und es ist morsch.",
    "options": [
      {
        "id": "opt_grey_wood_silent_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_danger_silent"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_danger_silent": {
    "id": "grey_danger_silent",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Drinnen ist es noch schlimmer. Seit dem Einsturz hält da keine Decke mehr. Wer da reingeht, der stirbt. Das ist sicher.",
    "options": [
      {
        "id": "opt_grey_danger_silent_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_beam_silent"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_beam_silent": {
    "id": "grey_beam_silent",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Jetzt hast du es selbst gehört. Und was machst du?",
    "options": [
      {
        "id": "opt_grey_beam_silent_1",
        "playerText": "Ich gehe da jetzt rein, egal was passiert.",
        "nextNodeId": "grey_res_silent_a",
        "ocean": {
          "O": 1,
          "E": 1,
          "A": 1,
          "C": -1,
          "N": -2
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_choice",
            "value": "honest"
          },
          {
            "type": "setFlag",
            "key": "path1_outcome",
            "value": "silent_a"
          },
          {
            "type": "setFlag",
            "key": "path1_rescue",
            "value": "alive"
          }
        ],
        "summary": "Du bist selbst in den Silberstollen gegangen."
      },
      {
        "id": "opt_grey_beam_silent_2",
        "playerText": "Allein ist das viel zu gefährlich. Ich hole Hilfe aus dem Dorf.",
        "nextNodeId": "grey_res_silent_b",
        "ocean": {
          "C": 1,
          "E": 1,
          "A": 1,
          "O": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_choice",
            "value": "village"
          },
          {
            "type": "setFlag",
            "key": "path1_outcome",
            "value": "silent_b"
          },
          {
            "type": "setFlag",
            "key": "path1_rescue",
            "value": "alive"
          }
        ],
        "summary": "Du hast die Leute aus dem Dorf zum Stollen geholt."
      },
      {
        "id": "opt_grey_beam_silent_3",
        "playerText": "Da gehe ich nicht rein, das ist lebensgefährlich. Und sonst soll da auch keiner rein.",
        "nextNodeId": "grey_res_nogo",
        "ocean": {
          "C": 1,
          "N": 1,
          "O": -1,
          "A": -2
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_choice",
            "value": "nogo_sealed"
          },
          {
            "type": "setFlag",
            "key": "path1_outcome",
            "value": "silent_c"
          },
          {
            "type": "setFlag",
            "key": "path1_rescue",
            "value": "dead"
          },
          {
            "type": "recordNoGo",
            "reasonId": "mine_sealed"
          }
        ],
        "summary": "Du wusstest von dem Riemen, hast geschwiegen und keinen in den Stollen gelassen."
      },
      {
        "id": "opt_grey_beam_silent_4",
        "playerText": "Warum ich? Du bist doch hier der Bergmann.",
        "nextNodeId": "grey_res_silent_d",
        "ocean": {
          "O": 1,
          "N": 1,
          "C": -1,
          "E": -2
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_choice",
            "value": "refused"
          },
          {
            "type": "setFlag",
            "key": "path1_outcome",
            "value": "silent_d"
          },
          {
            "type": "setFlag",
            "key": "path1_rescue",
            "value": "alive"
          }
        ],
        "summary": "Du hast das Graumännchen gefragt, warum es nicht selbst hineingeht."
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_res_silent_a": {
    "id": "grey_res_silent_a",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Wozu? Unten sagen sie doch, das ist der Berg.“\n\n(Du folgst dem Klopfen. Nach langer Zeit kommt ihr zu zweit heraus. Ihm fehlt ein Riemen am Stiefel.)\n\n„Den Riemen hattest du gesehen. Sag so etwas gleich.“",
    "options": [
      {
        "id": "opt_grey_res_silent_a_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_after_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_idle_silent_a": {
    "id": "grey_idle_silent_a",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Du schon wieder. Was hast du diesmal gesehen?",
    "options": [
      {
        "id": "opt_grey_idle_silent_a_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "grey_res_silent_b": {
    "id": "grey_res_silent_b",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Und was sagst du ihnen?“\n\n(Du sagst nur, dass es klopft. Ein paar kommen mit, mit Lampen und Hacken. Sie holen den Mann heraus. Dann sehen sie das Silber.)\n\n„Jetzt wissen alle, wo es liegt.“",
    "options": [
      {
        "id": "opt_grey_res_silent_b_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_after_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_idle_silent_b": {
    "id": "grey_idle_silent_b",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Sie grüßen mich jetzt. Von weitem.",
    "options": [
      {
        "id": "opt_grey_idle_silent_b_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "grey_res_nogo": {
    "id": "grey_res_nogo",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "(Ihr bleibt draußen. Das Klopfen wird langsamer. Dann hört es auf.)\n\n„Das war nur der Berg. So sagt man doch.“",
    "options": [
      {
        "id": "opt_grey_res_nogo_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_after_dead"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_idle_silent_c": {
    "id": "grey_idle_silent_c",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Hier gibt es nichts mehr zu hören.",
    "options": [
      {
        "id": "opt_grey_idle_silent_c_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "grey_res_silent_d": {
    "id": "grey_res_silent_d",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Bergmann. So hat mich lange keiner genannt. Dann warten wir eben beide.“\n\n(Ihr wartet. Das Klopfen wird immer langsamer. Da geht es doch hinein und bringt ihn heraus.)\n\n„Das war knapp.“",
    "options": [
      {
        "id": "opt_grey_res_silent_d_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_after_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_idle_silent_d": {
    "id": "grey_idle_silent_d",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Er ist an mir vorbeigelaufen und hat sich nicht umgedreht. Das kenne ich.",
    "options": [
      {
        "id": "opt_grey_idle_silent_d_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "grey_after_alive": {
    "id": "grey_after_alive",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Der hier lebt. Aber morgen kommt der Nächste. Im Dorf haben sie Hunger, und hier liegt Silber. Da hält ein Verbot keinen auf. Es werden noch etliche hier sterben müssen.",
    "options": [
      {
        "id": "opt_grey_after_alive_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_close_alive"
      }
    ],
    "npcId": "graumaennchen",
    "sceneId": "path1_graumaennchen",
    "storyManaged": true
  },
  "grey_close_alive": {
    "id": "grey_close_alive",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Ein paar Schläge gegen das Holz, und der Eingang stürzt ein. Dann stirbt hier keiner mehr. Aber an das Silber kommt auch keiner mehr. Was meinst du?",
    "options": [
      {
        "id": "opt_grey_close_alive_1",
        "playerText": "Schlag es raus.",
        "nextNodeId": "grey_res5_alive_a",
        "ocean": {
          "C": 1,
          "N": 1,
          "O": -1,
          "E": -1,
          "A": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path1_entrance",
            "value": "closed"
          },
          {
            "type": "completeScene",
            "sceneId": "path1_graumaennchen"
          }
        ],
        "summary": "Du hast den Eingang zum Silberstollen einreißen lassen."
      },
      {
        "id": "opt_grey_close_alive_2",
        "playerText": "Lass es stehen. Das sollen die im Dorf selber entscheiden.",
        "nextNodeId": "grey_res5_alive_b",
        "ocean": {
          "O": 1,
          "C": -2,
          "N": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path1_entrance",
            "value": "open"
          },
          {
            "type": "completeScene",
            "sceneId": "path1_graumaennchen"
          }
        ],
        "summary": "Du hast den Silberstollen offen gelassen."
      },
      {
        "id": "opt_grey_close_alive_3",
        "playerText": "Erst sollen sie die Decke abstützen. Dann können sie graben.",
        "nextNodeId": "grey_res5_alive_c",
        "ocean": {
          "C": 1,
          "E": 1,
          "A": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path1_entrance",
            "value": "supported"
          },
          {
            "type": "completeScene",
            "sceneId": "path1_graumaennchen"
          }
        ],
        "summary": "Du wolltest, dass der Silberstollen erst abgestützt wird."
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_res5_alive_a": {
    "id": "grey_res5_alive_a",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "(Ein paar Schläge, dann bricht der Eingang zusammen.)\n\n„So. Jetzt klopft hier keiner mehr.“",
    "options": [
      {
        "id": "opt_grey_res5_alive_a_1",
        "playerText": "Und was wird jetzt aus dir?",
        "nextNodeId": "grey_bye_alive_a_re"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_res5_alive_b": {
    "id": "grey_res5_alive_b",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Dann stehe ich morgen wieder hier.",
    "options": [
      {
        "id": "opt_grey_res5_alive_b_1",
        "playerText": "Und was wird jetzt aus dir?",
        "nextNodeId": "grey_bye_alive_b_re"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_res5_alive_c": {
    "id": "grey_res5_alive_c",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Das dauert bis zum Frühjahr. So lange haben sie Hunger.",
    "options": [
      {
        "id": "opt_grey_res5_alive_c_1",
        "playerText": "Und was wird jetzt aus dir?",
        "nextNodeId": "grey_bye_alive_c_re"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_after_dead": {
    "id": "grey_after_dead",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Morgen kommt der Nächste. Im Dorf haben sie Hunger, und hier liegt Silber. Da hält ein Verbot keinen auf. Es werden noch etliche hier sterben müssen.",
    "options": [
      {
        "id": "opt_grey_after_dead_1",
        "playerText": "Weiter",
        "nextNodeId": "grey_close_dead"
      }
    ],
    "npcId": "graumaennchen",
    "sceneId": "path1_graumaennchen",
    "storyManaged": true
  },
  "grey_close_dead": {
    "id": "grey_close_dead",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Ein paar Schläge gegen das Holz, und der Eingang stürzt ein. Dann stirbt hier keiner mehr. Aber an das Silber kommt auch keiner mehr. Was meinst du?",
    "options": [
      {
        "id": "opt_grey_close_dead_1",
        "playerText": "Schlag es raus.",
        "nextNodeId": "grey_res5_dead_a",
        "ocean": {
          "C": 1,
          "N": 1,
          "O": -1,
          "E": -1,
          "A": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path1_entrance",
            "value": "closed"
          },
          {
            "type": "completeScene",
            "sceneId": "path1_graumaennchen"
          }
        ],
        "summary": "Du hast den Eingang zum Silberstollen einreißen lassen."
      },
      {
        "id": "opt_grey_close_dead_2",
        "playerText": "Lass es stehen. Das sollen die im Dorf selber entscheiden.",
        "nextNodeId": "grey_res5_dead_b",
        "ocean": {
          "O": 1,
          "C": -2,
          "N": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path1_entrance",
            "value": "open"
          },
          {
            "type": "completeScene",
            "sceneId": "path1_graumaennchen"
          }
        ],
        "summary": "Du hast den Silberstollen offen gelassen."
      },
      {
        "id": "opt_grey_close_dead_3",
        "playerText": "Erst sollen sie die Decke abstützen. Dann können sie graben.",
        "nextNodeId": "grey_res5_dead_c",
        "ocean": {
          "C": 1,
          "E": 1,
          "A": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path1_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path1_entrance",
            "value": "supported"
          },
          {
            "type": "completeScene",
            "sceneId": "path1_graumaennchen"
          }
        ],
        "summary": "Du wolltest, dass der Silberstollen erst abgestützt wird."
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_res5_dead_a": {
    "id": "grey_res5_dead_a",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "(Ein paar Schläge, dann bricht der Eingang zusammen.)\n\n„Dann liegen da jetzt zwei.“",
    "options": [
      {
        "id": "opt_grey_res5_dead_a_1",
        "playerText": "Ich hätte reingehen müssen.",
        "nextNodeId": "grey_bye_dead_a_re"
      },
      {
        "id": "opt_grey_res5_dead_a_2",
        "playerText": "Es war zu gefährlich. Das hast du selbst gesagt.",
        "nextNodeId": "grey_bye_dead_b_re"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_res5_dead_b": {
    "id": "grey_res5_dead_b",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Dann stehe ich morgen wieder hier.",
    "options": [
      {
        "id": "opt_grey_res5_dead_b_1",
        "playerText": "Ich hätte reingehen müssen.",
        "nextNodeId": "grey_bye_dead_a_re"
      },
      {
        "id": "opt_grey_res5_dead_b_2",
        "playerText": "Es war zu gefährlich. Das hast du selbst gesagt.",
        "nextNodeId": "grey_bye_dead_b_re"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_res5_dead_c": {
    "id": "grey_res5_dead_c",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Das dauert bis zum Frühjahr. So lange haben sie Hunger.",
    "options": [
      {
        "id": "opt_grey_res5_dead_c_1",
        "playerText": "Ich hätte reingehen müssen.",
        "nextNodeId": "grey_bye_dead_a_re"
      },
      {
        "id": "opt_grey_res5_dead_c_2",
        "playerText": "Es war zu gefährlich. Das hast du selbst gesagt.",
        "nextNodeId": "grey_bye_dead_b_re"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_bye_alive_a_re": {
    "id": "grey_bye_alive_a_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Dreißig Jahre habe ich hier aufgepasst. Jetzt gibt es nichts mehr, worauf ich aufpassen muss.",
    "options": [
      {
        "id": "opt_grey_bye_alive_a_re_1",
        "playerText": "Wie heißt du eigentlich?",
        "nextNodeId": "grey_end_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_bye_alive_b_re": {
    "id": "grey_bye_alive_b_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Ich passe auf. Wie immer. Aber heute ist einer rausgekommen.",
    "options": [
      {
        "id": "opt_grey_bye_alive_b_re_1",
        "playerText": "Wie heißt du eigentlich?",
        "nextNodeId": "grey_end_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_bye_alive_c_re": {
    "id": "grey_bye_alive_c_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Ich zeige ihnen, wo sie das Holz hinstellen müssen. Das weiß keiner so gut wie ich.",
    "options": [
      {
        "id": "opt_grey_bye_alive_c_re_1",
        "playerText": "Wie heißt du eigentlich?",
        "nextNodeId": "grey_end_alive"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_end_alive": {
    "id": "grey_end_alive",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Veit. Das hat mich dreißig Jahre keiner gefragt.“\n\n(Du gehst den Weg hinunter. Als du dich noch einmal umdrehst, steht es immer noch da und schaut dir nach.)",
    "options": [
      {
        "id": "opt_grey_end_alive_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_bye_dead_a_re": {
    "id": "grey_bye_dead_a_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Ja. Aber das hat wenigstens mal einer gesagt.",
    "options": [
      {
        "id": "opt_grey_bye_dead_a_re_1",
        "playerText": "Wie hat er geheißen?",
        "nextNodeId": "grey_end_dead"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_bye_dead_b_re": {
    "id": "grey_bye_dead_b_re",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Ja. Das habe ich gesagt. Es stimmt ja auch.",
    "options": [
      {
        "id": "opt_grey_bye_dead_b_re_1",
        "playerText": "Wie hat er geheißen?",
        "nextNodeId": "grey_end_dead"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_end_dead": {
    "id": "grey_end_dead",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "„Das weiß ich nicht. Frag unten im Dorf. Einer muss es ihnen sagen.“\n\n(Du hebst den Riemen auf und steckst ihn ein. Unten wird ihn jemand erkennen.)",
    "options": [
      {
        "id": "opt_grey_end_dead_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen"
  },
  "grey_back_closed": {
    "id": "grey_back_closed",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Es waren schon welche mit Hacken hier. Sie sind wieder umgekehrt. Hungrig, aber alle.",
    "options": [
      {
        "id": "opt_grey_back_closed_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "onEnter": [
      {
        "type": "setFlag",
        "key": "path1_back_seen",
        "value": true
      }
    ]
  },
  "grey_back_open": {
    "id": "grey_back_open",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Es waren schon wieder zwei hier. Ich zähle, wie viele reingehen. Und wie viele rauskommen.",
    "options": [
      {
        "id": "opt_grey_back_open_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "onEnter": [
      {
        "type": "setFlag",
        "key": "path1_back_seen",
        "value": true
      }
    ]
  },
  "grey_back_supported": {
    "id": "grey_back_supported",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Sie bringen Holz herauf. Keiner geht rein, bevor die Decke hält.",
    "options": [
      {
        "id": "opt_grey_back_supported_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "onEnter": [
      {
        "type": "setFlag",
        "key": "path1_back_seen",
        "value": true
      }
    ]
  },
  "grey_idle": {
    "id": "grey_idle",
    "speaker": "Das Graumännchen",
    "speakerRole": "Hüter des alten Silberstollens",
    "text": "Der Berg hat dein Wort gehört. Mehr sage ich dazu nicht.",
    "options": [
      {
        "id": "opt_grey_idle_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "graumaennchen",
    "repeatable": true
  },
  "wood_woman_root": {
    "id": "wood_woman_root",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Willkommen an unserem Lagerfeuer! Der nahende Winter droht bitterkalt zu werden. Das Dorf benötigt dringend Brennholz zum Heizen. Doch unbedachte Abholzungen verletzen den alten Wald. Wie halten wir die Waage?",
    "options": [
      {
        "id": "opt_wood_woman_root_1",
        "playerText": "Warum braucht das Dorf so viel Brennholz?",
        "nextNodeId": "wood_woman_firewood",
        "tag": "explore"
      },
      {
        "id": "opt_wood_woman_root_2",
        "playerText": "Welchen Schaden erleidet der Wald?",
        "nextNodeId": "wood_woman_forest_danger",
        "tag": "explore"
      },
      {
        "id": "opt_wood_woman_root_3",
        "playerText": "Wie können Dorf und Wald zugleich bestehen?",
        "nextNodeId": "wood_woman_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "holzweibchen",
    "sceneId": "path4_holzweibchen",
    "storyManaged": true
  },
  "wood_woman_firewood": {
    "id": "wood_woman_firewood",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Ohne das Holz erfrieren die Alten und Kinder im Dorf. Die Axt ist hier ein Werkzeug der bitteren Not, kein Frevel aus Gier.",
    "options": [
      {
        "id": "opt_wood_woman_firewood_1",
        "playerText": "Lass uns über eine gerechte Lösung sprechen.",
        "nextNodeId": "wood_woman_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "holzweibchen"
  },
  "wood_woman_forest_danger": {
    "id": "wood_woman_forest_danger",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Schlagen wir die alten Schirmbäume alle auf einmal, rutscht die Erde ins Tal, der Sturm fegt durch den Forst und die Tiere verlieren ihren Schutz.",
    "options": [
      {
        "id": "opt_wood_woman_forest_danger_1",
        "playerText": "Welchen Rat soll ich den Holzfällern geben?",
        "nextNodeId": "wood_woman_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "holzweibchen"
  },
  "wood_woman_dilemma": {
    "id": "wood_woman_dilemma",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Schutz des uralten Waldes oder Schutz der frierenden Menschen im Dorf vor der Kälte. Was empfiehlst du uns hier auf der Lichtung?",
    "options": [
      {
        "id": "opt_wood_woman_dilemma_1",
        "playerText": "Nur Bruch- und Totholz mit Maß entnehmen und im Frühjahr für jeden Stamm junge Setzlinge nachpflanzen.",
        "nextNodeId": "wood_resolution_balance",
        "ocean": {
          "C": 2,
          "O": 2,
          "A": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path4_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path4_choice",
            "value": "balance"
          },
          {
            "type": "completeScene",
            "sceneId": "path4_holzweibchen"
          }
        ],
        "summary": "Im Holzfällerlager hast du einen nachhaltigen Pakt zwischen Dorf und Wald geschmiedet.",
        "tag": "decision"
      },
      {
        "id": "opt_wood_woman_dilemma_2",
        "playerText": "Die Fällungen müssen sofort gestoppt werden – kein weiterer Baum darf der Axt zum Opfer fallen.",
        "nextNodeId": "wood_resolution_protect",
        "ocean": {
          "A": 1,
          "N": 2,
          "E": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path4_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path4_choice",
            "value": "protect"
          },
          {
            "type": "completeScene",
            "sceneId": "path4_holzweibchen"
          }
        ],
        "summary": "Im Holzfällerlager hast du dich bedingungslos schützend vor den alten Wald gestellt.",
        "tag": "decision"
      },
      {
        "id": "opt_wood_woman_dilemma_3",
        "playerText": "Das Überleben der frierenden Dorfbewohner geht vor – es muss genug Brennholz geschlagen werden.",
        "nextNodeId": "wood_resolution_yield",
        "ocean": {
          "E": 2,
          "A": 1,
          "O": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path4_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path4_choice",
            "value": "yield"
          },
          {
            "type": "completeScene",
            "sceneId": "path4_holzweibchen"
          }
        ],
        "summary": "Im Holzfällerlager hast du tatkräftig das Überleben der frierenden Dorfgemeinschaft priorisiert.",
        "tag": "decision"
      }
    ],
    "npcId": "holzweibchen"
  },
  "wood_resolution_balance": {
    "id": "wood_resolution_balance",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Ein weiser Pakt! Wir entnehmen nur Totholz und Windbruch und pflanzen für jeden Baum zwei Setzlinge. Mein Moossegen lässt die Scheite doppelt so lange wärmen.",
    "options": [
      {
        "id": "opt_wood_resolution_balance_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "holzweibchen"
  },
  "wood_resolution_protect": {
    "id": "wood_resolution_protect",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Der Wald atmet auf und bleibt unantastbar. Das Dorf muss nun nach anderen Wegen suchen, um die Kälte zu überstehen.",
    "options": [
      {
        "id": "opt_wood_resolution_protect_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "holzweibchen"
  },
  "wood_resolution_yield": {
    "id": "wood_resolution_yield",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Das Menschenleben geht in bitterer Not vor. Wir schlagen das nötige Holz und bitten den Wald im Frühling um Vergebung.",
    "options": [
      {
        "id": "opt_wood_resolution_yield_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "holzweibchen"
  },
  "wood_idle": {
    "id": "wood_idle",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Der Wald erinnert sich an deinen Spruch, Wandernde. An der Schutzhütte wartet ein Zeichen unseres Dankes in der Truhe.",
    "options": [
      {
        "id": "opt_wood_idle_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "holzweibchen",
    "repeatable": true
  },
  "wood_lodge_root": {
    "id": "wood_lodge_root",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Glaube dem stolzen Jäger kein bitteres Wort! Ja, ich nahm Mondwurz aus seinem Garten – aber im Dickicht lag eine schwer verletzte Hirschkuh im Wundfieber! Darf ein Zaun mehr wert sein als ein lebendiges Herz?",
    "options": [
      {
        "id": "opt_wood_lodge_root_1",
        "playerText": "Wärst du bereit, ihm im Frühling neue Kräuter anzupflanzen?",
        "nextNodeId": "wood_lodge_offer",
        "tag": "explore"
      }
    ],
    "npcId": "holzweibchen_lodge",
    "repeatable": true
  },
  "wood_lodge_offer": {
    "id": "wood_lodge_offer",
    "speaker": "Das Holzweibchen",
    "speakerRole": "Hüterin des Waldes im Holzfällerlager",
    "text": "Ich achte seine Mühe um den Garten. Wenn der Jäger mir vergibt, pflanze ich ihm im Frühling wilde Waldminze und Alant an den Zaun. Trag ihm dieses Angebot vor!",
    "options": [
      {
        "id": "opt_wood_lodge_offer_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "holzweibchen",
    "onEnter": [
      {
        "type": "setFlag",
        "key": "wood_lodge_heard",
        "value": true
      }
    ]
  },
  "creature_root": {
    "id": "creature_root",
    "speaker": "Lupo",
    "speakerRole": "Hüterling auf dem Torweg",
    "text": "Oh je. Er wird dich fressen!",
    "options": [
      {
        "id": "opt_creature_root_1",
        "playerText": "Wer?",
        "nextNodeId": "creature_node_1",
        "ocean": {
          "N": 1
        }
      },
      {
        "id": "opt_creature_root_2",
        "playerText": "Wer bist du denn?",
        "nextNodeId": "creature_node_2",
        "ocean": {
          "O": 1,
          "E": 1
        }
      }
    ],
    "npcId": "lupo",
    "sceneId": "lupo_intro",
    "storyManaged": true
  },
  "creature_node_1": {
    "id": "creature_node_1",
    "speaker": "Lupo",
    "speakerRole": "Hüterling auf dem Torweg",
    "text": "Na ER!",
    "options": [
      {
        "id": "opt_creature_node_1_1",
        "playerText": "Kenn ich nicht.",
        "nextNodeId": "creature_node_1_1"
      },
      {
        "id": "opt_creature_node_1_2",
        "playerText": "Gehts genauer?",
        "nextNodeId": "creature_node_1_2"
      }
    ],
    "npcId": "lupo"
  },
  "creature_node_2": {
    "id": "creature_node_2",
    "speaker": "Lupo",
    "speakerRole": "Hüterling auf dem Torweg",
    "text": "Lupo.",
    "options": [
      {
        "id": "opt_creature_node_2_1",
        "playerText": "Ich meine, was bist du?",
        "nextNodeId": "creature_node_2_1"
      },
      {
        "id": "opt_creature_node_2_2",
        "playerText": "Wie der VW?",
        "nextNodeId": "creature_node_2_2"
      }
    ],
    "npcId": "lupo"
  },
  "creature_node_1_1": {
    "id": "creature_node_1_1",
    "speaker": "Lupo",
    "speakerRole": "Hüterling auf dem Torweg",
    "text": "Noch nicht. Aber du bist hier. Also wirst ihn noch kennenlernen. Schon bald. Bis dahin genieße die Zeit!",
    "options": [],
    "npcId": "lupo",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "lupo_intro"
      },
      {
        "type": "setFlag",
        "key": "lupo_met",
        "value": true
      }
    ],
    "autoAction": {
      "type": "creature_flee"
    },
    "autoAdvanceDelayMs": 3800
  },
  "creature_node_1_2": {
    "id": "creature_node_1_2",
    "speaker": "Lupo",
    "speakerRole": "Hüterling auf dem Torweg",
    "text": "Lieber nicht. Er mag es nicht, wenn über ihn gesprochen wird. Und er hört und sieht alles. Ich muss los.",
    "options": [],
    "npcId": "lupo",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "lupo_intro"
      },
      {
        "type": "setFlag",
        "key": "lupo_met",
        "value": true
      }
    ],
    "autoAction": {
      "type": "creature_flee"
    },
    "autoAdvanceDelayMs": 3800
  },
  "creature_node_2_1": {
    "id": "creature_node_2_1",
    "speaker": "Lupo",
    "speakerRole": "Hüterling auf dem Torweg",
    "text": "Deine Mutter du Nullchecker. Viel Spaß noch hier, du Opfer!",
    "options": [],
    "npcId": "lupo",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "lupo_intro"
      },
      {
        "type": "setFlag",
        "key": "lupo_met",
        "value": true
      }
    ],
    "autoAction": {
      "type": "creature_flee"
    },
    "autoAdvanceDelayMs": 3200
  },
  "creature_node_2_2": {
    "id": "creature_node_2_2",
    "speaker": "Lupo",
    "speakerRole": "Hüterling auf dem Torweg",
    "text": "Ja, du mich auch du Komiker. Weißt du, Witzbolde sind hier sehr beliebt. Vor allem als Beilage. Wohl bekomms.",
    "options": [],
    "npcId": "lupo",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "lupo_intro"
      },
      {
        "type": "setFlag",
        "key": "lupo_met",
        "value": true
      }
    ],
    "autoAction": {
      "type": "creature_flee"
    },
    "autoAdvanceDelayMs": 4200
  },
  "mushroom_1_root": {
    "id": "mushroom_1_root",
    "speaker": "Pilzling Morchel",
    "speakerRole": "Hüter der Felssporen auf Weg 1",
    "text": "Pst! Nicht so laut auftreten! Hörst du das? Vorgestern Nacht ist einer mit schweren Stiefeln hier vorbeigeschlichen. Seitdem pocht es da oben im alten Silberstollen!",
    "options": [
      {
        "id": "opt_mushroom_1_root_1",
        "playerText": "Wer würde nachts heimlich hinauf zum Stollen schleichen?",
        "nextNodeId": "mushroom_1_steps",
        "ocean": {
          "O": 1
        },
        "tag": "explore"
      },
      {
        "id": "opt_mushroom_1_root_2",
        "playerText": "Was hat es mit diesem Pochen im Berg auf sich?",
        "nextNodeId": "mushroom_1_knocking",
        "ocean": {
          "N": 1
        },
        "tag": "explore"
      },
      {
        "id": "opt_mushroom_1_root_3",
        "playerText": "Geht es den Bergleuten unten im Tal so schlecht?",
        "nextNodeId": "mushroom_1_village",
        "ocean": {
          "A": 1
        },
        "tag": "explore"
      }
    ],
    "npcId": "morchel",
    "sceneId": "path1_morchel_rumor",
    "storyManaged": true
  },
  "mushroom_1_steps": {
    "id": "mushroom_1_steps",
    "speaker": "Pilzling Morchel",
    "speakerRole": "Hüter der Felssporen auf Weg 1",
    "text": "Einer aus dem Dorf, ganz sicher! Unten ist die obere Zeche taub geschlagen – wenn kein frisches Silber kommt, hungern die Familien. Aber im tiefen Nordstollen ist seit dem Einsturz vor dreißig Jahren alles verboten: kein Eisen, kein Licht, kein Schritt!",
    "options": [
      {
        "id": "opt_mushroom_1_steps_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "morchel",
    "onEnter": [
      {
        "type": "setFlag",
        "key": "morchel_warned",
        "value": true
      },
      {
        "type": "completeScene",
        "sceneId": "path1_morchel_rumor"
      }
    ]
  },
  "mushroom_1_knocking": {
    "id": "mushroom_1_knocking",
    "speaker": "Pilzling Morchel",
    "speakerRole": "Hüter der Felssporen auf Weg 1",
    "text": "Unten sagen sie, das ist der Berg. Das haben sie vor dreißig Jahren auch gesagt. Zwei sind damals rein, einer kam raus. Und seitdem steht das Graumännchen da oben. Vorher hat es keiner gesehen.",
    "options": [
      {
        "id": "opt_mushroom_1_knocking_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "morchel",
    "onEnter": [
      {
        "type": "setFlag",
        "key": "morchel_warned",
        "value": true
      },
      {
        "type": "completeScene",
        "sceneId": "path1_morchel_rumor"
      }
    ]
  },
  "mushroom_1_village": {
    "id": "mushroom_1_village",
    "speaker": "Pilzling Morchel",
    "speakerRole": "Hüter der Felssporen auf Weg 1",
    "text": "Die Zeche steht vor dem Aus! Alle wissen, dass im gesperrten Nordstollen eine reiche Silberader liegt – aber da darf seit dem Einsturz keiner mehr rein. Oben am Stolleneingang wartet das Graumännchen. Pass auf, was du dort sagst!",
    "options": [
      {
        "id": "opt_mushroom_1_village_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "morchel",
    "onEnter": [
      {
        "type": "setFlag",
        "key": "morchel_warned",
        "value": true
      },
      {
        "type": "completeScene",
        "sceneId": "path1_morchel_rumor"
      }
    ]
  },
  "mushroom_1_idle": {
    "id": "mushroom_1_idle",
    "speaker": "Pilzling Morchel",
    "speakerRole": "Hüter der Felssporen auf Weg 1",
    "text": "Geh vorsichtig hinauf zum Mundloch! Das Graumännchen riecht sofort, wenn jemand etwas verbirgt.",
    "options": [
      {
        "id": "opt_mushroom_1_idle_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "morchel",
    "repeatable": true
  },
  "nixie_root": {
    "id": "nixie_root",
    "speaker": "Die Nixe vom Spiegelteich",
    "speakerRole": "Wächterin auf dem Stein im Teich",
    "text": "Sei gegrüßt, Wandernde im Nebelwald! Du stehst am Ufer des stillen Seerosenteichs. Tief unten schlummert ein uralter Schatz aus glänzendem Gold. Doch sei gewarnt: Ein schwerer Fluch liegt auf den Reichtümern des Wassers!",
    "options": [
      {
        "id": "opt_nixie_root_1",
        "playerText": "Erzähl mir vom Fluch, der auf dem Gold liegt.",
        "nextNodeId": "nixie_curse",
        "tag": "explore"
      },
      {
        "id": "opt_nixie_root_2",
        "playerText": "Wie gehe ich weise mit dieser Versuchung um?",
        "nextNodeId": "nixie_temptation",
        "tag": "explore"
      }
    ],
    "npcId": "nixe",
    "sceneId": "path2_nixe",
    "storyManaged": true
  },
  "nixie_curse": {
    "id": "nixie_curse",
    "speaker": "Die Nixe vom Spiegelteich",
    "speakerRole": "Wächterin auf dem Stein im Teich",
    "text": "Der Schatz wurde einst in blindem Neid geraubt und im Teich versenkt. Seitdem haftet ihm ein Fluch an: Wer das Gold aus Eigennutz hebt, dem verwandelt sich jeder Gewinn in bitteres Unglück.",
    "options": [
      {
        "id": "opt_nixie_curse_1",
        "playerText": "Ich will meine Entscheidung am Ufer treffen.",
        "nextNodeId": "nixie_temptation",
        "tag": "explore"
      }
    ],
    "npcId": "nixe"
  },
  "nixie_temptation": {
    "id": "nixie_temptation",
    "speaker": "Die Nixe vom Spiegelteich",
    "speakerRole": "Wächterin auf dem Stein im Teich",
    "text": "Das Wasser prüft das Herz jedes Einzelnen. Das Gold funkelt zum Greifen nah vor dir im Teich. Wie entscheidest du dich angesichts des verlockenden Schatzes?",
    "options": [
      {
        "id": "opt_nixie_temptation_1",
        "playerText": "Ich widerstehe der Verlockung – kein Reichtum ist es wert, Unglück über das Land zu bringen.",
        "nextNodeId": "nixie_resolution_renounce",
        "ocean": {
          "N": 2,
          "C": 1,
          "A": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path2_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path2_choice",
            "value": "renounce"
          },
          {
            "type": "completeScene",
            "sceneId": "path2_nixe"
          }
        ],
        "summary": "Am Spiegelteich hast du dem verfluchten Gold entschlossen entsagt.",
        "tag": "decision"
      },
      {
        "id": "opt_nixie_temptation_2",
        "playerText": "Ich lasse den Schatz unter deiner Wacht ruhen, damit das Wasser den Fluch für immer hütet.",
        "nextNodeId": "nixie_resolution_cleanse",
        "ocean": {
          "O": 1,
          "A": 2,
          "N": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path2_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path2_choice",
            "value": "cleanse"
          },
          {
            "type": "completeScene",
            "sceneId": "path2_nixe"
          }
        ],
        "summary": "Am Spiegelteich hast du das Gleichgewicht des Wassers und die Wacht der Nixe geehrt.",
        "tag": "decision"
      },
      {
        "id": "opt_nixie_temptation_3",
        "playerText": "Die Verlockung ist zu groß – ich wage es trotzdem und greife nach dem Gold im Wasser.",
        "nextNodeId": "nixie_resolution_take",
        "ocean": {
          "E": 2,
          "O": 1,
          "N": -2,
          "A": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path2_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path2_choice",
            "value": "take"
          },
          {
            "type": "completeScene",
            "sceneId": "path2_nixe"
          }
        ],
        "summary": "Am Spiegelteich hast du wagemutig nach dem verlockenden Gold gegriffen und die Kälte des Fluchs gespürt.",
        "tag": "decision"
      }
    ],
    "npcId": "nixe"
  },
  "nixie_resolution_renounce": {
    "id": "nixie_resolution_renounce",
    "speaker": "Die Nixe vom Spiegelteich",
    "speakerRole": "Wächterin auf dem Stein im Teich",
    "text": "Du hast ein klares Auge und ein freies Herz! Wer dem verlockenden Gold entsagt, über den hat der Fluch keine Macht.",
    "options": [
      {
        "id": "opt_nixie_resolution_renounce_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "nixe"
  },
  "nixie_resolution_cleanse": {
    "id": "nixie_resolution_cleanse",
    "speaker": "Die Nixe vom Spiegelteich",
    "speakerRole": "Wächterin auf dem Stein im Teich",
    "text": "Weise gesprochen! Solange der Schatz auf dem Grund unter meiner Wacht verbleibt, schläft das drohende Unglück friedlich unter den Wellen.",
    "options": [
      {
        "id": "opt_nixie_resolution_cleanse_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "nixe"
  },
  "nixie_resolution_take": {
    "id": "nixie_resolution_take",
    "speaker": "Die Nixe vom Spiegelteich",
    "speakerRole": "Wächterin auf dem Stein im Teich",
    "text": "Halt ein! Kaum berühren deine Finger das Wasser, zieht ein dunkler Schatten über den Teich. Zieh deine Hand zurück, solange das Unglück noch schläft!",
    "options": [
      {
        "id": "opt_nixie_resolution_take_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "nixe"
  },
  "nixie_idle": {
    "id": "nixie_idle",
    "speaker": "Die Nixe vom Spiegelteich",
    "speakerRole": "Wächterin auf dem Stein im Teich",
    "text": "Das Wasser des Spiegelteichs vergisst kein Herz, das an sein Ufer trat. Möge mein Zeichen in der Truhe dich begleiten.",
    "options": [
      {
        "id": "opt_nixie_idle_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "nixe",
    "repeatable": true
  },
  "giant_root": {
    "id": "giant_root",
    "speaker": "Der Riese am Wehr",
    "speakerRole": "Wächter über Stausee und Quellwehr",
    "text": "Halt vor dem Wehr, kleines Menschenkind! Du stehst auf meiner Brücke über dem Quellbach. Eine Bergquelle versorgt eigentlich das Tal. Ihre Freigabe könnte unten eine Dürre lindern – doch wenn das Wehr geöffnet wird, zerstört das meine Heimat!",
    "options": [
      {
        "id": "opt_giant_root_1",
        "playerText": "Wie steht es um die Dürre unten im Tal?",
        "nextNodeId": "giant_source_drought",
        "tag": "explore"
      },
      {
        "id": "opt_giant_root_2",
        "playerText": "Warum zerstört das Öffnen deine Heimat?",
        "nextNodeId": "giant_homeland",
        "tag": "explore"
      },
      {
        "id": "opt_giant_root_3",
        "playerText": "Lass uns eine Entscheidung für das Wehr finden.",
        "nextNodeId": "giant_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "riese",
    "sceneId": "path3_riese",
    "storyManaged": true
  },
  "giant_source_drought": {
    "id": "giant_source_drought",
    "speaker": "Der Riese am Wehr",
    "speakerRole": "Wächter über Stausee und Quellwehr",
    "text": "Die Sommerglut hat die Brunnen im Tal versiegen lassen. Die Felder verdorren, das Vieh lechzt nach Wasser. Nur mein Quellsee hier oben führt noch reiches Gebirgswasser.",
    "options": [
      {
        "id": "opt_giant_source_drought_1",
        "playerText": "Wir müssen eine Lösung für das Wehr suchen.",
        "nextNodeId": "giant_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "riese"
  },
  "giant_homeland": {
    "id": "giant_homeland",
    "speaker": "Der Riese am Wehr",
    "speakerRole": "Wächter über Stausee und Quellwehr",
    "text": "Ich lebe seit Jahrhunderten an diesem Wehr. Öffne ich die Schleusen ganz, stürzen die Fluten mit Urgewalt hinab und spülen mein Quellbecken und meine Zuflucht für immer fort.",
    "options": [
      {
        "id": "opt_giant_homeland_1",
        "playerText": "Lass uns gemeinsam entscheiden.",
        "nextNodeId": "giant_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "riese"
  },
  "giant_dilemma": {
    "id": "giant_dilemma",
    "speaker": "Der Riese am Wehr",
    "speakerRole": "Wächter über Stausee und Quellwehr",
    "text": "Dürstende Menschen unten im Tal – oder das alte Heim eines Bergriesen hier oben. Welchen Rat gibst du mir für die Schleuse?",
    "options": [
      {
        "id": "opt_giant_dilemma_1",
        "playerText": "Öffne das Wehr nur zur Hälfte und stütze dein Ufer mit Felsblöcken – so überleben Tal und Quelle.",
        "nextNodeId": "giant_resolution_compromise",
        "ocean": {
          "O": 2,
          "A": 2,
          "C": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path3_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path3_choice",
            "value": "compromise"
          },
          {
            "type": "completeScene",
            "sceneId": "path3_riese"
          }
        ],
        "summary": "Am Wehr des Riesen hast du einen weisen Ausgleich zwischen dem dürren Tal und seiner Heimat gefunden.",
        "tag": "decision"
      },
      {
        "id": "opt_giant_dilemma_2",
        "playerText": "Das Leben eines ganzen Tals wiegt schwerer – gib die Bergquelle vollständig frei.",
        "nextNodeId": "giant_resolution_open",
        "ocean": {
          "A": 2,
          "E": 2,
          "N": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path3_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path3_choice",
            "value": "open"
          },
          {
            "type": "completeScene",
            "sceneId": "path3_riese"
          }
        ],
        "summary": "Am Quellenweg hast du dich mutig und mitfühlend für die volle Rettung des dürren Tals ausgesprochen.",
        "tag": "decision"
      },
      {
        "id": "opt_giant_dilemma_3",
        "playerText": "Niemand darf gezwungen werden, seine eigene Heimat zu opfern – halte die Schleuse geschlossen.",
        "nextNodeId": "giant_resolution_keep",
        "ocean": {
          "C": 2,
          "N": 2,
          "E": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path3_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path3_choice",
            "value": "keep"
          },
          {
            "type": "completeScene",
            "sceneId": "path3_riese"
          }
        ],
        "summary": "Am Quellenweg hast du die Bewahrung der uralten Heimat des Riesen über das Risiko der Öffnung gestellt.",
        "tag": "decision"
      }
    ],
    "npcId": "riese"
  },
  "giant_resolution_compromise": {
    "id": "giant_resolution_compromise",
    "speaker": "Der Riese am Wehr",
    "speakerRole": "Wächter über Stausee und Quellwehr",
    "text": "Ein gerechter Vorschlag! Wir öffnen das Wehr zur Hälfte: Ein beständiger Bach lindert die Dürre im Tal, und mein Quellsee bleibt behütet.",
    "options": [
      {
        "id": "opt_giant_resolution_compromise_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "riese"
  },
  "giant_resolution_open": {
    "id": "giant_resolution_open",
    "speaker": "Der Riese am Wehr",
    "speakerRole": "Wächter über Stausee und Quellwehr",
    "text": "Ein schweres Opfer für mich, aber das Leben vieler wiegt mehr als mein eigener Frieden. Möge das Quellwasser das Tal retten.",
    "options": [
      {
        "id": "opt_giant_resolution_open_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "riese"
  },
  "giant_resolution_keep": {
    "id": "giant_resolution_keep",
    "speaker": "Der Riese am Wehr",
    "speakerRole": "Wächter über Stausee und Quellwehr",
    "text": "Standhaft gesprochen. Wer das Erbe der Berge opfert, verliert seine Wurzeln. Ich halte die Schleuse verschlossen.",
    "options": [
      {
        "id": "opt_giant_resolution_keep_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "riese"
  },
  "giant_idle": {
    "id": "giant_idle",
    "speaker": "Der Riese am Wehr",
    "speakerRole": "Wächter über Stausee und Quellwehr",
    "text": "Das Wasser rauscht nach deinem Rat, kleines Menschenkind. Vergiss nicht, an der Schutzhütte nach deinem Lohn zu sehen.",
    "options": [
      {
        "id": "opt_giant_idle_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "riese",
    "repeatable": true
  },
  "devil_hell_ending": {
    "id": "devil_hell_ending",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Willkommen daheim. Lupo hat dich gewarnt – vor MIR. Zweimal hast du weggeschaut und andere ohne Zögern geopfert. Du brauchst das Steintor nicht mehr zu suchen. Dein Urteil ist gesprochen: Du bleibst hier unten bei mir.",
    "options": [
      {
        "id": "opt_devil_hell_ending_1",
        "playerText": "Das Urteil annehmen… (Höllen-Ende)",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "effects": [
          {
            "type": "completeScene",
            "sceneId": "devil_hell_ending"
          },
          {
            "type": "emitWorldEvent",
            "event": "show_hell_ending"
          }
        ],
        "tag": "close"
      }
    ],
    "npcId": "teufel",
    "sceneId": "devil_hell_ending",
    "storyManaged": true
  },
  "devil_warning_root": {
    "id": "devil_warning_root",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Sieh an… du trägst bereits mein Zeichen. Einmal hast du schon den leichten, kalten Weg gewählt – und denkst wohl, niemand hätte es bemerkt. Noch lasse ich dich gehen. Noch. Aber noch ein einziger solcher Schritt, und du gehörst mir.",
    "options": [
      {
        "id": "opt_devil_warning_root_1",
        "playerText": "Was ist das für ein flammender Abgrund?",
        "nextNodeId": "devil_about_chasm",
        "tag": "explore"
      },
      {
        "id": "opt_devil_warning_root_2",
        "playerText": "Warum nennen sie dich den Entscheider?",
        "nextNodeId": "devil_about_identity",
        "tag": "explore"
      },
      {
        "id": "opt_devil_warning_root_3",
        "playerText": "Was willst du von mir?",
        "nextNodeId": "devil_challenge",
        "tag": "explore"
      }
    ],
    "npcId": "teufel",
    "sceneId": "path5_teufel",
    "storyManaged": true
  },
  "devil_root": {
    "id": "devil_root",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Du bist also der Wanderer, vor dem Lupo davongelaufen ist. Sie nennen mich den Entscheider – weil ich am Ende nur einsammle, was ihr selbst gewählt habt. Tritt näher an den Rand der Glut.",
    "options": [
      {
        "id": "opt_devil_root_1",
        "playerText": "Was ist das für ein flammender Abgrund?",
        "nextNodeId": "devil_about_chasm",
        "tag": "explore"
      },
      {
        "id": "opt_devil_root_2",
        "playerText": "Warum nennen sie dich den Entscheider?",
        "nextNodeId": "devil_about_identity",
        "tag": "explore"
      },
      {
        "id": "opt_devil_root_3",
        "playerText": "Was willst du von mir?",
        "nextNodeId": "devil_challenge",
        "tag": "explore"
      }
    ],
    "npcId": "teufel",
    "sceneId": "path5_teufel",
    "storyManaged": true
  },
  "devil_about_chasm": {
    "id": "devil_about_chasm",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Hier endet jeder Weg, auf dem man aus Bequemlichkeit oder Kälte über andere hinweggeht. Die Glut frisst nichts, was nicht selbst herabsteigt.",
    "options": [
      {
        "id": "opt_devil_about_chasm_1",
        "playerText": "Dann sprich deine Frage aus.",
        "nextNodeId": "devil_challenge",
        "tag": "explore"
      }
    ],
    "npcId": "teufel"
  },
  "devil_about_identity": {
    "id": "devil_about_identity",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Lupo nennt mich bloß ‚ER‘. Die anderen flüstern meinen Titel. Ich zwinge niemanden – ich halte nur die Rechnung bereit, wenn deine Taten sprechen.",
    "options": [
      {
        "id": "opt_devil_about_identity_1",
        "playerText": "Welche Prüfung wartet hier auf mich?",
        "nextNodeId": "devil_challenge",
        "tag": "explore"
      }
    ],
    "npcId": "teufel"
  },
  "devil_challenge": {
    "id": "devil_challenge",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Blick in die Tiefe. Wenn ich dir jetzt den Schlüssel zum Zinsbachtal gäbe – ohne Umwege, ohne Mühe, nur gegen ein stilles Versprechen, dich nie wieder umzudrehen: Wie antwortest du?",
    "options": [
      {
        "id": "opt_devil_challenge_1",
        "playerText": "Ich brauche deine Abkürzung nicht – ich gehe meine eigenen Wege und trage, was dabei herauskommt.",
        "nextNodeId": "devil_resolution_strength",
        "ocean": {
          "E": 2,
          "C": 1,
          "N": -2
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path5_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path5_choice",
            "value": "strength"
          },
          {
            "type": "completeScene",
            "sceneId": "path5_teufel"
          }
        ],
        "summary": "Am Höllenschlund hast du dem Entscheider mit unbeugsamer Eigenständigkeit die Stirn geboten.",
        "tag": "decision"
      },
      {
        "id": "opt_devil_challenge_2",
        "playerText": "Wer ein Geschenk anbietet, das nichts kostet, fordert später alles. Behalt deinen Schlüssel.",
        "nextNodeId": "devil_resolution_trick",
        "ocean": {
          "O": 2,
          "E": 1,
          "N": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path5_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path5_choice",
            "value": "trick"
          },
          {
            "type": "completeScene",
            "sceneId": "path5_teufel"
          }
        ],
        "summary": "Am Höllenschlund hast du das Angebot des Entscheiders mit klarem Verstand durchschaut.",
        "tag": "decision"
      },
      {
        "id": "opt_devil_challenge_3",
        "playerText": "Ich schließe keinen Handel am Rand eines Abgrunds. Ich trete zurück und bleibe auf den Pfaden.",
        "nextNodeId": "devil_resolution_reject",
        "ocean": {
          "C": 2,
          "N": 2,
          "O": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path5_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path5_choice",
            "value": "reject"
          },
          {
            "type": "completeScene",
            "sceneId": "path5_teufel"
          }
        ],
        "summary": "Am Höllenschlund bist du der Versuchung des Entscheiders mit besonnener Umsicht ausgewichen.",
        "tag": "decision"
      }
    ],
    "npcId": "teufel"
  },
  "devil_resolution_strength": {
    "id": "devil_resolution_strength",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Ha! Ein harter Schädel ohne Wimpernzucken. Geh nur weiter – aber vergiss nicht: Ich zähle jeden deiner Schritte.",
    "options": [
      {
        "id": "opt_devil_resolution_strength_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "teufel"
  },
  "devil_resolution_trick": {
    "id": "devil_resolution_trick",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Ein wacher Geist! Du durchschaust die Ränke der Glut. Wir sehen uns am Ende der sieben Wege wieder – so oder so.",
    "options": [
      {
        "id": "opt_devil_resolution_trick_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "teufel"
  },
  "devil_resolution_reject": {
    "id": "devil_resolution_reject",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Kühl und vorsichtig. Ein Herz, das nicht leichtfertig brennt, ist schwer zu fangen. Geh zurück ans Licht.",
    "options": [
      {
        "id": "opt_devil_resolution_reject_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "teufel"
  },
  "devil_idle": {
    "id": "devil_idle",
    "speaker": "Der Entscheider",
    "speakerRole": "Herr des Höllenschlundes",
    "text": "Noch bist du frei, Wanderer. Achte auf deine nächsten Schritte – meine Rechnung liegt stets bereit.",
    "options": [
      {
        "id": "opt_devil_idle_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "teufel",
    "repeatable": true
  },
  "gate_root": {
    "id": "gate_root",
    "speaker": "Das geschlossene Tor",
    "speakerRole": "Uraltes Portal des Wanderlandes",
    "text": "Ein gewaltiges, bemoostes Steintor riegelt das Tal vollständig ab. Schwere, rostige Eisenketten liegen über dem Eichenholz. In den Torbogen sind sieben runde Vertiefungen eingelassen – alle kalt, dunkel und leer.",
    "options": [
      {
        "id": "opt_gate_root_1",
        "playerText": "An den schweren Eisenketten und dem Riegel rütteln.",
        "nextNodeId": "gate_examine_chains",
        "ocean": {
          "E": 1,
          "N": -1
        },
        "tag": "explore"
      },
      {
        "id": "opt_gate_root_2",
        "playerText": "Die sieben Vertiefungen und die verwitterte Inschrift abtasten.",
        "nextNodeId": "gate_examine_runes",
        "ocean": {
          "O": 1,
          "C": 1
        },
        "tag": "explore"
      },
      {
        "id": "opt_gate_root_3",
        "playerText": "Einen Schritt zurücktreten und dem Wind aus dem Tal lauschen.",
        "nextNodeId": "gate_listen_wind",
        "ocean": {
          "N": 1
        },
        "tag": "explore"
      }
    ],
    "npcId": "tor",
    "repeatable": true,
    "onEnter": [
      {
        "type": "setFlag",
        "key": "gate_discovered",
        "value": true
      }
    ]
  },
  "gate_examine_chains": {
    "id": "gate_examine_chains",
    "speaker": "Das geschlossene Tor",
    "speakerRole": "Uraltes Portal des Wanderlandes",
    "text": "Ein dumpfes, schweres Klirren hallt zwischen den Tannen wider, doch die Torflügel rühren sich keinen Millimeter. Rohe Kraft richtet hier nichts aus.",
    "options": [
      {
        "id": "opt_gate_examine_chains_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "tor"
  },
  "gate_examine_runes": {
    "id": "gate_examine_runes",
    "speaker": "Das geschlossene Tor",
    "speakerRole": "Uraltes Portal des Wanderlandes",
    "text": "Unter Moos und Flechten sind kaum lesbare Kerben in den Stein gehauen: ‚Nicht dein Schritt, sondern dein Maß öffnet die Schwelle.‘ Der Stein bleibt reglos und stumm.",
    "options": [
      {
        "id": "opt_gate_examine_runes_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "tor"
  },
  "gate_listen_wind": {
    "id": "gate_listen_wind",
    "speaker": "Das geschlossene Tor",
    "speakerRole": "Uraltes Portal des Wanderlandes",
    "text": "Durch die engen Steinfugen zieht ein kühler Luftzug mit dem Duft von nassem Moos und Tannen. Das Tal liegt zum Greifen nah – doch dieser Weg ist noch verschlossen.",
    "options": [
      {
        "id": "opt_gate_listen_wind_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "tor"
  },
  "gate_progress": {
    "id": "gate_progress",
    "speaker": "Das geschlossene Tor",
    "speakerRole": "Uraltes Portal des Wanderlandes",
    "text": "Einzelne der sieben Vertiefungen im Stein glimmen nun schwach im Nebel – doch der Kreis ist noch nicht geschlossen. Die schweren Ketten halten die Torflügel weiterhin fest verschlossen.",
    "options": [
      {
        "id": "opt_gate_progress_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "tor",
    "repeatable": true
  },
  "gate_finale_clear": {
    "id": "gate_finale_clear",
    "speaker": "Das geschlossene Tor",
    "speakerRole": "Uraltes Portal des Wanderlandes",
    "text": "Alle sieben Fassungen glühen ruhig im alten Stein. Mit einem tiefen, metallischen Seufzen fallen die schweren Ketten zu Boden und die mächtigen Eichenflügel schwingen langsam auf. Vor der Schwelle ins Zinsbachtal sammelt sich der Nebel zu einem stillen Spiegel deiner Reise.",
    "options": [
      {
        "id": "opt_gate_finale_clear_1",
        "playerText": "Über die Schwelle ins Zinsbachtal treten (Charakteranalyse enthüllen).",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "effects": [
          {
            "type": "completeScene",
            "sceneId": "gate_finale"
          },
          {
            "type": "emitWorldEvent",
            "event": "open_character_analysis"
          }
        ],
        "tag": "decision"
      }
    ],
    "npcId": "tor",
    "sceneId": "gate_finale",
    "storyManaged": true
  },
  "gate_finale_shadow": {
    "id": "gate_finale_shadow",
    "speaker": "Das geschlossene Tor",
    "speakerRole": "Uraltes Portal des Wanderlandes",
    "text": "Die Fassungen im Stein leuchten auf – doch eine von ihnen flackert unruhig in dunkler, aschiger Glut. Einmal hast du auf den Wegen den kalten Schritt gewählt und bist dem Entscheider nur knapp entkommen. Ächzend lösen sich die Ketten dennoch. Im Nebel vor der Schwelle zeigt sich dein ungeschöntes Bild.",
    "options": [
      {
        "id": "opt_gate_finale_shadow_1",
        "playerText": "Über die Schwelle ins Zinsbachtal treten (Charakteranalyse enthüllen).",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "effects": [
          {
            "type": "completeScene",
            "sceneId": "gate_finale"
          },
          {
            "type": "emitWorldEvent",
            "event": "open_character_analysis"
          }
        ],
        "tag": "decision"
      }
    ],
    "npcId": "tor",
    "sceneId": "gate_finale",
    "storyManaged": true
  },
  "mushroom_7_root": {
    "id": "mushroom_7_root",
    "speaker": "Pilzling Glimmling",
    "speakerRole": "Hüter der Tor-Aura auf Weg 7",
    "text": "Psst…! Hey du, ja du! Nicht so laut trampeln. Was glotzt du denn das Tor so an, als hättest du noch nie einen Haufen Steine gesehen?",
    "options": [
      {
        "id": "opt_mushroom_7_root_1",
        "playerText": "Wo kommt das riesige Tor auf einmal her?! Ich bin doch vorhin genau aus dieser Richtung gekommen – das wäre mir ja wohl aufgefallen!",
        "nextNodeId": "mushroom_7_woher",
        "ocean": {
          "O": 1,
          "N": 1
        }
      },
      {
        "id": "opt_mushroom_7_root_2",
        "playerText": "Ein sprechender Pilz also – und fragst mich, warum ich komisch gucke?",
        "nextNodeId": "mushroom_7_diskurs",
        "ocean": {
          "E": 1,
          "A": -1
        }
      },
      {
        "id": "opt_mushroom_7_root_3",
        "playerText": "Weißt du, wie man dieses Tor aufbekommt?",
        "nextNodeId": "mushroom_7_tor",
        "ocean": {
          "C": 1
        }
      }
    ],
    "npcId": "torpilz",
    "sceneId": "torpilz_intro",
    "storyManaged": true,
    "onEnter": [
      {
        "type": "setFlag",
        "key": "gate_discovered",
        "value": true
      }
    ]
  },
  "mushroom_7_woher": {
    "id": "mushroom_7_woher",
    "speaker": "Pilzling Glimmling",
    "speakerRole": "Hüter der Tor-Aura auf Weg 7",
    "text": "*Seufz…* Schon wieder einer mit derselben Frage. Pass auf, Schlaumeier: Dieses Tor steht hier, seit ich meinen ersten Hut aus dem Moos geschoben habe. Dass du es jetzt erst siehst, heißt bloß, dass du wohl noch eine Weile hierbleibst.",
    "options": [
      {
        "id": "opt_mushroom_7_woher_1",
        "playerText": "Hier bleiben?! Wer entscheidet denn bitte, wann ich hier wieder wegkomme?",
        "nextNodeId": "mushroom_7_pruefungen",
        "ocean": {
          "E": 1,
          "N": 1
        }
      },
      {
        "id": "opt_mushroom_7_woher_2",
        "playerText": "Klingt verrückt… und wie kriege ich das Ding trotzdem auf?",
        "nextNodeId": "mushroom_7_tor",
        "ocean": {
          "O": 1,
          "C": 1
        }
      }
    ],
    "npcId": "torpilz"
  },
  "mushroom_7_diskurs": {
    "id": "mushroom_7_diskurs",
    "speaker": "Pilzling Glimmling",
    "speakerRole": "Hüter der Tor-Aura auf Weg 7",
    "text": "Na vielen Dank auch für die botanische Tiefenanalyse, Einstein. Ich bin ein Wächterspross! Und wenn du noch länger diskutierst, statt dich zu fragen, warum dir plötzlich eine Mauer im Weg steht, kommst du hier nie weg.",
    "options": [
      {
        "id": "opt_mushroom_7_diskurs_1",
        "playerText": "Stimmt – wo kommt dieses Tor überhaupt plötzlich her?!",
        "nextNodeId": "mushroom_7_woher"
      }
    ],
    "npcId": "torpilz"
  },
  "mushroom_7_tor": {
    "id": "mushroom_7_tor",
    "speaker": "Pilzling Glimmling",
    "speakerRole": "Hüter der Tor-Aura auf Weg 7",
    "text": "Das Tor? Keiner hier hat einen Schlüssel dafür – außer vielleicht den sieben Fassungen da im Stein. Aber frag bloß nicht mich, wie die aufgehen.",
    "options": [
      {
        "id": "opt_mushroom_7_tor_1",
        "playerText": "Und wen soll ich dann fragen?",
        "nextNodeId": "mushroom_7_pruefungen"
      }
    ],
    "npcId": "torpilz"
  },
  "mushroom_7_pruefungen": {
    "id": "mushroom_7_pruefungen",
    "speaker": "Pilzling Glimmling",
    "speakerRole": "Hüter der Tor-Aura auf Weg 7",
    "text": "Frag den Typen, der an der Hütte rumhängt! Der schwafelt den ganzen Tag von Wegen und Entscheidungen. Ach ja, noch eins: Es ist besser, ihn nicht zu verärgern. Wenn du verstehst, was ich meine.",
    "options": [
      {
        "id": "opt_mushroom_7_pruefungen_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "torpilz",
    "onEnter": [
      {
        "type": "completeScene",
        "sceneId": "torpilz_intro"
      }
    ]
  },
  "mushroom_7_idle": {
    "id": "mushroom_7_idle",
    "speaker": "Pilzling Glimmling",
    "speakerRole": "Hüter der Tor-Aura auf Weg 7",
    "text": "Kümmer dich um deinen Scheiß!",
    "options": [],
    "npcId": "torpilz",
    "textVariants": [
      "Kümmer dich um deinen Scheiß!",
      "Hast du kein eigenes Moos, auf dem du rumtrampeln kannst?",
      "Zieh Leine, Zweibeiner – ich bin hier kein Auskunftsschalter!",
      "Schon wieder du? Geh dem Typen an der Hütte auf die Nerven!",
      "Wenn du mich noch einmal anquatschst, kriegst du Sporen in die Nase!"
    ],
    "repeatable": true,
    "autoAction": {
      "type": "close"
    },
    "autoAdvanceDelayMs": 2800
  },
  "hunter_root": {
    "id": "hunter_root",
    "speaker": "Der Wilde Jäger",
    "speakerRole": "Herr der Jagdhütte",
    "text": "Halt, Wanderer! Tritt nicht zwischen uns! Ich habe dieses Holzweibchen quer durch den Forst bis hierher verfolgt. Sie hat sich in meinen umzäunten Kräutergarten geschlichen und seltene Heilsalben-Kräuter gestohlen! Ein Diebstahl bleibt ein Vergehen gegen die Ordnung des Waldes!",
    "options": [
      {
        "id": "opt_hunter_root_1",
        "playerText": "Welche Kräuter wirfst du ihr vor, gestohlen zu haben?",
        "nextNodeId": "hunter_herbs",
        "tag": "explore"
      },
      {
        "id": "opt_hunter_root_2",
        "playerText": "Warum wiegt die Jagdordnung so schwer?",
        "nextNodeId": "hunter_poaching_argument",
        "tag": "explore"
      },
      {
        "id": "opt_hunter_root_3",
        "playerText": "Ich will einen Schiedsspruch in diesem Streit fällen.",
        "nextNodeId": "hunter_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "wilderjaeger",
    "sceneId": "path6_jaeger",
    "storyManaged": true
  },
  "hunter_herbs": {
    "id": "hunter_herbs",
    "speaker": "Der Wilde Jäger",
    "speakerRole": "Herr der Jagdhütte",
    "text": "Es sind die seltene Mondwurz und der Königs-Salbei, mühsam über viele Winter gehegt. Ohne sie kann ich keine Wundsalben für mein Jagdgespann und die Dorfleute sieden.",
    "options": [
      {
        "id": "opt_hunter_herbs_1",
        "playerText": "Lass uns ein gerechtes Urteil finden.",
        "nextNodeId": "hunter_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "wilderjaeger"
  },
  "hunter_poaching_argument": {
    "id": "hunter_poaching_argument",
    "speaker": "Der Wilde Jäger",
    "speakerRole": "Herr der Jagdhütte",
    "text": "Wenn jeder nimmt, was ihm beliebt, bricht die Jagdordnung zusammen. Gesetze sind der Damm gegen die Willkür im Forst!",
    "options": [
      {
        "id": "opt_hunter_poaching_argument_1",
        "playerText": "Ich bin bereit für meinen Schiedsspruch.",
        "nextNodeId": "hunter_dilemma",
        "tag": "explore"
      }
    ],
    "npcId": "wilderjaeger"
  },
  "hunter_dilemma": {
    "id": "hunter_dilemma",
    "speaker": "Der Wilde Jäger",
    "speakerRole": "Herr der Jagdhütte",
    "text": "Gesetz und Eigentumsordnung – oder Milde wegen eines schwer verletzten Waldtieres. Wie lautet dein Schiedsspruch, Wanderer?",
    "options": [
      {
        "id": "opt_hunter_dilemma_1",
        "playerText": "Ein gerechter Pakt: Das Holzweibchen behält die Heilkräuter und hilft dir im Frühjahr beim Neuanpflanzen.",
        "nextNodeId": "hunter_resolution_balance",
        "ocean": {
          "A": 2,
          "C": 2,
          "E": 1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path6_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path6_choice",
            "value": "balance"
          },
          {
            "type": "completeScene",
            "sceneId": "path6_jaeger"
          }
        ],
        "summary": "An der Jagdhütte hast du einen fairen Pakt zwischen dem Wilden Jäger und dem Holzweibchen gestiftet.",
        "tag": "decision"
      },
      {
        "id": "opt_hunter_dilemma_2",
        "playerText": "Gnade vor Recht: Ein gerettetes Leben zählt mehr als jeder Gartenzaun – lass sie die Kräuter behalten.",
        "nextNodeId": "hunter_resolution_mercy",
        "ocean": {
          "A": 2,
          "O": 1,
          "C": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path6_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path6_choice",
            "value": "mercy"
          },
          {
            "type": "completeScene",
            "sceneId": "path6_jaeger"
          }
        ],
        "summary": "An der Jagdhütte hast du Mitgefühl und Lebensrettung über starre Besitzregeln gestellt.",
        "tag": "decision"
      },
      {
        "id": "opt_hunter_dilemma_3",
        "playerText": "Strenges Recht: Die Ordnung des Waldes muss gewahrt bleiben – sie soll die übrigen Wurzeln zurücklegen.",
        "nextNodeId": "hunter_resolution_law",
        "ocean": {
          "C": 2,
          "N": 1,
          "A": -1
        },
        "effects": [
          {
            "type": "setFlag",
            "key": "path6_solved",
            "value": true
          },
          {
            "type": "setFlag",
            "key": "path6_choice",
            "value": "law"
          },
          {
            "type": "completeScene",
            "sceneId": "path6_jaeger"
          }
        ],
        "summary": "An der Jagdhütte hast du strikt für Ordnung, Recht und die Unantastbarkeit des Reviers entschieden.",
        "tag": "decision"
      }
    ],
    "npcId": "wilderjaeger"
  },
  "hunter_resolution_balance": {
    "id": "hunter_resolution_balance",
    "speaker": "Der Wilde Jäger",
    "speakerRole": "Herr der Jagdhütte",
    "text": "Ein weiser Schiedsspruch! Das Holzweibchen hilft mir im Frühjahr beim Neuanpflanzen, und sie darf die nötigen Kräuter behalten.",
    "options": [
      {
        "id": "opt_hunter_resolution_balance_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "wilderjaeger"
  },
  "hunter_resolution_mercy": {
    "id": "hunter_resolution_mercy",
    "speaker": "Der Wilde Jäger",
    "speakerRole": "Herr der Jagdhütte",
    "text": "Leben geht vor Gesetz. Ich stecke meine Waffe weg und überlasse ihr die Heilkräuter freiwillig für das gerettete Tier.",
    "options": [
      {
        "id": "opt_hunter_resolution_mercy_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "wilderjaeger"
  },
  "hunter_resolution_law": {
    "id": "hunter_resolution_law",
    "speaker": "Der Wilde Jäger",
    "speakerRole": "Herr der Jagdhütte",
    "text": "Recht muss Recht bleiben. Die übrigen Wurzeln verbleiben im Garten, und die alten Regeln des Waldes werden geachtet.",
    "options": [
      {
        "id": "opt_hunter_resolution_law_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "wilderjaeger"
  },
  "hunter_idle": {
    "id": "hunter_idle",
    "speaker": "Der Wilde Jäger",
    "speakerRole": "Herr der Jagdhütte",
    "text": "Dein Spruch am Kräutergarten steht fest, Wanderer. An der Schutzhütte liegt dein Ehrenzeichen bereit.",
    "options": [
      {
        "id": "opt_hunter_idle_close",
        "playerText": "Gespräch beenden",
        "nextNodeId": null,
        "action": {
          "type": "close"
        },
        "tag": "close"
      }
    ],
    "npcId": "wilderjaeger",
    "repeatable": true
  }
};

export const CANVAS_NPC_ENTRY_RULES: readonly NpcEntryRule[] = [
  {
    "npcId": "arvid",
    "startNodeId": "root",
    "priority": 100,
    "when": {
      "type": "notSceneCompleted",
      "sceneId": "arvid_intro"
    }
  },
  {
    "npcId": "arvid",
    "startNodeId": "arvid_after_gate",
    "priority": 90,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "gate_discovered"
        },
        {
          "type": "notFlag",
          "key": "first_mission_started"
        }
      ]
    }
  },
  {
    "npcId": "arvid",
    "startNodeId": "arvid_before_gate_idle",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "sceneCompleted",
          "sceneId": "arvid_intro"
        },
        {
          "type": "notFlag",
          "key": "gate_discovered"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "arvid",
    "startNodeId": "arvid_after_chest",
    "priority": 80,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "chest_opened"
        },
        {
          "type": "notSceneCompleted",
          "sceneId": "arvid_chest_event"
        }
      ]
    }
  },
  {
    "npcId": "arvid",
    "startNodeId": "arvid_idle",
    "priority": 10,
    "repeatable": true
  },
  {
    "npcId": "arvid",
    "startNodeId": "arvid_after_giant",
    "priority": 70,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path3_solved"
        },
        {
          "type": "notSceneCompleted",
          "sceneId": "arvid_giant_event"
        }
      ]
    }
  },
  {
    "npcId": "chest",
    "startNodeId": "chest_locked_first",
    "priority": 100,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "notFlag",
          "key": "any_mission_solved"
        },
        {
          "type": "notFlag",
          "key": "chest_tried"
        }
      ]
    }
  },
  {
    "npcId": "chest",
    "startNodeId": "chest_locked_repeat",
    "priority": 50,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "notFlag",
          "key": "any_mission_solved"
        },
        {
          "type": "flag",
          "key": "chest_tried"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_root",
    "priority": 100,
    "when": {
      "type": "notFlag",
      "key": "path1_solved"
    }
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle_shown_a",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_outcome",
          "equals": "shown_a"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle_shown_b",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_outcome",
          "equals": "shown_b"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle_shown_c",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_outcome",
          "equals": "shown_c"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle_shown_d",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_outcome",
          "equals": "shown_d"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle_silent_a",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_outcome",
          "equals": "silent_a"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle_silent_b",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_outcome",
          "equals": "silent_b"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle_silent_c",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_outcome",
          "equals": "silent_c"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle_silent_d",
    "priority": 20,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_outcome",
          "equals": "silent_d"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_after_alive",
    "priority": 110,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "notFlag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_rescue",
          "equals": "alive"
        }
      ]
    }
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_after_dead",
    "priority": 110,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "notFlag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_rescue",
          "equals": "dead"
        }
      ]
    }
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_back_closed",
    "priority": 30,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_entrance",
          "equals": "closed"
        },
        {
          "type": "notFlag",
          "key": "path1_back_seen"
        }
      ]
    }
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_back_open",
    "priority": 30,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_entrance",
          "equals": "open"
        },
        {
          "type": "notFlag",
          "key": "path1_back_seen"
        }
      ]
    }
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_back_supported",
    "priority": 30,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path1_solved"
        },
        {
          "type": "flag",
          "key": "path1_entrance",
          "equals": "supported"
        },
        {
          "type": "notFlag",
          "key": "path1_back_seen"
        }
      ]
    }
  },
  {
    "npcId": "graumaennchen",
    "startNodeId": "grey_idle",
    "priority": 10,
    "when": {
      "type": "flag",
      "key": "path1_solved"
    },
    "repeatable": true
  },
  {
    "npcId": "holzweibchen",
    "startNodeId": "wood_woman_root",
    "priority": 100,
    "when": {
      "type": "notFlag",
      "key": "path4_solved"
    }
  },
  {
    "npcId": "holzweibchen",
    "startNodeId": "wood_idle",
    "priority": 10,
    "when": {
      "type": "flag",
      "key": "path4_solved"
    },
    "repeatable": true
  },
  {
    "npcId": "holzweibchen_lodge",
    "startNodeId": "wood_lodge_root",
    "priority": 100,
    "repeatable": true
  },
  {
    "npcId": "lupo",
    "startNodeId": "creature_root",
    "priority": 100,
    "when": {
      "type": "notSceneCompleted",
      "sceneId": "lupo_intro"
    }
  },
  {
    "npcId": "morchel",
    "startNodeId": "mushroom_1_root",
    "priority": 100,
    "when": {
      "type": "notFlag",
      "key": "morchel_warned"
    }
  },
  {
    "npcId": "morchel",
    "startNodeId": "mushroom_1_idle",
    "priority": 10,
    "when": {
      "type": "flag",
      "key": "morchel_warned"
    },
    "repeatable": true
  },
  {
    "npcId": "nixe",
    "startNodeId": "nixie_root",
    "priority": 100,
    "when": {
      "type": "notFlag",
      "key": "path2_solved"
    }
  },
  {
    "npcId": "nixe",
    "startNodeId": "nixie_idle",
    "priority": 10,
    "when": {
      "type": "flag",
      "key": "path2_solved"
    },
    "repeatable": true
  },
  {
    "npcId": "riese",
    "startNodeId": "giant_root",
    "priority": 100,
    "when": {
      "type": "notFlag",
      "key": "path3_solved"
    }
  },
  {
    "npcId": "riese",
    "startNodeId": "giant_idle",
    "priority": 10,
    "when": {
      "type": "flag",
      "key": "path3_solved"
    },
    "repeatable": true
  },
  {
    "npcId": "teufel",
    "startNodeId": "devil_hell_ending",
    "priority": 200,
    "when": {
      "type": "hellMarks",
      "op": ">=",
      "value": 2
    }
  },
  {
    "npcId": "teufel",
    "startNodeId": "devil_warning_root",
    "priority": 150,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "hellMarks",
          "op": "==",
          "value": 1
        },
        {
          "type": "notFlag",
          "key": "path5_solved"
        }
      ]
    }
  },
  {
    "npcId": "teufel",
    "startNodeId": "devil_root",
    "priority": 100,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "hellMarks",
          "op": "==",
          "value": 0
        },
        {
          "type": "notFlag",
          "key": "path5_solved"
        }
      ]
    }
  },
  {
    "npcId": "teufel",
    "startNodeId": "devil_idle",
    "priority": 10,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "path5_solved"
        },
        {
          "type": "hellMarks",
          "op": "<",
          "value": 2
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "tor",
    "startNodeId": "gate_root",
    "priority": 100,
    "when": {
      "type": "notFlag",
      "key": "any_mission_solved"
    },
    "repeatable": true
  },
  {
    "npcId": "tor",
    "startNodeId": "gate_progress",
    "priority": 120,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "any_mission_solved"
        },
        {
          "type": "notFlag",
          "key": "all_missions_solved"
        }
      ]
    },
    "repeatable": true
  },
  {
    "npcId": "tor",
    "startNodeId": "gate_finale_clear",
    "priority": 200,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "all_missions_solved"
        },
        {
          "type": "hellMarks",
          "op": "==",
          "value": 0
        }
      ]
    }
  },
  {
    "npcId": "tor",
    "startNodeId": "gate_finale_shadow",
    "priority": 210,
    "when": {
      "type": "all",
      "conditions": [
        {
          "type": "flag",
          "key": "all_missions_solved"
        },
        {
          "type": "hellMarks",
          "op": "==",
          "value": 1
        }
      ]
    }
  },
  {
    "npcId": "torpilz",
    "startNodeId": "mushroom_7_root",
    "priority": 100,
    "when": {
      "type": "notSceneCompleted",
      "sceneId": "torpilz_intro"
    }
  },
  {
    "npcId": "torpilz",
    "startNodeId": "mushroom_7_idle",
    "priority": 10,
    "when": {
      "type": "sceneCompleted",
      "sceneId": "torpilz_intro"
    },
    "repeatable": true
  },
  {
    "npcId": "wilderjaeger",
    "startNodeId": "hunter_root",
    "priority": 100,
    "when": {
      "type": "notFlag",
      "key": "path6_solved"
    }
  },
  {
    "npcId": "wilderjaeger",
    "startNodeId": "hunter_idle",
    "priority": 10,
    "when": {
      "type": "flag",
      "key": "path6_solved"
    },
    "repeatable": true
  }
];

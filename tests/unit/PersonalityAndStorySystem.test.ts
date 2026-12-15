import { describe, expect, it } from 'vitest';
import { SEVEN_ARCHETYPES } from '../../src/game/data/archetypes';
import {
  CANVAS_DIALOGUE_NODES,
  CANVAS_NPC_ENTRY_RULES,
} from '../../src/game/data/generated/canvasDialogues.generated';
import { DialogueSystem } from '../../src/game/systems/DialogueSystem';
import { PersonalitySystem } from '../../src/game/systems/PersonalitySystem';
import { StoryState } from '../../src/game/systems/StoryState';

describe('StoryState (Weltgedächtnis & Serialisierung)', () => {
  it('verwaltet Flags, Szenen und OCEAN-Entscheidungen und serialisiert verlustfrei', () => {
    const state = new StoryState();
    state.setFlag('path1_solved', true);
    state.setFlag('path1_choice', 'crystal');
    state.completeScene('path1_graumaennchen');
    state.markNodeVisited('grey_root');

    const addedFirst = state.recordDecision({
      id: 'd1',
      sceneId: 'path1_graumaennchen',
      nodeId: 'grey_light_choice',
      optionId: 'grey_opt_crystal',
      npcId: 'graumaennchen',
      oceanDelta: { O: 2, C: 1, N: -1 },
      summaryText: 'Kristalllicht im Silberstollen genutzt.',
    });
    expect(addedFirst).toBe(true);

    // Doppeltes Aufzeichnen derselben Entscheidung wird verhindert
    const addedSecond = state.recordDecision({
      id: 'd1',
      sceneId: 'path1_graumaennchen',
      nodeId: 'grey_light_choice',
      optionId: 'grey_opt_crystal',
      npcId: 'graumaennchen',
      oceanDelta: { O: 2, C: 1, N: -1 },
    });
    expect(addedSecond).toBe(false);

    const restored = StoryState.fromJSON(state.toJSON());
    expect(restored.hasFlag('path1_solved', true)).toBe(true);
    expect(restored.getFlag('path1_choice')).toBe('crystal');
    expect(restored.isSceneCompleted('path1_graumaennchen')).toBe(true);
    expect(restored.hasVisitedNode('grey_root')).toBe(true);
    expect(restored.getOceanRawScores()).toEqual({ O: 2, C: 1, E: 0, A: 0, N: -1 });
    expect(restored.getDecisionHistory()).toHaveLength(1);
  });
});

describe('PersonalitySystem (Big-Five OCEAN & 7 vogtländische Archetypen)', () => {
  it('enthält exakt 7 Archetypen (5 Hauptpfade + 2 Kombinationspfade)', () => {
    expect(SEVEN_ARCHETYPES).toHaveLength(7);
    expect(SEVEN_ARCHETYPES.filter((a) => !a.isCombination)).toHaveLength(5);
    expect(SEVEN_ARCHETYPES.filter((a) => a.isCombination)).toHaveLength(2);
  });

  it('startet neutral bei 50 auf allen fünf OCEAN-Achsen', () => {
    const personality = new PersonalitySystem();
    const state = new StoryState();
    const report = personality.evaluate(state);

    expect(report.decisionCount).toBe(0);
    expect(report.oceanNormalized).toEqual({ O: 50, C: 50, E: 50, A: 50, N: 50 });
    expect(report.allMatches).toHaveLength(7);
  });

  const archetypeTestCases: Array<{
    expectedId: string;
    label: string;
    deltas: Array<Partial<Record<'O' | 'C' | 'E' | 'A' | 'N', number>>>;
  }> = [
    {
      expectedId: 'waldgaenger',
      label: 'Der Waldgänger (O+)',
      deltas: [{ O: 3 }, { O: 2, N: -1 }],
    },
    {
      expectedId: 'hueter',
      label: 'Der Hüter (C+)',
      deltas: [{ C: 3 }, { C: 2, O: -1 }],
    },
    {
      expectedId: 'freigeist',
      label: 'Der Freigeist (E+)',
      deltas: [{ E: 3, N: -2 }, { E: 2, C: -1 }],
    },
    {
      expectedId: 'moosfreund',
      label: 'Der Freund der Moosleute (A+)',
      deltas: [{ A: 3 }, { A: 2, E: -1 }],
    },
    {
      expectedId: 'wachsamer',
      label: 'Der Wachsame (N+)',
      deltas: [{ N: 3, E: -1 }, { N: 2, C: 1 }],
    },
    {
      expectedId: 'chronist',
      label: 'Der Sagenkundige / Chronist (Kombi O+ / C+)',
      deltas: [{ O: 3, C: 3 }, { O: 2, C: 2 }],
    },
    {
      expectedId: 'schlichter',
      label: 'Der Schlichter / Brückenbauer (Kombi A+ / E+)',
      deltas: [{ A: 3, E: 3 }, { A: 2, E: 2, N: -1 }],
    },
  ];

  for (const tc of archetypeTestCases) {
    it(`ermittelt zuverlässig den Archetyp "${tc.label}"`, () => {
      const personality = new PersonalitySystem();
      const state = new StoryState();

      tc.deltas.forEach((delta, idx) => {
        state.recordDecision({
          id: `dec_${idx}`,
          sceneId: `scene_${idx}`,
          nodeId: `node_${idx}`,
          optionId: `opt_${idx}`,
          npcId: 'test_npc',
          oceanDelta: delta,
          summaryText: `Entscheidung ${idx + 1}`,
        });
      });

      const report = personality.evaluate(state);
      expect(report.primaryArchetype.archetype.id).toBe(tc.expectedId);
      expect(report.primaryArchetype.matchPercent).toBeGreaterThanOrEqual(70);
      expect(report.decisionHighlights).toHaveLength(tc.deltas.length);
    });
  }
});

describe('Obsidian-Canvas-Integration & DialogueSystem v2', () => {
  it('hat eine 100 % intakte Referenzstruktur in allen kompilierten Canvas-Dialogen', () => {
    const nodeIds = Object.keys(CANVAS_DIALOGUE_NODES);
    expect(nodeIds.length).toBeGreaterThan(20);
    expect(CANVAS_NPC_ENTRY_RULES.length).toBeGreaterThan(5);

    for (const node of Object.values(CANVAS_DIALOGUE_NODES)) {
      // Jeder Knoten muss entweder Optionen oder eine Auto-Weiterleitung/Auto-Aktion besitzen
      const hasExit =
        node.options.length > 0 || Boolean(node.autoNextNodeId) || Boolean(node.autoAction);
      expect(hasExit, `Knoten ${node.id} hat keinen Ausgang`).toBe(true);

      for (const opt of node.options) {
        if (opt.nextNodeId) {
          expect(
            CANVAS_DIALOGUE_NODES[opt.nextNodeId],
            `Toter Link: ${node.id} -> ${opt.nextNodeId}`
          ).toBeDefined();
        }
      }
      if (node.autoNextNodeId) {
        expect(
          CANVAS_DIALOGUE_NODES[node.autoNextNodeId],
          `Toter Auto-Link: ${node.id} -> ${node.autoNextNodeId}`
        ).toBeDefined();
      }
    }
  });

  it('steuert Arvids Phasen automatisch über priorisierte Einstiegsregeln und Welt-Events', () => {
    const storyState = new StoryState();
    const dialogue = new DialogueSystem({
      nodes: CANVAS_DIALOGUE_NODES,
      entryRules: CANVAS_NPC_ENTRY_RULES,
      storyState,
    });

    // Phase 0: Erstkontakt
    expect(dialogue.resolveEntryNode('arvid')).toBe('root');
    const startNode = dialogue.startNpcDialogue('arvid');
    expect(startNode?.id).toBe('root');

    // Spieler wählt Option 0 ("Ich will ins Zinsbachtal.") -> liefert OCEAN O+1, C+1
    const step1 = dialogue.selectOption(0);
    expect(step1.node?.id).toBe('arvid_zinsbachtal');
    // Da arvid_intro storyManaged ist, ist die Szene nach der ersten Antwort noch NICHT abgeschlossen
    expect(storyState.isSceneCompleted('arvid_intro')).toBe(false);

    // Weiter bis arvid_bye
    dialogue.selectOption(0); // -> arvid_katzensprung
    const byeStep = dialogue.selectOption(0); // -> arvid_bye
    expect(byeStep.node?.id).toBe('arvid_bye');
    expect(storyState.isSceneCompleted('arvid_intro')).toBe(true);
    expect(byeStep.worldEvents.some((e) => e.event === 'unblock_path_7')).toBe(true);
    dialogue.closeDialogue();

    // Nach Erstkontakt, BEVOR das Steintor entdeckt wurde -> Arvid verweist auf den gelichteten Nebel
    expect(dialogue.resolveEntryNode('arvid')).toBe('arvid_before_gate_idle');

    // Spieler entdeckt das Steintor auf Weg 7 -> setzt flag.gate_discovered=true
    dialogue.startNpcDialogue('tor');
    expect(storyState.hasFlag('gate_discovered', true)).toBe(true);
    dialogue.closeDialogue();

    // Rückkehr zu Arvid -> kryptische Frage schaltet die 1. echte Mission frei!
    expect(dialogue.resolveEntryNode('arvid')).toBe('arvid_after_gate');
    dialogue.startNpcDialogue('arvid');
    const missionStep = dialogue.selectOption(1); // "Ein falscher Glanz." -> Weg 2 (Nixenteich)
    expect(missionStep.node?.id).toBe('arvid_mission_path2');
    expect(storyState.getFlag('first_mission')).toBe('path2');
    expect(missionStep.worldEvents.some((e) => e.event === 'unlock_first_mission_2')).toBe(true);
    dialogue.closeDialogue();

    // Danach ohne neues Event -> Standard-Idle
    expect(dialogue.resolveEntryNode('arvid')).toBe('arvid_idle');

    // Sobald die Truhe geöffnet wurde -> Prioritäts-Event arvid_after_chest greift!
    storyState.setFlag('chest_opened', true);
    expect(dialogue.resolveEntryNode('arvid')).toBe('arvid_after_chest');
  });

  it('wertet die 3-stufige Story beim Graumännchen aus und füttert OCEAN erst sauber über alle Momente', () => {
    const storyState = new StoryState();
    const personality = new PersonalitySystem();
    const dialogue = new DialogueSystem({
      nodes: CANVAS_DIALOGUE_NODES,
      entryRules: CANVAS_NPC_ENTRY_RULES,
      storyState,
      personality,
    });

    expect(dialogue.resolveEntryNode('graumaennchen')).toBe('grey_root');
    dialogue.startNpcDialogue('graumaennchen');

    // Moment 1: Neugierige Frage zum Pochen (O+2, N-1) -> schließt Quest NICHT ab
    dialogue.selectOption(0);
    expect(dialogue.getCurrentNode()?.id).toBe('grey_strap_discovery');
    expect(storyState.hasFlag('path1_solved')).toBe(false);
    expect(storyState.isSceneCompleted('path1_graumaennchen')).toBe(false);

    // Moment 2: Lederriemen einstecken (O+2, C-1, E-1) -> weiter zur Zuspitzung
    dialogue.selectOption(0);
    expect(dialogue.getCurrentNode()?.id).toBe('grey_climax');
    expect(storyState.getFlag('mine_strap')).toBe('pocketed');
    expect(storyState.isSceneCompleted('path1_graumaennchen')).toBe(false);

    // Moment 3: Gemeinsam mit Licht einsteigen (E+2, O+1, N-2) -> löst Quest
    const res = dialogue.selectOption(0);
    expect(res.node?.id).toBe('grey_res_enter');
    expect(storyState.hasFlag('path1_solved', true)).toBe(true);
    expect(storyState.getFlag('path1_choice')).toBe('crystal');
    expect(storyState.isSceneCompleted('path1_graumaennchen')).toBe(true);

    // Alle 3 Entscheidungs-Highlights und OCEAN-Impulse wurden gesammelt
    const report = personality.evaluate(storyState);
    expect(report.oceanRaw).toEqual({ O: 5, C: -1, E: 1, A: 0, N: -3 });
    expect(report.decisionHighlights).toHaveLength(3);
    expect(report.hellMarkCount).toBe(0);

    // Erneutes Ansprechen wechselt nun sauber in grey_idle
    dialogue.closeDialogue();
    expect(dialogue.resolveEntryNode('graumaennchen')).toBe('grey_idle');
  });

  it('wendet die Zweite-Chance-Regel für No-Go-Entscheidungen an (1. Warnung, 2. Höllen-Ende)', () => {
    const storyState = new StoryState();
    const personality = new PersonalitySystem();
    const dialogue = new DialogueSystem({
      nodes: CANVAS_DIALOGUE_NODES,
      entryRules: CANVAS_NPC_ENTRY_RULES,
      storyState,
      personality,
    });

    // Weg 1 bis zur Zuspitzung durchspielen und dort das No-Go (Option 3: Stollen zuschütten) wählen
    dialogue.startNpcDialogue('graumaennchen');
    dialogue.selectOption(0); // Moment 1
    dialogue.selectOption(0); // Moment 2
    const nogoStep1 = dialogue.selectOption(3); // Moment 3 -> No-Go!

    expect(nogoStep1.node?.id).toBe('grey_res_nogo');
    expect(storyState.getHellMarkCount()).toBe(1);
    expect(nogoStep1.worldEvents.some((e) => e.event === 'hell_mark_warning')).toBe(true);
    expect(nogoStep1.worldEvents.some((e) => e.event === 'trigger_hell_ending')).toBe(false);

    const reportAfterOne = personality.evaluate(storyState);
    expect(reportAfterOne.hellMarkCount).toBe(1);
    expect(reportAfterOne.noGoReasons).toContain('mine_sealed');

    // Ein zweites No-Go auf einem weiteren Weg löst sofort das Höllen-Ende aus
    const eventsAfterTwo = storyState.applyEffects([
      { type: 'recordNoGo', reasonId: 'nixie_robbed' },
    ]);
    expect(storyState.getHellMarkCount()).toBe(2);
    expect(eventsAfterTwo.some((e) => e.event === 'trigger_hell_ending')).toBe(true);
  });

  it('wählt beim Torpilz im dauerhaften Status zufällig aus den 5 schnoddrigen Abfahrten aus', () => {
    const storyState = new StoryState();
    storyState.completeScene('torpilz_intro');
    const dialogue = new DialogueSystem({
      nodes: CANVAS_DIALOGUE_NODES,
      entryRules: CANVAS_NPC_ENTRY_RULES,
      storyState,
    });

    const idleNode = CANVAS_DIALOGUE_NODES['mushroom_7_idle'];
    expect(idleNode.textVariants).toHaveLength(5);

    const seen = new Set<string>();
    let prevText: string | null = null;
    for (let i = 0; i < 12; i++) {
      const node = dialogue.startNpcDialogue('torpilz');
      expect(node?.id).toBe('mushroom_7_idle');
      expect(idleNode.textVariants).toContain(node!.text);
      if (prevText !== null) {
        // Keine zwei identischen Sprüche direkt hintereinander
        expect(node!.text).not.toBe(prevText);
      }
      prevText = node!.text;
      seen.add(node!.text);
      dialogue.closeDialogue();
    }
    expect(seen.size).toBeGreaterThanOrEqual(3);
  });
});

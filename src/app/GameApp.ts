import { CrossroadsScene } from '../game/scenes/CrossroadsScene';
import { CrossroadsState } from '../game/systems/CrossroadsState';
import { DialogueSystem } from '../game/systems/DialogueSystem';
import { DialogueNode, GUIDE_DIALOGUE_NODES } from '../game/data/npcDialogues';
import {
  CANVAS_DIALOGUE_NODES,
  CANVAS_NPC_ENTRY_RULES,
} from '../game/data/generated/canvasDialogues.generated';
import { START_PLAYER_POS } from '../game/data/paths';
import { WorldEventRecord } from '../game/data/storyTypes';
import { InventorySystem } from '../game/systems/InventorySystem';
import { QuestSystem } from '../game/systems/QuestSystem';
import { SoundService } from '../game/systems/SoundService';
import { SpeechService } from '../game/systems/SpeechService';
import { StoryState } from '../game/systems/StoryState';
import { StoryStorage } from '../game/systems/StoryStorage';
import { CharacterAnalysisModal } from '../ui/CharacterAnalysisModal';
import { HudOverlay } from '../ui/HudOverlay';
import {
  DebugPanel,
  StoryCheckpointInfo,
  StoryDebugSnapshot,
} from '../ui/DebugPanel';
import { TerrainPresetKey } from '../game/textures/TerrainPresets';

const STORY_CHECKPOINTS: readonly StoryCheckpointInfo[] = [
  {
    id: 'start_lupo',
    label: '🏁 1. Spielstart (Weg 7 bei Lupo)',
    description: 'Kompletter Neustart auf Weg 7 vor Lupo (löscht Spielstand).',
  },
  {
    id: 'arvid_intro',
    label: '🌲 2. Kreuzung – Erstkontakt mit Arvid',
    description: 'Direkt vor Waldhüter Arvid (Lupo vorbei, Weg 7 noch vernebelt).',
  },
  {
    id: 'tor_discovery',
    label: '🏛️ 3. Weg 7 – Vor Steintor & Torpilz',
    description: 'Nach 1. Arvid-Gespräch, Nebelwand gelichtet, direkt vor Tor & Glimmling.',
  },
  {
    id: 'arvid_mission_question',
    label: '❓ 4. Kreuzung – Arvids Missions-Frage',
    description: 'Steintor entdeckt (gate_discovered), bereit für das 2. Arvid-Gespräch.',
  },
  {
    id: 'path1_mine',
    label: '⛏️ 5. Weg 1 – Morchel & Graumännchen',
    description: 'Weg 1 freigeschaltet, direkt vor Pilzling Morchel / Silberstollen.',
  },
  {
    id: 'path2_nixie',
    label: '🧜‍♀️ 6. Weg 2 – Nixe vom Spiegelteich',
    description: 'Weg 2 freigeschaltet, direkt am Ufer des Spiegelteichs.',
  },
  {
    id: 'path5_entscheider_warn',
    label: '🔥 7. Weg 5 – Der Entscheider (1 No-Go)',
    description: 'Setzt 1 No-Go-Mal (zweite Chance) und springt zum Höllenschlund.',
  },
  {
    id: 'path5_hell_ending',
    label: '💀 8. Höllen-Ende testen (2 No-Gos)',
    description: 'Triggert sofort das 2.-No-Go-Urteil beim Entscheider.',
  },
  {
    id: 'gate_finale',
    label: '✨ 9. Finale am Steintor (Charakteranalyse)',
    description: 'Alle 6 Wege gelöst, direkt vor dem offenen Steintor auf Weg 7.',
  },
];

/**
 * Verbindet Spielzustand, Kommunikationssystem, Sprachausgabe, Soundeffekte, Tastatur- und Mauseingabe, Three.js-Szene und DOM-Oberfläche.
 */
export class GameApp {
  private readonly canvas: HTMLCanvasElement;
  private readonly state: CrossroadsState;
  private readonly storyStorage: StoryStorage;
  private readonly dialogue: DialogueSystem;
  private readonly inventory: InventorySystem;
  private readonly questSystem: QuestSystem;
  private readonly speech: SpeechService;
  private readonly sound: SoundService;
  private dialogueAutoTimer: number | null = null;
  private readonly scene: CrossroadsScene;
  private readonly hud: HudOverlay;
  private readonly analysisModal: CharacterAnalysisModal;
  private readonly debugPanel: DebugPanel;
  private readonly pressedKeys = new Set<string>();
  private animationFrameId = 0;
  private lastTime = performance.now();

  // Zustand für Maus- und Gestensteuerung (Drag = Kamera drehen, Pinch = Zoom, Klick = Gehen / Sprechen / Auswählen)
  private isPointerDown = false;
  private isDraggingCamera = false;
  private pointerDownButton = 0;
  private pointerStartX = 0;
  private pointerStartY = 0;
  private lastPointerX = 0;
  private lastPointerY = 0;
  private currentPointerClientX = 0;
  private currentPointerClientY = 0;
  private hasPendingPointerHover = false;
  private readonly activePointers = new Map<number, { clientX: number; clientY: number }>();
  private lastPinchDistance = 0;
  private isPinching = false;
  private pendingTalkToNpc = false;
  private pendingTalkToGreyMan = false;
  private pendingTalkToNixie = false;
  private pendingTalkToGiant = false;
  private pendingTalkToWoodWoman = false;
  private pendingTalkToDevil = false;
  private pendingTalkToWildHunter = false;
  private pendingTalkToWoodWomanLodge = false;
  private pendingTalkToCreature = false;
  private pendingTalkToMushroom: number | null = null;
  private pendingInspectGate = false;
  private pendingToggleChest = false;
  private stepDistanceAccumulator = 1.15;

  constructor(canvas: HTMLCanvasElement, uiRoot: HTMLElement) {
    this.canvas = canvas;
    this.state = new CrossroadsState();
    this.storyStorage = new StoryStorage();
    const loadedStory = this.storyStorage.load() ?? new StoryState();
    this.dialogue = new DialogueSystem({
      nodes: { ...GUIDE_DIALOGUE_NODES, ...CANVAS_DIALOGUE_NODES },
      entryRules: CANVAS_NPC_ENTRY_RULES,
      storyState: loadedStory,
    });
    this.inventory = new InventorySystem();
    this.questSystem = new QuestSystem();
    this.speech = new SpeechService();
    this.sound = new SoundService();
    this.scene = new CrossroadsScene(canvas);
    this.analysisModal = new CharacterAnalysisModal(uiRoot, {
      onRestartGame: () => {
        this.jumpToCheckpoint('start_lupo');
      },
    });

    // Gespeicherten Story-Stand auf die 3D-Welt synchronisieren
    if (loadedStory.isSceneCompleted('arvid_intro') || loadedStory.hasFlag('arvid_met')) {
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
    }
    if (loadedStory.isSceneCompleted('lupo_intro') || loadedStory.hasFlag('lupo_met')) {
      this.state.setCreatureFled(true);
    }
    this.syncStoryMetaFlags(false);
    this.hud = new HudOverlay(uiRoot, {
      onSelectPath: (pathId) => {
        if (!this.state.isOnClearing()) {
          return;
        }
        this.closeDialogueAndSpeech();
        this.clearPendingActions();
        this.state.setTargetToPathEntrance(pathId);
      },
      onReturnToClearing: () => {
        this.returnToClearing();
      },
      onTalkToNpc: () => {
        this.initiateTalkToNpc();
      },
      onTalkToGreyMan: () => {
        this.initiateTalkToGreyMan();
      },
      onToggleChest: () => {
        this.initiateToggleChest();
      },
      onSelectDialogueOption: (optionIndex) => {
        this.handleDialogueOption(optionIndex);
      },
      onCloseDialogue: () => {
        this.closeDialogueAndSpeech();
      },
      onToggleSpeech: () => {
        return this.speech.toggleEnabled();
      },
      onToggleMusic: () => {
        const enabled = this.sound.toggleMusic();
        this.hud.setMusicActive(enabled);
        return enabled;
      },
      onSetMusicVolume: (volume) => {
        this.sound.setMusicVolume(volume);
      },
      getMusicVolume: () => {
        return this.sound.getMusicVolume();
      },
      onSelectTerrainPreset: (presetKey) => {
        this.setTerrainPreset(presetKey);
      },
      getQuestReport: () => {
        return this.questSystem.getQuestReport(this.state, this.dialogue, this.inventory);
      },
      getInventoryData: () => {
        return {
          allItems: this.inventory.getAllItems(),
          unlockedItems: this.inventory.getUnlockedItems(),
          progress: this.inventory.getProgress(),
          pendingRewards: this.inventory.getPendingChestRewards(this.dialogue),
        };
      },
      onOpenCharacterAnalysis: () => {
        this.openCharacterAnalysis('preview');
      },
    });

    this.debugPanel = new DebugPanel(uiRoot, {
      onToggleShadows: (enabled) => this.scene.setShadowsEnabled(enabled),
      isShadowsEnabled: () => this.scene.isShadowsEnabled(),
      onToggleTerrainSimple: (enabled) => this.scene.setTerrainSimpleMode(enabled),
      isTerrainSimple: () => this.scene.isTerrainSimpleMode(),
      onSetPixelRatio: (dpr) => this.scene.setOverridePixelRatio(dpr),
      getOverridePixelRatio: () => this.scene.getOverridePixelRatio(),
      onToggleMusic: () => {
        const enabled = this.sound.toggleMusic();
        this.hud.setMusicActive(enabled);
        return enabled;
      },
      isMusicEnabled: () => this.sound.isMusicEnabled(),
      onSetMusicVolume: (vol) => {
        this.sound.setMusicVolume(vol);
        this.hud.setMusicVolume(vol);
      },
      getMusicVolume: () => this.sound.getMusicVolume(),
      getLocationBlendWeight: () => this.sound.getLocationBlendWeight(),
      getActiveLocation: () => this.sound.getActiveLocation(),
      getActiveLocationTrack: () => this.sound.getActiveLocationTrack(),
      getNixieBlendWeight: () => this.sound.getNixieBlendWeight(),
      getGpuDiagnostics: () => this.scene.getGpuDiagnostics(),
      getRenderMetrics: () => this.scene.getRenderMetrics(),
      onTogglePathBoundary: () => {
        const disabled = this.state.togglePathBoundary();
        this.scene.pulseSignpostBase(disabled);
        this.sound.playGemstoneSolved();
        if (disabled) {
          this.hud.showToast('🌿 Wegbegrenzung aufgehoben: Freies Erkunden des gesamten Geländes aktiviert!', 3800);
        } else {
          this.hud.showToast('🧭 Wegbegrenzung wieder aktiv: Wandern entlang der Pfade.', 2800);
        }
        return disabled;
      },
      isPathBoundaryDisabled: () => this.state.isPathBoundaryDisabled(),
      getStoryCheckpoints: () => STORY_CHECKPOINTS,
      onJumpToCheckpoint: (checkpointId) => this.jumpToCheckpoint(checkpointId),
      getStoryDebugSnapshot: () => this.getStoryDebugSnapshot(),
      onOpenAnalysisFromDebug: () => this.openCharacterAnalysis('preview'),
      onResetStorySave: () => this.jumpToCheckpoint('start_lupo'),
    });

    window.addEventListener('keydown', this.onKeyDown);
    window.addEventListener('keyup', this.onKeyUp);

    this.canvas.addEventListener('pointerdown', this.onPointerDown);
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerCancel);
    this.canvas.addEventListener('wheel', this.onWheel, { passive: false });
    this.canvas.addEventListener('contextmenu', this.onContextMenu);

    // Unterbindet native Browser-Zoomgesten (z. B. Safari Pinch-to-Zoom), damit der 3D-Canvas exklusiv zoomt
    this.canvas.addEventListener('gesturestart', this.onPreventDefault, { passive: false });
    this.canvas.addEventListener('gesturechange', this.onPreventDefault, { passive: false });
    this.canvas.addEventListener('gestureend', this.onPreventDefault, { passive: false });

    // Globale Referenzen für Konsole und Debugging
    (window as any).__7WEGE_APP__ = this;
    (window as any).__7WEGE_SCENE__ = this.scene;
    (window as any).__7WEGE_STATE__ = this.state;
  }

  public start(): void {
    this.lastTime = performance.now();
    this.loop(this.lastTime);
  }

  private clearPendingActions(): void {
    this.pendingTalkToNpc = false;
    this.pendingTalkToGreyMan = false;
    this.pendingTalkToNixie = false;
    this.pendingTalkToGiant = false;
    this.pendingTalkToWoodWoman = false;
    this.pendingTalkToDevil = false;
    this.pendingTalkToWildHunter = false;
    this.pendingTalkToWoodWomanLodge = false;
    this.pendingTalkToCreature = false;
    this.pendingTalkToMushroom = null;
    this.pendingInspectGate = false;
    this.pendingToggleChest = false;
  }

  private speakDialogueNode(node: DialogueNode): void {
    const speakerLower = node.speaker.toLowerCase();
    const isLupo = speakerLower.includes('lupo') || node.id.startsWith('creature_');
    const isArvid = speakerLower.includes('arvid') || node.id.startsWith('arvid_');
    const isGiant = speakerLower.includes('riese') || node.id.startsWith('giant_');
    const isDevil =
      speakerLower.includes('teufel') ||
      speakerLower.includes('entscheider') ||
      node.id.startsWith('devil_');
    const isGraumaennchen =
      speakerLower.includes('graumännchen') ||
      node.id.startsWith('miner_') ||
      node.id.startsWith('grey_');
    const isHunter = speakerLower.includes('jäger') || node.id.startsWith('hunter_');
    const isNixie = speakerLower.includes('nixe') || node.id.startsWith('nixie_');
    const isWoodWoman = speakerLower.includes('weibchen') || node.id.startsWith('wood_');
    const isMushroom = speakerLower.includes('pilzling') || node.id.startsWith('mushroom_');

    if (isLupo) {
      // Lupo: flink und hoch
      this.speech.speak(node.text, { rate: 1.28, pitch: 1.45, gender: 'male' });
    } else if (isArvid) {
      // Waldhüter Arvid: markante, ruhige und tiefe männliche Stimme
      this.speech.speak(node.text, { rate: 0.93, pitch: 0.82, gender: 'male' });
    } else if (isGiant) {
      // Riese am Wehr: sehr tief und gemächlich
      this.speech.speak(node.text, { rate: 0.85, pitch: 0.65, gender: 'male' });
    } else if (isDevil) {
      // Der Teufel: dunkel und lauernd
      this.speech.speak(node.text, { rate: 0.90, pitch: 0.72, gender: 'male' });
    } else if (isHunter || isGraumaennchen) {
      // Wilder Jäger & Graumännchen: kernig männlich
      this.speech.speak(node.text, { rate: 0.95, pitch: 0.84, gender: 'male' });
    } else if (isNixie) {
      // Nixe vom Spiegelteich: sanft, melodisch weiblich
      this.speech.speak(node.text, { rate: 0.92, pitch: 1.08, gender: 'female' });
    } else if (isWoodWoman) {
      // Holzweibchen: warm und mütterlich
      this.speech.speak(node.text, { rate: 0.94, pitch: 0.98, gender: 'female' });
    } else if (isMushroom) {
      // Quirlige Pilzlinge
      this.speech.speak(node.text, { rate: 1.15, pitch: 1.25 });
    } else {
      // Neutrale Erzählerstimme (Tore, Schilder, Felsblöcke)
      this.speech.speak(node.text, { rate: 0.96, pitch: 0.92 });
    }
  }

  private clearDialogueAutoTimer(): void {
    if (this.dialogueAutoTimer !== null) {
      window.clearTimeout(this.dialogueAutoTimer);
      this.dialogueAutoTimer = null;
    }
  }

  private checkDialogueAutoAdvance(node: DialogueNode | null): void {
    this.clearDialogueAutoTimer();
    if (!node) {
      return;
    }

    if (node.autoNextNodeId) {
      const delay = node.autoAdvanceDelayMs ?? 2000;
      this.dialogueAutoTimer = window.setTimeout(() => {
        this.dialogueAutoTimer = null;
        const next = this.dialogue.goToNode(node.autoNextNodeId!);
        if (next) {
          this.speakDialogueNode(next);
          this.checkDialogueAutoAdvance(next);
        }
      }, delay);
    } else if (node.autoAction) {
      const delay = node.autoAdvanceDelayMs ?? 2400;
      this.dialogueAutoTimer = window.setTimeout(() => {
        this.dialogueAutoTimer = null;
        if (node.autoAction?.type === 'creature_flee') {
          this.triggerCreatureFlee();
        }
        this.closeDialogueAndSpeech();
      }, delay);
    }
  }

  private openDialogueNode(startNodeId: string): void {
    const node = this.dialogue.startDialogue(startNodeId);
    if (node) {
      this.syncStoryMetaFlags(true);
      this.speakDialogueNode(node);
      this.checkDialogueAutoAdvance(node);
    }
  }

  /**
   * Startet das passende Gespräch für einen NPC über die priorisierten Obsidian-Canvas-Regeln
   * (mit optionalem Fallback auf eine klassische Knoten-ID).
   */
  private openNpcDialogue(npcId: string, fallbackNodeId?: string): void {
    const condContext = {
      hasItem: (itemId: string) => this.inventory.hasItem(itemId),
    };
    const resolved = this.dialogue.resolveEntryNode(npcId, condContext) ?? fallbackNodeId ?? null;
    if (!resolved) {
      return;
    }
    this.openDialogueNode(resolved);
  }

  /**
   * Aktualisiert abgeleitete Meta-Flags (`any_mission_solved`, `all_missions_solved`)
   * und persistiert den StoryState bei Bedarf in `localStorage`.
   */
  private syncStoryMetaFlags(persist = true): void {
    const story = this.dialogue.getStoryState();
    const solved = [
      story.hasFlag('path1_solved'),
      story.hasFlag('path2_solved'),
      story.hasFlag('path3_solved'),
      story.hasFlag('path4_solved'),
      story.hasFlag('path5_solved'),
      story.hasFlag('path6_solved'),
    ];
    if (solved.some(Boolean)) {
      story.setFlag('any_mission_solved', true);
    }
    if (solved.every(Boolean)) {
      story.setFlag('all_missions_solved', true);
    }
    if (persist) {
      this.storyStorage.save(story);
    }
  }

  /**
   * Verarbeitet deklarative Welt-Events aus den Obsidian-Canvas-Dialogen (`@do: event:...` / `nogo:...`).
   */
  private handleWorldEvents(events: readonly WorldEventRecord[]): void {
    for (const ev of events) {
      if (ev.event === 'unblock_path_7') {
        if (this.state.isPath7GateBlocked()) {
          this.state.unblockPath7Gate();
          this.scene.removePath7GateBlockVisual();
          this.hud.showToast(
            'Der dichte Nebel im Rücken hat sich gelichtet – der Pfad zum Tor ist nun frei!',
            4000
          );
        }
      } else if (ev.event === 'unlock_first_mission_1') {
        this.scene.pulseGemstone(1);
        this.hud.showToast('💎 Weg 1 (Silberstollen): Der grüne Smaragd am Weganfang ruft dich!', 4200);
      } else if (ev.event === 'unlock_first_mission_2') {
        this.scene.pulseGemstone(2);
        this.hud.showToast('💎 Weg 2 (Nixenteich): Der türkise Aquamarin am Weganfang ruft dich!', 4200);
      } else if (ev.event === 'unlock_first_mission_4') {
        this.scene.pulseGemstone(4);
        this.hud.showToast('💎 Weg 4 (Holzfällerlager): Der Bernsteinkristall am Weganfang ruft dich!', 4200);
      } else if (ev.event === 'hell_mark_warning') {
        this.hud.showToast(
          '🔥 Ein kalter Schauer läuft dir über den Rücken… Der Entscheider hat sich diesen Schritt gemerkt (1. Warnung).',
          5200
        );
      } else if (ev.event === 'trigger_hell_ending') {
        this.triggerHellEndingSummon();
      } else if (ev.event === 'show_hell_ending') {
        this.openCharacterAnalysis('hell');
      } else if (ev.event === 'open_character_analysis') {
        this.openCharacterAnalysis('finale');
      }
    }
  }

  private triggerHellEndingSummon(): void {
    this.closeDialogueAndSpeech();
    this.clearPendingActions();
    this.state.removePath5Fire();
    this.scene.removePath5FireVisual();
    // Spieler direkt an den Kraterrand vor den Entscheider versetzen
    const devilPos = this.state.getDevilPosition();
    const targetX = devilPos.x;
    const targetZ = devilPos.z - 7.0;
    const pos = this.state.setPlayerPosition(targetX, targetZ);
    this.scene.snapCameraToPlayer(pos);
    this.hud.showToast('🔥 Der Nebel färbt sich blutrot – Der Entscheider ruft dich an den Höllenschlund!', 4800);
    window.setTimeout(() => {
      this.openNpcDialogue('teufel', 'devil_hell_ending');
    }, 650);
  }

  private openCharacterAnalysis(mode: 'preview' | 'finale' | 'hell'): void {
    this.closeDialogueAndSpeech();
    this.hud.closeAllModals();
    const report = this.dialogue
      .getPersonalitySystem()
      .evaluate(this.dialogue.getStoryState());
    this.analysisModal.open(report, mode);
  }

  private getStoryDebugSnapshot(): StoryDebugSnapshot {
    const story = this.dialogue.getStoryState();
    const report = this.dialogue.getPersonalitySystem().evaluate(story);
    const o = report.oceanNormalized;
    const solvedPaths: number[] = [];
    for (let i = 1; i <= 6; i++) {
      if (story.hasFlag(`path${i}_solved`)) solvedPaths.push(i);
    }
    const serialized = story.toJSON();
    const flagEntries = Object.entries(serialized.flags)
      .map(([k, v]) => `${k}=${String(v)}`)
      .join(', ');

    return {
      decisionCount: report.decisionCount,
      hellMarkCount: report.hellMarkCount,
      oceanSummary: `O:${o.O} · C:${o.C} · E:${o.E} · A:${o.A} · N:${o.N}`,
      primaryArchetypeLabel: `${report.primaryArchetype.archetype.icon} ${report.primaryArchetype.archetype.title} (${report.primaryArchetype.matchPercent}%)`,
      solvedPathsLabel: solvedPaths.length > 0 ? `Weg ${solvedPaths.join(', ')} (${solvedPaths.length}/6)` : 'keine (0/6)',
      flagsSummary: flagEntries,
    };
  }

  /**
   * Springt zu einem vordefinierten Story-Testpunkt im Debug-Menü,
   * damit jeder Abschnitt direkt ohne Neustart geprüft werden kann.
   */
  public jumpToCheckpoint(checkpointId: string): void {
    this.closeDialogueAndSpeech();
    this.clearPendingActions();
    this.analysisModal.close();
    this.hud.closeAllModals();

    const story = this.dialogue.getStoryState();
    const teleportTo = (x: number, z: number): void => {
      this.state.clearTargetPosition();
      const pos = this.state.setPlayerPosition(x, z);
      this.scene.snapCameraToPlayer(pos);
    };

    if (checkpointId === 'start_lupo') {
      this.storyStorage.clear();
      this.dialogue.resetCompletedDialogues();
      this.inventory.reset();
      this.state.setCreatureFled(false);
      this.state.setChestOpen(false);
      this.state.setPath7GateBlocked(true);
      teleportTo(START_PLAYER_POS.x, START_PLAYER_POS.z);
      this.hud.showToast('🏁 Spielstand zurückgesetzt – Neustart auf Weg 7 bei Lupo.', 3200);
      return;
    }

    if (checkpointId === 'arvid_intro') {
      this.storyStorage.clear();
      this.dialogue.resetCompletedDialogues();
      this.inventory.reset();
      story.completeScene('lupo_intro');
      story.setFlag('lupo_met', true);
      this.state.setCreatureFled(true);
      this.state.setPath7GateBlocked(true);
      teleportTo(-1.2, 3.3);
      this.syncStoryMetaFlags(true);
      this.hud.showToast('🌲 Testpunkt: Erstkontakt mit Waldhüter Arvid.', 3000);
      return;
    }

    if (checkpointId === 'tor_discovery') {
      story.completeScene('lupo_intro');
      story.setFlag('lupo_met', true);
      story.completeScene('arvid_intro');
      story.setFlag('arvid_met', true);
      this.state.setCreatureFled(true);
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
      const gatePos = this.state.getGatePosition();
      teleportTo(gatePos.x + 2.8, gatePos.z + 2.8);
      this.syncStoryMetaFlags(true);
      this.hud.showToast('🏛️ Testpunkt: Vor Steintor & Torpilz auf Weg 7.', 3000);
      return;
    }

    if (checkpointId === 'arvid_mission_question') {
      story.completeScene('lupo_intro');
      story.setFlag('lupo_met', true);
      story.completeScene('arvid_intro');
      story.setFlag('arvid_met', true);
      story.setFlag('gate_discovered', true);
      story.setFlag('first_mission_started', false);
      this.state.setCreatureFled(true);
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
      teleportTo(-1.2, 3.3);
      this.syncStoryMetaFlags(true);
      this.hud.showToast('❓ Testpunkt: Bereit für Arvids kryptische Missions-Frage!', 3200);
      return;
    }

    if (checkpointId === 'path1_mine') {
      story.completeScene('arvid_intro');
      story.setFlag('arvid_met', true);
      story.setFlag('gate_discovered', true);
      story.setFlag('first_mission_started', true);
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
      this.state.removePath1Boulder();
      this.scene.removePath1BoulderVisual();
      const morchelPos = this.state.getMushroomPosition(1);
      teleportTo(morchelPos.x, morchelPos.z + 2.4);
      this.syncStoryMetaFlags(true);
      this.hud.showToast('⛏️ Testpunkt: Weg 1 bei Pilzling Morchel & Silberstollen.', 3000);
      return;
    }

    if (checkpointId === 'path2_nixie') {
      story.completeScene('arvid_intro');
      story.setFlag('arvid_met', true);
      story.setFlag('gate_discovered', true);
      story.setFlag('first_mission_started', true);
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
      this.state.removePath2Puddle();
      this.scene.removePath2PuddleVisual();
      const nixiePos = this.state.getNixiePosition();
      teleportTo(nixiePos.x - 4.2, nixiePos.z + 0.5);
      this.syncStoryMetaFlags(true);
      this.hud.showToast('🧜‍♀️ Testpunkt: Weg 2 am Spiegelteich der Nixe.', 3000);
      return;
    }

    if (checkpointId === 'path5_entscheider_warn') {
      story.completeScene('arvid_intro');
      story.setFlag('arvid_met', true);
      story.setFlag('gate_discovered', true);
      story.recordNoGo('mine_sealed');
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
      this.state.removePath5Fire();
      this.scene.removePath5FireVisual();
      const devilPos = this.state.getDevilPosition();
      teleportTo(devilPos.x, devilPos.z - 7.0);
      this.syncStoryMetaFlags(true);
      this.hud.showToast('🔥 Testpunkt: Beim Entscheider mit 1 No-Go (Zweite Chance).', 3400);
      return;
    }

    if (checkpointId === 'path5_hell_ending') {
      story.completeScene('arvid_intro');
      story.setFlag('arvid_met', true);
      story.recordNoGo('mine_sealed');
      story.recordNoGo('nixie_robbed');
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
      this.syncStoryMetaFlags(true);
      this.triggerHellEndingSummon();
      return;
    }

    if (checkpointId === 'gate_finale') {
      story.completeScene('lupo_intro');
      story.completeScene('arvid_intro');
      story.setFlag('arvid_met', true);
      story.setFlag('gate_discovered', true);
      story.setFlag('first_mission_started', true);
      for (let i = 1; i <= 6; i++) {
        story.setFlag(`path${i}_solved`, true);
      }
      if (story.getDecisionHistory().length === 0) {
        story.recordDecision({
          id: 'cp_demo_1',
          sceneId: 'path1_graumaennchen',
          nodeId: 'grey_beam_shown',
          optionId: 'opt_grey_beam_shown_1',
          npcId: 'graumaennchen',
          oceanDelta: { O: 2, C: 2, A: 2 },
          summaryText: 'Am Silberstollen hast du Neugier und Verantwortung verbunden.',
        });
        story.recordDecision({
          id: 'cp_demo_2',
          sceneId: 'path3_riese',
          nodeId: 'giant_dilemma',
          optionId: 'giant_opt_compromise',
          npcId: 'riese',
          oceanDelta: { O: 2, A: 2, C: 1 },
          summaryText: 'Am Quellenweg hast du einen Ausgleich zwischen Tal und Heimat gesucht.',
        });
      }
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
      const gatePos = this.state.getGatePosition();
      teleportTo(gatePos.x + 2.8, gatePos.z + 2.8);
      this.syncStoryMetaFlags(true);
      this.hud.showToast('✨ Testpunkt: Finale am offenen Steintor! Klicke auf das Tor.', 3800);
    }
  }

  private closeDialogueAndSpeech(): void {
    this.clearDialogueAutoTimer();
    const currentNode = this.dialogue.getCurrentNode();
    const isCreatureDialogue = currentNode?.id.startsWith('creature_') ?? false;
    this.dialogue.closeDialogue();
    this.speech.stop();
    if (isCreatureDialogue) {
      this.triggerCreatureFlee();
    }
  }

  private toggleChestWithSound(): void {
    const story = this.dialogue.getStoryState();
    const pendingRewards = this.inventory.getPendingChestRewards(this.dialogue);
    const canOpenChest =
      story.hasFlag('any_mission_solved') ||
      pendingRewards.length > 0 ||
      this.inventory.getUnlockedItems().length > 0;

    // Solange noch keine Mission abgeschlossen wurde, hält Arvid den Spieler von der Truhe fern
    if (!this.state.isChestOpen() && !canOpenChest) {
      this.scene.triggerGuideCheers();
      this.openNpcDialogue('chest');
      return;
    }

    const nowOpen = this.state.toggleChest();
    if (nowOpen) {
      story.setFlag('chest_opened', true);
      this.syncStoryMetaFlags(true);
      this.sound.playChestOpenFanfare();
      const newItems = this.inventory.collectChestRewards(this.dialogue);
      if (newItems.length > 0) {
        this.scene.triggerPlayerCelebrate();
        for (const item of newItems) {
          this.hud.showToast(
            `🎁 Neues Charakter-Item erhalten: ${item.name}! In deiner Sammlung (🎒) abgelegt.`,
            4500
          );
        }
      } else {
        this.hud.showToast('In der Schatztruhe liegt derzeit keine neue Belohnung.', 3200);
      }
    } else {
      this.sound.playChestCloseSound();
    }
  }

  /**
   * Lässt die Spielfigur mit doppelter Geschwindigkeit (13.0 m/s)
   * flüssig zur zentralen 7-Wegekreuzung zurücklaufen.
   */
  public returnToClearing(): void {
    this.closeDialogueAndSpeech();
    this.clearPendingActions();
    this.state.returnToClearing();
  }

  public jumpToClearing(): void {
    this.closeDialogueAndSpeech();
    this.clearPendingActions();
    const pos = this.state.jumpToClearing();
    this.scene.snapCameraToPlayer(pos);
    this.sound.playFootstep();
  }

  public setTerrainPreset(presetKey: TerrainPresetKey): void {
    this.scene.setTerrainPreset(presetKey);
    this.hud.setTerrainPreset(presetKey);
  }

  /**
   * Ermittelt anhand des Spielfortschritts (Obsidian-Canvas-Prioritätsregeln) den passenden Startknoten für Waldhüter Arvid.
   */
  private resolveArvidDialogueNode(): string {
    return this.dialogue.resolveEntryNode('arvid') ?? 'arvid_idle';
  }

  private initiateTalkToNpc(): void {
    this.clearPendingActions();
    this.scene.triggerGuideCheers();
    if (this.state.isNearNpc()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('arvid', 'root');
    } else {
      this.pendingTalkToNpc = true;
      this.state.setTargetToNpc();
    }
  }

  private initiateTalkToGreyMan(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearGreyMan()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('graumaennchen', 'grey_root');
    } else {
      this.pendingTalkToGreyMan = true;
      this.state.setTargetToGreyMan();
    }
  }

  private initiateTalkToNixie(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearNixie()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('nixe', 'nixie_root');
    } else {
      this.pendingTalkToNixie = true;
      this.state.setTargetToNixie();
    }
  }

  private initiateTalkToGiant(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearGiant()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('riese', 'giant_root');
    } else {
      this.pendingTalkToGiant = true;
      this.state.setTargetToGiant();
    }
  }

  private initiateTalkToWoodWoman(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearWoodWoman()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('holzweibchen', 'wood_woman_root');
    } else {
      this.pendingTalkToWoodWoman = true;
      this.state.setTargetToWoodWoman();
    }
  }

  private initiateTalkToDevil(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearDevil()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('teufel', 'devil_root');
    } else {
      this.pendingTalkToDevil = true;
      this.state.setTargetToDevil();
    }
  }

  private initiateTalkToWildHunter(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearWildHunter()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('wilderjaeger', 'hunter_root');
    } else {
      this.pendingTalkToWildHunter = true;
      this.state.setTargetToWildHunter();
    }
  }

  private initiateTalkToWoodWomanLodge(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearWoodWomanLodge()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('holzweibchen_lodge', 'wood_lodge_root');
    } else {
      this.pendingTalkToWoodWomanLodge = true;
      this.state.setTargetToWoodWomanLodge();
    }
  }

  private initiateInspectGate(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearGate()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('tor', 'gate_root');
    } else {
      this.pendingInspectGate = true;
      this.state.setTargetToGate();
    }
  }

  private initiateToggleChest(): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    if (this.state.isNearChest()) {
      this.state.clearTargetPosition();
      this.toggleChestWithSound();
    } else {
      this.pendingToggleChest = true;
      this.state.setTargetToChest();
    }
  }

  private initiateTalkToCreature(): void {
    if (this.state.isCreatureFled()) return;
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    this.scene.startCreatureHobbing();
    if (this.state.isNearCreature()) {
      this.state.clearTargetPosition();
      this.openNpcDialogue('lupo', 'creature_root');
    } else {
      this.pendingTalkToCreature = true;
      this.state.setTargetToCreature();
    }
  }

  private triggerCreatureFlee(): void {
    if (this.state.isCreatureFled()) return;
    this.state.setCreatureFled(true);
    this.scene.triggerCreatureRunAway();
    this.hud.showToast(
      'Das Fabelwesen Lupo huscht mit flinken Sprüngen über den Weg und verschwindet im Wald...'
    );
  }

  private resolveMushroomDialogueNode(pathId: number): string {
    if (pathId === 1) {
      return this.dialogue.resolveEntryNode('morchel') ?? 'mushroom_1_root';
    }
    if (pathId === 7) {
      return this.dialogue.resolveEntryNode('torpilz') ?? 'mushroom_7_idle';
    }
    return `mushroom_${pathId}_root`;
  }

  private initiateTalkToMushroom(pathId: number): void {
    this.clearPendingActions();
    this.closeDialogueAndSpeech();
    this.scene.triggerMushroomJump(pathId);
    if (this.state.isNearMushroom(pathId)) {
      this.state.clearTargetPosition();
      this.openDialogueNode(this.resolveMushroomDialogueNode(pathId));
    } else {
      this.pendingTalkToMushroom = pathId;
      this.state.setTargetToMushroom(pathId);
    }
  }

  private handleDialogueOption(optionIndex: number): void {
    const currentNode = this.dialogue.getCurrentNode();
    const isCreatureDialogue = currentNode?.id.startsWith('creature_') ?? false;
    const { node, action, worldEvents } = this.dialogue.selectOption(optionIndex, {
      hasItem: (itemId) => this.inventory.hasItem(itemId),
    });

    this.syncStoryMetaFlags(true);

    if (node) {
      this.speakDialogueNode(node);
      this.checkDialogueAutoAdvance(node);
    } else {
      this.clearDialogueAutoTimer();
      this.speech.stop();
      if (isCreatureDialogue || action?.type === 'creature_flee') {
        this.triggerCreatureFlee();
      }
    }
    if (action?.type === 'creature_flee') {
      this.triggerCreatureFlee();
    } else if (action?.type === 'select_path') {
      this.clearPendingActions();
      this.state.setTargetToPathEntrance(action.pathId);
    } else if (action?.type === 'walk_to_grey_man') {
      this.initiateTalkToGreyMan();
    } else if (action?.type === 'walk_to_nixie') {
      this.initiateTalkToNixie();
    } else if (action?.type === 'walk_to_giant') {
      this.initiateTalkToGiant();
    } else if (action?.type === 'walk_to_wood_woman') {
      this.initiateTalkToWoodWoman();
    } else if (action?.type === 'walk_to_devil') {
      this.initiateTalkToDevil();
    } else if (action?.type === 'walk_to_wild_hunter') {
      this.initiateTalkToWildHunter();
    } else if (action?.type === 'walk_to_gate') {
      this.initiateInspectGate();
    }

    // Deklarative Welt-Events aus dem Obsidian-Canvas verarbeiten (z. B. unblock_path_7, No-Go, Steintor-Analyse)
    this.handleWorldEvents(worldEvents);

    // Fallback: Wenn der Erstkontakt mit Waldhüter Arvid geführt wurde, wird die Sperre im Rücken zum Tor aufgehoben
    const story = this.dialogue.getStoryState();
    if (
      this.state.isPath7GateBlocked() &&
      (story.isSceneCompleted('arvid_intro') ||
        story.hasFlag('arvid_met') ||
        this.dialogue.isDialogueCompleted('root'))
    ) {
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
      this.hud.showToast('Der dichte Nebel im Rücken hat sich gelichtet – der Pfad zum Tor ist nun frei!', 4000);
    }
  }

  private onKeyDown = (event: KeyboardEvent): void => {
    this.sound.unlock();
    const key = event.key.toLowerCase();

    if (event.key === 'Escape') {
      if (this.analysisModal.isOpen()) {
        this.analysisModal.close();
        return;
      }
      if (this.dialogue.isOpen()) {
        this.closeDialogueAndSpeech();
        return;
      }
      if (this.hud.isAnyModalOpen()) {
        this.hud.closeAllModals();
        return;
      }
    }

    // Charakteranalyse-Zwischenbilanz per Taste C umschalten
    if (key === 'c' && !this.dialogue.isOpen()) {
      if (this.analysisModal.isOpen()) {
        this.analysisModal.close();
      } else {
        this.openCharacterAnalysis('preview');
      }
      return;
    }

    // Tagebuch & Quests per Taste J umschalten
    if (key === 'j') {
      this.hud.toggleJournalModal();
      return;
    }

    // Charakter-Items-Sammlung per Taste I umschalten
    if (key === 'i') {
      this.hud.toggleInventoryModal();
      return;
    }

    // Performance-Metriken per Taste P oder F3 umschalten
    if (key === 'p' || event.key === 'F3') {
      this.hud.togglePerfModal();
      return;
    }

    // Wenn ein Gespräch offen ist, wählen die Zahlentasten 1–8 die Dialogoptionen
    if (this.dialogue.isOpen()) {
      if (key >= '1' && key <= '8') {
        const optionIdx = Number(key) - 1;
        this.handleDialogueOption(optionIdx);
        return;
      }
    } else {
      // Wenn kein Gespräch offen ist, schalten die Zahlentasten 1–4 die Boden- und Wegtexturen um
      if (key === '1') {
        this.setTerrainPreset('erzgebirge');
        return;
      }
      if (key === '2') {
        this.setTerrainPreset('sonnig');
        return;
      }
      if (key === '3') {
        this.setTerrainPreset('mooswald');
        return;
      }
      if (key === '4') {
        this.setTerrainPreset('smaragd');
        return;
      }
    }

    // Taste F oder Enter: kontextabhängige Interaktion
    if (key === 'f' || event.key === 'Enter') {
      if (!this.dialogue.isOpen()) {
        if (this.state.isNearCreature()) {
          this.initiateTalkToCreature();
        } else if (this.state.isNearWildHunter() && this.state.isNearWoodWomanLodge()) {
          const p = this.state.getPlayerPosition();
          const hunterPos = this.state.getWildHunterPosition();
          const woodPos = this.state.getWoodWomanLodgePosition();
          const dHunter = Math.hypot(p.x - hunterPos.x, p.z - hunterPos.z);
          const dWood = Math.hypot(p.x - woodPos.x, p.z - woodPos.z);
          if (dWood <= dHunter) {
            this.initiateTalkToWoodWomanLodge();
          } else {
            this.initiateTalkToWildHunter();
          }
        } else if (this.state.isNearWildHunter()) {
          this.initiateTalkToWildHunter();
        } else if (this.state.isNearWoodWomanLodge()) {
          this.initiateTalkToWoodWomanLodge();
        } else if (this.state.isNearDevil()) {
          this.initiateTalkToDevil();
        } else if (this.state.isNearWoodWoman()) {
          this.initiateTalkToWoodWoman();
        } else if (this.state.isNearGiant()) {
          this.initiateTalkToGiant();
        } else if (this.state.isNearNixie()) {
          this.initiateTalkToNixie();
        } else if (this.state.isNearGreyMan()) {
          this.initiateTalkToGreyMan();
        } else if (this.state.isNearGate()) {
          this.initiateInspectGate();
        } else if (this.state.isNearChest()) {
          this.initiateToggleChest();
        } else if (this.state.isNearNpc()) {
          this.initiateTalkToNpc();
        } else {
          const selected = this.state.getSelectedPath();
          if (selected?.id === 7 && this.state.getPlayerPosition().x < -8) {
            this.initiateInspectGate();
          } else if (selected?.id === 6 && this.state.getPlayerPosition().x < -8) {
            this.initiateTalkToWildHunter();
          } else if (selected?.id === 5 && this.state.getPlayerPosition().z > 8) {
            this.initiateTalkToDevil();
          } else if (selected?.id === 4 && this.state.getPlayerPosition().z > 8) {
            this.initiateTalkToWoodWoman();
          } else if (selected?.id === 3 && this.state.getPlayerPosition().x > 8) {
            this.initiateTalkToGiant();
          } else if (selected?.id === 2 && this.state.getPlayerPosition().x > 8) {
            this.initiateTalkToNixie();
          } else if (selected?.id === 1 && this.state.getPlayerPosition().z < -8) {
            this.initiateTalkToGreyMan();
          } else {
            this.initiateTalkToNpc();
          }
        }
        return;
      }
    }

    this.pressedKeys.add(key);

    // Direktwahl der Wege 1 bis 7 über Zahlentasten (nur auf der Kreuzung und wenn kein Dialog offen ist)
    if (!this.dialogue.isOpen() && this.state.isOnClearing() && key >= '1' && key <= '7') {
      const pathId = Number(key);
      this.clearPendingActions();
      this.state.setTargetToPathEntrance(pathId);
    }

    // Taste M: Dezent schwebende Hintergrundmusik ein-/ausschalten
    if (key === 'm') {
      this.sound.unlock();
      const enabled = this.sound.toggleMusic();
      this.hud.setMusicActive(enabled);
      this.hud.showToast(
        enabled ? '🎵 Hintergrundmusik: Aktiviert' : '🔇 Hintergrundmusik: Stumm'
      );
      return;
    }

    // Schneller Rücklauf zur 7-Wegekreuzung per Taste 0 oder Backspace (wenn auf Wegen unterwegs und kein Dialog offen)
    if (!this.dialogue.isOpen() && !this.state.isOnClearing() && (key === '0' || key === 'backspace')) {
      this.returnToClearing();
      return;
    }
  };

  private onKeyUp = (event: KeyboardEvent): void => {
    this.pressedKeys.delete(event.key.toLowerCase());
  };

  private onPointerDown = (event: PointerEvent): void => {
    this.activePointers.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });

    if (this.activePointers.size === 1) {
      this.sound.unlock();
      this.isPointerDown = true;
      this.isDraggingCamera = false;
      this.isPinching = false;
      this.pointerDownButton = event.button;
      this.pointerStartX = event.clientX;
      this.pointerStartY = event.clientY;
      this.lastPointerX = event.clientX;
      this.lastPointerY = event.clientY;
    } else if (this.activePointers.size >= 2) {
      // Zwei-Finger-Geste (Pinch-to-Zoom) initiiert: Drehung unterbrechen und Startabstand messen
      this.isPinching = true;
      this.isDraggingCamera = false;
      const [p1, p2] = Array.from(this.activePointers.values());
      this.lastPinchDistance = Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY);
    }
  };

  private onPointerMove = (event: PointerEvent): void => {
    if (this.activePointers.has(event.pointerId)) {
      this.activePointers.set(event.pointerId, { clientX: event.clientX, clientY: event.clientY });
    }

    // Gestensteuerung auf mobilen Geräten: Zwei-Finger-Pinch zum stufenlosen Zoomen der Kamera
    if (this.activePointers.size >= 2) {
      this.isPinching = true;
      this.isDraggingCamera = false;
      const [p1, p2] = Array.from(this.activePointers.values());
      const currentDist = Math.hypot(p1.clientX - p2.clientX, p1.clientY - p2.clientY);

      if (this.lastPinchDistance > 0) {
        const diff = currentDist - this.lastPinchDistance;
        if (Math.abs(diff) > 0.5) {
          // diff > 0 -> Finger spreizen auseinander -> Hineinzoomen (Kameradistanz verringern)
          // diff < 0 -> Finger ziehen zusammen -> Herauszoomen (Kameradistanz vergrößern)
          const zoomDelta = -diff * 0.018;
          this.scene.zoomCamera(zoomDelta);
        }
      }
      this.lastPinchDistance = currentDist;
      return;
    }

    // Falls gerade ein Pinch beendet wird (noch ein Finger auf dem Display),
    // keine unerwünschte Kameradrehung oder Raycasting durchführen
    if (this.isPinching) {
      return;
    }

    if (this.isPointerDown) {
      const totalDist = Math.hypot(
        event.clientX - this.pointerStartX,
        event.clientY - this.pointerStartY
      );

      if (totalDist > 5 || this.pointerDownButton === 2 || this.pointerDownButton === 1) {
        this.isDraggingCamera = true;
      }

      if (this.isDraggingCamera) {
        const dx = event.clientX - this.lastPointerX;
        const dy = event.clientY - this.lastPointerY;
        this.scene.rotateCamera(-dx * 0.007, dy * 0.005);
        this.canvas.style.cursor = 'grabbing';
      }

      this.lastPointerX = event.clientX;
      this.lastPointerY = event.clientY;
      return;
    }

    // Mauskoordinaten für den nächsten Animationsframe merken (verhindert hunderte Raycasts pro Sekunde)
    this.currentPointerClientX = event.clientX;
    this.currentPointerClientY = event.clientY;
    this.hasPendingPointerHover = true;
  };

  /**
   * Führt das Raycasting zur Objektauswahl und Cursor-Hervorhebung exakt einmal pro Animationsframe aus,
   * falls sich die Maus bewegt hat (Framerate-Schutz bei High-DPI-/Gaming-Mäusen).
   */
  private updatePointerHover(): void {
    if (!this.hasPendingPointerHover || this.isPointerDown) {
      return;
    }
    this.hasPendingPointerHover = false;

    const hit = this.scene.raycastFromMouse(this.currentPointerClientX, this.currentPointerClientY);
    if (!hit) {
      this.scene.setHoveredPathId(null);
      this.scene.setNpcHovered(false);
      this.scene.setGreyManHovered(false);
      this.scene.setNixieHovered(false);
      this.scene.setGiantHovered(false);
      this.scene.setWoodWomanHovered(false);
      this.scene.setDevilHovered(false);
      this.scene.setWildHunterHovered(false);
      this.scene.setWoodWomanLodgeHovered(false);
      this.scene.setGateHovered(false);
      this.scene.setBoulderHovered(false);
      this.scene.setPuddleHovered(false);
      this.scene.setStreamHovered(false);
      this.scene.setLogHovered(false);
      this.scene.setFireHovered(false);
      this.scene.setHerbsHovered(false);
      this.scene.setChestHovered(false);
      this.scene.setSignpostCapHovered(false);
      this.canvas.style.cursor = 'grab';
      return;
    }

    this.scene.setHoveredPathId(
      hit.kind === 'sign' || hit.kind === 'path' || hit.kind === 'gemstone' ? hit.pathId : null
    );
    this.scene.setNpcHovered(hit.kind === 'npc');
    this.scene.setGreyManHovered(hit.kind === 'grey_man' || hit.kind === 'cave');
    this.scene.setNixieHovered(hit.kind === 'nixie' || hit.kind === 'pond');
    this.scene.setGiantHovered(hit.kind === 'giant' || hit.kind === 'weir');
    this.scene.setWoodWomanHovered(hit.kind === 'wood_woman' || hit.kind === 'lumber_camp');
    this.scene.setDevilHovered(hit.kind === 'devil' || hit.kind === 'hell_chasm');
    this.scene.setWildHunterHovered(hit.kind === 'wild_hunter' || hit.kind === 'hunting_lodge');
    this.scene.setWoodWomanLodgeHovered(hit.kind === 'wood_woman_lodge' || hit.kind === 'herb_garden');
    this.scene.setGateHovered(hit.kind === 'gate');
    this.scene.setCreatureHovered(hit.kind === 'creature');
    this.scene.setMushroomHovered(hit.kind === 'mushroom_creature' ? hit.pathId : null);
    this.scene.setBoulderHovered(hit.kind === 'boulder');
    this.scene.setPuddleHovered(hit.kind === 'puddle');
    this.scene.setStreamHovered(hit.kind === 'stream');
    this.scene.setLogHovered(hit.kind === 'log');
    this.scene.setFireHovered(hit.kind === 'fire');
    this.scene.setHerbsHovered(hit.kind === 'herbs');
    this.scene.setPath7GateBlockHovered(hit.kind === 'path7_gate_block');
    this.scene.setChestHovered(hit.kind === 'chest');
    this.scene.setSignpostCapHovered(hit.kind === 'signpost_cap');
    this.scene.setSignpostBaseHovered(hit.kind === 'signpost_base');

    this.canvas.style.cursor = hit.kind === 'ground' ? 'default' : 'pointer';
  };

  private onPointerCancel = (event: PointerEvent): void => {
    this.onPointerUp(event);
  };

  private onPointerUp = (event: PointerEvent): void => {
    this.activePointers.delete(event.pointerId);

    if (this.activePointers.size < 2) {
      this.lastPinchDistance = 0;
    }

    // Wenn ein Pinch aktiv war, sicherstellen, dass beim Loslassen kein Klick/Tap ausgelöst wird
    if (this.isPinching) {
      if (this.activePointers.size === 0) {
        this.isPinching = false;
        this.isPointerDown = false;
        this.isDraggingCamera = false;
        this.canvas.style.cursor = 'default';
      }
      return;
    }

    if (!this.isPointerDown) {
      return;
    }

    const wasDragging = this.isDraggingCamera;
    const button = this.pointerDownButton;
    this.isPointerDown = false;
    this.isDraggingCamera = false;
    this.canvas.style.cursor = 'default';

    if (!wasDragging && button === 0) {
      const hit = this.scene.raycastFromMouse(event.clientX, event.clientY);
      if (!hit) {
        return;
      }

      if (hit.kind === 'npc') {
        this.initiateTalkToNpc();
        return;
      }

      if (hit.kind === 'grey_man' || hit.kind === 'cave') {
        this.initiateTalkToGreyMan();
        return;
      }

      if (hit.kind === 'nixie' || hit.kind === 'pond') {
        this.initiateTalkToNixie();
        return;
      }

      if (hit.kind === 'giant' || hit.kind === 'weir') {
        this.initiateTalkToGiant();
        return;
      }

      if (hit.kind === 'wood_woman' || hit.kind === 'lumber_camp') {
        this.initiateTalkToWoodWoman();
        return;
      }

      if (hit.kind === 'devil' || hit.kind === 'hell_chasm') {
        this.initiateTalkToDevil();
        return;
      }

      if (hit.kind === 'wild_hunter' || hit.kind === 'hunting_lodge') {
        this.initiateTalkToWildHunter();
        return;
      }

      if (hit.kind === 'wood_woman_lodge' || hit.kind === 'herb_garden') {
        this.initiateTalkToWoodWomanLodge();
        return;
      }

      if (hit.kind === 'gate') {
        this.initiateInspectGate();
        return;
      }

      if (hit.kind === 'creature') {
        this.initiateTalkToCreature();
        return;
      }

      if (hit.kind === 'mushroom_creature') {
        this.initiateTalkToMushroom(hit.pathId);
        return;
      }

      if (hit.kind === 'world_tree') {
        this.hud.showToast('Der uralte Weltenbaum: Seine mächtigen Wurzeln verbinden die Reiche des Wassers und der Berge.');
        return;
      }

      if (hit.kind === 'path7_gate_block') {
        this.hud.showToast('Dichter, undurchdringlicher Waldnebel versperrt den Weg. Sprich zuerst mit Waldhüter Arvid an der Schutzhütte!', 4200);
        return;
      }

      if (hit.kind === 'gemstone') {
        if (hit.pathId === 1 && this.state.isPath1Blocked()) {
          // Klick auf den rotierenden grünen Smaragd von Weg 1 entfernt den blockierenden Felsbrocken!
          this.state.removePath1Boulder();
          this.scene.pulseGemstone(1);
          this.scene.removePath1BoulderVisual();
          this.sound.playBoulderBreakSound();
          this.clearPendingActions();
          this.closeDialogueAndSpeech();
          this.state.setTargetToPathEntrance(1);
          return;
        }

        if (hit.pathId === 2 && this.state.isPath2Blocked()) {
          // Klick auf den rotierenden türkisfarbenen Aquamarin von Weg 2 lässt die Wasserpfütze versickern!
          this.state.removePath2Puddle();
          this.scene.pulseGemstone(2);
          this.scene.removePath2PuddleVisual();
          this.sound.playPuddleDrainSound();
          this.clearPendingActions();
          this.closeDialogueAndSpeech();
          this.state.setTargetToPathEntrance(2);
          return;
        }

        if (hit.pathId === 3 && this.state.isPath3Blocked()) {
          // Klick auf den rotierenden saphirblauen Edelstein von Weg 3 bändigt den Gebirgsbach!
          this.state.removePath3Stream();
          this.scene.pulseGemstone(3);
          this.scene.removePath3StreamVisual();
          this.sound.playStreamDrainSound();
          this.clearPendingActions();
          this.closeDialogueAndSpeech();
          this.state.setTargetToPathEntrance(3);
          return;
        }

        if (hit.pathId === 4 && this.state.isPath4Blocked()) {
          // Klick auf den rotierenden bernsteinfarbenen Edelstein von Weg 4 lässt den Baumstamm zerbersten!
          this.state.removePath4Log();
          this.scene.pulseGemstone(4);
          this.scene.removePath4LogVisual();
          this.sound.playLogBreakSound();
          this.clearPendingActions();
          this.closeDialogueAndSpeech();
          this.state.setTargetToPathEntrance(4);
          return;
        }

        if (hit.pathId === 5 && this.state.isPath5Blocked()) {
          // Klick auf den rotierenden roten Rubin von Weg 5 löscht die Flammenwand!
          this.state.removePath5Fire();
          this.scene.pulseGemstone(5);
          this.scene.removePath5FireVisual();
          this.sound.playFireExtinguishSound();
          this.clearPendingActions();
          this.closeDialogueAndSpeech();
          this.state.setTargetToPathEntrance(5);
          return;
        }

        if (hit.pathId === 6 && this.state.isPath6Blocked()) {
          // Klick auf den rotierenden violetten Amethyst von Weg 6 lässt Geländer und Kräuter weichen!
          this.state.removePath6Herbs();
          this.scene.pulseGemstone(6);
          this.scene.removePath6HerbsVisual();
          this.sound.playHerbsClearSound();
          this.clearPendingActions();
          this.closeDialogueAndSpeech();
          this.state.setTargetToPathEntrance(6);
          return;
        }

        this.scene.pulseGemstone(hit.pathId);
        this.clearPendingActions();
        this.closeDialogueAndSpeech();
        this.state.setTargetToPathEntrance(hit.pathId);
        return;
      }

      if (hit.kind === 'chest') {
        this.initiateToggleChest();
        return;
      }

      if (hit.kind === 'signpost_cap') {
        // Klick auf die Spitze des Wegweisers löst alle Wegsperren auf!
        const hadBarriers = this.state.removeAllPathBarriers();
        this.scene.pulseSignpostCap();
        this.scene.removeAllBarriersVisual();
        this.scene.pulseAllGemstones();
        this.sound.playAllBarriersClearSound();
        this.clearPendingActions();
        this.closeDialogueAndSpeech();
        if (hadBarriers) {
          this.hud.showToast('Ein uralter Zauber durchströmt den Wegweiser – alle Wegsperren lösen sich auf!', 3500);
        } else {
          this.hud.showToast('Die Spitze des Wegweisers leuchtet auf – alle Wege sind bereits frei.', 2800);
        }
        return;
      }

      if (hit.kind === 'signpost_base') {
        // Klick auf den Sockel des Wegweisers hebt die Wegbegrenzung auf (Freies Erkunden des gesamten Geländes)
        const disabled = this.state.togglePathBoundary();
        this.scene.pulseSignpostBase(disabled);
        this.sound.playGemstoneSolved();
        this.clearPendingActions();
        this.closeDialogueAndSpeech();
        if (disabled) {
          this.hud.showToast('🌿 Wegbegrenzung aufgehoben: Du kannst nun das gesamte Gelände frei durchlaufen!', 3800);
        } else {
          this.hud.showToast('🧭 Wegbegrenzung wieder aktiv: Wandern entlang der Pfade.', 2800);
        }
        return;
      }


      this.clearPendingActions();
      this.closeDialogueAndSpeech();

      if (hit.kind === 'sign') {
        this.state.setTargetToPathEntrance(hit.pathId);
      } else if (hit.kind === 'path') {
        this.state.selectPath(hit.pathId);
        this.state.setTargetPosition(hit.point.x, hit.point.z);
      } else if (hit.kind === 'hut') {
        this.state.setTargetToHut();
      } else if (hit.kind === 'signpost') {
        this.state.setTargetToSignpost();
      } else if (hit.kind === 'ground') {
        this.state.setTargetPosition(hit.point.x, hit.point.z);
      }
    }
  };

  private onWheel = (event: WheelEvent): void => {
    event.preventDefault();
    this.scene.zoomCamera(event.deltaY * 0.01);
  };

  private onContextMenu = (event: MouseEvent): void => {
    event.preventDefault();
  };

  private onPreventDefault = (event: Event): void => {
    event.preventDefault();
  };

  private handleInput(dtSeconds: number): void {
    const speed = 6.5 * dtSeconds;
    let forward = 0;
    let strafe = 0;

    if (this.pressedKeys.has('w') || this.pressedKeys.has('arrowup')) {
      forward += 1;
    }
    if (this.pressedKeys.has('s') || this.pressedKeys.has('arrowdown')) {
      forward -= 1;
    }
    if (this.pressedKeys.has('a') || this.pressedKeys.has('arrowleft')) {
      strafe -= 1;
    }
    if (this.pressedKeys.has('d') || this.pressedKeys.has('arrowright')) {
      strafe += 1;
    }

    if (this.pressedKeys.has('q')) {
      this.scene.rotateCamera(-1.6 * dtSeconds);
    }
    if (this.pressedKeys.has('e')) {
      this.scene.rotateCamera(1.6 * dtSeconds);
    }
    if (this.pressedKeys.has('r') || this.pressedKeys.has('pageup')) {
      this.scene.rotateCamera(0, -1.3 * dtSeconds);
    }
    if (this.pressedKeys.has('f') || this.pressedKeys.has('pagedown')) {
      this.scene.rotateCamera(0, 1.3 * dtSeconds);
    }

    const prevPos = this.state.getPlayerPosition();

    if (forward !== 0 || strafe !== 0) {
      this.clearPendingActions();
      this.state.clearTargetPosition();
      const len = Math.hypot(forward, strafe);
      const normForward = forward / len;
      const normStrafe = strafe / len;

      const angle = this.scene.getCameraOrbitAngle();
      const dx = (-Math.sin(angle) * normForward + Math.cos(angle) * normStrafe) * speed;
      const dz = (-Math.cos(angle) * normForward - Math.sin(angle) * normStrafe) * speed;

      this.state.movePlayer(dx, dz);
      if (
        !this.state.isNearNpc() &&
        !this.state.isNearGreyMan() &&
        !this.state.isNearNixie() &&
        !this.state.isNearGiant() &&
        !this.state.isNearWoodWoman() &&
        !this.state.isNearDevil() &&
        !this.state.isNearWildHunter() &&
        !this.state.isNearWoodWomanLodge() &&
        !this.state.isNearGate() &&
        this.dialogue.isOpen()
      ) {
        this.closeDialogueAndSpeech();
      }
    } else {
      this.state.updateAutoWalk(dtSeconds);
      if (this.pendingTalkToNpc && this.state.isNearNpc()) {
        this.pendingTalkToNpc = false;
        this.state.clearTargetPosition();
        this.scene.triggerGuideCheers();
        this.openDialogueNode(this.resolveArvidDialogueNode());
      }
      if (this.pendingTalkToGreyMan && this.state.isNearGreyMan()) {
        this.pendingTalkToGreyMan = false;
        this.state.clearTargetPosition();
        this.openNpcDialogue('graumaennchen', 'grey_root');
      }
      if (this.pendingTalkToNixie && this.state.isNearNixie()) {
        this.pendingTalkToNixie = false;
        this.state.clearTargetPosition();
        this.openNpcDialogue('nixe', 'nixie_root');
      }
      if (this.pendingTalkToGiant && this.state.isNearGiant()) {
        this.pendingTalkToGiant = false;
        this.state.clearTargetPosition();
        this.openNpcDialogue('riese', 'giant_root');
      }
      if (this.pendingTalkToWoodWoman && this.state.isNearWoodWoman()) {
        this.pendingTalkToWoodWoman = false;
        this.state.clearTargetPosition();
        this.openNpcDialogue('holzweibchen', 'wood_woman_root');
      }
      if (this.pendingTalkToDevil && this.state.isNearDevil()) {
        this.pendingTalkToDevil = false;
        this.state.clearTargetPosition();
        this.openNpcDialogue('teufel', 'devil_root');
      }
      if (this.pendingTalkToWildHunter && this.state.isNearWildHunter()) {
        this.pendingTalkToWildHunter = false;
        this.state.clearTargetPosition();
        this.openNpcDialogue('wilderjaeger', 'hunter_root');
      }
      if (this.pendingTalkToWoodWomanLodge && this.state.isNearWoodWomanLodge()) {
        this.pendingTalkToWoodWomanLodge = false;
        this.state.clearTargetPosition();
        this.openNpcDialogue('holzweibchen_lodge', 'wood_lodge_root');
      }
      if (this.pendingTalkToCreature && this.state.isNearCreature()) {
        this.pendingTalkToCreature = false;
        this.state.clearTargetPosition();
        this.scene.startCreatureHobbing();
        this.openNpcDialogue('lupo', 'creature_root');
      }
      if (
        this.pendingTalkToMushroom !== null &&
        this.state.isNearMushroom(this.pendingTalkToMushroom)
      ) {
        const pathId = this.pendingTalkToMushroom;
        this.pendingTalkToMushroom = null;
        this.state.clearTargetPosition();
        this.scene.triggerMushroomJump(pathId);
        this.openDialogueNode(this.resolveMushroomDialogueNode(pathId));
      }
      if (this.pendingInspectGate && this.state.isNearGate()) {
        this.pendingInspectGate = false;
        this.state.clearTargetPosition();
        this.openNpcDialogue('tor', 'gate_root');
      }
      if (this.pendingToggleChest && this.state.isNearChest()) {
        this.pendingToggleChest = false;
        this.state.clearTargetPosition();
        this.toggleChestWithSound();
      }
    }

    // Automatische Aufhebung der Torwegsperre, sobald mit Arvid gesprochen wurde
    if (this.state.isPath7GateBlocked() && this.dialogue.isDialogueCompleted('root')) {
      this.state.unblockPath7Gate();
      this.scene.removePath7GateBlockVisual();
    }

    const newPos = this.state.getPlayerPosition();
    const movedDist = Math.hypot(newPos.x - prevPos.x, newPos.z - prevPos.z);
    if (movedDist > 0.004) {
      this.stepDistanceAccumulator += movedDist;
      if (this.stepDistanceAccumulator >= 1.45) {
        this.stepDistanceAccumulator -= 1.45;
        this.sound.playFootstep();
      }
    } else {
      // Beim Anhalten vorladen, damit beim nächsten Loslaufen rasch der erste Schritt erklingt
      this.stepDistanceAccumulator = 1.15;
    }
  }

  private loop = (now: number): void => {
    const dtSeconds = Math.min((now - this.lastTime) / 1000, 0.1);
    this.lastTime = now;

    this.handleInput(dtSeconds);
    this.updatePointerHover();
    this.sound.updateAmbientBirds(dtSeconds, this.dialogue.isOpen());
    this.sound.updateAmbientMusic(dtSeconds, this.dialogue.isOpen(), this.state.getPlayerPosition());

    const poi = this.state.getActivePointOfInterest();
    const currentPath = this.state.getCurrentOrClosestPath();
    const selectedPath = this.state.getSelectedPath();
    const selectedId = selectedPath ? selectedPath.id : (currentPath ? currentPath.id : null);

    try {
      this.scene.update(
        this.state.getPlayerPosition(),
        selectedId,
        this.state.getTargetPosition(),
        dtSeconds,
        this.dialogue.isOpen(),
        this.state.isChestOpen()
      );
      this.hud.update(
        poi,
        selectedId,
        this.dialogue.getCurrentNode(),
        this.state.isChestOpen(),
        this.state.isOnClearing(),
        currentPath,
        this.scene.getRenderMetrics()
      );
    } catch (err) {
      console.error('[RenderLoop] Fehler im Render-Zyklus:', err);
    }

    this.animationFrameId = requestAnimationFrame(this.loop);
  };

  public dispose(): void {
    cancelAnimationFrame(this.animationFrameId);
    this.debugPanel.close();
    this.speech.stop();
    window.removeEventListener('keydown', this.onKeyDown);
    window.removeEventListener('keyup', this.onKeyUp);
    this.canvas.removeEventListener('pointerdown', this.onPointerDown);
    window.removeEventListener('pointermove', this.onPointerMove);
    window.removeEventListener('pointerup', this.onPointerUp);
    window.removeEventListener('pointercancel', this.onPointerCancel);
    this.canvas.removeEventListener('wheel', this.onWheel);
    this.canvas.removeEventListener('contextmenu', this.onContextMenu);
    this.canvas.removeEventListener('gesturestart', this.onPreventDefault);
    this.canvas.removeEventListener('gesturechange', this.onPreventDefault);
    this.canvas.removeEventListener('gestureend', this.onPreventDefault);
    this.scene.dispose();
  }
}

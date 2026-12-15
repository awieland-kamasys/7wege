import {
  DialogueAction,
  DialogueNode,
  DialogueOption,
  GUIDE_DIALOGUE_NODES,
} from '../data/npcDialogues';
import {
  NpcEntryRule,
  StoryConditionContext,
  WorldEventRecord,
} from '../data/storyTypes';
import { PersonalitySystem } from './PersonalitySystem';
import { StoryState, hasNonZeroOceanDelta } from './StoryState';

export interface EvaluatedDialogueOption {
  option: DialogueOption;
  /** Ursprünglicher Index im node.options-Array */
  optionIndex: number;
  locked: boolean;
  lockedHint?: string;
  visited: boolean;
}

export interface DialogueStepResult {
  node: DialogueNode | null;
  action: DialogueAction | null;
  worldEvents: WorldEventRecord[];
}

export interface DialogueSystemConfig {
  nodes?: Readonly<Record<string, DialogueNode>>;
  entryRules?: readonly NpcEntryRule[];
  storyState?: StoryState;
  personality?: PersonalitySystem;
}

/**
 * Reine Spiellogik für das Kommunikations- und Story-Dialogsteuerungssystem (ohne Three.js).
 *
 * Unterstützt sowohl klassische Standarddialoge (abwärtskompatibel) als auch
 * datengetriebene Story-Szenen mit:
 * - deklarativen Bedingungen (`when`) auf Optionen und NPC-Einstiegsregeln,
 * - psychometrischen OCEAN-Impulsen (`ocean`) und Entscheidungs-Historie (`summary`),
 * - deklarativen Story-Effekten (`effects`, `onEnter`) und Welt-Events,
 * - sauberer Trennung zwischen „gesehen“ (`visitedNodes`) und „abgeschlossen“ (`completedScenes`).
 */
export class DialogueSystem {
  private readonly nodes: Readonly<Record<string, DialogueNode>>;
  private readonly entryRules: readonly NpcEntryRule[];
  private readonly storyState: StoryState;
  private readonly personality: PersonalitySystem;
  private currentNodeId: string | null = null;
  private currentRootNodeId: string | null = null;
  private currentResolvedText: string | null = null;
  private readonly lastVariantIndexByNode = new Map<string, number>();
  private readonly completedDialogues: Set<string> = new Set<string>();

  constructor(
    nodesOrConfig: Readonly<Record<string, DialogueNode>> | DialogueSystemConfig = GUIDE_DIALOGUE_NODES
  ) {
    if (isConfigObject(nodesOrConfig)) {
      this.nodes = nodesOrConfig.nodes ?? GUIDE_DIALOGUE_NODES;
      this.entryRules = nodesOrConfig.entryRules ?? [];
      this.storyState = nodesOrConfig.storyState ?? new StoryState();
      this.personality = nodesOrConfig.personality ?? new PersonalitySystem();
    } else {
      this.nodes = nodesOrConfig;
      this.entryRules = [];
      this.storyState = new StoryState();
      this.personality = new PersonalitySystem();
    }
  }

  public getStoryState(): StoryState {
    return this.storyState;
  }

  public getPersonalitySystem(): PersonalitySystem {
    return this.personality;
  }

  public isOpen(): boolean {
    return this.currentNodeId !== null;
  }

  public getCurrentNode(): DialogueNode | null {
    if (!this.currentNodeId) {
      return null;
    }
    const base = this.nodes[this.currentNodeId];
    if (!base) {
      return null;
    }
    if (this.currentResolvedText !== null && this.currentResolvedText !== base.text) {
      return { ...base, text: this.currentResolvedText };
    }
    return base;
  }

  /**
   * Wählt bei Knoten mit `textVariants` zufällig eine Textvariante aus
   * (vermeidet möglichst direkte Wiederholungen beim erneuten Ansprechen).
   */
  private resolveNodeText(node: DialogueNode): string {
    const variants = node.textVariants;
    if (!variants || variants.length <= 1) {
      return variants?.[0] ?? node.text;
    }
    const prevIdx = this.lastVariantIndexByNode.get(node.id);
    let nextIdx = Math.floor(Math.random() * variants.length);
    if (prevIdx !== undefined && nextIdx === prevIdx) {
      nextIdx = (nextIdx + 1 + Math.floor(Math.random() * (variants.length - 1))) % variants.length;
    }
    this.lastVariantIndexByNode.set(node.id, nextIdx);
    return variants[nextIdx];
  }

  /**
   * Erzeugt einen vollständigen Auswertungskontext für StoryConditions
   * (inkl. aktueller OCEAN-Werte und primärem Archetyp).
   */
  private buildConditionContext(extra?: StoryConditionContext): StoryConditionContext {
    return {
      hasItem: extra?.hasItem,
      getOceanNormalized: (trait) => {
        if (extra?.getOceanNormalized) {
          return extra.getOceanNormalized(trait);
        }
        return this.personality.computeNormalizedOcean(this.storyState)[trait];
      },
      getPrimaryArchetype: () => {
        if (extra?.getPrimaryArchetype) {
          return extra.getPrimaryArchetype();
        }
        return this.personality.evaluate(this.storyState).primaryArchetype.archetype.id;
      },
    };
  }

  /**
   * Ermittelt anhand der priorisierten NPC-Einstiegsregeln (z. B. aus Obsidian Canvas)
   * den passenden Startknoten für einen NPC.
   */
  public resolveEntryNode(npcId: string, context?: StoryConditionContext): string | null {
    const condContext = this.buildConditionContext(context);
    const matching = this.entryRules
      .filter((rule) => rule.npcId === npcId)
      .sort((a, b) => b.priority - a.priority);

    for (const rule of matching) {
      if (!this.nodes[rule.startNodeId]) {
        continue;
      }
      if (!rule.repeatable && !this.canStartDialogue(rule.startNodeId)) {
        continue;
      }
      if (this.storyState.evaluateCondition(rule.when, condContext)) {
        return rule.startNodeId;
      }
    }

    return null;
  }

  /**
   * Liefert alle aktuell sichtbaren (und ggf. mit lockedHint ausgegrauten) Antwortoptionen
   * des aktuellen Knotens.
   */
  public getVisibleOptions(context?: StoryConditionContext): EvaluatedDialogueOption[] {
    const current = this.getCurrentNode();
    if (!current) {
      return [];
    }

    const condContext = this.buildConditionContext(context);
    const result: EvaluatedDialogueOption[] = [];

    current.options.forEach((option, optionIndex) => {
      const conditionMet = this.storyState.evaluateCondition(option.when, condContext);
      if (!conditionMet && !option.lockedHint) {
        return;
      }
      const visited = Boolean(
        option.nextNodeId && this.storyState.hasVisitedNode(option.nextNodeId)
      );
      result.push({
        option,
        optionIndex,
        locked: !conditionMet,
        lockedHint: !conditionMet ? option.lockedHint : undefined,
        visited,
      });
    });

    return result;
  }

  /**
   * Prüft, ob ein Dialog oder eine Story-Szene bereits abgeschlossen wurde.
   * Wiederholbare Dialoge (repeatable) gelten niemals als abgeschlossen.
   */
  public isDialogueCompleted(dialogueId: string): boolean {
    const node = this.nodes[dialogueId];
    if (node?.repeatable) {
      return false;
    }
    if (this.storyState.isSceneCompleted(dialogueId)) {
      return true;
    }
    if (node?.sceneId && this.storyState.isSceneCompleted(node.sceneId)) {
      return true;
    }
    return this.completedDialogues.has(dialogueId);
  }

  /**
   * Prüft, ob ein Dialog gestartet werden kann (existiert und ist noch nicht abgeschlossen bzw. wiederholbar).
   */
  public canStartDialogue(startNodeId: string): boolean {
    const node = this.nodes[startNodeId];
    if (!node) {
      return false;
    }
    if (node.repeatable) {
      return true;
    }
    return !this.isDialogueCompleted(startNodeId);
  }

  /**
   * Startet oder öffnet ein Gespräch beim angegebenen Einstiegsknoten.
   * Gibt `null` zurück, wenn der Knoten nicht existiert oder dieser Dialog
   * bereits abgeschlossen wurde (außer bei wiederholbaren Dialogen).
   */
  public startDialogue(startNodeId = 'root'): DialogueNode | null {
    const node = this.nodes[startNodeId];
    if (!node) {
      return null;
    }
    if (!node.repeatable && this.isDialogueCompleted(startNodeId)) {
      return null;
    }
    this.currentRootNodeId = startNodeId;
    this.currentNodeId = startNodeId;
    this.currentResolvedText = this.resolveNodeText(node);
    this.storyState.markNodeVisited(startNodeId);
    this.storyState.applyEffects(node.onEnter);
    return this.getCurrentNode();
  }

  /**
   * Startet ein Gespräch für einen NPC über die priorisierten Einstiegsregeln.
   */
  public startNpcDialogue(npcId: string, context?: StoryConditionContext): DialogueNode | null {
    const startNodeId = this.resolveEntryNode(npcId, context);
    if (!startNodeId) {
      return null;
    }
    return this.startDialogue(startNodeId);
  }

  /**
   * Wechselt innerhalb eines aktiven Gesprächs direkt zu einem Zielknoten (z. B. für automatische Übergänge).
   */
  public goToNode(nodeId: string): DialogueNode | null {
    const target = this.nodes[nodeId];
    if (!target) {
      return null;
    }
    this.currentNodeId = nodeId;
    this.currentResolvedText = this.resolveNodeText(target);
    this.storyState.markNodeVisited(nodeId);
    this.storyState.applyEffects(target.onEnter);
    return this.getCurrentNode();
  }

  /**
   * Beendet das aktuelle Gespräch (z. B. durch Abbruch/ESC vor einer Auswahl).
   * Wenn noch keine Antwort gewählt wurde, gilt der Dialog noch nicht als abgeschlossen.
   */
  public closeDialogue(): void {
    this.currentNodeId = null;
    this.currentRootNodeId = null;
    this.currentResolvedText = null;
  }

  /**
   * Wählt eine Antwortoption der spielenden Person anhand ihres Index im aktuellen Knoten.
   * Wertet Bedingungen, OCEAN-Impulse und deklarative Story-Effekte aus.
   */
  public selectOption(
    optionIndex: number,
    context?: StoryConditionContext
  ): DialogueStepResult {
    const current = this.getCurrentNode();
    if (!current) {
      return { node: null, action: null, worldEvents: [] };
    }

    const option = current.options[optionIndex];
    if (!option) {
      return { node: current, action: null, worldEvents: [] };
    }

    // Gesperrte Option darf nicht ausgelöst werden
    const condContext = this.buildConditionContext(context);
    if (!this.storyState.evaluateCondition(option.when, condContext)) {
      return { node: current, action: null, worldEvents: [] };
    }

    const rootNode = this.currentRootNodeId ? this.nodes[this.currentRootNodeId] : null;
    const isRepeatableTree = Boolean(rootNode?.repeatable || current.repeatable);
    const isStoryManaged = Boolean(rootNode?.storyManaged || current.storyManaged);

    // Klassischer Modus (abwärtskompatibel): Bei der ersten Auswahl als abgeschlossen markieren.
    // Story-Managed-Modus: Abschluss erfolgt sauber über explizite `completeScene`-Effekte!
    if (!isRepeatableTree && !isStoryManaged) {
      if (this.currentRootNodeId) {
        this.completedDialogues.add(this.currentRootNodeId);
      }
      this.completedDialogues.add(current.id);
    }

    // Psychometrische OCEAN-Impulse und Entscheidungshistorie erfassen
    if (hasNonZeroOceanDelta(option.ocean) || option.summary) {
      const sceneId = current.sceneId ?? this.currentRootNodeId ?? current.id;
      const npcId = current.npcId ?? current.speaker;
      this.storyState.recordDecision({
        id: `${sceneId}:${current.id}:${option.id}`,
        sceneId,
        nodeId: current.id,
        optionId: option.id,
        npcId,
        oceanDelta: option.ocean ?? {},
        summaryText: option.summary,
      });
    }

    // Deklarative Effekte der gewählten Option ausführen
    const worldEvents = this.storyState.applyEffects(option.effects);

    const action = option.action ?? null;
    if (option.nextNodeId && this.nodes[option.nextNodeId]) {
      const nextNode = this.nodes[option.nextNodeId];
      this.currentNodeId = option.nextNodeId;
      this.currentResolvedText = this.resolveNodeText(nextNode);
      this.storyState.markNodeVisited(option.nextNodeId);
      worldEvents.push(...this.storyState.applyEffects(nextNode.onEnter));
    } else {
      this.currentNodeId = null;
      this.currentRootNodeId = null;
      this.currentResolvedText = null;
    }

    return {
      node: this.getCurrentNode(),
      action,
      worldEvents,
    };
  }

  /**
   * Setzt alle abgeschlossenen Dialoge und den StoryState zurück (z. B. für Spielneustart oder Tests).
   */
  public resetCompletedDialogues(): void {
    this.completedDialogues.clear();
    this.storyState.reset();
  }
}

function isConfigObject(
  value: Readonly<Record<string, DialogueNode>> | DialogueSystemConfig
): value is DialogueSystemConfig {
  if (!value || typeof value !== 'object') {
    return false;
  }
  return (
    'nodes' in value ||
    'entryRules' in value ||
    'storyState' in value ||
    'personality' in value
  );
}

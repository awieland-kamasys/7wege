import {
  OCEAN_TRAITS,
  OceanDelta,
  OceanVector,
} from '../data/archetypes';
import {
  ComparisonOp,
  DecisionRecord,
  StoryCondition,
  StoryConditionContext,
  StoryEffect,
  StoryFlagValue,
  WorldEventRecord,
} from '../data/storyTypes';

export interface SerializedStoryState {
  version: 1;
  flags: Record<string, StoryFlagValue>;
  visitedNodes: string[];
  completedScenes: string[];
  noGoReasons: string[];
  decisionHistory: DecisionRecord[];
}

/**
 * Zentrales Weltgedächtnis (Story-Zustand) für 7Wege.
 * Speichert Flags, besuchte Dialogknoten, abgeschlossene Szenen, No-Go-Male (Teufel)
 * sowie alle psychometrischen OCEAN-Entscheidungen des Spielers.
 *
 * Reine Spiellogik ohne Three.js-Abhängigkeit, vollständig serialisierbar.
 */
export class StoryState {
  private readonly flags = new Map<string, StoryFlagValue>();
  private readonly visitedNodes = new Set<string>();
  private readonly completedScenes = new Set<string>();
  private readonly noGoReasons = new Set<string>();
  private readonly decisionHistory: DecisionRecord[] = [];
  private readonly recordedDecisionKeys = new Set<string>();

  public setFlag(key: string, value: StoryFlagValue): void {
    this.flags.set(key, value);
  }

  public getFlag(key: string): StoryFlagValue | undefined {
    return this.flags.get(key);
  }

  public hasFlag(key: string, expectedValue?: StoryFlagValue): boolean {
    if (!this.flags.has(key)) {
      return false;
    }
    const current = this.flags.get(key);
    if (expectedValue === undefined) {
      return Boolean(current);
    }
    return current === expectedValue;
  }

  public markNodeVisited(nodeId: string): void {
    this.visitedNodes.add(nodeId);
  }

  public hasVisitedNode(nodeId: string): boolean {
    return this.visitedNodes.has(nodeId);
  }

  public completeScene(sceneId: string): void {
    this.completedScenes.add(sceneId);
  }

  public isSceneCompleted(sceneId: string): boolean {
    return this.completedScenes.has(sceneId);
  }

  /**
   * Registriert eine No-Go-Entscheidung (Mal des Abgrunds).
   * Gibt die neue Gesamtzahl der No-Go-Male zurück (1 = Warnung / zweite Chance, >= 2 = Höllen-Ende).
   */
  public recordNoGo(reasonId: string): number {
    this.noGoReasons.add(reasonId);
    this.setFlag(`nogo_${reasonId}`, true);
    return this.noGoReasons.size;
  }

  public getHellMarkCount(): number {
    return this.noGoReasons.size;
  }

  public getNoGoReasons(): string[] {
    return Array.from(this.noGoReasons);
  }

  /**
   * Protokolliert eine Spielerentscheidung mit OCEAN-Impulsen.
   * Verhindert doppeltes Zählen derselben Entscheidung (sceneId + nodeId + optionId).
   */
  public recordDecision(record: DecisionRecord): boolean {
    const dedupeKey = `${record.sceneId}::${record.nodeId}::${record.optionId}`;
    if (this.recordedDecisionKeys.has(dedupeKey)) {
      return false;
    }
    this.recordedDecisionKeys.add(dedupeKey);
    this.decisionHistory.push({
      ...record,
      oceanDelta: { ...record.oceanDelta },
    });
    return true;
  }

  public getDecisionHistory(): readonly DecisionRecord[] {
    return this.decisionHistory;
  }

  /**
   * Liefert die aufsummierten Rohwerte aller OCEAN-Impulse aus den getroffenen Entscheidungen.
   */
  public getOceanRawScores(): OceanVector {
    const totals: OceanVector = { O: 0, C: 0, E: 0, A: 0, N: 0 };
    for (const decision of this.decisionHistory) {
      for (const trait of OCEAN_TRAITS) {
        const delta = decision.oceanDelta[trait];
        if (typeof delta === 'number' && Number.isFinite(delta)) {
          totals[trait] += delta;
        }
      }
    }
    return totals;
  }

  /**
   * Liefert die Summe der absoluten Impulsstärken je OCEAN-Dimension.
   * Dient zur fairen Normalisierung im PersonalitySystem.
   */
  public getOceanAbsoluteImpulseTotals(): OceanVector {
    const totals: OceanVector = { O: 0, C: 0, E: 0, A: 0, N: 0 };
    for (const decision of this.decisionHistory) {
      for (const trait of OCEAN_TRAITS) {
        const delta = decision.oceanDelta[trait];
        if (typeof delta === 'number' && Number.isFinite(delta)) {
          totals[trait] += Math.abs(delta);
        }
      }
    }
    return totals;
  }

  /**
   * Wendet eine Liste deklarativer Story-Effekte an und gibt ausgelöste Welt-Events zurück.
   */
  public applyEffects(effects: readonly StoryEffect[] | undefined): WorldEventRecord[] {
    if (!effects || effects.length === 0) {
      return [];
    }
    const worldEvents: WorldEventRecord[] = [];
    for (const effect of effects) {
      if (effect.type === 'setFlag') {
        this.setFlag(effect.key, effect.value);
      } else if (effect.type === 'completeScene') {
        this.completeScene(effect.sceneId);
      } else if (effect.type === 'recordNoGo') {
        const count = this.recordNoGo(effect.reasonId);
        if (count === 1) {
          worldEvents.push({
            event: 'hell_mark_warning',
            payload: { reasonId: effect.reasonId, hellMarks: count },
          });
        } else if (count >= 2) {
          worldEvents.push({
            event: 'trigger_hell_ending',
            payload: { reasonId: effect.reasonId, hellMarks: count },
          });
        }
      } else if (effect.type === 'emitWorldEvent') {
        worldEvents.push({
          event: effect.event,
          payload: effect.payload,
        });
      }
    }
    return worldEvents;
  }

  /**
   * Wertet eine deklarative StoryCondition gegen den aktuellen Zustand aus.
   */
  public evaluateCondition(
    condition: StoryCondition | undefined,
    context: StoryConditionContext = {}
  ): boolean {
    if (!condition) {
      return true;
    }

    switch (condition.type) {
      case 'flag':
        return this.hasFlag(condition.key, condition.equals);
      case 'notFlag':
        return !this.hasFlag(condition.key);
      case 'sceneCompleted':
        return this.isSceneCompleted(condition.sceneId);
      case 'notSceneCompleted':
        return !this.isSceneCompleted(condition.sceneId);
      case 'nodeVisited':
        return this.hasVisitedNode(condition.nodeId);
      case 'hasItem':
        return context.hasItem ? context.hasItem(condition.itemId) : false;
      case 'ocean': {
        const currentValue = context.getOceanNormalized
          ? context.getOceanNormalized(condition.trait)
          : 50;
        return compareNumbers(currentValue, condition.op, condition.value);
      }
      case 'hellMarks':
        return compareNumbers(this.getHellMarkCount(), condition.op, condition.value);
      case 'archetype':
        return context.getPrimaryArchetype
          ? context.getPrimaryArchetype() === condition.archetypeId
          : false;
      case 'all':
        return condition.conditions.every((sub) => this.evaluateCondition(sub, context));
      case 'any':
        return condition.conditions.some((sub) => this.evaluateCondition(sub, context));
    }
  }

  public reset(): void {
    this.flags.clear();
    this.visitedNodes.clear();
    this.completedScenes.clear();
    this.noGoReasons.clear();
    this.decisionHistory.length = 0;
    this.recordedDecisionKeys.clear();
  }

  public toJSON(): SerializedStoryState {
    const flagsObj: Record<string, StoryFlagValue> = {};
    for (const [key, val] of this.flags.entries()) {
      flagsObj[key] = val;
    }
    return {
      version: 1,
      flags: flagsObj,
      visitedNodes: Array.from(this.visitedNodes),
      completedScenes: Array.from(this.completedScenes),
      noGoReasons: Array.from(this.noGoReasons),
      decisionHistory: this.decisionHistory.map((d) => ({
        ...d,
        oceanDelta: { ...d.oceanDelta },
      })),
    };
  }

  public static fromJSON(data: SerializedStoryState): StoryState {
    const state = new StoryState();
    if (data.flags) {
      for (const [key, val] of Object.entries(data.flags)) {
        state.setFlag(key, val);
      }
    }
    if (Array.isArray(data.visitedNodes)) {
      for (const nodeId of data.visitedNodes) {
        state.markNodeVisited(nodeId);
      }
    }
    if (Array.isArray(data.completedScenes)) {
      for (const sceneId of data.completedScenes) {
        state.completeScene(sceneId);
      }
    }
    if (Array.isArray(data.noGoReasons)) {
      for (const reason of data.noGoReasons) {
        state.recordNoGo(reason);
      }
    }
    if (Array.isArray(data.decisionHistory)) {
      for (const rec of data.decisionHistory) {
        state.recordDecision(rec);
      }
    }
    return state;
  }
}

function compareNumbers(left: number, op: ComparisonOp, right: number): boolean {
  switch (op) {
    case '>=':
      return left >= right;
    case '<=':
      return left <= right;
    case '>':
      return left > right;
    case '<':
      return left < right;
    case '==':
      return left === right;
    case '!=':
      return left !== right;
  }
}

export function hasNonZeroOceanDelta(delta: OceanDelta | undefined): boolean {
  if (!delta) {
    return false;
  }
  return OCEAN_TRAITS.some((trait) => {
    const val = delta[trait];
    return typeof val === 'number' && val !== 0;
  });
}

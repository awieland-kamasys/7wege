import { ArchetypeId, OceanDelta, OceanTrait } from './archetypes';

/**
 * Deklarative Typen für das Story-, Bedingungs-, Effekt- und Dialogsteuerungssystem.
 * Vollständig Three.js-frei und serialisierbar.
 */

export type StoryFlagValue = boolean | string | number;

export type ComparisonOp = '>=' | '<=' | '>' | '<' | '==' | '!=';

export type StoryCondition =
  | { type: 'flag'; key: string; equals?: StoryFlagValue }
  | { type: 'notFlag'; key: string }
  | { type: 'sceneCompleted'; sceneId: string }
  | { type: 'notSceneCompleted'; sceneId: string }
  | { type: 'nodeVisited'; nodeId: string }
  | { type: 'ocean'; trait: OceanTrait; op: ComparisonOp; value: number }
  | { type: 'hellMarks'; op: ComparisonOp; value: number }
  | { type: 'archetype'; archetypeId: ArchetypeId }
  | { type: 'hasItem'; itemId: string }
  | { type: 'all'; conditions: readonly StoryCondition[] }
  | { type: 'any'; conditions: readonly StoryCondition[] };

export type StoryEffect =
  | { type: 'setFlag'; key: string; value: StoryFlagValue }
  | { type: 'completeScene'; sceneId: string }
  | { type: 'recordNoGo'; reasonId: string; summary?: string }
  | { type: 'emitWorldEvent'; event: string; payload?: Readonly<Record<string, StoryFlagValue>> };

export interface WorldEventRecord {
  event: string;
  payload?: Readonly<Record<string, StoryFlagValue>>;
}

export interface DialogueStageCue {
  speakerId?: string;
  cameraFocus?: string;
  animation?: string;
  sfx?: string;
}

export type DialogueOptionTag = 'decision' | 'explore' | 'close';

export interface NpcEntryRule {
  npcId: string;
  startNodeId: string;
  priority: number;
  when?: StoryCondition;
  repeatable?: boolean;
}

export interface StoryConditionContext {
  hasItem?: (itemId: string) => boolean;
  getOceanNormalized?: (trait: OceanTrait) => number;
  getPrimaryArchetype?: () => ArchetypeId;
}

export interface DecisionRecord {
  id: string;
  sceneId: string;
  nodeId: string;
  optionId: string;
  npcId: string;
  oceanDelta: OceanDelta;
  summaryText?: string;
}

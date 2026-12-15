import {
  ArchetypeProfile,
  OCEAN_TRAIT_META,
  OCEAN_TRAITS,
  OceanTrait,
  OceanVector,
  SEVEN_ARCHETYPES,
} from '../data/archetypes';
import { StoryState } from './StoryState';

export interface TraitScoreReport {
  trait: OceanTrait;
  name: string;
  shortName: string;
  rawScore: number;
  /** Normierter Prozentwert von 0 bis 100 (50 = neutral) */
  normalized: number;
  tendencyLabel: string;
  description: string;
}

export interface ArchetypeMatch {
  archetype: ArchetypeProfile;
  /** Gewichtete Distanz im 5D-OCEAN-Raum (kleiner = besser) */
  distance: number;
  /** Intuitive Übereinstimmung in Prozent (0–100) */
  matchPercent: number;
}

export interface CharacterAnalysisReport {
  decisionCount: number;
  hellMarkCount: number;
  noGoReasons: string[];
  oceanRaw: OceanVector;
  oceanNormalized: OceanVector;
  traits: TraitScoreReport[];
  primaryArchetype: ArchetypeMatch;
  secondaryArchetype: ArchetypeMatch;
  allMatches: ArchetypeMatch[];
  decisionHighlights: string[];
}

/**
 * Psychometrische Auswertungs-Engine auf Basis des Big-Five-Modells (OCEAN)
 * mit mathematischem Vektor-Matching auf die 7 vogtländischen Archetypen-Pfade.
 *
 * Reine Spiellogik ohne Three.js-Abhängigkeit, direkt mit Vitest testbar.
 */
export class PersonalitySystem {
  /**
   * Mindest-Bezugsskala je Dimension, damit einzelne frühe Entscheidungen
   * das Profil nicht sofort auf 0 oder 100 klemmen.
   */
  private readonly minScaleAnchor: number;

  constructor(minScaleAnchor = 4) {
    this.minScaleAnchor = Math.max(1, minScaleAnchor);
  }

  /**
   * Berechnet die normierten OCEAN-Werte (0–100, neutral = 50) aus dem StoryState.
   */
  public computeNormalizedOcean(storyState: StoryState): OceanVector {
    const raw = storyState.getOceanRawScores();
    const absTotals = storyState.getOceanAbsoluteImpulseTotals();
    const normalized: OceanVector = { O: 50, C: 50, E: 50, A: 50, N: 50 };

    for (const trait of OCEAN_TRAITS) {
      const scale = Math.max(this.minScaleAnchor, absTotals[trait]);
      const value = 50 + (raw[trait] / scale) * 50;
      normalized[trait] = Math.round(Math.max(0, Math.min(100, value)));
    }

    return normalized;
  }

  /**
   * Ermittelt die Passgenauigkeit aller 7 Archetypen-Pfade für einen normierten OCEAN-Vektor.
   */
  public rankArchetypes(oceanNormalized: Readonly<OceanVector>): ArchetypeMatch[] {
    const matches: ArchetypeMatch[] = SEVEN_ARCHETYPES.map((archetype) => {
      let weightedSqSum = 0;
      let weightTotal = 0;

      for (const trait of OCEAN_TRAITS) {
        const weight = archetype.weights[trait];
        const diff = oceanNormalized[trait] - archetype.idealProfile[trait];
        weightedSqSum += weight * diff * diff;
        weightTotal += weight;
      }

      const distance = Math.sqrt(weightedSqSum / Math.max(1, weightTotal));
      // Bei Distanz 0 -> 100 %, bei Distanz 65 -> ~0 %
      const matchPercent = Math.round(Math.max(0, Math.min(100, (1 - distance / 65) * 100)));

      return {
        archetype,
        distance: Number(distance.toFixed(2)),
        matchPercent,
      };
    });

    matches.sort((a, b) => {
      if (a.distance !== b.distance) {
        return a.distance - b.distance;
      }
      return a.archetype.pathNumber - b.archetype.pathNumber;
    });

    return matches;
  }

  /**
   * Erstellt die vollständige Charakteranalyse für das Finale am Steintor
   * oder für eine Zwischenbilanz während der Reise.
   */
  public evaluate(storyState: StoryState): CharacterAnalysisReport {
    const oceanRaw = storyState.getOceanRawScores();
    const oceanNormalized = this.computeNormalizedOcean(storyState);
    const allMatches = this.rankArchetypes(oceanNormalized);

    const traits: TraitScoreReport[] = OCEAN_TRAITS.map((trait) => {
      const meta = OCEAN_TRAIT_META[trait];
      const score = oceanNormalized[trait];
      const tendencyLabel =
        score >= 60 ? meta.highLabel : score <= 40 ? meta.lowLabel : 'Ausgewogen';

      return {
        trait,
        name: meta.name,
        shortName: meta.shortName,
        rawScore: oceanRaw[trait],
        normalized: score,
        tendencyLabel,
        description: meta.description,
      };
    });

    const decisionHistory = storyState.getDecisionHistory();
    const decisionHighlights = decisionHistory
      .map((d) => d.summaryText?.trim())
      .filter((text): text is string => Boolean(text));

    return {
      decisionCount: decisionHistory.length,
      hellMarkCount: storyState.getHellMarkCount(),
      noGoReasons: storyState.getNoGoReasons(),
      oceanRaw,
      oceanNormalized,
      traits,
      primaryArchetype: allMatches[0],
      secondaryArchetype: allMatches[1],
      allMatches,
      decisionHighlights,
    };
  }
}

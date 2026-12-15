/**
 * Psychometrisches Big-Five-Modell (OCEAN) und die 7 vogtländischen Archetypen-Pfade
 * für die Charakteranalyse am Ende (bzw. als Zwischenbilanz) von 7Wege.
 *
 * Reine Daten- und Typdefinitionen ohne Three.js-Abhängigkeit.
 */

export type OceanTrait = 'O' | 'C' | 'E' | 'A' | 'N';

export const OCEAN_TRAITS: readonly OceanTrait[] = ['O', 'C', 'E', 'A', 'N'] as const;

export type OceanVector = Record<OceanTrait, number>;
export type OceanDelta = Partial<Record<OceanTrait, number>>;

export interface OceanTraitMeta {
  trait: OceanTrait;
  name: string;
  shortName: string;
  highLabel: string;
  lowLabel: string;
  description: string;
}

export const OCEAN_TRAIT_META: Readonly<Record<OceanTrait, OceanTraitMeta>> = {
  O: {
    trait: 'O',
    name: 'Offenheit für Erfahrungen',
    shortName: 'Offenheit',
    highLabel: 'Neugierig & erfinderisch',
    lowLabel: 'Bodenständig & bewährt',
    description:
      'Zeigt deinen Drang, verborgene Spuren zu erkunden, alte Regeln zu hinterfragen und unkonventionelle Wege zu finden.',
  },
  C: {
    trait: 'C',
    name: 'Gewissenhaftigkeit',
    shortName: 'Gewissenhaftigkeit',
    highLabel: 'Pflichtbewusst & gründlich',
    lowLabel: 'Spontan & flexibel',
    description:
      'Spiegelt dein Verantwortungsgefühl, deine Verlässlichkeit und den Respekt vor gegebenen Versprechen und Ordnungen wider.',
  },
  E: {
    trait: 'E',
    name: 'Extraversion',
    shortName: 'Tatendrang',
    highLabel: 'Direkt & tatkräftig',
    lowLabel: 'Bedacht & zurückhaltend',
    description:
      'Beschreibt, wie offen, direkt und aktiv du auf die Sagengestalten des Wanderlandes zugehst.',
  },
  A: {
    trait: 'A',
    name: 'Verträglichkeit',
    shortName: 'Mitgefühl',
    highLabel: 'Empathisch & ausgleichend',
    lowLabel: 'Eigenständig & streitbar',
    description:
      'Zeigt deine Bereitschaft zu Mitgefühl, Kooperation und selbstlosem Ausgleich zwischen Mensch und Naturgeist.',
  },
  N: {
    trait: 'N',
    name: 'Vorsicht & Umsicht',
    shortName: 'Wachsamkeit',
    highLabel: 'Wachsam & risikoabwägend',
    lowLabel: 'Unerschrocken & wagemutig',
    description:
      'Misst deinen wachen Sinn für verborgene Gefahren, falsche Verlockungen und besonnene Risikoabwägung.',
  },
};

export type ArchetypeId =
  | 'waldgaenger'
  | 'hueter'
  | 'freigeist'
  | 'moosfreund'
  | 'wachsamer'
  | 'chronist'
  | 'schlichter';

export interface ArchetypeProfile {
  id: ArchetypeId;
  pathNumber: number;
  title: string;
  subtitle: string;
  icon: string;
  isCombination: boolean;
  dominantTraits: readonly OceanTrait[];
  /** Idealprofil auf der normierten Skala 0–100 pro OCEAN-Dimension */
  idealProfile: Readonly<OceanVector>;
  /** Gewichtung pro Dimension für das Vektor-Matching */
  weights: Readonly<OceanVector>;
  description: string;
  playstyleHint: string;
}

/**
 * Die sieben vogtländischen Sagen-Archetypen:
 * - 5 Hauptpfade für die dominanten OCEAN-Ausprägungen
 * - 2 Kombinationspfade für markante Mischprofile (O+/C+ und A+/E+)
 */
export const SEVEN_ARCHETYPES: readonly ArchetypeProfile[] = [
  {
    id: 'waldgaenger',
    pathNumber: 1,
    title: 'Der Waldgänger',
    subtitle: 'Spurenleser der verborgenen Pfade',
    icon: '🧭',
    isCombination: false,
    dominantTraits: ['O'],
    idealProfile: { O: 85, C: 45, E: 55, A: 50, N: 40 },
    weights: { O: 2.2, C: 0.9, E: 0.8, A: 0.7, N: 0.8 },
    description:
      'Du wanderst mit wachem Staunen durch den Nebel. Wo andere nur verschlossene Grenzen sehen, suchst du nach dem Geheimnis hinter den Erscheinungen und findest überraschende, unkonventionelle Wege.',
    playstyleHint: 'Hohe Offenheit (O+): Neugierig, erfinderisch und offen für neue Perspektiven.',
  },
  {
    id: 'hueter',
    pathNumber: 2,
    title: 'Der Hüter',
    subtitle: 'Bergmeister des gegebenen Wortes',
    icon: '⛏️',
    isCombination: false,
    dominantTraits: ['C'],
    idealProfile: { O: 45, C: 85, E: 48, A: 55, N: 50 },
    weights: { O: 0.9, C: 2.2, E: 0.7, A: 0.8, N: 0.8 },
    description:
      'Auf dein Wort ist Verlass wie auf alten Granit. Du achtest Schwüre, Bräuche und die gewachsene Ordnung des Waldes und gehst selbst in schwierigen Lagen besonnen und gründlich vor.',
    playstyleHint: 'Hohe Gewissenhaftigkeit (C+): Pflichtbewusst, zuverlässig und strukturiert.',
  },
  {
    id: 'freigeist',
    pathNumber: 3,
    title: 'Der Freigeist',
    subtitle: 'Spielmann der sieben Wege',
    icon: '🎻',
    isCombination: false,
    dominantTraits: ['E'],
    idealProfile: { O: 58, C: 42, E: 85, A: 48, N: 30 },
    weights: { O: 0.8, C: 0.8, E: 2.2, A: 0.9, N: 1.0 },
    description:
      'Du scheust weder das offene Wort noch die direkte Begegnung. Furchtlos und voller Tatendrang trittst du selbst dem Wilden Jäger oder dem Teufel entgegen und bringst Bewegung in erstarrte Konflikte.',
    playstyleHint: 'Hohe Extraversion (E+): Tatkräftig, kommunikativ und direkt.',
  },
  {
    id: 'moosfreund',
    pathNumber: 4,
    title: 'Der Freund der Moosleute',
    subtitle: 'Fürsprecher der stillen Wesen',
    icon: '🌿',
    isCombination: false,
    dominantTraits: ['A'],
    idealProfile: { O: 52, C: 52, E: 45, A: 85, N: 52 },
    weights: { O: 0.7, C: 0.8, E: 0.9, A: 2.2, N: 0.7 },
    description:
      'Dein Herz schlägt für das Lebendige im Wald. Du hörst beiden Seiten zu, stellst das Wohl der Wald- und Erdgeister über eigenen Vorteil und suchst stets nach einem warmherzigen Ausgleich.',
    playstyleHint: 'Hohe Verträglichkeit (A+): Empathisch, hilfsbereit und kooperativ.',
  },
  {
    id: 'wachsamer',
    pathNumber: 5,
    title: 'Der Wachsame',
    subtitle: 'Grenzgänger im Nebelwald',
    icon: '🕯️',
    isCombination: false,
    dominantTraits: ['N'],
    idealProfile: { O: 45, C: 58, E: 38, A: 50, N: 85 },
    weights: { O: 0.8, C: 0.9, E: 0.9, A: 0.7, N: 2.2 },
    description:
      'Nichts entgeht deinem prüfenden Blick. Du lässt dich weder von funkelndem Gold noch von süßen Versprechen blenden, wägst Gefahren klug ab und schützt dich und andere vor verborgenen Fallen.',
    playstyleHint: 'Hohe Umsicht (N+): Wachsam, risikoabwägend und gefeit gegen Verlockungen.',
  },
  {
    id: 'chronist',
    pathNumber: 6,
    title: 'Der Sagenkundige',
    subtitle: 'Chronist der alten Weisheit',
    icon: '📜',
    isCombination: true,
    dominantTraits: ['O', 'C'],
    idealProfile: { O: 82, C: 82, E: 46, A: 54, N: 50 },
    weights: { O: 1.9, C: 1.9, E: 0.7, A: 0.7, N: 0.7 },
    description:
      'Du verbindest Entdeckergeist mit Systematik: Mit wachem Verstand sammelst du Wissen, ehrst alte Überlieferungen und durchschaust zugleich die tieferen Zusammenhänge hinter den Sagen des Wanderlandes.',
    playstyleHint: 'Kombinationspfad (O+ / C+): Verbindet Neugier mit Gründlichkeit und Maß.',
  },
  {
    id: 'schlichter',
    pathNumber: 7,
    title: 'Der Schlichter',
    subtitle: 'Brückenbauer zwischen den Welten',
    icon: '⚖️',
    isCombination: true,
    dominantTraits: ['A', 'E'],
    idealProfile: { O: 56, C: 52, E: 82, A: 82, N: 38 },
    weights: { O: 0.7, C: 0.7, E: 1.9, A: 1.9, N: 0.8 },
    description:
      'Du wartest nicht ab, bis Streit von selbst vergeht – du trittst mutig dazwischen und baust Brücken. Mit Herzenswärme und klarer Stimme versöhnst du Mensch, Wald und uralte Geister.',
    playstyleHint: 'Kombinationspfad (A+ / E+): Verbindet Mitgefühl mit aktivem Tatendrang.',
  },
] as const;

export function getArchetypeById(id: ArchetypeId): ArchetypeProfile | undefined {
  return SEVEN_ARCHETYPES.find((a) => a.id === id);
}

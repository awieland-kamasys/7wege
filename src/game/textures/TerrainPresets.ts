/**
 * Definitionen und Farbpaletten für die 4 wählbaren Boden- und Wegtextur-Stile.
 * Orientiert am atmosphärischen Farbraum des Spiels (sattes Wiesengrün & sandig-lehmiger Weg).
 */

export type TerrainPresetKey = 'erzgebirge' | 'sonnig' | 'mooswald' | 'smaragd';

export interface TerrainPresetConfig {
  key: TerrainPresetKey;
  numberKey: string;
  name: string;
  subtitle: string;
  badge: string;
  description: string;
  // Farbwerte Wiese
  grassBaseColor: string;
  grassShadeDark: string;
  grassShadeLight: string;
  grassBladeColors: string[];
  grassPebbleColor: string;
  // Farbwerte Weg
  pathBaseColor: string;
  pathShadeDark: string;
  pathShadeLight: string;
  pathPebbleColors: string[];
}

export const TERRAIN_PRESETS: Record<TerrainPresetKey, TerrainPresetConfig> = {
  erzgebirge: {
    key: 'erzgebirge',
    numberKey: '1',
    name: 'Klassischer Erzgebirgswald',
    subtitle: 'Natürliches Nadelwald- & Wiesengrün + Lehmweg',
    badge: 'Empfohlen / Klassiker',
    description:
      'Ruhiges, natürliches Wald- und Moosgrün gepaart mit einem warmen, sandig-lehmigen Schotterweg aus Ocker und Naturkieseln.',
    grassBaseColor: '#446d30',
    grassShadeDark: '#365824',
    grassShadeLight: '#5a863d',
    grassBladeColors: [
      '#3c6229',
      '#497433',
      '#55823b',
      '#648f44',
      '#729b4d',
      '#4f7a37',
    ],
    grassPebbleColor: '#5c5236',
    pathBaseColor: '#8d755a',
    pathShadeDark: 'rgba(92, 74, 54, 0.48)',
    pathShadeLight: 'rgba(166, 144, 116, 0.38)',
    pathPebbleColors: ['#6e5a43', '#9d866b', '#bca588', '#564532'],
  },

  sonnig: {
    key: 'sonnig',
    numberKey: '2',
    name: 'Sonnige Waldlichtung',
    subtitle: 'Frisches, warmes Sommerwiesengrün & Ockerpfad',
    badge: 'Aktiv / Sommerwiese',
    description:
      'Frisches, warmes und freundliches Sommerwiesengrün mit weichen Sonnen-Nuancen, kombiniert mit einem warmen, sandig-lehmigen Waldpfad.',
    grassBaseColor: '#528234',
    grassShadeDark: '#406a27',
    grassShadeLight: '#6c9d43',
    grassBladeColors: [
      '#47742c',
      '#558636',
      '#63953f',
      '#73a349',
      '#84af54',
      '#5c8e3b',
    ],
    grassPebbleColor: '#665b38',
    pathBaseColor: '#a38052',
    pathShadeDark: 'rgba(108, 82, 48, 0.48)',
    pathShadeLight: 'rgba(202, 166, 114, 0.38)',
    pathPebbleColors: ['#806139', '#bc9866', '#d8b887', '#624928'],
  },

  mooswald: {
    key: 'mooswald',
    numberKey: '3',
    name: 'Tiefes Moos & Rötliche Fichtenwalderde',
    subtitle: 'Märchenhaft, waldig & rustikal',
    badge: 'Urwüchsig',
    description:
      'Tiefes, samtiges Moos- und Farnwaldgrün wie im dichten Bergwald, kombiniert mit einem rustikalen Pfad aus rötlicher Walderde.',
    grassBaseColor: '#375c28',
    grassShadeDark: '#2b4a1e',
    grassShadeLight: '#4b7535',
    grassBladeColors: [
      '#305222',
      '#3d642c',
      '#487234',
      '#56803d',
      '#648d47',
      '#426b30',
    ],
    grassPebbleColor: '#4e4229',
    pathBaseColor: '#825339',
    pathShadeDark: 'rgba(88, 51, 33, 0.50)',
    pathShadeLight: 'rgba(162, 110, 80, 0.38)',
    pathPebbleColors: ['#683d27', '#9c694d', '#b58064', '#4a2a1b'],
  },

  smaragd: {
    key: 'smaragd',
    numberKey: '4',
    name: 'Frische Bergwiese & Heller Flusskies',
    subtitle: 'Helle Gebirgsalm & Sandsteinkies',
    badge: 'Heller Kontrast',
    description:
      'Frische, helle Bergwiese mit freundlichem Frühlingsgrün, kombiniert mit einem hellen Kieselsandpfad.',
    grassBaseColor: '#4d8a3f',
    grassShadeDark: '#3d7231',
    grassShadeLight: '#68a653',
    grassBladeColors: [
      '#437c36',
      '#529143',
      '#609f4e',
      '#71ae5a',
      '#82ba67',
      '#599848',
    ],
    grassPebbleColor: '#5c5539',
    pathBaseColor: '#b09774',
    pathShadeDark: 'rgba(118, 99, 73, 0.48)',
    pathShadeLight: 'rgba(210, 188, 155, 0.38)',
    pathPebbleColors: ['#877253', '#c6af8d', '#e0d3be', '#69583f'],
  },
};

export const DEFAULT_TERRAIN_PRESET: TerrainPresetKey = 'sonnig';

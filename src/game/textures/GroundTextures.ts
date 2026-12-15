import * as THREE from 'three';
import {
  DEFAULT_TERRAIN_PRESET,
  TERRAIN_PRESETS,
  TerrainPresetKey,
} from './TerrainPresets';

interface TexturePair {
  map: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
}

interface LavaRockBundle {
  map: THREE.CanvasTexture | null;
  emissiveMap: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
}

function clonePair(pair: TexturePair): TexturePair {
  return {
    map: pair.map ? (pair.map.clone() as THREE.CanvasTexture) : null,
    bumpMap: pair.bumpMap ? (pair.bumpMap.clone() as THREE.CanvasTexture) : null,
  };
}

function cloneLava(bundle: LavaRockBundle): LavaRockBundle {
  return {
    map: bundle.map ? (bundle.map.clone() as THREE.CanvasTexture) : null,
    emissiveMap: bundle.emissiveMap ? (bundle.emissiveMap.clone() as THREE.CanvasTexture) : null,
    bumpMap: bundle.bumpMap ? (bundle.bumpMap.clone() as THREE.CanvasTexture) : null,
  };
}

// Prozedural generierte Texturen werden gecacht, damit aufwendige Canvas-Renderzyklen nur einmalig ablaufen
const cachedGrassPresets = new Map<TerrainPresetKey, TexturePair>();
const cachedPathPresets = new Map<TerrainPresetKey, TexturePair>();
let cachedBarkTexture: TexturePair | null = null;
let cachedCampBarkTexture: TexturePair | null = null;
let cachedPineFoliageTexture: TexturePair | null = null;
let cachedStoneTexture: TexturePair | null = null;
let cachedVeinedLavaRockTexture: LavaRockBundle | null = null;
let cachedBrickTexture: TexturePair | null = null;
let cachedAshlarWallTexture: TexturePair | null = null;
let cachedSandstoneWallTexture: TexturePair | null = null;
let cachedTreeRingsTexture: TexturePair | null = null;
let cachedWoodGrainTexture: TexturePair | null = null;
let cachedSnowTexture: TexturePair | null = null;
let cachedSnowyPineFoliageTexture: TexturePair | null = null;
let cachedFrostyBarkTexture: TexturePair | null = null;
let cachedWhiteMarbleGravelTexture: TexturePair | null = null;
const cachedBushFoliageTextures = new Map<string, TexturePair>();
export type BushFlowerColor = 'none' | 'red' | 'white' | 'yellow' | 'purple';

/**
 * Erzeugt eine detailreiche, nahtlos kachelbare Wiesentextur für den Waldboden:
 * - Sattes Waldgrün mit natürlichen Helligkeitsnuancen
 * - Feine Grashalme, Moospolster und Erdkrümel für organische Haptik
 * - Nahtlose Ränder für sauberes RepeatWrapping ohne Kantenartefakte
 */
export function createGrassTexture(presetKey: TerrainPresetKey = DEFAULT_TERRAIN_PRESET): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  const cached = cachedGrassPresets.get(presetKey);
  if (cached) {
    return clonePair(cached);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const preset = TERRAIN_PRESETS[presetKey] || TERRAIN_PRESETS[DEFAULT_TERRAIN_PRESET];
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // Hilfsfunktion: Hex-Farbe in RGB [0..255] zerlegen
  const parseHexRgb = (hex: string): [number, number, number] => {
    const clean = hex.replace('#', '');
    if (clean.length === 6) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
      ];
    }
    return [82, 130, 52];
  };

  const baseRgb = parseHexRgb(preset.grassBaseColor);
  const darkRgb = parseHexRgb(preset.grassShadeDark);
  const lightRgb = parseHexRgb(preset.grassShadeLight);
  const earthRgb = parseHexRgb(preset.grassPebbleColor);

  // Deterministischer Hash für 100 % periodisches, nahtloses 2D-Value-Noise (garantiert 0 Blasen & 0 Kachelnähte!)
  const hash2D = (ix: number, iy: number, period: number, seed: number): number => {
    const wx = ((ix % period) + period) % period;
    const wy = ((iy % period) + period) % period;
    let n = (wx * 374761393 + wy * 668265263 + seed * 1442695041) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };

  const tileableValueNoise = (u: number, v: number, period: number, seed: number): number => {
    const x = u * period;
    const y = v * period;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    // Quintische Smoothstep-Kurve für samtweiche Übergänge ohne Gitter-Artefakte
    const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);

    const n00 = hash2D(x0, y0, period, seed);
    const n10 = hash2D(x0 + 1, y0, period, seed);
    const n01 = hash2D(x0, y0 + 1, period, seed);
    const n11 = hash2D(x0 + 1, y0 + 1, period, seed);

    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  };

  // 1. Organisches Multi-Oktaven-FBM-Wiesenbett (Pixel-basiert, 100 % kachelnahtfrei, 0 runde Blasen!)
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  const bumpData = bumpCtx ? bumpCtx.createImageData(size, size) : null;
  const bPixels = bumpData ? bumpData.data : null;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;

      // 4 nahtlose Oktaven: weiche Wiesenwellen + mittleres Graspolster + feines Graskorn
      const n1 = tileableValueNoise(u, v, 4, 11);
      const n2 = tileableValueNoise(u, v, 10, 29);
      const n3 = tileableValueNoise(u, v, 24, 53);
      const n4 = tileableValueNoise(u, v, 64, 97);

      // Feine, anisotrope Grasfaser-Textur (leicht in wechselnde Richtungen geschert)
      const fiber = tileableValueNoise(u + n2 * 0.035, v * 1.0, 96, 131);

      const macro = n1 * 0.48 + n2 * 0.34 + n3 * 0.18; // 0..1 weiche Wiesen-Farbwellen
      const detail = (n3 * 0.4 + n4 * 0.35 + fiber * 0.25) - 0.5; // -0.5..+0.5 feine Halmstruktur

      // Weiche Interpolation: Schattengrün -> Basis-Sommergrün -> Sonnengrün
      let r: number;
      let g: number;
      let b: number;
      if (macro < 0.5) {
        const t = macro * 2.0;
        r = darkRgb[0] + (baseRgb[0] - darkRgb[0]) * t;
        g = darkRgb[1] + (baseRgb[1] - darkRgb[1]) * t;
        b = darkRgb[2] + (baseRgb[2] - darkRgb[2]) * t;
      } else {
        const t = (macro - 0.5) * 2.0;
        r = baseRgb[0] + (lightRgb[0] - baseRgb[0]) * t;
        g = baseRgb[1] + (lightRgb[1] - baseRgb[1]) * t;
        b = baseRgb[2] + (lightRgb[2] - baseRgb[2]) * t;
      }

      // Dezenter, warmer Boden-Unterton in tiefsten Mulden (kein Sumpf!)
      const earthMask = Math.max(0, 0.26 - macro) * 0.55;
      r = r + (earthRgb[0] - r) * earthMask;
      g = g + (earthRgb[1] - g) * earthMask;
      b = b + (earthRgb[2] - b) * earthMask;

      // Feine, natürliche Graskorn-Helligkeitsmodulation
      const grain = 1.0 + detail * 0.24;
      const idx = (py * size + px) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(r * grain)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(g * grain)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(b * grain)));
      data[idx + 3] = 255;

      if (bPixels) {
        const bv = Math.max(90, Math.min(166, Math.round(128 + detail * 56)));
        bPixels[idx] = bv;
        bPixels[idx + 1] = bv;
        bPixels[idx + 2] = bv;
        bPixels[idx + 3] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  if (bumpCtx && bumpData) {
    bumpCtx.putImageData(bumpData, 0, 0);
  }

  // 2. Zarte, gleichmäßige, kurze Gras-Feinstruktur darüber (extrem subtil -> kein Strich-/Wurm-Effekt!)
  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(42);
  const bladeColors = preset.grassBladeColors;

  ctx.lineCap = 'round';
  ctx.lineWidth = 1.05;
  for (let i = 0; i < 3200; i++) {
    const x = random() * size;
    const y = random() * size;
    const len = 2.5 + random() * 4.5;
    const angle = random() * Math.PI * 2;
    const dx = Math.cos(angle) * len;
    const dy = Math.sin(angle) * len;

    ctx.strokeStyle = bladeColors[Math.floor(random() * bladeColors.length)];
    ctx.globalAlpha = 0.16 + random() * 0.14;

    const strokeWrapped = (ox: number, oy: number) => {
      ctx.beginPath();
      ctx.moveTo(x + ox, y + oy);
      ctx.lineTo(x + ox + dx, y + oy + dy);
      ctx.stroke();
    };
    strokeWrapped(0, 0);
    if (x + dx < 0) strokeWrapped(size, 0);
    if (x + dx > size) strokeWrapped(-size, 0);
    if (y + dy < 0) strokeWrapped(0, size);
    if (y + dy > size) strokeWrapped(0, -size);
  }
  ctx.globalAlpha = 1.0;

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  const pair: TexturePair = { map: texture, bumpMap: bumpTexture };
  cachedGrassPresets.set(presetKey, pair);
  return clonePair(pair);
}

export function createPathTexture(presetKey: TerrainPresetKey = DEFAULT_TERRAIN_PRESET): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  const cached = cachedPathPresets.get(presetKey);
  if (cached) {
    return clonePair(cached);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const preset = TERRAIN_PRESETS[presetKey] || TERRAIN_PRESETS[DEFAULT_TERRAIN_PRESET];
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // Hilfsfunktion: Hex-Farbe in RGB [0..255] zerlegen
  const parseHexRgb = (hex: string): [number, number, number] => {
    const clean = hex.replace('#', '');
    if (clean.length === 6) {
      return [
        parseInt(clean.slice(0, 2), 16),
        parseInt(clean.slice(2, 4), 16),
        parseInt(clean.slice(4, 6), 16),
      ];
    }
    return [163, 128, 82];
  };

  const baseRgb = parseHexRgb(preset.pathBaseColor);
  // Warme, tiefere Lehmerde für Mulden & feste Stellen
  const darkRgb: [number, number, number] = [
    Math.round(baseRgb[0] * 0.77),
    Math.round(baseRgb[1] * 0.74),
    Math.round(baseRgb[2] * 0.70),
  ];
  // Sonnige, trockenere Sandstellen
  const lightRgb: [number, number, number] = [
    Math.min(255, Math.round(baseRgb[0] * 1.18 + 6)),
    Math.min(255, Math.round(baseRgb[1] * 1.15 + 5)),
    Math.min(255, Math.round(baseRgb[2] * 1.10 + 3)),
  ];

  // 100 % periodisches 2D-Value-Noise (garantiert 0 runde Blobs & 0 Kachelnähte!)
  const hash2D = (ix: number, iy: number, period: number, seed: number): number => {
    const wx = ((ix % period) + period) % period;
    const wy = ((iy % period) + period) % period;
    let n = (wx * 374761393 + wy * 668265263 + seed * 1442695041) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    return ((n ^ (n >>> 16)) >>> 0) / 4294967295;
  };

  const tileableValueNoise = (u: number, v: number, period: number, seed: number): number => {
    const x = u * period;
    const y = v * period;
    const x0 = Math.floor(x);
    const y0 = Math.floor(y);
    const fx = x - x0;
    const fy = y - y0;
    const sx = fx * fx * fx * (fx * (fx * 6 - 15) + 10);
    const sy = fy * fy * fy * (fy * (fy * 6 - 15) + 10);

    const n00 = hash2D(x0, y0, period, seed);
    const n10 = hash2D(x0 + 1, y0, period, seed);
    const n01 = hash2D(x0, y0 + 1, period, seed);
    const n11 = hash2D(x0 + 1, y0 + 1, period, seed);

    const nx0 = n00 + (n10 - n00) * sx;
    const nx1 = n01 + (n11 - n01) * sx;
    return nx0 + (nx1 - nx0) * sy;
  };

  // 1. Organisches 4-Oktaven-FBM-Bodenbett: festgetretener Lehm-, Sand- und Walderdepfad
  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;
  const bumpData = bumpCtx ? bumpCtx.createImageData(size, size) : null;
  const bPixels = bumpData ? bumpData.data : null;

  for (let py = 0; py < size; py++) {
    const v = py / size;
    for (let px = 0; px < size; px++) {
      const u = px / size;

      const n1 = tileableValueNoise(u, v, 4, 17);
      const n2 = tileableValueNoise(u, v, 10, 43);
      const n3 = tileableValueNoise(u, v, 26, 79);
      const n4 = tileableValueNoise(u, v, 72, 113);
      // Feine, leicht geschwungene Sand-/Erdstruktur
      const grit = tileableValueNoise(u + n1 * 0.04, v + n2 * 0.04, 52, 151);

      const macro = n1 * 0.46 + n2 * 0.34 + n3 * 0.20;
      const detail = (n3 * 0.35 + n4 * 0.40 + grit * 0.25) - 0.5;

      let r: number;
      let g: number;
      let b: number;
      if (macro < 0.5) {
        const t = macro * 2.0;
        r = darkRgb[0] + (baseRgb[0] - darkRgb[0]) * t;
        g = darkRgb[1] + (baseRgb[1] - darkRgb[1]) * t;
        b = darkRgb[2] + (baseRgb[2] - darkRgb[2]) * t;
      } else {
        const t = (macro - 0.5) * 2.0;
        r = baseRgb[0] + (lightRgb[0] - baseRgb[0]) * t;
        g = baseRgb[1] + (lightRgb[1] - baseRgb[1]) * t;
        b = baseRgb[2] + (lightRgb[2] - baseRgb[2]) * t;
      }

      // Griffige, sandig-körnige Mikromodulation
      const mod = detail * 28;
      r += mod * 1.04;
      g += mod * 0.94;
      b += mod * 0.80;

      const idx = (py * size + px) * 4;
      data[idx] = Math.max(0, Math.min(255, Math.round(r)));
      data[idx + 1] = Math.max(0, Math.min(255, Math.round(g)));
      data[idx + 2] = Math.max(0, Math.min(255, Math.round(b)));
      data[idx + 3] = 255;

      if (bPixels) {
        const bv = Math.max(0, Math.min(255, Math.round(124 + (macro - 0.5) * 42 + detail * 68)));
        bPixels[idx] = bv;
        bPixels[idx + 1] = bv;
        bPixels[idx + 2] = bv;
        bPixels[idx + 3] = 255;
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
  if (bumpCtx && bumpData) {
    bumpCtx.putImageData(bumpData, 0, 0);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(317);

  // Nahtloses Wrapping über alle 4 Texturkanten
  const drawWrapped = (
    x: number,
    y: number,
    pad: number,
    drawFn: (ox: number, oy: number) => void
  ): void => {
    const oxList = [0];
    if (x - pad < 0) oxList.push(size);
    if (x + pad > size) oxList.push(-size);

    const oyList = [0];
    if (y - pad < 0) oyList.push(size);
    if (y + pad > size) oyList.push(-size);

    for (const ox of oxList) {
      for (const oy of oyList) {
        drawFn(ox, oy);
      }
    }
  };

  // Preset-Steinfarben leicht mit dem Boden harmonisieren (kein Konfetti-Kontrast!)
  const stoneRgbs = preset.pathPebbleColors.map((hex) => {
    const [sr, sg, sb] = parseHexRgb(hex);
    return [
      Math.round(sr * 0.72 + baseRgb[0] * 0.28),
      Math.round(sg * 0.72 + baseRgb[1] * 0.28),
      Math.round(sb * 0.72 + baseRgb[2] * 0.28),
    ] as [number, number, number];
  });

  // 2. Feiner, unregelmäßiger Sandstein- & Mineralgrus (im Lehm eingebettet, keine runden Punkte)
  const gritCount = 950;
  for (let i = 0; i < gritCount; i++) {
    const gx = random() * size;
    const gy = random() * size;
    const gw = 1.2 + random() * 2.1;
    const gh = 0.9 + random() * 1.6;
    const ang = random() * Math.PI;
    const [sr, sg, sb] = stoneRgbs[Math.floor(random() * stoneRgbs.length)];
    const alpha = 0.42 + random() * 0.30;

    drawWrapped(gx, gy, 4, (ox, oy) => {
      ctx.save();
      ctx.translate(gx + ox, gy + oy);
      ctx.rotate(ang);
      ctx.fillStyle = `rgba(${sr}, ${sg}, ${sb}, ${alpha.toFixed(2)})`;
      ctx.fillRect(-gw * 0.5, -gh * 0.5, gw, gh);
      ctx.restore();

      if (bumpCtx) {
        bumpCtx.fillStyle = 'rgba(175, 175, 175, 0.45)';
        bumpCtx.fillRect(gx + ox - 0.8, gy + oy - 0.8, gw, gh);
      }
    });
  }

  // 3. Vereinzelte, kleine, kantig-unregelmäßige Natursteinchen (eingebettet im Lehm, ohne Plastikglanz)
  const stoneCount = 135;
  for (let i = 0; i < stoneCount; i++) {
    const sx = random() * size;
    const sy = random() * size;
    const baseRad = 1.8 + Math.pow(random(), 1.4) * 3.0;
    const stretch = 0.65 + random() * 0.55;
    const rot = random() * Math.PI * 2;
    const corners = 5 + Math.floor(random() * 2); // 5- bis 6-eckiger unregelmäßiger Naturstein
    const [sr, sg, sb] = stoneRgbs[Math.floor(random() * stoneRgbs.length)];

    const pts: Array<[number, number]> = [];
    for (let c = 0; c < corners; c++) {
      const a = (c / corners) * Math.PI * 2 + (random() - 0.5) * 0.45;
      const rad = baseRad * (0.72 + random() * 0.45);
      const lx = Math.cos(a) * rad;
      const ly = Math.sin(a) * rad * stretch;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);
      pts.push([lx * cosR - ly * sinR, lx * sinR + ly * cosR]);
    }

    const traceStone = (targetCtx: CanvasRenderingContext2D, ox: number, oy: number, dx = 0, dy = 0) => {
      targetCtx.beginPath();
      targetCtx.moveTo(sx + ox + dx + pts[0][0], sy + oy + dy + pts[0][1]);
      for (let c = 1; c < pts.length; c++) {
        targetCtx.lineTo(sx + ox + dx + pts[c][0], sy + oy + dy + pts[c][1]);
      }
      targetCtx.closePath();
    };

    drawWrapped(sx, sy, baseRad + 3, (ox, oy) => {
      // Weiche, erdige Einbettungs-Kontur (kein hartes Schwarz)
      traceStone(ctx, ox, oy, 0.7, 0.7);
      ctx.fillStyle = 'rgba(54, 38, 24, 0.34)';
      ctx.fill();

      // Matte Naturstein-Oberfläche
      traceStone(ctx, ox, oy);
      ctx.fillStyle = `rgb(${sr}, ${sg}, ${sb})`;
      ctx.fill();

      // Ganz zarte, matte Kantenaufhellung (kein weißer Glanzpunkt!)
      ctx.strokeStyle = 'rgba(248, 238, 218, 0.16)';
      ctx.lineWidth = 0.8;
      ctx.stroke();

      if (bumpCtx) {
        traceStone(bumpCtx, ox, oy);
        bumpCtx.fillStyle = 'rgba(196, 196, 196, 0.72)';
        bumpCtx.fill();
      }
    });
  }

  // 4. Herabgefallene Fichtennadeln & winzige Rinden-/Zweigsplitter (authentischer Waldwanderweg!)
  const needleCount = 260;
  for (let i = 0; i < needleCount; i++) {
    const nx = random() * size;
    const ny = random() * size;
    const len = 3.5 + random() * 7.0;
    const ang = random() * Math.PI * 2;
    const dx = Math.cos(ang) * len;
    const dy = Math.sin(ang) * len;
    const r = random();

    let col: string;
    let lw: number;
    if (r > 0.62) {
      // Trockene, warme Fichtennadel
      col = 'rgba(124, 82, 44, 0.56)';
      lw = 0.9;
    } else if (r > 0.22) {
      // Dunklere Kiefernnadel / feines Zweiglein
      col = 'rgba(84, 54, 30, 0.52)';
      lw = 1.0;
    } else {
      // Winziger Rindensplitter
      col = 'rgba(104, 68, 38, 0.58)';
      lw = 1.4;
    }

    drawWrapped(nx + dx * 0.5, ny + dy * 0.5, len + 2, (ox, oy) => {
      ctx.strokeStyle = col;
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(nx + ox, ny + oy);
      ctx.lineTo(nx + ox + dx, ny + oy + dy);
      ctx.stroke();
    });
  }

  // 5. Feine Sand- & Erdkörnung für griffige Schärfe im gleichen Finish wie Wiese und Baumrinde
  for (let i = 0; i < 2400; i++) {
    const sx = random() * size;
    const sy = random() * size;
    const light = random() > 0.48;
    ctx.fillStyle = light ? 'rgba(222, 198, 162, 0.28)' : 'rgba(66, 46, 28, 0.26)';
    ctx.fillRect(sx, sy, 1.1, 1.1);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  const pair: TexturePair = { map: texture, bumpMap: bumpTexture };
  cachedPathPresets.set(presetKey, pair);
  return clonePair(pair);
}

/**
 * Erzeugt eine hochwertige, strahlend weiße Marmorkies-Textur:
 * - Sehr helle Grundfläche aus feinstem Alabaster- und Carrara-Marmorsplitt (#f4f6fa)
 * - Sanfte, edle Nuancen und Perlmuttschattierungen
 * - Über 1400 helle Marmorkiesel und Quarzpartikel in Weiß- und Elfenbeintönen
 * - Präzise Bump-Map für spürbare 3D-Kieselstruktur
 * - Nahtlos kachelbar (RepeatWrapping)
 */
export function createWhiteMarbleGravelTexture(): {
  map: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
} {
  if (cachedWhiteMarbleGravelTexture) {
    return clonePair(cachedWhiteMarbleGravelTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfläche: Heller, edler Marmorsplitt-Boden
  ctx.fillStyle = '#f4f6fa';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(777);

  // 2. Weiche Marmor- und Lichtschattierungen (feinste Nuancen für Plastizität, ohne zu verdunkeln)
  for (let i = 0; i < 75; i++) {
    const cx = random() * size;
    const cy = random() * size;
    const r = 20 + random() * 55;
    const isLight = random() > 0.4;

    const grad = ctx.createRadialGradient(cx, cy, 3, cx, cy, r);
    if (isLight) {
      grad.addColorStop(0, 'rgba(255, 255, 255, 0.75)');
      grad.addColorStop(1, 'rgba(255, 255, 255, 0.0)');
    } else {
      grad.addColorStop(0, 'rgba(215, 222, 233, 0.40)');
      grad.addColorStop(1, 'rgba(215, 222, 233, 0.0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();

    // Ränder wrappen
    if (cx - r < 0) {
      ctx.beginPath();
      ctx.arc(cx + size, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (cx + r > size) {
      ctx.beginPath();
      ctx.arc(cx - size, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (cy - r < 0) {
      ctx.beginPath();
      ctx.arc(cx, cy + size, r, 0, Math.PI * 2);
      ctx.fill();
    }
    if (cy + r > size) {
      ctx.beginPath();
      ctx.arc(cx, cy - size, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 3. Über 1400 strahlend weiße Marmorkiesel und Quarzsteinchen
  const pebbleCount = 1400;
  const marbleColors = [
    '#ffffff',
    '#ffffff',
    '#fdfefe',
    '#f8fafd',
    '#f1f4f9',
    '#e7edf6',
    '#dde3ee',
    '#fffefb',
  ];

  for (let i = 0; i < pebbleCount; i++) {
    const px = random() * size;
    const py = random() * size;
    const pr = 1.0 + random() * 3.8;
    const pColor = marbleColors[Math.floor(random() * marbleColors.length)];

    // Zarter Schlagschatten des Kiesels
    ctx.fillStyle = 'rgba(100, 112, 130, 0.28)';
    ctx.beginPath();
    ctx.arc(px + 0.7, py + 0.7, pr, 0, Math.PI * 2);
    ctx.fill();

    // Der weiße Kieselstein
    ctx.fillStyle = pColor;
    ctx.beginPath();
    ctx.arc(px, py, pr, 0, Math.PI * 2);
    ctx.fill();

    // Feiner Glanzreflex auf der Kieseloberfläche
    if (pr > 1.8) {
      ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
      ctx.beginPath();
      ctx.arc(px - pr * 0.25, py - pr * 0.25, pr * 0.35, 0, Math.PI * 2);
      ctx.fill();
    }

    // Bump-Map
    if (bumpCtx) {
      const bGrad = bumpCtx.createRadialGradient(px - 0.4, py - 0.4, 0.1, px, py, pr);
      bGrad.addColorStop(0, '#f0f0f0');
      bGrad.addColorStop(0.7, '#a0a0a0');
      bGrad.addColorStop(1, '#686868');
      bumpCtx.fillStyle = bGrad;
      bumpCtx.beginPath();
      bumpCtx.arc(px, py, pr, 0, Math.PI * 2);
      bumpCtx.fill();
    }

    // Wrap über Rand
    const wrapX = px - pr < 0 ? px + size : px + pr > size ? px - size : null;
    const wrapY = py - pr < 0 ? py + size : py + pr > size ? py - size : null;

    if (wrapX !== null) {
      ctx.fillStyle = 'rgba(100, 112, 130, 0.28)';
      ctx.beginPath();
      ctx.arc(wrapX + 0.7, py + 0.7, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pColor;
      ctx.beginPath();
      ctx.arc(wrapX, py, pr, 0, Math.PI * 2);
      ctx.fill();
    }
    if (wrapY !== null) {
      ctx.fillStyle = 'rgba(100, 112, 130, 0.28)';
      ctx.beginPath();
      ctx.arc(px + 0.7, wrapY + 0.7, pr, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = pColor;
      ctx.beginPath();
      ctx.arc(px, wrapY, pr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // 4. Feiner weißer Quarzsand / Glimmerstaub
  for (let i = 0; i < 450; i++) {
    const sx = random() * size;
    const sy = random() * size;
    const sr = 0.6 + random() * 1.2;
    ctx.fillStyle = random() > 0.3 ? '#ffffff' : '#e6ebf2';
    ctx.beginPath();
    ctx.arc(sx, sy, sr, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  const pair: TexturePair = { map: texture, bumpMap: bumpTexture };
  cachedWhiteMarbleGravelTexture = pair;
  return clonePair(pair);
}

/**
 * Erzeugt eine detailreiche, natürlich wirkende Baumrindentextur mit plastischer Bump-Map:
 * - Warmes, sonniges Kiefern- und Fichtenbraun mit natürlichen Lichtreflexen
 * - Vertikale Faserstrukturen, plastische Rindenfurchen und feine Schuppung
 * - Bump-Map für ausgeprägtes Relief und plastische Tiefenwirkung im Sonnenlicht
 */
export function createBarkTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedBarkTexture) {
    return clonePair(cachedBarkTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // Deterministischer PRNG im gleichen Stil wie createPineFoliageTexture
  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(419);

  // Hilfsfunktion: zeichnet jede Form/Linie nahtlos über alle 4 Texturkanten (0 Kachelnähte!)
  const drawWrapped = (
    x: number,
    y: number,
    padX: number,
    padY: number,
    drawFn: (ox: number, oy: number) => void
  ): void => {
    const oxList = [0];
    if (x - padX < 0) oxList.push(size);
    if (x + padX > size) oxList.push(-size);

    const oyList = [0];
    if (y - padY < 0) oyList.push(size);
    if (y + padY > size) oyList.push(-size);

    for (const ox of oxList) {
      for (const oy of oyList) {
        drawFn(ox, oy);
      }
    }
  };

  // 1. Warme, satte Grundborke (handgemalter Fichtenwald-Stil passend zur Nadelkrone)
  ctx.fillStyle = '#8c5d3b';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#7e7e7e';
    bumpCtx.fillRect(0, 0, size, size);
  }

  // 2. Schmale, überlappende, gestochen scharfe Fichtenborken-Schuppen (kein Airbrush, keine runden Kork-Kacheln)
  const scaleColors = ['#784e30', '#8b5d3b', '#9f6d46', '#b07c52', '#956440'];
  const scaleCount = 460;
  for (let i = 0; i < scaleCount; i++) {
    const cx = random() * size;
    const cy = random() * size;
    const w = 7 + random() * 11;
    const h = 30 + random() * 48;
    const halfW = w * 0.5;
    const halfH = h * 0.5;
    const lean = (random() - 0.5) * 3.5;
    const pinchTop = 0.35 + random() * 0.35;
    const pinchBot = 0.35 + random() * 0.35;
    const fillCol = scaleColors[Math.floor(random() * scaleColors.length)];
    const bumpLvl = Math.round(135 + random() * 68);

    const tracePlate = (targetCtx: CanvasRenderingContext2D, ox: number, oy: number) => {
      const px = cx + ox;
      const py = cy + oy;
      targetCtx.beginPath();
      targetCtx.moveTo(px + lean - halfW * pinchTop, py - halfH);
      targetCtx.lineTo(px + lean + halfW * pinchTop, py - halfH + 2);
      targetCtx.lineTo(px + halfW, py - halfH * 0.25);
      targetCtx.lineTo(px + halfW * 0.92, py + halfH * 0.35);
      targetCtx.lineTo(px - lean + halfW * pinchBot, py + halfH);
      targetCtx.lineTo(px - lean - halfW * pinchBot, py + halfH - 2);
      targetCtx.lineTo(px - halfW, py + halfH * 0.25);
      targetCtx.lineTo(px - halfW * 0.92, py - halfH * 0.35);
      targetCtx.closePath();
    };

    drawWrapped(cx, cy, halfW + 6, halfH + 6, (ox, oy) => {
      // Schuppenfläche
      tracePlate(ctx, ox, oy);
      ctx.fillStyle = fillCol;
      ctx.fill();

      // Scharfe, feine dunkle Schattenkante links/unten
      ctx.strokeStyle = 'rgba(60, 36, 20, 0.72)';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(cx + ox + lean - halfW * pinchTop, cy + oy - halfH);
      ctx.lineTo(cx + ox - halfW * 0.92, cy + oy - halfH * 0.35);
      ctx.lineTo(cx + ox - halfW, cy + oy + halfH * 0.25);
      ctx.lineTo(cx + ox - lean - halfW * pinchBot, cy + oy + halfH - 2);
      ctx.lineTo(cx + ox - lean + halfW * pinchBot, cy + oy + halfH);
      ctx.stroke();

      // Feine, sonnige Lichtkante rechts/oben
      ctx.strokeStyle = 'rgba(208, 162, 114, 0.52)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(cx + ox + lean + halfW * pinchTop, cy + oy - halfH + 2);
      ctx.lineTo(cx + ox + halfW, cy + oy - halfH * 0.25);
      ctx.lineTo(cx + ox + halfW * 0.92, cy + oy + halfH * 0.35);
      ctx.stroke();

      if (bumpCtx) {
        tracePlate(bumpCtx, ox, oy);
        bumpCtx.fillStyle = `rgb(${bumpLvl}, ${bumpLvl}, ${bumpLvl})`;
        bumpCtx.fill();
        bumpCtx.strokeStyle = 'rgba(42, 42, 42, 0.75)';
        bumpCtx.lineWidth = 1.2;
        bumpCtx.stroke();
      }
    });
  }

  // 3. Scharfe, feine vertikale Rindenrisse (knackige Längsfurchen mit Lichtkante)
  const crackCount = 260;
  for (let i = 0; i < crackCount; i++) {
    const x0 = random() * size;
    const y0 = random() * size;
    const len = 26 + random() * 54;
    const midDx = (random() - 0.5) * 4.5;
    const endDx = (random() - 0.5) * 5.0;
    const lw = 1.0 + random() * 0.8;

    drawWrapped(x0 + endDx * 0.5, y0 + len * 0.5, 10, len * 0.5 + 4, (ox, oy) => {
      const px = x0 + ox;
      const py = y0 + oy;

      ctx.strokeStyle = 'rgba(54, 32, 18, 0.80)';
      ctx.lineWidth = lw;
      ctx.beginPath();
      ctx.moveTo(px, py);
      ctx.quadraticCurveTo(px + midDx, py + len * 0.5, px + endDx, py + len);
      ctx.stroke();

      // Feiner warmer Rand direkt neben dem Riss
      ctx.strokeStyle = 'rgba(206, 158, 110, 0.48)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(px + lw + 0.5, py + 1);
      ctx.quadraticCurveTo(px + midDx + lw + 0.5, py + len * 0.5, px + endDx + lw + 0.5, py + len - 1);
      ctx.stroke();

      if (bumpCtx) {
        bumpCtx.strokeStyle = 'rgba(28, 28, 28, 0.82)';
        bumpCtx.lineWidth = lw + 0.3;
        bumpCtx.beginPath();
        bumpCtx.moveTo(px, py);
        bumpCtx.quadraticCurveTo(px + midDx, py + len * 0.5, px + endDx, py + len);
        bumpCtx.stroke();
      }
    });
  }

  // 4. Dichte, gestochen scharfe vertikale Holzfaser-Pinselstriche (analoge Strichschärfe zu den Fichtennadeln!)
  const fiberCount = 1500;
  for (let i = 0; i < fiberCount; i++) {
    const fx = random() * size;
    const fy = random() * size;
    const flen = 9 + random() * 20;
    const fdx = (random() - 0.5) * 2.2;
    const r = random();

    let strokeCol: string;
    let bumpCol: string;
    if (r > 0.64) {
      // Sonnige Faser-Spitze
      strokeCol = 'rgba(202, 154, 106, 0.68)';
      bumpCol = 'rgba(215, 215, 215, 0.55)';
    } else if (r > 0.28) {
      // Mittlere warme Borkenfaser
      strokeCol = 'rgba(134, 88, 54, 0.72)';
      bumpCol = 'rgba(155, 155, 155, 0.45)';
    } else {
      // Dunkle Faser-Rille
      strokeCol = 'rgba(72, 44, 26, 0.70)';
      bumpCol = 'rgba(65, 65, 65, 0.55)';
    }

    drawWrapped(fx, fy + flen * 0.5, 4, flen * 0.5 + 2, (ox, oy) => {
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(fx + ox, fy + oy);
      ctx.lineTo(fx + ox + fdx, fy + oy + flen);
      ctx.stroke();

      if (bumpCtx) {
        bumpCtx.strokeStyle = bumpCol;
        bumpCtx.lineWidth = 1.1;
        bumpCtx.beginPath();
        bumpCtx.moveTo(fx + ox, fy + oy);
        bumpCtx.lineTo(fx + ox + fdx, fy + oy + flen);
        bumpCtx.stroke();
      }
    });
  }

  // 5. Kurze, knackige Querkanten der Fichtenborken-Schuppen
  const crossCount = 340;
  for (let i = 0; i < crossCount; i++) {
    const rx = random() * size;
    const ry = random() * size;
    const rlen = 5 + random() * 11;
    const rdy = (random() - 0.5) * 2.4;

    drawWrapped(rx + rlen * 0.5, ry, rlen * 0.5 + 2, 4, (ox, oy) => {
      ctx.strokeStyle = 'rgba(64, 38, 22, 0.62)';
      ctx.lineWidth = 1.0;
      ctx.beginPath();
      ctx.moveTo(rx + ox, ry + oy);
      ctx.lineTo(rx + ox + rlen, ry + oy + rdy);
      ctx.stroke();

      ctx.strokeStyle = 'rgba(200, 154, 108, 0.38)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      ctx.moveTo(rx + ox, ry + oy + 1.1);
      ctx.lineTo(rx + ox + rlen, ry + oy + rdy + 1.1);
      ctx.stroke();

      if (bumpCtx) {
        bumpCtx.strokeStyle = 'rgba(48, 48, 48, 0.60)';
        bumpCtx.lineWidth = 1.0;
        bumpCtx.beginPath();
        bumpCtx.moveTo(rx + ox, ry + oy);
        bumpCtx.lineTo(rx + ox + rlen, ry + oy + rdy);
        bumpCtx.stroke();
      }
    });
  }

  // 6. Knackige Rinden-Feinkörnung (exakt derselbe gemalte Finish wie bei createPineFoliageTexture!)
  for (let i = 0; i < 3200; i++) {
    const nx = random() * size;
    const ny = random() * size;
    const isLight = random() > 0.52;
    ctx.fillStyle = isLight ? 'rgba(202, 156, 108, 0.36)' : 'rgba(58, 34, 19, 0.36)';
    ctx.fillRect(nx, ny, 1.2, 1.2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedBarkTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedBarkTexture);
}

/**
 * Erzeugt eine warme, hellbraune Baumrindentextur, passend zu den Stämmen im Holzfällercamp:
 * - Sonniges, warmes Hellbraun/Honigbraun (#a67b44 bis #c49658) passend zum 3D-Lagerfeuermodell
 * - Feine vertikale Faserstrukturen und organische Rindenfurchen mit lebendigen Lichtakzenten
 * - Plastische Bump-Map für spürbare Tiefenwirkung und Haptik
 */
export function createCampBarkTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedCampBarkTexture) {
    return clonePair(cachedCampBarkTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfläche: Warmes, sonniges Hellbraun (passend zu den Baumstämmen im Camp)
  ctx.fillStyle = '#a67b44';
  ctx.fillRect(0, 0, width, height);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, width, height);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(214);

  // Sanfte Helligkeitswolken in warmen Honig- und Hellbrauntönen
  for (let i = 0; i < 50; i++) {
    const cx = random() * width;
    const cy = random() * height;
    const rad = 25 + random() * 60;
    const isLighter = random() > 0.35;
    ctx.fillStyle = isLighter ? 'rgba(215, 172, 115, 0.35)' : 'rgba(138, 98, 52, 0.28)';
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.fill();
  }

  // 2. Feine vertikale Holzfasern (schmale Stränge in warmen Hellbrauntönen)
  for (let x = 0; x < width; x += 1.6 + random() * 2.4) {
    const strandWidth = 1.0 + random() * 2.2;
    const isDark = random() > 0.55;
    const alpha = isDark ? 0.12 + random() * 0.18 : 0.14 + random() * 0.22;
    ctx.fillStyle = isDark
      ? `rgba(115, 78, 38, ${alpha})`
      : `rgba(224, 185, 132, ${alpha})`;

    ctx.beginPath();
    ctx.moveTo(x, 0);
    let curX = x;
    for (let y = 0; y <= height; y += 16) {
      curX += (random() - 0.5) * 1.8;
      ctx.lineTo(curX, y);
    }
    ctx.lineWidth = strandWidth;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.stroke();

    if (bumpCtx && random() > 0.3) {
      bumpCtx.strokeStyle = isDark ? '#505050' : '#b2b2b2';
      bumpCtx.lineWidth = strandWidth;
      bumpCtx.beginPath();
      bumpCtx.moveTo(x, 0);
      let bX = x;
      for (let y = 0; y <= height; y += 16) {
        bX += (random() - 0.5) * 1.8;
        bumpCtx.lineTo(bX, y);
      }
      bumpCtx.stroke();
    }
  }

  // 3. Ausgeprägte Rindenfurchen (plastische Spalten)
  const fissureCount = 26;
  for (let f = 0; f < fissureCount; f++) {
    const fx = random() * width;
    const fWidth = 2.0 + random() * 3.5;
    const fLen = 45 + random() * 110;
    const startY = random() * (height - fLen);

    ctx.strokeStyle = 'rgba(78, 48, 22, 0.38)';
    ctx.lineWidth = fWidth;
    ctx.beginPath();
    ctx.moveTo(fx, startY);
    let curFx = fx;
    for (let y = startY; y < startY + fLen; y += 12) {
      curFx += (random() - 0.5) * 2.2;
      ctx.lineTo(curFx, y);
    }
    ctx.stroke();

    // Helle Lichtkante an der Rindenkante
    ctx.strokeStyle = 'rgba(238, 202, 150, 0.28)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(fx - fWidth * 0.6, startY);
    let lkX = fx - fWidth * 0.6;
    for (let y = startY; y < startY + fLen; y += 12) {
      lkX += (random() - 0.5) * 2.0;
      ctx.lineTo(lkX, y);
    }
    ctx.stroke();

    if (bumpCtx) {
      bumpCtx.strokeStyle = '#383838';
      bumpCtx.lineWidth = fWidth;
      bumpCtx.beginPath();
      bumpCtx.moveTo(fx, startY);
      let bFx = fx;
      for (let y = startY; y < startY + fLen; y += 12) {
        bFx += (random() - 0.5) * 2.2;
        bumpCtx.lineTo(bFx, y);
      }
      bumpCtx.stroke();

      bumpCtx.strokeStyle = '#c4c4c4';
      bumpCtx.lineWidth = 1.2;
      bumpCtx.beginPath();
      bumpCtx.moveTo(fx - fWidth * 0.6, startY);
      let bLkX = fx - fWidth * 0.6;
      for (let y = startY; y < startY + fLen; y += 12) {
        bLkX += (random() - 0.5) * 2.0;
        bumpCtx.lineTo(bLkX, y);
      }
      bumpCtx.stroke();
    }
  }

  // 4. Mikro-Körnung für natürliche Haptik
  for (let i = 0; i < 2200; i++) {
    const nx = random() * width;
    const ny = random() * height;
    const isLight = random() > 0.5;
    ctx.fillStyle = isLight ? 'rgba(235, 198, 148, 0.22)' : 'rgba(88, 56, 26, 0.22)';
    ctx.fillRect(nx, ny, 1.0, 1.0);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedCampBarkTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedCampBarkTexture);
}

/**
 * Erzeugt eine authentische Nadelbaum-Textur (Fichten- & Tannenzweige) mit ausgeprägten Astetagen:
 * - Kühles, edles Waldtannengrün mit feinen Nadelkämmen (klar von der Sommerwiese differenziert!)
 * - Horizontale Astquirl-Stockwerke, holzige Zweigachsen und fächerförmig herabhängende Nadelbüschel
 * - Silbrige Nadelwachs-Lichtkanten und plastische Relief-Bump-Map für echte Nadelbaum-Silhouette
 */
export function createPineFoliageTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedPineFoliageTexture) {
    return clonePair(cachedPineFoliageTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfläche: Warmes, sattes, freundliches Sommer-Fichtengrün (hebt sich plastisch von der helleren Wiese ab)
  ctx.fillStyle = '#33632e';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(888);

  // 2. Horizontale Astquirl-Stockwerke (6 Etagen mit weichem Astschatten)
  const tierCount = 6;
  const tierHeight = size / tierCount;
  for (let t = 0; t < tierCount; t++) {
    const tierY = t * tierHeight;

    // Weicher, warmer Schatten unter der Astetage (kein Absaufen ins Schwarze)
    const shadowGrad = ctx.createLinearGradient(0, tierY + tierHeight * 0.58, 0, tierY + tierHeight);
    shadowGrad.addColorStop(0, 'rgba(24, 52, 22, 0.0)');
    shadowGrad.addColorStop(1, 'rgba(20, 44, 18, 0.40)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, tierY + tierHeight * 0.58, size, tierHeight * 0.42);

    if (bumpCtx) {
      const bGrad = bumpCtx.createLinearGradient(0, tierY, 0, tierY + tierHeight);
      bGrad.addColorStop(0, 'rgb(180, 180, 180)');
      bGrad.addColorStop(0.65, 'rgb(210, 210, 210)');
      bGrad.addColorStop(1, 'rgb(65, 65, 65)');
      bumpCtx.fillStyle = bGrad;
      bumpCtx.fillRect(0, tierY, size, tierHeight);
    }
  }

  // 3. Verholzte Astachsen in jeder Etage
  for (let t = 0; t < tierCount; t++) {
    const baseY = t * tierHeight + tierHeight * 0.35;
    for (let b = 0; b < 4; b++) {
      const startX = (b / 4) * size + random() * 20;
      const branchLen = 22 + random() * 32;
      const angle = (random() - 0.5) * 0.35;

      ctx.strokeStyle = 'rgba(98, 66, 38, 0.78)';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(startX, baseY);
      ctx.lineTo(startX + Math.cos(angle) * branchLen, baseY + Math.sin(angle) * branchLen + 2);
      ctx.stroke();

      if (bumpCtx) {
        bumpCtx.strokeStyle = 'rgba(230, 230, 230, 0.7)';
        bumpCtx.lineWidth = 1.6;
        bumpCtx.beginPath();
        bumpCtx.moveTo(startX, baseY);
        bumpCtx.lineTo(startX + Math.cos(angle) * branchLen, baseY + Math.sin(angle) * branchLen + 2);
        bumpCtx.stroke();
      }
    }
  }

  // 4. Dichte fächerförmige Nadelkämme (warme, lebendige Fichtennadeln)
  const needleGroupCount = 220;
  for (let i = 0; i < needleGroupCount; i++) {
    const bx = random() * size;
    const by = random() * size;
    // Nadeln neigen sich nach außen und leicht nach unten
    const baseAngle = Math.PI * 0.5 + (random() - 0.5) * 1.35;
    const needleCount = 5 + Math.floor(random() * 5);
    const branchLen = 6 + random() * 10;

    for (let n = 0; n < needleCount; n++) {
      const spread = (n - needleCount / 2) * 0.16;
      const angle = baseAngle + spread;
      const len = branchLen * (0.75 + random() * 0.45);
      const ex = bx + Math.cos(angle) * len;
      const ey = by + Math.sin(angle) * len;

      const r = random();
      let color: string;
      let bumpColor: string;
      if (r > 0.62) {
        // Frischer, sonniger Maitrieb-Nadelkamm (warmes Waldgrün)
        color = 'rgba(118, 174, 74, 0.94)';
        bumpColor = 'rgba(240, 240, 240, 0.8)';
      } else if (r > 0.26) {
        // Sattes, warmes Fichtengrün
        color = 'rgba(66, 124, 54, 0.92)';
        bumpColor = 'rgba(185, 185, 185, 0.6)';
      } else {
        // Weiche Nadelunterseite
        color = 'rgba(38, 78, 32, 0.85)';
        bumpColor = 'rgba(50, 50, 50, 0.6)';
      }

      ctx.strokeStyle = color;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(bx, by);
      ctx.lineTo(ex, ey);
      ctx.stroke();

      if (bumpCtx) {
        bumpCtx.strokeStyle = bumpColor;
        bumpCtx.lineWidth = 1.1;
        bumpCtx.beginPath();
        bumpCtx.moveTo(bx, by);
        bumpCtx.lineTo(ex, ey);
        bumpCtx.stroke();
      }
    }
  }

  // 5. Sonnige Nadelspitzen für warmen, lebendigen Fichtenwald
  for (let i = 0; i < 600; i++) {
    const sx = random() * size;
    const sy = random() * size;
    const slen = 3 + random() * 6;
    ctx.strokeStyle = 'rgba(142, 192, 88, 0.58)';
    ctx.lineWidth = 1.1;
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(sx + slen, sy + (random() - 0.5) * 2);
    ctx.stroke();
  }

  // 6. Feine Nadelkörnung
  for (let i = 0; i < 2000; i++) {
    const nx = random() * size;
    const ny = random() * size;
    const isLight = random() > 0.52;
    ctx.fillStyle = isLight ? 'rgba(132, 184, 84, 0.36)' : 'rgba(32, 66, 28, 0.32)';
    ctx.fillRect(nx, ny, 1.2, 1.2);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedPineFoliageTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedPineFoliageTexture);
}

/**
 * Erzeugt eine detailreiche, antike Steintextur für Sockel und Fundamente:
 * - Schiefer- und Granitgrau mit organischen Farbschattierungen
 * - Feine Felsrisse, Klüfte, Mineraladern und dezente Moosflechten
 * - Plastische Bump-Map für ausgeprägte Stein- und Kantenreliefs
 */
export function createStoneTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedStoneTexture) {
    return clonePair(cachedStoneTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfarbe: Schiefer- und Granitgrau
  ctx.fillStyle = '#616769';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(999);

  // 2. Größere Farbwolkungen (Dunkler Fels & helle Quarzbereiche)
  for (let i = 0; i < 60; i++) {
    const cx = random() * size;
    const cy = random() * size;
    const r = 25 + random() * 60;
    const type = random();
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    if (type > 0.6) {
      // Helle Mineralader
      grad.addColorStop(0, 'rgba(142, 150, 153, 0.4)');
      grad.addColorStop(1, 'rgba(142, 150, 153, 0)');
    } else if (type > 0.25) {
      // Dunkler Schieferfleck
      grad.addColorStop(0, 'rgba(50, 56, 58, 0.45)');
      grad.addColorStop(1, 'rgba(50, 56, 58, 0)');
    } else {
      // Dezent grünliche Moosflechte
      grad.addColorStop(0, 'rgba(68, 86, 64, 0.35)');
      grad.addColorStop(1, 'rgba(68, 86, 64, 0)');
    }
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Felsrisse und Spalten
  for (let i = 0; i < 40; i++) {
    let x = random() * size;
    let y = random() * size;
    const steps = 6 + Math.floor(random() * 8);
    const w = 1.2 + random() * 1.5;

    ctx.strokeStyle = 'rgba(28, 32, 34, 0.75)';
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x, y);

    if (bumpCtx) {
      bumpCtx.strokeStyle = 'rgba(15, 15, 15, 0.85)';
      bumpCtx.lineWidth = w;
      bumpCtx.beginPath();
      bumpCtx.moveTo(x, y);
    }

    for (let s = 0; s < steps; s++) {
      x += (random() - 0.5) * 28;
      y += (random() - 0.5) * 28;
      ctx.lineTo(x, y);
      if (bumpCtx) bumpCtx.lineTo(x, y);
    }
    ctx.stroke();
    if (bumpCtx) bumpCtx.stroke();
  }

  // 4. Steinkörnung & Poren
  for (let i = 0; i < 2200; i++) {
    const sx = random() * size;
    const sy = random() * size;
    const light = random() > 0.5;
    ctx.fillStyle = light ? 'rgba(165, 172, 176, 0.35)' : 'rgba(38, 42, 44, 0.35)';
    ctx.fillRect(sx, sy, 1.4, 1.4);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedStoneTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedStoneTexture);
}

/**
 * Erzeugt eine Basalt- und Obsidianfels-Textur mit leuchtenden, hellen roten Magmaadern:
 * - Tiefschwarzer, zerklüfteter Basaltgrund
 * - Feurige, sich verzweigende rote und gelb-weiße Glutadern (Lavaadern)
 * - Eigene Emissive-Map für intensives, selbstleuchtendes Glühen der Magmarisse
 * - Bump-Map für scharfe Felsklüfte
 */
export function createVeinedLavaRockTexture(): {
  map: THREE.CanvasTexture | null;
  emissiveMap: THREE.CanvasTexture | null;
  bumpMap: THREE.CanvasTexture | null;
} {
  if (cachedVeinedLavaRockTexture) {
    return cloneLava(cachedVeinedLavaRockTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, emissiveMap: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, emissiveMap: null, bumpMap: null };

  const emissiveCanvas = document.createElement('canvas');
  emissiveCanvas.width = size;
  emissiveCanvas.height = size;
  const emissiveCtx = emissiveCanvas.getContext('2d');

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfläche: Tiefes Obsidian-/Basaltschwarz
  ctx.fillStyle = '#151313';
  ctx.fillRect(0, 0, size, size);

  if (emissiveCtx) {
    emissiveCtx.fillStyle = '#000000';
    emissiveCtx.fillRect(0, 0, size, size);
  }

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(666);

  // 2. Dunkle Basaltschichten und Ascheflecken
  for (let i = 0; i < 45; i++) {
    const cx = random() * size;
    const cy = random() * size;
    const r = 25 + random() * 55;
    const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, r);
    grad.addColorStop(0, 'rgba(38, 28, 25, 0.55)');
    grad.addColorStop(1, 'rgba(15, 12, 12, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Verzweigte, glühende rote und goldgelbe Magma-Adern
  const numVeinTrees = 16;
  for (let v = 0; v < numVeinTrees; v++) {
    const startX = random() * size;
    const startY = random() * size;
    const veinAngle = random() * Math.PI * 2;
    const veinSteps = 8 + Math.floor(random() * 10);
    const mainWidth = 2.5 + random() * 2.8;

    const points: Array<{ x: number; y: number; w: number }> = [{ x: startX, y: startY, w: mainWidth }];
    let curX = startX;
    let curY = startY;

    for (let s = 0; s < veinSteps; s++) {
      const stepAngle = veinAngle + (random() - 0.5) * 1.4;
      const stepLen = 12 + random() * 24;
      curX += Math.cos(stepAngle) * stepLen;
      curY += Math.sin(stepAngle) * stepLen;
      const curW = Math.max(0.8, mainWidth * (1.0 - (s / veinSteps) * 0.75));
      points.push({ x: curX, y: curY, w: curW });
    }

    // A. Äußerer weicher roter Glut-Glow um die Ader
    for (let p = 0; p < points.length - 1; p++) {
      const p1 = points[p];
      const p2 = points[p + 1];

      ctx.strokeStyle = 'rgba(230, 45, 10, 0.45)';
      ctx.lineWidth = p1.w * 3.8;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      if (emissiveCtx) {
        emissiveCtx.strokeStyle = 'rgba(215, 35, 5, 0.6)';
        emissiveCtx.lineWidth = p1.w * 3.2;
        emissiveCtx.beginPath();
        emissiveCtx.moveTo(p1.x, p1.y);
        emissiveCtx.lineTo(p2.x, p2.y);
        emissiveCtx.stroke();
      }
    }

    // B. Kräftige rote Magmaader (mittlere Schicht)
    for (let p = 0; p < points.length - 1; p++) {
      const p1 = points[p];
      const p2 = points[p + 1];

      ctx.strokeStyle = '#ff3300';
      ctx.lineWidth = p1.w * 1.6;
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      if (emissiveCtx) {
        emissiveCtx.strokeStyle = '#ff3300';
        emissiveCtx.lineWidth = p1.w * 1.6;
        emissiveCtx.beginPath();
        emissiveCtx.moveTo(p1.x, p1.y);
        emissiveCtx.lineTo(p2.x, p2.y);
        emissiveCtx.stroke();
      }

      if (bumpCtx) {
        bumpCtx.strokeStyle = 'rgba(20, 20, 20, 0.8)';
        bumpCtx.lineWidth = p1.w * 1.6;
        bumpCtx.beginPath();
        bumpCtx.moveTo(p1.x, p1.y);
        bumpCtx.lineTo(p2.x, p2.y);
        bumpCtx.stroke();
      }
    }

    // C. Weißgelber glühend heißer Kern der Magmaader
    for (let p = 0; p < points.length - 1; p++) {
      const p1 = points[p];
      const p2 = points[p + 1];

      ctx.strokeStyle = '#fff0b0';
      ctx.lineWidth = Math.max(0.6, p1.w * 0.55);
      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);
      ctx.stroke();

      if (emissiveCtx) {
        emissiveCtx.strokeStyle = '#ffffff';
        emissiveCtx.lineWidth = Math.max(0.6, p1.w * 0.55);
        emissiveCtx.beginPath();
        emissiveCtx.moveTo(p1.x, p1.y);
        emissiveCtx.lineTo(p2.x, p2.y);
        emissiveCtx.stroke();
      }
    }
  }

  // 4. Feine Aschepartikel und Obsidian-Splitter
  for (let i = 0; i < 1600; i++) {
    const px = random() * size;
    const py = random() * size;
    const isEmber = random() > 0.94;
    if (isEmber) {
      ctx.fillStyle = 'rgba(255, 120, 20, 0.8)';
      ctx.fillRect(px, py, 1.4, 1.4);
      if (emissiveCtx) {
        emissiveCtx.fillStyle = '#ff7711';
        emissiveCtx.fillRect(px, py, 1.4, 1.4);
      }
    } else {
      ctx.fillStyle = random() > 0.5 ? 'rgba(55, 45, 42, 0.4)' : 'rgba(8, 7, 7, 0.4)';
      ctx.fillRect(px, py, 1.2, 1.2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  let emissiveTexture: THREE.CanvasTexture | null = null;
  if (emissiveCanvas) {
    emissiveTexture = new THREE.CanvasTexture(emissiveCanvas);
    emissiveTexture.wrapS = THREE.RepeatWrapping;
    emissiveTexture.wrapT = THREE.RepeatWrapping;
    emissiveTexture.needsUpdate = true;
  }

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedVeinedLavaRockTexture = { map: texture, emissiveMap: emissiveTexture, bumpMap: bumpTexture };
  return cloneLava(cachedVeinedLavaRockTexture);
}

/**
 * Erzeugt eine nahtlos kachelbare Backstein-Pflastertextur für Plätze und Höfe:
 * - Warme, gebrannte Klinker- und Terrakottatöne mit natürlichen Farbvariationen
 * - Authentischer Läuferverband mit sandigen Zementfugen
 * - Plastisches Bump-Relief mit leicht abgerundeten Steinrändern und poröser Oberfläche
 */
export function createBrickTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedBrickTexture) {
    return clonePair(cachedBrickTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundierung: Dunkle Fugenmasse
  const mortarColor = '#3a342e';
  ctx.fillStyle = mortarColor;
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#222222'; // Tiefe Fugen im Bump-Map
    bumpCtx.fillRect(0, 0, size, size);
  }

  // Pseudozufall mit festem Seed für Deterministik
  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(8831);

  // Ziegelraster: 8 Reihen (Höhe je 64px)
  const rows = 8;
  const rowHeight = size / rows;
  const jointWidth = 5; // Fugenbreite
  const brickWidth = 128; // Standardbreite 128px (2:1 Proportion)

  const brickPalettes = [
    { base: '#9c4428', highlight: '#ba5836', dark: '#7d331c' }, // Klassisches Klinkerrot
    { base: '#aa4d2e', highlight: '#c66542', dark: '#883b21' }, // Warmes Terrakotta
    { base: '#8d3b20', highlight: '#aa4e2f', dark: '#6e2b15' }, // Dunkel gebrannter Klinker
    { base: '#a65434', highlight: '#bf6c49', dark: '#863f24' }, // Orangebrauner Ziegel
    { base: '#7c331a', highlight: '#984325', dark: '#5e2311' }, // Stark gebrannter Ziegel
  ];

  for (let r = 0; r < rows; r++) {
    const y = r * rowHeight + jointWidth / 2;
    const h = rowHeight - jointWidth;
    // Jede zweite Reihe um einen halben Stein versetzen (Läuferverband)
    const xOffset = (r % 2 === 0 ? 0 : brickWidth / 2);

    for (let x = -brickWidth; x < size + brickWidth; x += brickWidth) {
      const bx = x + xOffset + jointWidth / 2;
      const bw = brickWidth - jointWidth;

      // Palette für diesen Stein
      const pal = brickPalettes[Math.floor(random() * brickPalettes.length)];

      // Ziegelfläche mit leichtem Farbverlauf (Sonnenlicht & Brandspuren)
      const grad = ctx.createLinearGradient(bx, y, bx + bw, y + h);
      grad.addColorStop(0, pal.highlight);
      grad.addColorStop(0.5, pal.base);
      grad.addColorStop(1, pal.dark);

      ctx.fillStyle = grad;
      ctx.fillRect(bx, y, bw, h);

      // Weiche Rundung der Kanten / Schattierung am Rand
      ctx.fillStyle = 'rgba(0, 0, 0, 0.22)';
      ctx.fillRect(bx, y + h - 2, bw, 2); // Untere Schattenkante
      ctx.fillRect(bx + bw - 2, y, 2, h); // Rechte Schattenkante

      ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
      ctx.fillRect(bx, y, bw, 2); // Obere Lichtkante
      ctx.fillRect(bx, y, 2, h); // Linke Lichtkante

      // Bump-Map: Erhabene Ziegelsteine mit Kissenform
      if (bumpCtx) {
        const bGrad = bumpCtx.createRadialGradient(
          bx + bw / 2, y + h / 2, 2,
          bx + bw / 2, y + h / 2, Math.hypot(bw, h) / 1.7
        );
        bGrad.addColorStop(0, '#d8d8d8');
        bGrad.addColorStop(0.75, '#b0b0b0');
        bGrad.addColorStop(1, '#505050');
        bumpCtx.fillStyle = bGrad;
        bumpCtx.fillRect(bx, y, bw, h);
      }
    }
  }

  // 3. Feine Körnung, Poren und Brandflecken
  for (let i = 0; i < 4000; i++) {
    const px = random() * size;
    const py = random() * size;
    const isPore = random() > 0.45;
    const alpha = 0.08 + random() * 0.15;
    ctx.fillStyle = isPore ? `rgba(20, 10, 8, ${alpha})` : `rgba(255, 230, 200, ${alpha * 0.8})`;
    ctx.fillRect(px, py, 1.3, 1.3);

    if (bumpCtx) {
      bumpCtx.fillStyle = isPore ? '#202020' : '#ffffff';
      bumpCtx.fillRect(px, py, 1.2, 1.2);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedBrickTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedBrickTexture);
}

/**
 * Erzeugt eine breite Mauerstruktur (Großquaderstein- / Haustein-Mauerwerk):
 * - Massiv behauene, breite Quadersteine im Halbversatz
 * - Tiefe horizontale und vertikale Fugen mit Verwitterungsspuren
 * - Plastisches Bossenwerk mit kräftigem Steinrelief
 */
export function createAshlarWallTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedAshlarWallTexture) {
    return clonePair(cachedAshlarWallTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Dunkler Mörtelgrund
  ctx.fillStyle = '#2d2b27';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#1c1c1c';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(4529);

  // 4 breite Steinreihen (je 128px Höhe)
  const rows = 4;
  const rowHeight = size / rows;
  const jointWidth = 7;
  const ashlarWidth = 256; // Breite Quadersteine (Verhältnis 2:1 bis 3:1)

  const stonePalettes = [
    { base: '#5c5750', light: '#736d64', dark: '#46423c' },
    { base: '#645e56', light: '#7a746b', dark: '#4d4841' },
    { base: '#555149', light: '#6c665d', dark: '#3f3b35' },
    { base: '#6a655c', light: '#827c72', dark: '#524d45' },
    { base: '#504c44', light: '#676258', dark: '#3b3731' },
  ];

  for (let r = 0; r < rows; r++) {
    const y = r * rowHeight + jointWidth / 2;
    const h = rowHeight - jointWidth;
    const xOffset = (r % 2 === 0 ? 0 : ashlarWidth / 2);

    for (let x = -ashlarWidth; x < size + ashlarWidth; x += ashlarWidth) {
      const bx = x + xOffset + jointWidth / 2;
      const bw = ashlarWidth - jointWidth;

      const pal = stonePalettes[Math.floor(random() * stonePalettes.length)];

      // Steinblock mit Bossierung
      const grad = ctx.createLinearGradient(bx, y, bx + bw, y + h);
      grad.addColorStop(0, pal.light);
      grad.addColorStop(0.5, pal.base);
      grad.addColorStop(1, pal.dark);

      ctx.fillStyle = grad;
      ctx.fillRect(bx, y, bw, h);

      // Kissenartige Wölbung & Kantenmeißelung
      ctx.fillStyle = 'rgba(0, 0, 0, 0.28)';
      ctx.fillRect(bx, y + h - 3, bw, 3);
      ctx.fillRect(bx + bw - 3, y, 3, h);

      ctx.fillStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.fillRect(bx, y, bw, 3);
      ctx.fillRect(bx, y, 3, h);

      // Moosspuren an den unteren Steinfugen
      if (random() > 0.4) {
        const mossGrad = ctx.createLinearGradient(bx, y + h - 16, bx, y + h);
        mossGrad.addColorStop(0, 'rgba(55, 75, 40, 0)');
        mossGrad.addColorStop(1, 'rgba(45, 65, 32, 0.45)');
        ctx.fillStyle = mossGrad;
        ctx.fillRect(bx, y + h - 16, bw, 16);
      }

      if (bumpCtx) {
        // Starkes Kissenrelief der breiten Quader
        const bGrad = bumpCtx.createRadialGradient(
          bx + bw / 2, y + h / 2, 8,
          bx + bw / 2, y + h / 2, Math.hypot(bw, h) / 1.8
        );
        bGrad.addColorStop(0, '#e8e8e8');
        bGrad.addColorStop(0.7, '#b8b8b8');
        bGrad.addColorStop(1, '#484848');
        bumpCtx.fillStyle = bGrad;
        bumpCtx.fillRect(bx, y, bw, h);
      }
    }
  }

  // Meißelspuren und Steinporen
  for (let i = 0; i < 3500; i++) {
    const px = random() * size;
    const py = random() * size;
    const isPore = random() > 0.5;
    const alpha = 0.08 + random() * 0.16;
    ctx.fillStyle = isPore ? `rgba(18, 16, 14, ${alpha})` : `rgba(235, 230, 220, ${alpha * 0.7})`;
    ctx.fillRect(px, py, 1.8, 1.2);

    if (bumpCtx) {
      bumpCtx.fillStyle = isPore ? '#282828' : '#f0f0f0';
      bumpCtx.fillRect(px, py, 1.6, 1.0);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedAshlarWallTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedAshlarWallTexture);
}

/**
 * Erzeugt eine edle, detailreiche Holzmaserungs-Textur für Tore, Pfosten und Stämme:
 * - Warme, satte Eichenholz- und Walnusstöne mit fließenden Jahresringen
 * - Wellige Wuchsfasern und weiche Holzadern
 * - Feines Rillenrelief im Bump-Map für spürbare Holzhaptik
 */
export function createWoodGrainTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedWoodGrainTexture) {
    return clonePair(cachedWoodGrainTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfarbe: Warmes, mittelhelles Naturholz (Eiche/Fichte, harmonisch zu Hütte & Bäumen)
  ctx.fillStyle = '#a87749';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(7193);

  // 2. Jahresringe und Fladern (Wellenlinien entlang Y)
  const ringCount = 38;
  for (let r = 0; r < ringCount; r++) {
    const baseX = (r / ringCount) * size;
    const isDarkRing = r % 2 === 0;
    const ringColor = isDarkRing ? 'rgba(112, 72, 38, 0.36)' : 'rgba(198, 152, 102, 0.38)';
    const bumpVal = isDarkRing ? '#585858' : '#b2b2b2';

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 4.5 + Math.sin(r * 1.3) * 2.2;
    ctx.beginPath();

    if (bumpCtx) {
      bumpCtx.strokeStyle = bumpVal;
      bumpCtx.lineWidth = ctx.lineWidth;
      bumpCtx.beginPath();
    }

    const waveFreq = 0.012 + (r % 3) * 0.006;
    const waveAmp = 14 + (r % 4) * 8;
    const knotCenterY = 190 + (r % 2) * 160;

    for (let y = 0; y <= size; y += 8) {
      // Fladern-Verzerrung um fiktive Astaugen
      const knotDist = Math.abs(y - knotCenterY);
      const knotBulge = knotDist < 90 ? Math.cos((knotDist / 90) * (Math.PI / 2)) * 24 : 0;
      const x = baseX + Math.sin(y * waveFreq) * waveAmp + knotBulge;

      if (y === 0) {
        ctx.moveTo(x, y);
        if (bumpCtx) bumpCtx.moveTo(x, y);
      } else {
        ctx.lineTo(x, y);
        if (bumpCtx) bumpCtx.lineTo(x, y);
      }
    }

    ctx.stroke();
    if (bumpCtx) bumpCtx.stroke();
  }

  // 3. Tausende feine Holzfasern in Wuchsrichtung (vertikal)
  const fiberCount = 2200;
  for (let i = 0; i < fiberCount; i++) {
    const fx = random() * size;
    const fy = random() * size;
    const flen = 16 + random() * 45;
    const isDark = random() > 0.48;
    const alpha = 0.08 + random() * 0.16;

    ctx.strokeStyle = isDark ? `rgba(92, 58, 30, ${alpha})` : `rgba(212, 168, 118, ${alpha * 0.9})`;
    ctx.lineWidth = 0.9 + random() * 1.1;
    ctx.beginPath();
    ctx.moveTo(fx, fy);
    ctx.lineTo(fx + (random() - 0.5) * 1.5, fy + flen);
    ctx.stroke();

    if (bumpCtx) {
      bumpCtx.strokeStyle = isDark ? '#484848' : '#c8c8c8';
      bumpCtx.lineWidth = ctx.lineWidth;
      bumpCtx.beginPath();
      bumpCtx.moveTo(fx, fy);
      bumpCtx.lineTo(fx + (random() - 0.5) * 1.5, fy + flen);
      bumpCtx.stroke();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedWoodGrainTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedWoodGrainTexture);
}

/**
 * Erzeugt die charakteristische, helle Sandstein-Mauerwerkstextur (Stylized Sandstone Blocks):
 * - Warmer, sanfter Sandstein- und Kalksteinfarbton (#dab690 bis #98806c)
 * - Große, unregelmäßige Quadersteine mit weich abgerundeten Ecken
 * - Helle Sandmörtelfugen und weicher Kanten-Lichtreflex am oberen linken Steinscheitel
 * - Ausgeprägte, aber sanfte Kissenwölbung im Bump-Map
 * - Nahtlose Kachelbarkeit für Mauerfluchten
 */
export function createSandstoneWallTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedSandstoneWallTexture) {
    return clonePair(cachedSandstoneWallTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Helle, sandfarbene Mörtelfugen als Grundierung
  ctx.fillStyle = '#d5bca0';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#262626';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(7142);

  // Hilfsfunktion: Zeichnet ein Rechteck mit sanft abgerundeten Ecken
  const drawRoundedBlock = (
    targetCtx: CanvasRenderingContext2D,
    bx: number,
    by: number,
    bw: number,
    bh: number,
    rad: number
  ) => {
    const r = Math.min(rad, bw / 2, bh / 2);
    targetCtx.beginPath();
    targetCtx.moveTo(bx + r, by);
    targetCtx.lineTo(bx + bw - r, by);
    targetCtx.quadraticCurveTo(bx + bw, by, bx + bw, by + r);
    targetCtx.lineTo(bx + bw, by + bh - r);
    targetCtx.quadraticCurveTo(bx + bw, by + bh, bx + bw - r, by + bh);
    targetCtx.lineTo(bx + r, by + bh);
    targetCtx.quadraticCurveTo(bx, by + bh, bx, by + bh - r);
    targetCtx.lineTo(bx, by + r);
    targetCtx.quadraticCurveTo(bx, by, bx + r, by);
    targetCtx.closePath();
  };

  // 4 Steinreihen mit großen, plastischen Sandsteinquadern
  const rows = 4;
  const rowHeight = size / rows;
  const jointSize = 8;
  const cornerRadius = 14;

  const stonePalettes = [
    { base: '#caa683', light: '#d9ba97', dark: '#ad8b69', highlight: '#f3e1cc' },
    { base: '#be9b78', light: '#d0ad8c', dark: '#a2805e', highlight: '#ebd4bc' },
    { base: '#d3b08d', light: '#e2c5a6', dark: '#b89471', highlight: '#fae8d4' },
    { base: '#c5a27e', light: '#d6b492', dark: '#a98765', highlight: '#ecd6be' },
    { base: '#b59270', light: '#c8a483', dark: '#997858', highlight: '#e5cdb4' },
    { base: '#cbb08f', light: '#debfa2', dark: '#ae9173', highlight: '#f5e3ce' },
  ];

  // Wiederkehrende Quaderbreiten je Reihe für nahtlose Wiederholung
  const rowBlockWidths = [
    [180, 210, 122], // Summe 512
    [130, 220, 162], // Summe 512
    [220, 150, 142], // Summe 512
    [160, 172, 180], // Summe 512
  ];

  for (let r = 0; r < rows; r++) {
    const y = r * rowHeight + jointSize / 2;
    const h = rowHeight - jointSize;
    const widths = rowBlockWidths[r % rowBlockWidths.length];

    let curX = 0;
    for (let b = 0; b < widths.length; b++) {
      const bw = widths[b] - jointSize;
      const bx = curX + jointSize / 2;
      curX += widths[b];

      const pal = stonePalettes[(r * 3 + b) % stonePalettes.length];

      // Block auf Normalposition und Rändern zeichnen (Seamless Wrapping)
      for (const offsetX of [0, -size, size]) {
        for (const offsetY of [0, -size, size]) {
          const px = bx + offsetX;
          const py = y + offsetY;
          if (px + bw < -5 || px > size + 5 || py + h < -5 || py > size + 5) {
            continue;
          }

          // 1. Weicher Steingrundverlauf
          const grad = ctx.createLinearGradient(px, py, px + bw, py + h);
          grad.addColorStop(0, pal.light);
          grad.addColorStop(0.5, pal.base);
          grad.addColorStop(1, pal.dark);

          drawRoundedBlock(ctx, px, py, bw, h, cornerRadius);
          ctx.fillStyle = grad;
          ctx.fill();

          // 2. Weicher Glanzreflex oben und links am Steinrand
          const highlightGrad = ctx.createLinearGradient(px, py, px + bw * 0.4, py + h * 0.4);
          highlightGrad.addColorStop(0, 'rgba(255, 248, 236, 0.48)');
          highlightGrad.addColorStop(1, 'rgba(255, 248, 236, 0)');
          drawRoundedBlock(ctx, px + 2, py + 2, bw - 4, h - 4, cornerRadius - 2);
          ctx.fillStyle = highlightGrad;
          ctx.fill();

          // 3. Weicher Eigenschatten unten und rechts
          const shadowGrad = ctx.createLinearGradient(px + bw * 0.55, py + h * 0.55, px + bw, py + h);
          shadowGrad.addColorStop(0, 'rgba(64, 48, 34, 0)');
          shadowGrad.addColorStop(1, 'rgba(64, 48, 34, 0.28)');
          drawRoundedBlock(ctx, px, py, bw, h, cornerRadius);
          ctx.fillStyle = shadowGrad;
          ctx.fill();

          // 4. Kissen-Relief für Bump-Map
          if (bumpCtx) {
            const bGrad = bumpCtx.createRadialGradient(
              px + bw * 0.42, py + h * 0.42, 6,
              px + bw * 0.5, py + h * 0.5, Math.hypot(bw, h) * 0.55
            );
            bGrad.addColorStop(0, '#f2f2f2');
            bGrad.addColorStop(0.65, '#c5c5c5');
            bGrad.addColorStop(1, '#484848');
            drawRoundedBlock(bumpCtx, px, py, bw, h, cornerRadius);
            bumpCtx.fillStyle = bGrad;
            bumpCtx.fill();
          }
        }
      }
    }
  }

  // 3. Feine organische Sandstein-Körnung & Sprenkel
  for (let i = 0; i < 2800; i++) {
    const px = random() * size;
    const py = random() * size;
    const isPore = random() > 0.45;
    const alpha = 0.06 + random() * 0.12;
    ctx.fillStyle = isPore
      ? `rgba(95, 75, 55, ${alpha})`
      : `rgba(255, 245, 230, ${alpha * 0.8})`;
    ctx.fillRect(px, py, 1.8, 1.4);

    if (bumpCtx && isPore) {
      bumpCtx.fillStyle = '#383838';
      bumpCtx.fillRect(px, py, 1.4, 1.0);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedSandstoneWallTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedSandstoneWallTexture);
}

/**
 * Erzeugt eine detailreiche, kreisrunde Jahresring-Textur für die Schnittflächen von Baumstümpfen:
 * - Helles Splintholz außen, warmes rötlich-goldenes Kernholz im Zentrum
 * - Dichte, konzentrische und organisch gewellte Jahresringe
 * - Feine Trocknungsrisse vom Mark nach außen
 * - Rillenrelief im Bump-Map für spürbare Schnitt- und Sägetextur
 */
export function createTreeRingsTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedTreeRingsTexture) {
    return clonePair(cachedTreeRingsTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  const cx = size / 2;
  const cy = size / 2;
  const maxR = size * 0.48;

  // 1. Grundverlauf: Warmes Kernholz innen, helles Splintholz außen
  const baseGrad = ctx.createRadialGradient(cx, cy, 0, cx, cy, maxR);
  baseGrad.addColorStop(0, '#af7d46');
  baseGrad.addColorStop(0.35, '#c5965a');
  baseGrad.addColorStop(0.75, '#dab178');
  baseGrad.addColorStop(0.94, '#ecd09e');
  baseGrad.addColorStop(1.0, '#78502a'); // Rindensaum am Rand
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(9421);

  // 2. Konzentrische, organisch gewellte Jahresringe
  const ringCount = 38;
  for (let r = 1; r <= ringCount; r++) {
    const baseRadius = (r / ringCount) * maxR;
    const ringAlpha = 0.28 + (r % 3 === 0 ? 0.25 : 0.12);
    const ringColor = r > ringCount * 0.75
      ? `rgba(130, 95, 55, ${ringAlpha})`
      : `rgba(98, 62, 30, ${ringAlpha})`;

    ctx.strokeStyle = ringColor;
    ctx.lineWidth = 1.2 + (r % 4 === 0 ? 1.0 : 0.4);
    ctx.beginPath();

    const steps = 72;
    for (let s = 0; s <= steps; s++) {
      const angle = (s / steps) * Math.PI * 2;
      // Organische Wellung des Holzwachstums
      const wobble =
        Math.sin(angle * 5 + r * 0.8) * 2.2 +
        Math.cos(angle * 3 - r * 0.5) * 1.6 +
        Math.sin(angle * 9) * 0.8;
      const currentR = baseRadius + wobble;
      const px = cx + Math.cos(angle) * currentR;
      const py = cy + Math.sin(angle) * currentR;

      if (s === 0) {
        ctx.moveTo(px, py);
      } else {
        ctx.lineTo(px, py);
      }
    }
    ctx.stroke();

    if (bumpCtx) {
      bumpCtx.strokeStyle = r % 2 === 0 ? '#b8b8b8' : '#454545';
      bumpCtx.lineWidth = ctx.lineWidth;
      bumpCtx.beginPath();
      for (let s = 0; s <= steps; s++) {
        const angle = (s / steps) * Math.PI * 2;
        const wobble =
          Math.sin(angle * 5 + r * 0.8) * 2.2 +
          Math.cos(angle * 3 - r * 0.5) * 1.6;
        const currentR = baseRadius + wobble;
        const px = cx + Math.cos(angle) * currentR;
        const py = cy + Math.sin(angle) * currentR;
        if (s === 0) bumpCtx.moveTo(px, py);
        else bumpCtx.lineTo(px, py);
      }
      bumpCtx.stroke();
    }
  }

  // 3. Feine radiale Trocknungsrisse vom Mark nach außen
  const crackCount = 7;
  for (let c = 0; c < crackCount; c++) {
    const startAngle = (c / crackCount) * Math.PI * 2 + (random() - 0.5) * 0.4;
    const crackLength = maxR * (0.45 + random() * 0.45);

    ctx.strokeStyle = 'rgba(40, 24, 12, 0.75)';
    ctx.lineWidth = 1.4 + random() * 1.2;
    ctx.beginPath();

    let curX = cx;
    let curY = cy;
    ctx.moveTo(curX, curY);

    const segs = 10;
    for (let i = 1; i <= segs; i++) {
      const prog = i / segs;
      const dist = prog * crackLength;
      const angle = startAngle + (random() - 0.5) * 0.18;
      curX = cx + Math.cos(angle) * dist;
      curY = cy + Math.sin(angle) * dist;
      ctx.lineTo(curX, curY);
    }
    ctx.stroke();

    if (bumpCtx) {
      bumpCtx.strokeStyle = '#181818';
      bumpCtx.lineWidth = ctx.lineWidth + 0.8;
      bumpCtx.beginPath();
      bumpCtx.moveTo(cx, cy);
      let bx = cx;
      let by = cy;
      for (let i = 1; i <= segs; i++) {
        const prog = i / segs;
        const dist = prog * crackLength;
        const angle = startAngle + (random() - 0.5) * 0.18;
        bx = cx + Math.cos(angle) * dist;
        by = cy + Math.sin(angle) * dist;
        bumpCtx.lineTo(bx, by);
      }
      bumpCtx.stroke();
    }
  }

  // 4. Feine Holzfaserporen und Sägespuren quer über die Schnittfläche
  ctx.strokeStyle = 'rgba(75, 48, 24, 0.14)';
  ctx.lineWidth = 1.0;
  for (let i = -maxR; i <= maxR; i += 7) {
    ctx.beginPath();
    const chord = Math.sqrt(Math.max(0, maxR * maxR - i * i));
    ctx.moveTo(cx - chord, cy + i);
    ctx.lineTo(cx + chord, cy + i);
    ctx.stroke();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.ClampToEdgeWrapping;
    bumpTexture.wrapT = THREE.ClampToEdgeWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedTreeRingsTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedTreeRingsTexture);
}

/**
 * Erzeugt eine hochaufgelöste, nahtlos kachelbare Textur für alpinen Schnee:
 * - Kühle, frische Schneedecke in reinem Weiß mit dezenten eisblauen Schatten (#f3f7fa, #edf2f7, #ffffff)
 * - Feine Harschwellen und Windrippel für organische Landschaftsstruktur
 * - Funkelnde Schneekristalle und Mikro-Lichtreflexionen
 * - Plastische Bump-Map mit Harsch-Krusten und Körnigkeit
 */
export function createSnowTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedSnowTexture) {
    return clonePair(cachedSnowTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 1024;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfläche: Frisches, kühles Alabaster-Schneeweiß
  ctx.fillStyle = '#f2f7fa';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(777);

  // 2. Weiche Harschwellen & Windwehen (organische, wellenförmige Schattierungen)
  const waveCount = 18;
  for (let w = 0; w < waveCount; w++) {
    const baseY = (w / waveCount) * size;
    const waveAmp = 12 + random() * 16;
    const waveFreq = (Math.PI * 2 * (2 + Math.floor(random() * 3))) / size;
    const phase = random() * Math.PI * 2;
    const waveH = size / waveCount + 20;

    const grad = ctx.createLinearGradient(0, baseY, 0, baseY + waveH);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 0.45)');
    grad.addColorStop(0.4, 'rgba(235, 244, 250, 0.35)');
    grad.addColorStop(1.0, 'rgba(218, 230, 240, 0.0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(0, baseY);
    for (let x = 0; x <= size; x += 16) {
      const y = baseY + Math.sin(x * waveFreq + phase) * waveAmp;
      ctx.lineTo(x, y);
    }
    ctx.lineTo(size, baseY + waveH);
    ctx.lineTo(0, baseY + waveH);
    ctx.closePath();
    ctx.fill();

    if (bumpCtx) {
      const bGrad = bumpCtx.createLinearGradient(0, baseY, 0, baseY + waveH);
      bGrad.addColorStop(0.0, 'rgba(220, 220, 220, 0.4)');
      bGrad.addColorStop(0.5, 'rgba(128, 128, 128, 0.2)');
      bGrad.addColorStop(1.0, 'rgba(70, 70, 70, 0.0)');
      bumpCtx.fillStyle = bGrad;
      bumpCtx.fillRect(0, baseY, size, waveH);
    }
  }

  // 3. Schneekorn-Granulat & funkelnde Eiskristalle (Mikrotextur)
  const crystalCount = 3500;
  for (let i = 0; i < crystalCount; i++) {
    const cx = random() * size;
    const cy = random() * size;
    const cr = 0.6 + random() * 1.4;
    const isGlitter = random() > 0.75;

    ctx.fillStyle = isGlitter ? 'rgba(255, 255, 255, 0.95)' : 'rgba(222, 235, 245, 0.65)';
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();

    if (bumpCtx) {
      bumpCtx.fillStyle = isGlitter ? 'rgba(255, 255, 255, 0.8)' : 'rgba(90, 90, 90, 0.5)';
      bumpCtx.beginPath();
      bumpCtx.arc(cx, cy, cr * 0.8, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  }

  // 4. Feine Schnee-Flöckchen & Harsch-Grübchen
  const dimpleCount = 600;
  for (let i = 0; i < dimpleCount; i++) {
    const dx = random() * size;
    const dy = random() * size;
    const dr = 1.8 + random() * 3.2;

    const dimpleGrad = ctx.createRadialGradient(dx, dy, 0, dx, dy, dr);
    dimpleGrad.addColorStop(0.0, 'rgba(205, 220, 232, 0.40)');
    dimpleGrad.addColorStop(0.8, 'rgba(230, 240, 248, 0.15)');
    dimpleGrad.addColorStop(1.0, 'rgba(255, 255, 255, 0.0)');

    ctx.fillStyle = dimpleGrad;
    ctx.beginPath();
    ctx.arc(dx, dy, dr, 0, Math.PI * 2);
    ctx.fill();

    if (bumpCtx) {
      const bDimple = bumpCtx.createRadialGradient(dx, dy, 0, dx, dy, dr);
      bDimple.addColorStop(0.0, 'rgba(50, 50, 50, 0.5)');
      bDimple.addColorStop(1.0, 'rgba(128, 128, 128, 0.0)');
      bumpCtx.fillStyle = bDimple;
      bumpCtx.beginPath();
      bumpCtx.arc(dx, dy, dr, 0, Math.PI * 2);
      bumpCtx.fill();
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedSnowTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedSnowTexture);
}

/**
 * Erzeugt eine Textur für schneebedeckte Tannen- und Fichtenkronen:
 * - Dunkles Winter-Nadelgrün an den Astunterseiten
 * - Breite, wattige weiße Schneehauben auf jeder Astetage mit sanftem Harsch-Relief
 * - Glitzernde Schneekristalle an den Nadelspitzen
 */
export function createSnowyPineFoliageTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedSnowyPineFoliageTexture) {
    return clonePair(cachedSnowyPineFoliageTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfläche: Dunkles, kühles Winter-Tannengrün
  ctx.fillStyle = '#183824';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(999);

  // 2. Nadelkämme an den Unterseiten der Etagen
  const tierCount = 6;
  const tierHeight = size / tierCount;

  for (let t = 0; t < tierCount; t++) {
    const tierY = t * tierHeight;

    // Tiefes Nadelschattenband
    const shadowGrad = ctx.createLinearGradient(0, tierY + tierHeight * 0.6, 0, tierY + tierHeight);
    shadowGrad.addColorStop(0, 'rgba(10, 24, 15, 0.0)');
    shadowGrad.addColorStop(1, 'rgba(8, 20, 12, 0.85)');
    ctx.fillStyle = shadowGrad;
    ctx.fillRect(0, tierY + tierHeight * 0.6, size, tierHeight * 0.4);

    // Tannennadeln, die unter dem Schnee hervorlugen
    for (let n = 0; n < 28; n++) {
      const nx = random() * size;
      const ny = tierY + tierHeight * 0.55 + random() * (tierHeight * 0.4);
      const nLen = 4 + random() * 8;
      const nAngle = Math.PI * 0.5 + (random() - 0.5) * 0.8;

      ctx.strokeStyle = random() > 0.5 ? '#244d32' : '#1a3c26';
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.moveTo(nx, ny);
      ctx.lineTo(nx + Math.cos(nAngle) * nLen, ny + Math.sin(nAngle) * nLen);
      ctx.stroke();
    }
  }

  // 3. Breite, weiche Schneehauben auf den oberen 68% jeder Astetage
  for (let t = 0; t < tierCount; t++) {
    const tierY = t * tierHeight;
    const snowH = tierHeight * 0.68;

    // Sanft gerundete Schneehauben-Kontur
    const snowGrad = ctx.createLinearGradient(0, tierY, 0, tierY + snowH);
    snowGrad.addColorStop(0.0, '#ffffff');
    snowGrad.addColorStop(0.45, '#f4f8fb');
    snowGrad.addColorStop(0.85, '#dbe7f2');
    snowGrad.addColorStop(1.0, 'rgba(200, 218, 232, 0.0)');

    ctx.fillStyle = snowGrad;
    ctx.beginPath();
    ctx.moveTo(0, tierY);

    // Organischer, welliger Schneesaum
    for (let x = 0; x <= size; x += 6) {
      const dip = Math.sin(x * 0.12 + t) * 3 + Math.cos(x * 0.04) * 4;
      ctx.lineTo(x, tierY + snowH + dip);
    }
    ctx.lineTo(size, tierY);
    ctx.closePath();
    ctx.fill();

    if (bumpCtx) {
      const bGrad = bumpCtx.createLinearGradient(0, tierY, 0, tierY + snowH);
      bGrad.addColorStop(0.0, 'rgb(245, 245, 245)');
      bGrad.addColorStop(0.5, 'rgb(215, 215, 215)');
      bGrad.addColorStop(1.0, 'rgb(75, 75, 75)');
      bumpCtx.fillStyle = bGrad;
      bumpCtx.fillRect(0, tierY, size, snowH);
    }
  }

  // 4. Glitzernde Schneekristalle & Reif auf den Nadeln
  for (let c = 0; c < 240; c++) {
    const cx = random() * size;
    const cy = random() * size;
    const cr = 0.5 + random() * 1.2;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
    ctx.beginPath();
    ctx.arc(cx, cy, cr, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedSnowyPineFoliageTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedSnowyPineFoliageTexture);
}

/**
 * Erzeugt eine intensiv frostbereifte Baumrindentextur mit plastischer Bump-Map:
 * - Kaltes, bläuliches Frost- und Schieferholz mit eisgrauen Nuancen
 * - Tiefe Furchen und Ränder mit dickem weißem Raureif und gefrorenen Schneekrusten
 * - Funkelnde Eiskristalle für spürbare Kälte auf den Stämmen der Gebirgstannen
 */
export function createFrostyBarkTexture(): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  if (cachedFrostyBarkTexture) {
    return clonePair(cachedFrostyBarkTexture);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const width = 512;
  const height = 512;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = width;
  bumpCanvas.height = height;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfarbe: Kaltes, frostbereiftes Holz mit blauem Hauch
  ctx.fillStyle = '#5c6d7c';
  ctx.fillRect(0, 0, width, height);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#808080';
    bumpCtx.fillRect(0, 0, width, height);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(456);

  // 2. Sanfte kühle Helligkeitswolken für lebendige Frostmaserung
  for (let i = 0; i < 55; i++) {
    const cx = random() * width;
    const cy = random() * height;
    const radius = 35 + random() * 80;
    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    grad.addColorStop(0, 'rgba(185, 210, 230, 0.35)');
    grad.addColorStop(1, 'rgba(75, 95, 115, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  // 3. Vertikale Faserung
  ctx.lineWidth = 1.0;
  for (let x = 0; x < width; x += 3) {
    const isFrost = random() > 0.45;
    ctx.strokeStyle = isFrost ? 'rgba(235, 245, 255, 0.35)' : 'rgba(38, 48, 58, 0.45)';
    ctx.beginPath();
    ctx.moveTo(x + (random() - 0.5) * 3, 0);
    for (let y = 15; y < height; y += 25) {
      ctx.lineTo(x + (random() - 0.5) * 4, y);
    }
    ctx.stroke();
  }

  // 4. Tiefe vertikale Rindenfurchen mit dickem Raureif & Eisadern
  const fissureCount = 42;
  for (let i = 0; i < fissureCount; i++) {
    const fx = (i / fissureCount) * width + (random() - 0.5) * 12;
    const fissureWidth = 3 + random() * 5;

    // Tiefe Schattenfurche
    ctx.strokeStyle = 'rgba(22, 28, 35, 0.85)';
    ctx.lineWidth = fissureWidth;
    ctx.beginPath();
    ctx.moveTo(fx, 0);
    for (let y = 20; y <= height; y += 30) {
      ctx.lineTo(fx + Math.sin(y * 0.05 + i) * 6, y);
    }
    ctx.stroke();

    // Dicker, leuchtend weißer Raureifbelag direkt am Furchenrand
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = fissureWidth * 0.55;
    ctx.beginPath();
    ctx.moveTo(fx + fissureWidth * 0.45, 0);
    for (let y = 20; y <= height; y += 30) {
      ctx.lineTo(fx + Math.sin(y * 0.05 + i) * 6 + fissureWidth * 0.45, y);
    }
    ctx.stroke();

    if (bumpCtx) {
      // Tiefe Rille in der Bump-Map
      bumpCtx.strokeStyle = 'rgba(25, 25, 25, 0.9)';
      bumpCtx.lineWidth = fissureWidth;
      bumpCtx.beginPath();
      bumpCtx.moveTo(fx, 0);
      for (let y = 20; y <= height; y += 30) {
        bumpCtx.lineTo(fx + Math.sin(y * 0.05 + i) * 6, y);
      }
      bumpCtx.stroke();

      // Erhabene Frostkante
      bumpCtx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
      bumpCtx.lineWidth = fissureWidth * 0.5;
      bumpCtx.beginPath();
      bumpCtx.moveTo(fx + fissureWidth * 0.5, 0);
      for (let y = 20; y <= height; y += 30) {
        bumpCtx.lineTo(fx + Math.sin(y * 0.05 + i) * 6 + fissureWidth * 0.5, y);
      }
      bumpCtx.stroke();
    }
  }

  // 5. Glitzernde Schneekristalle auf der Rinde
  for (let c = 0; c < 750; c++) {
    const rx = random() * width;
    const ry = random() * height;
    const rr = 0.5 + random() * 1.3;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.95)';
    ctx.beginPath();
    ctx.arc(rx, ry, rr, 0, Math.PI * 2);
    ctx.fill();
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  cachedFrostyBarkTexture = { map: texture, bumpMap: bumpTexture };
  return clonePair(cachedFrostyBarkTexture);
}

/**
 * Erzeugt eine detailreiche, nahtlos kachelbare Laubblatt-Textur für Wald- und Uferbüsche:
 * - Überlappende sommerliche Laubblätter (Buche, Hasel, Brombeerlaub) mit gezackten Konturen
 * - Plastische Blattrippen (Mittelnerv und Seitennerven)
 * - Schatteneffekte zwischen den Blättern und Lichtreflexe auf den Blattoberseiten
 * - Relief-Bump-Map für erhabene Blattoberflächen und plastische Laubpolster
 */
export function createBushFoliageTexture(flowerColor: BushFlowerColor = 'none'): { map: THREE.CanvasTexture | null; bumpMap: THREE.CanvasTexture | null } {
  const cacheKey = flowerColor;
  const cached = cachedBushFoliageTextures.get(cacheKey);
  if (cached) {
    return clonePair(cached);
  }
  if (typeof document === 'undefined') {
    return { map: null, bumpMap: null };
  }

  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return { map: null, bumpMap: null };

  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = size;
  bumpCanvas.height = size;
  const bumpCtx = bumpCanvas.getContext('2d');

  // 1. Grundfläche: Frisches, helles Waldlaubgrün für sauberen Hellgrün-Untergrund
  ctx.fillStyle = '#2c6b2a';
  ctx.fillRect(0, 0, size, size);

  if (bumpCtx) {
    bumpCtx.fillStyle = '#505050';
    bumpCtx.fillRect(0, 0, size, size);
  }

  const rng = (seed: number) => {
    let s = seed % 2147483647;
    if (s <= 0) s += 2147483646;
    return () => {
      s = (s * 16807) % 2147483647;
      return (s - 1) / 2147483646;
    };
  };
  const random = rng(523);

  // Zeichnet ein einzelnes organisches Laubblatt mit Blattrippen
  const drawLeaf = (cx: number, cy: number, length: number, width: number, angle: number, colorStyle: string) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(angle);

    // Blattrand mit leichter Zähnung und spitzem Ende
    ctx.beginPath();
    ctx.moveTo(0, 0); // Blattbasis
    ctx.bezierCurveTo(width * 0.75, length * 0.25, width * 0.65, length * 0.75, 0, length); // rechte Blattflanke
    ctx.bezierCurveTo(-width * 0.65, length * 0.75, -width * 0.75, length * 0.25, 0, 0); // linke Blattflanke
    ctx.closePath();

    ctx.fillStyle = colorStyle;
    ctx.fill();

    // Dunklerer feiner Blattrand
    ctx.strokeStyle = 'rgba(28, 80, 24, 0.40)';
    ctx.lineWidth = 0.8;
    ctx.stroke();

    // Mittelnerv
    ctx.strokeStyle = 'rgba(38, 105, 32, 0.65)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, length * 0.95);
    ctx.stroke();

    // Seitennerven
    ctx.strokeStyle = 'rgba(42, 115, 36, 0.45)';
    ctx.lineWidth = 0.8;
    const numVeins = 3 + Math.floor(random() * 2);
    for (let v = 1; v <= numVeins; v++) {
      const vy = (v / (numVeins + 1)) * length * 0.85;
      const vSpan = width * 0.45 * (1 - v / (numVeins + 2));
      // Nach rechts
      ctx.beginPath();
      ctx.moveTo(0, vy);
      ctx.lineTo(vSpan, vy + length * 0.12);
      ctx.stroke();
      // Nach links
      ctx.beginPath();
      ctx.moveTo(0, vy);
      ctx.lineTo(-vSpan, vy + length * 0.12);
      ctx.stroke();
    }

    // Zarter, seidiger Sonnenlichtglanz auf der rechten Blatthälfte
    ctx.fillStyle = 'rgba(255, 255, 255, 0.26)';
    ctx.beginPath();
    ctx.moveTo(0, length * 0.15);
    ctx.bezierCurveTo(width * 0.45, length * 0.35, width * 0.35, length * 0.65, 0, length * 0.85);
    ctx.closePath();
    ctx.fill();

    ctx.restore();

    // Dasselbe in der Bump-Map: erhabenes Blatt mit vertiefter Ader
    if (bumpCtx) {
      bumpCtx.save();
      bumpCtx.translate(cx, cy);
      bumpCtx.rotate(angle);

      bumpCtx.beginPath();
      bumpCtx.moveTo(0, 0);
      bumpCtx.bezierCurveTo(width * 0.75, length * 0.25, width * 0.65, length * 0.75, 0, length);
      bumpCtx.bezierCurveTo(-width * 0.65, length * 0.75, -width * 0.75, length * 0.25, 0, 0);
      bumpCtx.closePath();

      bumpCtx.fillStyle = 'rgba(215, 215, 215, 0.85)';
      bumpCtx.fill();

      // Vertiefter Mittelnerv in der Bump-Map
      bumpCtx.strokeStyle = 'rgba(80, 80, 80, 0.75)';
      bumpCtx.lineWidth = 1.4;
      bumpCtx.beginPath();
      bumpCtx.moveTo(0, 0);
      bumpCtx.lineTo(0, length * 0.95);
      bumpCtx.stroke();

      bumpCtx.restore();
    }
  };

  // 2. Dichte Schichten überlappender sonniger Hellgrün-Laubblätter als frischer Kontrast zum Nadelwald
  const leafColors = [
    '#58bd44', // Frisches Hellgrün
    '#68ce52', // Leuchtendes Lindgrün
    '#78dc62', // Sonniges Maigrün
    '#4cb038', // Saftiges Wiesengrün
    '#88e870', // Helles Spitzenblattgrün
    '#60c44a', // Vitales Blattgrün
  ];

  const totalLeaves = 380;
  for (let i = 0; i < totalLeaves; i++) {
    const x = random() * size;
    const y = random() * size;
    const len = 18 + random() * 22;
    const wid = 11 + random() * 12;
    const ang = random() * Math.PI * 2;
    const col = leafColors[Math.floor(random() * leafColors.length)];

    drawLeaf(x, y, len, wid, ang, col);

    // Kantenwrapping für nahtlose Kachelbarkeit
    if (x - len < 0) drawLeaf(x + size, y, len, wid, ang, col);
    if (x + len > size) drawLeaf(x - size, y, len, wid, ang, col);
    if (y - len < 0) drawLeaf(y + size, y, len, wid, ang, col);
    if (y + len > size) drawLeaf(x, y - size, len, wid, ang, col);
  }

  // 3. Farbige Blüten ergänzen (jeweils Rot, Weiß, Gelb oder Lila pro Textur)
  if (flowerColor !== 'none') {
    const flowerRng = rng(flowerColor === 'red' ? 101 : flowerColor === 'white' ? 202 : flowerColor === 'yellow' ? 303 : 404);

    let petalBaseCol = '#e82542';
    let petalHighlightCol = '#ff526d';
    let centerCol = '#ffd53d';

    if (flowerColor === 'white') {
      petalBaseCol = '#f0f6f2';
      petalHighlightCol = '#ffffff';
      centerCol = '#ffca28';
    } else if (flowerColor === 'yellow') {
      petalBaseCol = '#ffcf14';
      petalHighlightCol = '#ffea60';
      centerCol = '#e66800';
    } else if (flowerColor === 'purple') {
      petalBaseCol = '#9b3fe6';
      petalHighlightCol = '#be62f8';
      centerCol = '#ffea78';
    }

    const drawFlower = (fx: number, fy: number, fRadius: number, fAngle: number) => {
      ctx.save();
      ctx.translate(fx, fy);
      ctx.rotate(fAngle);

      const numPetals = 5;
      for (let p = 0; p < numPetals; p++) {
        const pAng = (p * Math.PI * 2) / numPetals;
        const px = Math.cos(pAng) * fRadius * 0.58;
        const py = Math.sin(pAng) * fRadius * 0.58;
        const pRad = fRadius * 0.44;

        ctx.beginPath();
        ctx.arc(px, py, pRad, 0, Math.PI * 2);
        ctx.fillStyle = petalBaseCol;
        ctx.fill();

        ctx.beginPath();
        ctx.arc(px * 0.9, py * 0.9, pRad * 0.65, 0, Math.PI * 2);
        ctx.fillStyle = petalHighlightCol;
        ctx.fill();
      }

      // Blütenmitte (Stempel / Pollen)
      ctx.beginPath();
      ctx.arc(0, 0, fRadius * 0.32, 0, Math.PI * 2);
      ctx.fillStyle = centerCol;
      ctx.fill();

      ctx.restore();

      if (bumpCtx) {
        bumpCtx.save();
        bumpCtx.translate(fx, fy);
        bumpCtx.beginPath();
        bumpCtx.arc(0, 0, fRadius * 0.85, 0, Math.PI * 2);
        bumpCtx.fillStyle = 'rgba(235, 235, 235, 0.9)';
        bumpCtx.fill();

        bumpCtx.beginPath();
        bumpCtx.arc(0, 0, fRadius * 0.35, 0, Math.PI * 2);
        bumpCtx.fillStyle = '#ffffff';
        bumpCtx.fill();
        bumpCtx.restore();
      }
    };

    const numFlowers = 42;
    for (let f = 0; f < numFlowers; f++) {
      const fx = flowerRng() * size;
      const fy = flowerRng() * size;
      const fr = 7.5 + flowerRng() * 6.5;
      const fa = flowerRng() * Math.PI * 2;

      drawFlower(fx, fy, fr, fa);

      // Kantenwrapping
      if (fx - fr < 0) drawFlower(fx + size, fy, fr, fa);
      if (fx + fr > size) drawFlower(fx - size, fy, fr, fa);
      if (fy - fr < 0) drawFlower(fx, fy + size, fr, fa);
      if (fy + fr > size) drawFlower(fx, fy - size, fr, fa);
    }
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;

  let bumpTexture: THREE.CanvasTexture | null = null;
  if (bumpCanvas) {
    bumpTexture = new THREE.CanvasTexture(bumpCanvas);
    bumpTexture.wrapS = THREE.RepeatWrapping;
    bumpTexture.wrapT = THREE.RepeatWrapping;
    bumpTexture.needsUpdate = true;
  }

  const pair: TexturePair = { map: texture, bumpMap: bumpTexture };
  cachedBushFoliageTextures.set(cacheKey, pair);
  return clonePair(pair);
}

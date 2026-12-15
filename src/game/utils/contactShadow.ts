import * as THREE from 'three';
import { getTerrainHeight } from './terrainHeight';

let cachedRoundTexture: THREE.CanvasTexture | null = null;
let cachedBoxTexture: THREE.CanvasTexture | null = null;

/**
 * Erzeugt einmalig eine dezente, samtweiche runde Kernschatten-Textur (Contact AO):
 * Sehr dunkles, warmes Erdschwarz mit SRGBColorSpace und weichem, kurzem Auslauf —
 * ergänzt den echten Sonnenschatten dezent direkt an der Bodenberührung.
 */
export function getRoundContactShadowTexture(): THREE.CanvasTexture | null {
  if (cachedRoundTexture) {
    return cachedRoundTexture;
  }
  if (typeof document === 'undefined') {
    return null;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const half = size * 0.5;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0.0, 'rgba(10, 8, 6, 0.96)');
  grad.addColorStop(0.45, 'rgba(10, 8, 6, 0.78)');
  grad.addColorStop(0.72, 'rgba(10, 8, 6, 0.30)');
  grad.addColorStop(0.90, 'rgba(10, 8, 6, 0.07)');
  grad.addColorStop(1.0, 'rgba(10, 8, 6, 0.0)');

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  cachedRoundTexture = texture;
  return texture;
}

/**
 * Erzeugt einmalig eine dezente, abgerundet-rechteckige Kernschatten-Textur
 * mit schmalem, samtweichem Saum für Schatztruhe und Schutzhütte.
 */
export function getBoxContactShadowTexture(): THREE.CanvasTexture | null {
  if (cachedBoxTexture) {
    return cachedBoxTexture;
  }
  if (typeof document === 'undefined') {
    return null;
  }

  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const imgData = ctx.createImageData(size, size);
  const data = imgData.data;

  // Eng an der echten Grundfläche + kurzer, weicher Auslauf (kein breiter Rand)
  const boxHalf = 0.68;
  const cornerRad = 0.14;
  const fadeWidth = 0.18;

  for (let py = 0; py < size; py++) {
    const ny = Math.abs(((py + 0.5) / size) * 2 - 1);
    for (let px = 0; px < size; px++) {
      const nx = Math.abs(((px + 0.5) / size) * 2 - 1);
      const qx = Math.max(nx - boxHalf, 0);
      const qy = Math.max(ny - boxHalf, 0);
      const sdf = Math.hypot(qx, qy) - cornerRad;

      let alpha: number;
      if (sdf <= 0) {
        alpha = 0.96;
      } else {
        const t = Math.min(1, sdf / fadeWidth);
        const smooth = t * t * (3 - 2 * t);
        alpha = 0.96 * Math.pow(1 - smooth, 1.65);
      }

      const idx = (py * size + px) * 4;
      data[idx] = 10;
      data[idx + 1] = 8;
      data[idx + 2] = 6;
      data[idx + 3] = Math.round(alpha * 255);
    }
  }

  ctx.putImageData(imgData, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.needsUpdate = true;
  cachedBoxTexture = texture;
  return texture;
}

export interface ContactShadowOptions {
  /** 'round' für Figuren/NPCs/Sockel/Pfosten, 'box' für Truhe & Hütte */
  shape?: 'round' | 'box';
  /** Breite auf X-Achse in Metern */
  width: number;
  /** Tiefe auf Z-Achse in Metern (Standard = width) */
  depth?: number;
  /** Dezente Deckkraft des minimalen Kernschattens (typisch 0.36 - 0.46) */
  opacity?: number;
  /** Flacher vertikaler Abstand über Boden (Standard 0.008 m = 8 mm) */
  yOffset?: number;
  /** Optionaler lokaler X-Versatz */
  offsetX?: number;
  /** Optionaler lokaler Z-Versatz */
  offsetZ?: number;
}

/**
 * Erstellt ein ultraleichtes, dezentes, nicht klickbares Kontaktschatten-Mesh (2 Dreiecke).
 */
export function createContactShadow(options: ContactShadowOptions): THREE.Mesh {
  const shape = options.shape ?? 'round';
  const width = options.width;
  const depth = options.depth ?? width;
  const opacity = options.opacity ?? 0.40;
  const yOffset = options.yOffset ?? 0.008;

  const geometry = new THREE.PlaneGeometry(width, depth);
  geometry.rotateX(-Math.PI / 2);

  const texture =
    shape === 'box' ? getBoxContactShadowTexture() : getRoundContactShadowTexture();

  const material = new THREE.MeshBasicMaterial({
    map: texture ?? undefined,
    color: 0xffffff,
    transparent: true,
    opacity,
    depthWrite: false,
    polygonOffset: true,
    polygonOffsetFactor: -4,
    polygonOffsetUnits: -4,
    fog: true,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.name = 'ContactShadow';
  mesh.position.set(options.offsetX ?? 0, yOffset, options.offsetZ ?? 0);
  mesh.castShadow = false;
  mesh.receiveShadow = false;
  mesh.renderOrder = 2;
  mesh.raycast = () => {};

  return mesh;
}

const UP_VEC = new THREE.Vector3(0, 1, 0);
const tempWorldNormal = new THREE.Vector3();
const tempLocalNormal = new THREE.Vector3();

/**
 * Berechnet die lokale Geländenormale an (worldX, worldZ) für hangbündige Kontaktschatten.
 */
export function computeTerrainNormal(
  worldX: number,
  worldZ: number,
  out: THREE.Vector3,
  sampleDist = 0.30
): THREE.Vector3 {
  const hL = getTerrainHeight(worldX - sampleDist, worldZ);
  const hR = getTerrainHeight(worldX + sampleDist, worldZ);
  const hD = getTerrainHeight(worldX, worldZ - sampleDist);
  const hU = getTerrainHeight(worldX, worldZ + sampleDist);

  const invTwoD = 1 / (2 * sampleDist);
  out.set((hL - hR) * invTwoD, 1.0, (hD - hU) * invTwoD).normalize();
  return out;
}

/**
 * Richtet ein Kontaktschatten-Mesh (Kind einer um `parentYaw` gedrehten Gruppe)
 * bündig an der lokalen Geländeneigung aus.
 */
export function alignContactShadowToTerrain(
  shadowMesh: THREE.Mesh,
  worldX: number,
  worldZ: number,
  parentYaw = 0,
  yOffset = 0.008
): void {
  computeTerrainNormal(worldX, worldZ, tempWorldNormal);

  const cosY = Math.cos(parentYaw);
  const sinY = Math.sin(parentYaw);
  tempLocalNormal.set(
    tempWorldNormal.x * cosY - tempWorldNormal.z * sinY,
    tempWorldNormal.y,
    tempWorldNormal.x * sinY + tempWorldNormal.z * cosY
  ).normalize();

  shadowMesh.quaternion.setFromUnitVectors(UP_VEC, tempLocalNormal);
  const slopeBoost = (1.0 - Math.min(1.0, tempWorldNormal.y)) * 0.08;
  shadowMesh.position.y = yOffset + slopeBoost;
}

import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import {
  dedup,
  prune,
  resample,
  simplify,
  textureCompress,
  weld,
} from '@gltf-transform/functions';
import { MeshoptSimplifier } from 'meshoptimizer';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const projectRoot = path.resolve(__dirname, '..');

const require = createRequire(path.join(projectRoot, 'package.json'));
const sharp = require('sharp');

const SOURCE_DIR = path.resolve(projectRoot, 'backup_assets/models_original_highres');
const TARGET_DIR = path.resolve(projectRoot, 'public/assets/models');

/**
 * Optionale Animations-Whitelist für Charaktermodelle:
 * Entfernt ausschließlich im Spiel nicht verwendete Skelettanimationen und deren
 * verwaiste Sampler/Accessors (High-Res-Backups bleiben vollständig unverändert).
 */
const MODEL_ANIMATION_WHITELIST = {
  'explorer-character.glb': new Set([
    'idle',
    'walk',
    'run',
    'look_around',
    'scratch',
    'agree',
    'clap',
  ]),
  'stylized+dwarf+character+3d+model.glb': new Set(['wait', 'clap', 'agree']),
  'stylized+wizard+3d+model.glb': new Set(['wait', 'bow']),
  'fantasy+wizard+3d+model.glb': new Set(['fold_arms']),
  'forest+creature+3d+model.glb': new Set(['look_around', 'fold_arms']),
  'low-poly+demon+3d+model.glb': new Set(['idle']),
  'mushroom+creature+3d+model.glb': new Set(['idle', 'jump']),
};

/**
 * Sanfte Geometrie-Vereinfachung (Meshopt) für rein statische High-Poly-Deko-/Szenerie-GLBs
 * (~38.000 Dreiecke -> ~15.000 Dreiecke, schont GPU-Vertex-Shader und Download-Bandbreite,
 * während geskinnte/animierte Charaktere vollständig unberührt bleiben).
 */
const STATIC_SIMPLIFY_RATIO = {
  'lava-crater.glb': 0.42,
  'ornate gate 3d model.glb': 0.44,
  'fantasy tree 3d model.glb': 0.40,
  'medieval castle 3d model neu.glb': 0.44,
  'mermaid.glb': 0.44,
  'stylized tree 3d model.glb': 0.40,
  'wooden camp scene 3d model.glb': 0.44,
  'magical tree 3d model.glb': 0.40,
  'water-lily-pond.glb': 0.42,
  'garden planter set 3d model.glb': 0.40,
};

function formatMB(bytes) {
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function countTriangles(doc) {
  let tris = 0;
  for (const mesh of doc.getRoot().listMeshes()) {
    for (const prim of mesh.listPrimitives()) {
      const indices = prim.getIndices();
      const pos = prim.getAttribute('POSITION');
      if (indices) {
        tris += indices.getCount() / 3;
      } else if (pos) {
        tris += pos.getCount() / 3;
      }
    }
  }
  return Math.round(tris);
}

async function main() {
  if (!fs.existsSync(SOURCE_DIR)) {
    console.error(`Fehler: Quellordner nicht gefunden: ${SOURCE_DIR}`);
    process.exit(1);
  }
  fs.mkdirSync(TARGET_DIR, { recursive: true });

  await MeshoptSimplifier.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

  // Optional: Filter über Kommandozeilen-Argumente (z. B. `--targets` für nur die 17 optimierten Modelle)
  const args = process.argv.slice(2);
  const onlyTargets = args.includes('--targets');
  const explicitFilters = args.filter((a) => !a.startsWith('--')).map((a) => a.toLowerCase());

  let files = fs
    .readdirSync(SOURCE_DIR)
    .filter((f) => f.toLowerCase().endsWith('.glb'))
    .sort();

  if (onlyTargets) {
    files = files.filter(
      (f) => Boolean(MODEL_ANIMATION_WHITELIST[f]) || Boolean(STATIC_SIMPLIFY_RATIO[f])
    );
  } else if (explicitFilters.length > 0) {
    files = files.filter((f) =>
      explicitFilters.some((flt) => f.toLowerCase().includes(flt))
    );
  }

  console.log(`Starte Optimierung von ${files.length} GLB-Dateien (In-Process gltf-transform + Sharp + Meshopt)...\n`);

  let totalOrigBytes = 0;
  let totalOptBytes = 0;
  let totalOrigTris = 0;
  let totalOptTris = 0;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    const sourcePath = path.resolve(SOURCE_DIR, file);
    const targetPath = path.resolve(TARGET_DIR, file);
    const origBytes = fs.statSync(sourcePath).size;
    totalOrigBytes += origBytes;

    try {
      const doc = await io.read(sourcePath);
      const origTris = countTriangles(doc);
      totalOrigTris += origTris;

      // 1. Ungenutzte Skelettanimationen samt Channels & Samplern entfernen
      const keepAnims = MODEL_ANIMATION_WHITELIST[file];
      let removedAnims = 0;
      if (keepAnims) {
        for (const anim of doc.getRoot().listAnimations()) {
          if (!keepAnims.has(anim.getName())) {
            for (const ch of anim.listChannels()) ch.dispose();
            for (const smp of anim.listSamplers()) smp.dispose();
            anim.dispose();
            removedAnims++;
          }
        }
      }

      // 2. Basis-Bereinigung + Keyframe-Resampling
      const transforms = [prune(), resample(), dedup()];

      // 3. Sanfte Meshopt-Vereinfachung für statische High-Poly-Szeneriemodelle (ohne Skin)
      const simplifyRatio = STATIC_SIMPLIFY_RATIO[file];
      const hasSkins = doc.getRoot().listSkins().length > 0;
      if (simplifyRatio && !hasSkins) {
        transforms.push(
          weld({ tolerance: 0.0001 }),
          simplify({
            simplifier: MeshoptSimplifier,
            ratio: simplifyRatio,
            error: 0.002,
          })
        );
      }

      // 4. Texturen auf max 1024x1024 + WebP Q85 + Abschluss-Prune/Dedup
      transforms.push(
        textureCompress({
          encoder: sharp,
          targetFormat: 'webp',
          resize: [1024, 1024],
          quality: 85,
        }),
        prune(),
        dedup()
      );

      await doc.transform(...transforms);
      const optTris = countTriangles(doc);
      totalOptTris += optTris;

      await io.write(targetPath, doc);
      const optBytes = fs.statSync(targetPath).size;
      totalOptBytes += optBytes;

      const pct = (((origBytes - optBytes) / origBytes) * 100).toFixed(1);
      const animNote = removedAnims > 0 ? `, -${removedAnims} Clips` : '';
      const triNote = optTris !== origTris ? `, ${origTris} -> ${optTris} Tris` : '';
      console.log(
        `[${i + 1}/${files.length}] ${file}: ${formatMB(origBytes)} -> ${formatMB(optBytes)} (-${pct}%${animNote}${triNote})`
      );
    } catch (err) {
      console.error(`FEHLER bei ${file}:`, err.message);
    }
  }

  console.log('\n=================================================');
  console.log(`Original gesamt:  ${formatMB(totalOrigBytes)} | ${totalOrigTris} Dreiecke`);
  console.log(`Optimiert gesamt: ${formatMB(totalOptBytes)} | ${totalOptTris} Dreiecke`);
  if (totalOrigBytes > 0) {
    const savedPct = (((totalOrigBytes - totalOptBytes) / totalOrigBytes) * 100).toFixed(1);
    console.log(`Gespart:          ${formatMB(totalOrigBytes - totalOptBytes)} (-${savedPct}%)`);
  }
  console.log('=================================================');
}

main();

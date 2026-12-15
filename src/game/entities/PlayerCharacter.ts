import * as THREE from 'three';
import { loadCachedGltf } from '../utils/gltfCache';
import { disposeObject3D } from '../utils/threeUtils';
import { alignContactShadowToTerrain, createContactShadow } from '../utils/contactShadow';

export interface PlayerCharacterEntity {
  group: THREE.Group;
  /**
   * Aktualisiert Skelettanimationen und weiche Zustandsübergänge (Idle / Rennen / Gesten).
   * @param dtSeconds Vergangene Framezeit in Sekunden
   * @param moveSpeedMetersPerSec Aktuelle horizontale Laufgeschwindigkeit in m/s
   * @param isDialogueActive True während eines aktiven NPC-Dialogs
   */
  update: (dtSeconds: number, moveSpeedMetersPerSec: number, isDialogueActive?: boolean) => void;
  /** Kurze zustimmende Geste (z. B. nach Abschluss eines Gesprächs) */
  triggerAgree: () => void;
  /** Kurze Jubel-/Beifallsgeste (z. B. beim Bergen einer Truhenbelohnung) */
  triggerCelebrate: () => void;
}

const PLAYER_MODEL_PATH = '/assets/models/explorer-character.glb';
/** Rohmodell ist exakt 1.00 m hoch -> 1.65 m harmonisch zwischen Zwerg Arvid (1.52 m) und Wildem Jäger (2.05 m) */
const PLAYER_MODEL_SCALE = 1.65;

type PlayerAnimState = 'idle' | 'idle_variant' | 'run' | 'walk' | 'emote';

/**
 * Ermittelt die Referenz-Hüftposition (X, Z) aus einem stationären Clip (z. B. `idle`),
 * damit Bewegungsclips wie `run` beim Crossfade keinen Versatz nach vorn erzeugen.
 */
function extractHipReferenceXZ(clip: THREE.AnimationClip | undefined): { x: number; z: number } {
  if (!clip) {
    return { x: 0, z: 0 };
  }
  for (const track of clip.tracks) {
    if (
      /hip|pelvis|root/i.test(track.name) &&
      track.name.toLowerCase().includes('position') &&
      track instanceof THREE.VectorKeyframeTrack &&
      track.values.length >= 3
    ) {
      return { x: track.values[0], z: track.values[2] };
    }
  }
  return { x: 0, z: 0 };
}

/**
 * Neutralisiert Root-Motion (lineare Vorwärts-/Seitwärtsdrift sowie Startversatz)
 * auf dem Hüft-Bone eines Bewegungsclips, sodass der Clip absolut ruckelfrei in-place loopt
 * und nahtlos an `idle` anschließt.
 */
function makeClipInPlace(
  clip: THREE.AnimationClip,
  refXZ: { x: number; z: number }
): THREE.AnimationClip {
  const inPlace = clip.clone();
  for (const track of inPlace.tracks) {
    if (
      /hip|pelvis|root/i.test(track.name) &&
      track.name.toLowerCase().includes('position') &&
      track instanceof THREE.VectorKeyframeTrack
    ) {
      const times = track.times;
      const values = track.values;
      if (times.length < 2) continue;

      const t0 = times[0];
      const span = times[times.length - 1] - t0;
      if (span <= 0) continue;

      const lastIdx = (times.length - 1) * 3;
      const startX = values[0];
      const startY = values[1];
      const startZ = values[2];
      const dx = values[lastIdx] - startX;
      const dy = values[lastIdx + 1] - startY;
      const dz = values[lastIdx + 2] - startZ;

      const offsetX = startX - refXZ.x;
      const offsetZ = startZ - refXZ.z;

      for (let i = 0; i < times.length; i++) {
        const frac = (times[i] - t0) / span;
        values[i * 3] -= offsetX + frac * dx;
        values[i * 3 + 1] -= frac * dy;
        values[i * 3 + 2] -= offsetZ + frac * dz;
      }
    }
  }
  return inPlace;
}

/**
 * Erstellt die animierte 3D-Spielfigur (Wanderer / Entdecker) aus `/assets/models/explorer-character.glb`.
 * - Nutzt während des kurzen Ladevorgangs einen dezenten Low-Poly-Platzhalter
 * - Standard-Bewegungsanimation ist `run` (in-place neutralisiert für nahtloses Loopen)
 * - Im Stillstand wechselt `idle` dezent mit `look_around` / `scratch`
 */
export function createPlayerCharacter(): PlayerCharacterEntity {
  const group = new THREE.Group();
  group.name = 'PlayerCharacter';

  // Minimaler, dezenter Kernschatten eng unter den Füßen des Entdeckers
  const contactShadow = createContactShadow({
    shape: 'round',
    width: 0.56,
    depth: 0.46,
    opacity: 0.40,
    yOffset: 0.008,
  });
  group.add(contactShadow);

  // Kurzzeitiger Platzhalter während das GLB-Modell geladen wird
  const fallbackGroup = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.28, 0.65, 8, 12),
    new THREE.MeshLambertMaterial({ color: 0xe2b86b })
  );
  body.position.y = 0.65;
  body.castShadow = true;
  fallbackGroup.add(body);

  const cloak = new THREE.Mesh(
    new THREE.ConeGeometry(0.4, 0.85, 12),
    new THREE.MeshLambertMaterial({ color: 0x3b6e4c })
  );
  cloak.position.y = 0.55;
  cloak.castShadow = true;
  fallbackGroup.add(cloak);
  group.add(fallbackGroup);

  let mixer: THREE.AnimationMixer | null = null;
  let idleAction: THREE.AnimationAction | null = null;
  let runAction: THREE.AnimationAction | null = null;
  let walkAction: THREE.AnimationAction | null = null;
  let lookAroundAction: THREE.AnimationAction | null = null;
  let scratchAction: THREE.AnimationAction | null = null;
  let agreeAction: THREE.AnimationAction | null = null;
  let clapAction: THREE.AnimationAction | null = null;

  let currentAction: THREE.AnimationAction | null = null;
  let animState: PlayerAnimState = 'idle';

  let stopDebounceSeconds = 0;
  let idleSeconds = 0;
  let nextIdleVariantDelay = 9.0;
  let useScratchNext = false;
  let variantRemainingSeconds = 0;
  let emoteRemainingSeconds = 0;

  const fadeToAction = (
    next: THREE.AnimationAction | null,
    fadeDuration = 0.2,
    loopMode: THREE.AnimationActionLoopStyles = THREE.LoopRepeat,
    repetitions = Infinity
  ): void => {
    if (!next) return;
    if (currentAction === next && next.isRunning()) {
      return;
    }

    next.enabled = true;
    next.setLoop(loopMode, repetitions);
    next.clampWhenFinished = loopMode === THREE.LoopOnce;
    next.reset();
    next.play();

    if (currentAction && currentAction !== next) {
      next.crossFadeFrom(currentAction, fadeDuration, true);
    }
    currentAction = next;
  };

  loadCachedGltf(PLAYER_MODEL_PATH)
    .then((gltf) => {
      const model = gltf.scene;
      model.scale.setScalar(PLAYER_MODEL_SCALE);

      // Fußsohlen exakt auf Bodenniveau (y = 0) ausrichten
      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      model.position.set(0, -bounds.min.y, 0);

      model.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
          for (const mat of mats) {
            if (mat && 'roughness' in mat) {
              const stdMat = mat as THREE.MeshStandardMaterial;
              stdMat.roughness = 0.84;
              stdMat.metalness = 0.04;
            }
          }
        }
      });

      if (gltf.animations && gltf.animations.length > 0) {
        mixer = new THREE.AnimationMixer(model);

        const findClip = (name: string): THREE.AnimationClip | undefined =>
          gltf.animations.find((clip) => clip.name.toLowerCase() === name.toLowerCase());

        const clipIdle = findClip('idle') ?? gltf.animations[0];
        const refXZ = extractHipReferenceXZ(clipIdle);

        if (clipIdle) {
          idleAction = mixer.clipAction(clipIdle);
        }

        const clipRun = findClip('run');
        if (clipRun) {
          runAction = mixer.clipAction(makeClipInPlace(clipRun, refXZ));
        }

        const clipWalk = findClip('walk');
        if (clipWalk) {
          walkAction = mixer.clipAction(makeClipInPlace(clipWalk, refXZ));
        }

        const clipLookAround = findClip('look_around');
        if (clipLookAround) {
          lookAroundAction = mixer.clipAction(clipLookAround);
        }

        const clipScratch = findClip('scratch');
        if (clipScratch) {
          scratchAction = mixer.clipAction(clipScratch);
        }

        const clipAgree = findClip('agree');
        if (clipAgree) {
          agreeAction = mixer.clipAction(clipAgree);
        }

        const clipClap = findClip('clap');
        if (clipClap) {
          clapAction = mixer.clipAction(clipClap);
        }

        // Startpose direkt im Idle beginnen (falls der Spieler bereits läuft, übernimmt update() im nächsten Frame)
        if (idleAction) {
          idleAction.setLoop(THREE.LoopRepeat, Infinity);
          idleAction.play();
          currentAction = idleAction;
          animState = 'idle';
        }
      }

      group.remove(fallbackGroup);
      disposeObject3D(fallbackGroup);
      group.add(model);
    })
    .catch((err) => {
      console.warn('[PlayerCharacter] Spieler-GLB konnte nicht geladen werden, nutze Platzhalter:', err);
    });

  const playEmote = (action: THREE.AnimationAction | null, durationSeconds: number): void => {
    if (!action || animState === 'run' || animState === 'walk') {
      return;
    }
    animState = 'emote';
    emoteRemainingSeconds = durationSeconds;
    idleSeconds = 0;
    fadeToAction(action, 0.2, THREE.LoopOnce, 1);
  };

  return {
    group,

    triggerAgree: () => {
      playEmote(agreeAction, 2.6);
    },

    triggerCelebrate: () => {
      playEmote(clapAction ?? agreeAction, 2.4);
    },

    update: (dtSeconds: number, moveSpeedMetersPerSec: number, isDialogueActive = false) => {
      const dt = Math.max(0.001, Math.min(0.1, dtSeconds));
      const isMovingNow = moveSpeedMetersPerSec > 0.25;

      if (isMovingNow) {
        stopDebounceSeconds = 0;
        idleSeconds = 0;
        variantRemainingSeconds = 0;
        emoteRemainingSeconds = 0;

        // Rennen (`run`) als Standard-Bewegungsanimation (Fallback auf `walk`, falls nicht vorhanden)
        const moveAction = runAction ?? walkAction;
        if (moveAction) {
          if (animState !== 'run') {
            animState = 'run';
            fadeToAction(moveAction, 0.16, THREE.LoopRepeat, Infinity);
          }
          // Schrittgeschwindigkeit harmonisch an das tatsächliche Lauftempo (Standard 6.5 m/s, Rücklauf 13 m/s) anpassen
          moveAction.timeScale = THREE.MathUtils.clamp(moveSpeedMetersPerSec / 5.4, 0.72, 1.55);
        }
      } else {
        stopDebounceSeconds += dt;

        // Kurze Hysterese verhindert Flackern bei minimalen Frame-Pausen oder Richtungswechseln
        if ((animState === 'run' || animState === 'walk') && stopDebounceSeconds >= 0.08) {
          animState = 'idle';
          idleSeconds = 0;
          fadeToAction(idleAction, 0.22, THREE.LoopRepeat, Infinity);
        }

        if (animState === 'emote') {
          emoteRemainingSeconds -= dt;
          if (emoteRemainingSeconds <= 0) {
            animState = 'idle';
            idleSeconds = 0;
            fadeToAction(idleAction, 0.28, THREE.LoopRepeat, Infinity);
          }
        } else if (animState === 'idle_variant') {
          variantRemainingSeconds -= dt;
          if (variantRemainingSeconds <= 0 || isDialogueActive) {
            animState = 'idle';
            idleSeconds = 0;
            nextIdleVariantDelay = 9.0 + Math.random() * 6.0;
            fadeToAction(idleAction, 0.35, THREE.LoopRepeat, Infinity);
          }
        } else if (animState === 'idle' && !isDialogueActive && (lookAroundAction || scratchAction)) {
          idleSeconds += dt;
          if (idleSeconds >= nextIdleVariantDelay) {
            const variantAction = useScratchNext
              ? (scratchAction ?? lookAroundAction)
              : (lookAroundAction ?? scratchAction);
            useScratchNext = !useScratchNext;
            if (variantAction) {
              animState = 'idle_variant';
              // Spielt einen natürlichen Ausschnitt (ca. 4.5 s), ohne den gesamten 15-s-Clip auszureizen
              variantRemainingSeconds = Math.min(4.8, variantAction.getClip().duration);
              fadeToAction(variantAction, 0.35, THREE.LoopOnce, 1);
            }
          }
        }
      }

      if (mixer) {
        mixer.update(dt);
      }

      alignContactShadowToTerrain(contactShadow, group.position.x, group.position.z, group.rotation.y, 0.008);
    },
  };
}

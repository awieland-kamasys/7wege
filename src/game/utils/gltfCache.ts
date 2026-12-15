import * as THREE from 'three';
import { GLTF, GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as SkeletonUtils from 'three/examples/jsm/utils/SkeletonUtils.js';

export interface CachedGltfInstance {
  scene: THREE.Group;
  animations: THREE.AnimationClip[];
}

const sharedLoader = new GLTFLoader();
const gltfPromiseCache = new Map<string, Promise<GLTF>>();
let targetAnisotropy = 4;

/**
 * Konfiguriert die maximale anisotrope Texturfilterung für alle über den Cache
 * geladenen 3D-Modelle (z. B. 4 auf Mobilgeräten, 8 auf Desktop).
 */
export function setGltfTextureAnisotropy(anisotropy: number): void {
  targetAnisotropy = Math.max(1, Math.min(8, Math.floor(anisotropy)));
}

function applyAnisotropyToScene(root: THREE.Object3D): void {
  if (targetAnisotropy <= 1) return;
  root.traverse((child) => {
    const mesh = child as THREE.Mesh;
    if (!mesh.isMesh || !mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const mat of mats) {
      const std = mat as THREE.MeshStandardMaterial;
      if (std.map) {
        std.map.anisotropy = targetAnisotropy;
      }
      if (std.normalMap) {
        std.normalMap.anisotropy = targetAnisotropy;
      }
      if (std.roughnessMap) {
        std.roughnessMap.anisotropy = targetAnisotropy;
      }
      if (std.emissiveMap) {
        std.emissiveMap.anisotropy = targetAnisotropy;
      }
    }
  });
}

function hasSkinnedMesh(root: THREE.Object3D): boolean {
  let found = false;
  root.traverse((child) => {
    if ((child as THREE.SkinnedMesh).isSkinnedMesh) {
      found = true;
    }
  });
  return found;
}

/**
 * Lädt ein GLB/GLTF-Modell zentral über einen gemeinsamen Promise-Cache:
 * - Jede URL wird garantiert nur 1× heruntergeladen und geparst.
 * - Texturen & BufferGeometries werden im GPU-VRAM zwischen Mehrfach-Instanzen geteilt.
 * - SkinnedMeshes werden sicher über `SkeletonUtils.clone` instanziiert.
 * - Alle Texturen erhalten automatisch anisotrope Filterung für scharfe Schrägwinkel.
 */
export function loadCachedGltf(url: string): Promise<CachedGltfInstance> {
  let pending = gltfPromiseCache.get(url);
  if (!pending) {
    pending = new Promise<GLTF>((resolve, reject) => {
      sharedLoader.load(
        url,
        (gltf) => {
          applyAnisotropyToScene(gltf.scene);
          resolve(gltf);
        },
        undefined,
        (err) => {
          gltfPromiseCache.delete(url);
          reject(err);
        }
      );
    });
    gltfPromiseCache.set(url, pending);
  }

  return pending.then((gltf) => {
    const cloned = hasSkinnedMesh(gltf.scene)
      ? (SkeletonUtils.clone(gltf.scene) as THREE.Group)
      : (gltf.scene.clone(true) as THREE.Group);

    return {
      scene: cloned,
      animations: gltf.animations ?? [],
    };
  });
}

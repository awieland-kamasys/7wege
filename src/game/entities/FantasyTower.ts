import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  FANTASY_TOWER_CONFIG,
  PUMPKIN_THRONE_CONFIG,
  STEAMPUNK_ROBOT_CONFIG,
} from '../data/paths';
import { getTerrainHeight } from '../utils/terrainHeight';

export interface FantasyTowerEntity {
  group: THREE.Group;
  update: (deltaSeconds: number) => void;
  getHeightAt: (worldX: number, worldZ: number, currentY?: number) => number | null;
  isPointOnTower: (worldX: number, worldZ: number) => boolean;
  isPointOnStairs: (worldX: number, worldZ: number) => boolean;
  getPumpkinWorldPos: () => THREE.Vector3;
  getRobotWorldPos: () => THREE.Vector3;
  loadModel?: () => void;
}

/**
 * Erstellt die 3D-Szenerie des Fantasy-Turms (fantasy tower 3d model.glb)
 * auf dem Vorplatz hinter dem Hecken-Labyrinth im Großen Westen.
 *
 * Beinhaltet:
 * - Das 3D-Turmmodell mit der begehbaren Steintreppe
 * - Auf dem Thron im Turm thront der Mechanische Kürbis (mechanical pumpkin 3d model.glb)
 * - Exakte Begrenzung: Der Spieler darf nur die Treppe betreten; 3 Stufen vor dem Ende stoppt die Begehbarkeit
 * - Warme Laternen/Fackeln am Treppenportal und thronendes Fackellicht auf dem Kürbisfürsten
 */
export function createFantasyTower(
  onMeshLoaded?: (mesh: THREE.Mesh) => void,
  options?: { lazy?: boolean }
): FantasyTowerEntity {
  const group = new THREE.Group();
  group.name = 'FantasyTower';

  const towerX = FANTASY_TOWER_CONFIG.pos.x;
  const towerZ = FANTASY_TOWER_CONFIG.pos.z;
  const towerBaseY = getTerrainHeight(towerX, towerZ);
  const towerScale = FANTASY_TOWER_CONFIG.scale;
  const rotationY = FANTASY_TOWER_CONFIG.rotationY;

  group.position.set(towerX, towerBaseY, towerZ);

  // 1. Temporäre Fallback-Geometrie während des Ladevorgangs des Turms
  const fallbackGroup = new THREE.Group();

  const stoneMat = new THREE.MeshStandardMaterial({
    color: 0x5a5650,
    roughness: 0.88,
    metalness: 0.15,
    flatShading: true,
  });
  const baseMesh = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.2, 0.5, 24), stoneMat);
  baseMesh.position.y = 0.25;
  baseMesh.receiveShadow = true;
  fallbackGroup.add(baseMesh);

  const towerBodyMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.7, 8.2, 18), stoneMat);
  towerBodyMesh.position.y = 4.3;
  towerBodyMesh.castShadow = true;
  towerBodyMesh.receiveShadow = true;
  fallbackGroup.add(towerBodyMesh);

  const topMesh = new THREE.Mesh(new THREE.CylinderGeometry(2.9, 2.3, 0.6, 18), stoneMat);
  topMesh.position.y = 8.4;
  topMesh.castShadow = true;
  topMesh.receiveShadow = true;
  fallbackGroup.add(topMesh);

  group.add(fallbackGroup);

  // 2. Stimmungsvolle Beleuchtung:
  // Thronlicht beim Stuhl unter dem Dach des Turms (sanftes, natürliches Warmweiß, nicht überstrahlend)
  const throneLight = new THREE.PointLight(0xffecc4, 0.55, 6.0);
  throneLight.position.set(
    PUMPKIN_THRONE_CONFIG.pos.x - towerX + 0.60,
    PUMPKIN_THRONE_CONFIG.heightOffset + 0.95,
    PUMPKIN_THRONE_CONFIG.pos.z - towerZ
  );
  throneLight.castShadow = true;
  group.add(throneLight);

  // 3. Gruppe für den Mechanischen Kürbis auf dem Thron
  const pumpkinGroup = new THREE.Group();
  pumpkinGroup.name = 'MechanicalPumpkinOnThrone';
  pumpkinGroup.position.set(
    PUMPKIN_THRONE_CONFIG.pos.x - towerX,
    PUMPKIN_THRONE_CONFIG.heightOffset,
    PUMPKIN_THRONE_CONFIG.pos.z - towerZ
  );
  pumpkinGroup.scale.set(
    PUMPKIN_THRONE_CONFIG.scale,
    PUMPKIN_THRONE_CONFIG.scale,
    PUMPKIN_THRONE_CONFIG.scale
  );
  pumpkinGroup.rotation.y = PUMPKIN_THRONE_CONFIG.rotationY;
  group.add(pumpkinGroup);

  // Fallback-Mesh für den Mechanischen Kürbis (während des Ladens & in Tests)
  const pumpkinFallback = new THREE.Group();
  const pumpkinMat = new THREE.MeshStandardMaterial({
    color: 0xd96b27,
    roughness: 0.65,
    metalness: 0.35,
  });
  const bodyMesh = new THREE.Mesh(new THREE.SphereGeometry(0.48, 16, 12), pumpkinMat);
  bodyMesh.scale.set(1.15, 0.9, 1.05);
  bodyMesh.position.y = 0.45;
  bodyMesh.castShadow = true;
  pumpkinFallback.add(bodyMesh);

  // Augen/Mund des mechanischen Kürbisses (glühendes Messing/Feuer)
  const glowMat = new THREE.MeshStandardMaterial({
    color: 0xffcc00,
    emissive: 0xff6600,
    emissiveIntensity: 1.4,
    roughness: 0.2,
  });
  const leftEye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.05), glowMat);
  leftEye.position.set(-0.16, 0.52, 0.45);
  pumpkinFallback.add(leftEye);

  const rightEye = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.05), glowMat);
  rightEye.position.set(0.16, 0.52, 0.45);
  pumpkinFallback.add(rightEye);

  pumpkinGroup.add(pumpkinFallback);

  // 3b. Gruppe für das monumentale weiße Podest und den Steampunk-Roboter
  // Außerhalb der Hecke rechts (nördlich) neben dem Turm
  const robotGroup = new THREE.Group();
  robotGroup.name = 'SteampunkRobotOnPedestal';
  const robotRelX = STEAMPUNK_ROBOT_CONFIG.pos.x - towerX;
  const robotRelZ = STEAMPUNK_ROBOT_CONFIG.pos.z - towerZ;
  const robotBaseY = getTerrainHeight(STEAMPUNK_ROBOT_CONFIG.pos.x, STEAMPUNK_ROBOT_CONFIG.pos.z);
  robotGroup.position.set(robotRelX, robotBaseY - towerBaseY, robotRelZ);
  group.add(robotGroup);

  // Monumentales weißes Marmor-/Alabaster-Podest (zusammengefügt zu 1 Mesh zur Reduktion von Draw Calls)
  const whiteMarbleMat = new THREE.MeshStandardMaterial({
    color: STEAMPUNK_ROBOT_CONFIG.pedestalColor,
    roughness: 0.28,
    metalness: 0.05,
  });

  // 1. Basis / Plinthe (großer monumentaler Sockelfuß, Höhe 1.0m, von Y = 0 bis 1.0m)
  const plinthGeo = new THREE.CylinderGeometry(4.6, 5.1, 1.0, 32);
  plinthGeo.translate(0, 0.5, 0);

  // 2. Schaft / Säulenkörper (Höhe 2.6m, von Y = 1.0m bis 3.6m)
  const shaftGeo = new THREE.CylinderGeometry(3.7, 4.1, 2.6, 32);
  shaftGeo.translate(0, 2.3, 0);

  // 3. Deckplatte / Kapitell (Höhe 0.8m, von Y = 3.6m bis 4.4m - Standfläche bei Y = 4.4m)
  const capitalGeo = new THREE.CylinderGeometry(4.5, 3.9, 0.8, 32);
  capitalGeo.translate(0, 4.0, 0);

  const mergedPedestalGeo = BufferGeometryUtils.mergeGeometries(
    [plinthGeo, shaftGeo, capitalGeo],
    false
  );
  mergedPedestalGeo.computeBoundingSphere();
  const pedestalMesh = new THREE.Mesh(mergedPedestalGeo, whiteMarbleMat);
  pedestalMesh.name = 'MarblePedestal';
  pedestalMesh.castShadow = true;
  pedestalMesh.receiveShadow = true;
  pedestalMesh.matrixAutoUpdate = false;
  pedestalMesh.updateMatrix();
  robotGroup.add(pedestalMesh);

  // Monumentales Schaukasten-/Akzentlicht (strahlendes Weißlicht auf den fast 19m hohen Koloss)
  // castShadow = false spart GPU-Shadowpass für das 21m im Nebel stehende statische Objekt
  const pedestalLight = new THREE.PointLight(0xf4f8ff, 0.95, 26.0);
  pedestalLight.castShadow = false;
  pedestalLight.position.set(robotRelX, robotBaseY - towerBaseY + 14.0, robotRelZ);
  group.add(pedestalLight);

  // Fallback-Mesh für den Steampunk-Roboter (während des Ladens & in Tests)
  const robotFallback = new THREE.Group();
  robotFallback.position.y = STEAMPUNK_ROBOT_CONFIG.pedestalHeight;
  robotFallback.scale.set(
    STEAMPUNK_ROBOT_CONFIG.robotScale,
    STEAMPUNK_ROBOT_CONFIG.robotScale,
    STEAMPUNK_ROBOT_CONFIG.robotScale
  );
  robotFallback.rotation.y = STEAMPUNK_ROBOT_CONFIG.rotationY;

  const robotBodyMat = new THREE.MeshStandardMaterial({
    color: 0xdedede, // Weiße Keramik
    roughness: 0.3,
    metalness: 0.2,
  });
  const robotBrassMat = new THREE.MeshStandardMaterial({
    color: 0xd4af37, // Steampunk-Messing/Gold
    roughness: 0.4,
    metalness: 0.75,
  });

  const rBody = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.20, 0.50, 14), robotBodyMat);
  rBody.position.y = 0.40;
  rBody.castShadow = true;
  robotFallback.add(rBody);

  const rHead = new THREE.Mesh(new THREE.SphereGeometry(0.18, 14, 12), robotBodyMat);
  rHead.position.y = 0.74;
  rHead.castShadow = true;
  robotFallback.add(rHead);

  const rVisor = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.08, 0.08), robotBrassMat);
  rVisor.position.set(0, 0.74, 0.16);
  robotFallback.add(rVisor);

  robotGroup.add(robotFallback);

  // 4. GLTF-Laden der 3D-Modelle
  let towerModel: THREE.Group | null = null;
  let pumpkinModel: THREE.Group | null = null;
  let robotModel: THREE.Group | null = null;
  const raycaster = new THREE.Raycaster();
  const downDir = new THREE.Vector3(0, -1, 0);
  const rayOrigin = new THREE.Vector3();

  let isLoadedOrLoading = false;
  const startLoad = (): void => {
    if (isLoadedOrLoading) return;
    if (typeof window === 'undefined') return;
    isLoadedOrLoading = true;

    const loader = new GLTFLoader();

    // A. Turm-Modell laden
    loader.load(
      FANTASY_TOWER_CONFIG.modelUrl,
      (gltf) => {
        towerModel = gltf.scene;
        towerModel.scale.set(towerScale, towerScale, towerScale);
        towerModel.rotation.y = rotationY;
        towerModel.position.set(0, 0, 0);

        towerModel.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.frustumCulled = true;
            if (mesh.geometry) {
              mesh.geometry.computeBoundingSphere();
            }
            mesh.matrixAutoUpdate = false;
            mesh.updateMatrix();
            mesh.userData = { interactableType: 'fantasy_tower' };

            if (mesh.material) {
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const m of mats) {
                if (m && 'roughness' in m) {
                  const stdMat = m as THREE.MeshStandardMaterial;
                  stdMat.roughness = Math.max(0.45, stdMat.roughness);
                  stdMat.envMapIntensity = 1.0;
                }
                const matAny = m as Record<string, any>;
                ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((mapProp) => {
                  const tex = matAny[mapProp] as THREE.Texture | undefined;
                  if (tex && tex.isTexture) {
                    tex.generateMipmaps = true;
                    tex.minFilter = THREE.LinearMipmapLinearFilter;
                  }
                });
              }
            }

            if (onMeshLoaded) {
              onMeshLoaded(mesh);
            }
          }
        });

        // Fallback entfernen
        group.remove(fallbackGroup);
        fallbackGroup.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            const m = child as THREE.Mesh;
            m.geometry?.dispose();
            if (Array.isArray(m.material)) {
              m.material.forEach((mat) => mat.dispose());
            } else {
              m.material?.dispose();
            }
          }
        });

        group.add(towerModel);
        towerModel.updateMatrixWorld(true);
      },
      undefined,
      (err) => {
        console.warn('Fantasy-Turm Modell konnte nicht geladen werden, verwende Fallback:', err);
      }
    );

    // B. Mechanischer Kürbis auf dem Thron laden
    loader.load(
      PUMPKIN_THRONE_CONFIG.modelUrl,
      (gltf) => {
        pumpkinModel = gltf.scene;
        pumpkinModel.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            mesh.castShadow = true;
            mesh.receiveShadow = true;
            mesh.frustumCulled = true;
            if (mesh.geometry) {
              mesh.geometry.computeBoundingSphere();
            }
            mesh.matrixAutoUpdate = false;
            mesh.updateMatrix();
            mesh.userData = { interactableType: 'mechanical_pumpkin' };

            if (mesh.material) {
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const m of mats) {
                if (m && 'roughness' in m) {
                  const stdMat = m as THREE.MeshStandardMaterial;
                  stdMat.roughness = Math.max(0.68, stdMat.roughness);
                  stdMat.metalness = Math.min(0.25, stdMat.metalness);
                  stdMat.envMapIntensity = 0.4;
                }
                const matAny = m as Record<string, any>;
                ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((mapProp) => {
                  const tex = matAny[mapProp] as THREE.Texture | undefined;
                  if (tex && tex.isTexture) {
                    tex.generateMipmaps = true;
                    tex.minFilter = THREE.LinearMipmapLinearFilter;
                  }
                });
              }
            }

            if (onMeshLoaded) {
              onMeshLoaded(mesh);
            }
          }
        });

        pumpkinGroup.remove(pumpkinFallback);
        pumpkinFallback.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            (child as THREE.Mesh).geometry?.dispose();
          }
        });

        pumpkinGroup.add(pumpkinModel);
        pumpkinModel.updateMatrixWorld(true);
      },
      undefined,
      (err) => {
        console.warn('Mechanischer Kürbis Modell konnte nicht geladen werden, verwende Fallback:', err);
      }
    );

    // C. Steampunk-Roboter auf dem weißen Podest hinter dem Turm laden
    loader.load(
      STEAMPUNK_ROBOT_CONFIG.modelUrl,
      (gltf) => {
        robotModel = gltf.scene;
        robotModel.scale.set(
          STEAMPUNK_ROBOT_CONFIG.robotScale,
          STEAMPUNK_ROBOT_CONFIG.robotScale,
          STEAMPUNK_ROBOT_CONFIG.robotScale
        );
        robotModel.position.set(0, STEAMPUNK_ROBOT_CONFIG.pedestalHeight, 0);
        robotModel.rotation.y = STEAMPUNK_ROBOT_CONFIG.rotationY;

        robotModel.traverse((child) => {
          const mesh = child as THREE.Mesh;
          if (mesh.isMesh) {
            // Koloss steht über 21 Meter weit im dichten Nebel:
            // castShadow = false spart teuren GPU-Shadow-Pass
            mesh.castShadow = false;
            mesh.receiveShadow = true;
            mesh.frustumCulled = true;
            if (mesh.geometry) {
              mesh.geometry.computeBoundingSphere();
            }
            mesh.matrixAutoUpdate = false;
            mesh.updateMatrix();
            mesh.userData = { interactableType: 'steampunk_robot' };

            if (mesh.material) {
              const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
              for (const m of mats) {
                if (m && 'roughness' in m) {
                  const stdMat = m as THREE.MeshStandardMaterial;
                  stdMat.roughness = Math.max(0.35, stdMat.roughness);
                  stdMat.envMapIntensity = 0.8;
                }
                const matAny = m as Record<string, any>;
                ['map', 'normalMap', 'roughnessMap', 'metalnessMap', 'aoMap'].forEach((mapProp) => {
                  const tex = matAny[mapProp] as THREE.Texture | undefined;
                  if (tex && tex.isTexture) {
                    tex.generateMipmaps = true;
                    tex.minFilter = THREE.LinearMipmapLinearFilter;
                  }
                });
              }
            }
            // onMeshLoaded wird für den fernen Roboter weggelassen, um die Raycasting-Pickable-Liste schlank zu halten
          }
        });

        // Der große Roboter steht als erhabene Statue still auf seinem Podest (keine Animation)
        robotGroup.remove(robotFallback);
        robotFallback.traverse((child) => {
          if ((child as THREE.Mesh).isMesh) {
            (child as THREE.Mesh).geometry?.dispose();
          }
        });

        robotGroup.add(robotModel);
        robotModel.updateMatrixWorld(true);
      },
      undefined,
      (err) => {
        console.warn('Steampunk-Roboter Modell konnte nicht geladen werden, verwende Fallback:', err);
      }
    );
  };

  if (!options?.lazy && typeof window !== 'undefined') {
    startLoad();
  }

  let totalElapsed = 0;

  /**
   * Prüft, ob ein Punkt im Areal des Turms oder seiner Steintreppe liegt.
   */
  const isPointOnTower = (worldX: number, worldZ: number): boolean => {
    const dist = Math.hypot(worldX - towerX, worldZ - towerZ);
    return dist <= FANTASY_TOWER_CONFIG.stairsRadius + 0.35;
  };

  /**
   * Prüft, ob sich ein Punkt auf der Treppenmitte befindet.
   * Der Spieler darf nur die Mitte der Treppe betreten und maximal bis 3 Stufen vor dem Ende gehen.
   */
  const isPointOnStairs = (worldX: number, worldZ: number): boolean => {
    const relZ = Math.abs(worldZ - towerZ);
    if (relZ > FANTASY_TOWER_CONFIG.stairsHalfWidth + 0.08) {
      return false;
    }
    return (
      worldX >= FANTASY_TOWER_CONFIG.stairsStopX - 0.25 &&
      worldX <= FANTASY_TOWER_CONFIG.stairsEntry.x + 0.45
    );
  };

  /**
   * Berechnet die exakte begehbare Höhe auf den Treppenstufen.
   * Wichtig: Der Spieler darf NUR in der Mitte der Treppe des Turms gehen!
   * 3 Stufen vor dem Ende der Treppe (X <= stairsStopX) geht es für den Player nicht weiter (gibt null zurück).
   * Abseits der Treppenmitte gibt es null zurück (kein Betreten des restlichen Turms oder der Treppenränder).
   */
  const getHeightAt = (worldX: number, worldZ: number, currentY?: number): number | null => {
    // 1. Strikte Treppenbegrenzung: Spieler darf NUR auf der Mitte der Treppe gehen
    const relZ = Math.abs(worldZ - towerZ);
    if (relZ > FANTASY_TOWER_CONFIG.stairsHalfWidth + 0.08) {
      return null;
    }

    // 2. Stopp 3 Stufen vor dem Treppenende: Weiter nach Westen geht es nicht hinauf!
    if (worldX < FANTASY_TOWER_CONFIG.stairsStopX - 0.1) {
      return null;
    }

    // 3. Treppeneinstieg nach Osten: Abseits der Treppe nach Osten ist Vorplatzboden
    if (worldX > FANTASY_TOWER_CONFIG.stairsEntry.x + 0.35) {
      return null;
    }

    // Wenn das 3D-Modell geladen ist: Pixelgenaues Raycasting auf Stufen
    if (towerModel) {
      rayOrigin.set(worldX, towerBaseY + 15.0, worldZ);
      raycaster.set(rayOrigin, downDir);

      const hits = raycaster.intersectObject(towerModel, true);

      // Filtere nach oben gerichtete Trittflächen (Treppenstufen)
      const walkHits = hits.filter((h) => {
        if (!h.face) return false;
        const worldNormal = h.face.normal.clone().transformDirection(h.object.matrixWorld);
        return worldNormal.y > 0.40 && h.point.y >= towerBaseY + 0.15;
      });

      if (walkHits.length > 0) {
        walkHits.sort((a, b) => a.point.y - b.point.y);

        if (currentY !== undefined && currentY > towerBaseY + 0.3) {
          let bestHit = walkHits[0];
          let bestDiff = Infinity;

          for (const hit of walkHits) {
            const diff = Math.abs(hit.point.y - currentY);
            if (hit.point.y <= currentY + 1.25 && hit.point.y >= currentY - 1.4) {
              if (diff < bestDiff) {
                bestDiff = diff;
                bestHit = hit;
              }
            }
          }

          if (bestDiff < Infinity) {
            return bestHit.point.y;
          }
        }

        return walkHits[0].point.y;
      }
    }

    // Analytischer Fallback für die Treppe (Ost-Achse):
    // Steigt von Osten (-49.7m, Y = 0.45m) nach Westen (-53.35m, Y = 3.75m)
    const entryX = FANTASY_TOWER_CONFIG.stairsEntry.x;
    const stopX = FANTASY_TOWER_CONFIG.stairsStopX;
    const t = (entryX - worldX) / (entryX - stopX);
    const clampedT = Math.max(0, Math.min(1, t));
    return towerBaseY + 0.38 + clampedT * (3.75 - 0.38);
  };

  /**
   * Gibt die Weltkoordinaten des Mechanischen Kürbisses auf dem Stuhl unter dem Dach zurück.
   */
  const getPumpkinWorldPos = (): THREE.Vector3 => {
    return new THREE.Vector3(
      PUMPKIN_THRONE_CONFIG.pos.x,
      towerBaseY + PUMPKIN_THRONE_CONFIG.heightOffset + 0.45,
      PUMPKIN_THRONE_CONFIG.pos.z
    );
  };

  /**
   * Gibt die Weltkoordinaten des Steampunk-Roboters auf dem weißen Podest außerhalb der Hecke zurück.
   */
  const getRobotWorldPos = (): THREE.Vector3 => {
    return new THREE.Vector3(
      STEAMPUNK_ROBOT_CONFIG.pos.x,
      robotBaseY + STEAMPUNK_ROBOT_CONFIG.pedestalHeight + STEAMPUNK_ROBOT_CONFIG.robotScale * 0.5,
      STEAMPUNK_ROBOT_CONFIG.pos.z
    );
  };

  const update = (deltaSeconds: number): void => {
    totalElapsed += deltaSeconds;

    // Sanftes, dezentes Flackern des Lichts beim Stuhl
    const flicker = Math.sin(totalElapsed * 5.0) * 0.12 + Math.cos(totalElapsed * 7.3) * 0.08;
    throneLight.intensity = 0.55 + Math.sin(totalElapsed * 2.0) * 0.04 + flicker * 0.02;

    // Feine mechanische Schwebung/Atmung des Kürbisses auf dem Thron
    pumpkinGroup.position.y =
      PUMPKIN_THRONE_CONFIG.heightOffset + Math.sin(totalElapsed * 2.2) * 0.03;
  };

  return {
    group,
    update,
    getHeightAt,
    isPointOnTower,
    isPointOnStairs,
    getPumpkinWorldPos,
    getRobotWorldPos,
    loadModel: startLoad,
  };
}

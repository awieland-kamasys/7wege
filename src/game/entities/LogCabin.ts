import * as THREE from 'three';
import { loadCachedGltf } from '../utils/gltfCache';
import { disposeObject3D } from '../utils/threeUtils';
import { createContactShadow } from '../utils/contactShadow';

/**
 * Erstellt die 3D-Schutzhütte im Zentrum der 7-Wegekreuzung.
 * Lädt das detaillierte GLB-Hüttenmodell (`/assets/models/3wege_huette.glb`),
 * skaliert es passend auf Lebensgröße und richtet es passgenau aus.
 */
export function createLogCabin(_onMeshLoaded?: (object: THREE.Object3D) => void): THREE.Group {
  const group = new THREE.Group();
  group.name = 'LogCabin';

  // Minimaler, knapper Fundament-Kernschatten direkt an den 4 Blockwänden (kein Überstehen)
  group.add(
    createContactShadow({
      shape: 'box',
      width: 5.38,
      depth: 5.82,
      offsetZ: -1.45,
      opacity: 0.40,
      yOffset: 0.008,
    })
  );

  // Schlanke unsichtbare Hitbox für schnelles Raycasting (12 Dreiecke statt 8.542-Dreiecke-GLB)
  const hitboxMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const hitbox = new THREE.Mesh(new THREE.BoxGeometry(5.2, 4.0, 5.7), hitboxMat);
  hitbox.position.set(0, 2.0, -1.45);
  hitbox.userData = { interactableType: 'hut' };
  group.add(hitbox);

  const floorMaterial = new THREE.MeshStandardMaterial({
    color: 0x573d26,
    roughness: 0.95,
  });

  // Temporärer dezenter Platzhalter während des Ladens (angepasst auf Hüttengröße)
  const fallback = new THREE.Group();
  const floor = new THREE.Mesh(new THREE.BoxGeometry(4.75, 0.25, 3.75), floorMaterial);
  floor.position.y = 0.125;
  fallback.add(floor);
  group.add(fallback);

  // Lade das detaillierte GLB-Modell der 7-Wege-Hütte (3wege_huette.glb) über den zentralen Cache
  loadCachedGltf('/assets/models/3wege_huette.glb')
    .then((gltf) => {
      const model = gltf.scene;

      // 1. Skalierung: 5.64 liefert eine Hüttentiefe von 5.64m (halbe Tiefe 2.82m)
      //    und Breite von 5.14m (halbe Breite 2.57m), passend zur AABB in CrossroadsState.
      model.scale.setScalar(5.64);

      // 2. Ausrichtung: Eingang / Schilder blicken nach vorn (+Z) zur Lichtung und zu Arvid
      model.rotation.y = 0;

      // 3. Auf Bodenniveau (y = 0) und zentriert auf Z = -1.45 platzieren.
      //    0.10 m Absenkung kompensiert die tiefer stehenden Bank-Steinsockel, damit alle 4 Blockwände bündig sitzen.
      model.updateMatrixWorld(true);
      const bounds = new THREE.Box3().setFromObject(model);
      model.position.set(0, -bounds.min.y - 0.10, -1.45);

      model.traverse((child) => {
        const mesh = child as THREE.Mesh;
        if (mesh.isMesh) {
          mesh.castShadow = true;
          mesh.receiveShadow = true;
          mesh.userData = { interactableType: 'hut' };

          // Goldene Mitte: bewahrt warmes Holz & Schieferblau, mildert nur harte Fugen und grelles Orange ohne Grauschleier
          if (mesh.material && 'roughness' in mesh.material) {
            const mat = mesh.material as THREE.MeshStandardMaterial;
            mat.color.setHex(0xf2ebe2);
            mat.roughnessMap = null;
            mat.metalnessMap = null;
            mat.roughness = 0.88;
            mat.metalness = 0.0;
            if (mat.normalScale) {
              mat.normalScale.set(0.62, 0.62);
            }
            mat.emissiveMap = null;
            mat.emissive.setHex(0x000000);
            mat.emissiveIntensity = 0.0;

            mat.customProgramCacheKey = () => 'log-cabin-soft-contrast-v2';
            mat.onBeforeCompile = (shader) => {
              shader.fragmentShader = shader.fragmentShader.replace(
                '#include <map_fragment>',
                `
                #include <map_fragment>
                // Sanfte Gamma-Öffnung der Schatten (ohne Grauschleier) + dezente Sättigungs-Beruhigung
                diffuseColor.rgb = pow(max(diffuseColor.rgb, vec3(0.0001)), vec3(0.84));
                float cabinLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
                diffuseColor.rgb = mix(vec3(cabinLuma), diffuseColor.rgb, 0.86);
                `
              );
            };
            mat.needsUpdate = true;
          }
        }
      });

      // Platzhalter entfernen und Geometrien/Materialien sauber freigeben
      group.remove(fallback);
      disposeObject3D(fallback);
      group.add(model);
    })
    .catch((err) => {
      console.warn('Hüttenmodell 3wege_huette.glb konnte nicht geladen werden, nutze Platzhalter:', err);
    });

  return group;
}

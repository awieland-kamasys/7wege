import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { createWoodGrainTexture } from '../textures/GroundTextures';
import { createContactShadow } from '../utils/contactShadow';

export interface TreasureChestEntity {
  group: THREE.Group;
  update: (dtSeconds: number, isOpen: boolean, isHovered: boolean) => void;
}

/**
 * Hilfsfunktion: Bereitet eine Geometrie (nicht-indiziert, transformiert) für das
 * Zusammenführen mehrerer Teilgeometrien gleicher Materialgruppe vor.
 */
function preparePart(
  rawGeo: THREE.BufferGeometry,
  pos: [number, number, number],
  rot: [number, number, number] = [0, 0, 0],
  scale: [number, number, number] = [1, 1, 1]
): THREE.BufferGeometry {
  const geo = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo.clone();
  rawGeo.dispose();
  // Falls eine Ausgangsgeometrie keine UV besitzt, sicherheitshalber auffüllen
  if (!geo.attributes.uv && geo.attributes.position) {
    geo.setAttribute(
      'uv',
      new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 2), 2)
    );
  }
  const m = new THREE.Matrix4();
  const q = new THREE.Quaternion().setFromEuler(new THREE.Euler(rot[0], rot[1], rot[2]));
  m.compose(
    new THREE.Vector3(pos[0], pos[1], pos[2]),
    q,
    new THREE.Vector3(scale[0], scale[1], scale[2])
  );
  geo.applyMatrix4(m);
  return geo;
}

function buildMergedMesh(
  parts: THREE.BufferGeometry[],
  material: THREE.Material,
  castShadow: boolean,
  receiveShadow: boolean
): THREE.Mesh | null {
  if (parts.length === 0) return null;
  const merged = BufferGeometryUtils.mergeGeometries(parts, false);
  for (const p of parts) p.dispose();
  if (!merged) return null;
  const mesh = new THREE.Mesh(merged, material);
  mesh.castShadow = castShadow;
  mesh.receiveShadow = receiveShadow;
  return mesh;
}

/**
 * Erstellt die detailreiche 3D-Schatztruhe vor der Schutzhütte mit Holzmaserung,
 * gewölbtem Tonnendeckel, Eisen- und Messingbeschlägen, Nieten, seitlichen Trageringen,
 * verziertem Frontschloss und animiertem Scharnier-Deckel.
 *
 * Performance-optimiert: Alle ~68 Einzelteile (Nieten, Beschläge, Münzen, Planken)
 * werden nach Materialgruppe für Korpus und Deckel zusammengeführt (~9 statt ~68 Draw Calls)
 * und über eine einzige schlanke Box-Hitbox geraycastet.
 */
export function createTreasureChest(): TreasureChestEntity {
  const group = new THREE.Group();
  group.name = 'TreasureChest';

  // Minimaler, eng anliegender Kernschatten direkt unter der Schatztruhe (~7 cm weicher Saum)
  group.add(
    createContactShadow({
      shape: 'box',
      width: 1.10,
      depth: 0.74,
      opacity: 0.46,
      yOffset: 0.008,
    })
  );

  const woodTex = createWoodGrainTexture();
  if (woodTex.map) {
    woodTex.map.wrapS = THREE.RepeatWrapping;
    woodTex.map.wrapT = THREE.RepeatWrapping;
    woodTex.map.repeat.set(2, 2);
  }
  if (woodTex.bumpMap) {
    woodTex.bumpMap.wrapS = THREE.RepeatWrapping;
    woodTex.bumpMap.wrapT = THREE.RepeatWrapping;
    woodTex.bumpMap.repeat.set(2, 2);
  }

  const woodMat = new THREE.MeshStandardMaterial({
    color: 0xf0d6b8,
    map: woodTex.map ?? undefined,
    bumpMap: woodTex.bumpMap ?? undefined,
    bumpScale: 0.028,
    roughness: 0.80,
    metalness: 0.03,
    emissive: 0x000000,
  });

  const darkWoodMat = new THREE.MeshStandardMaterial({
    color: 0x7c502d,
    roughness: 0.85,
    metalness: 0.03,
  });

  const ironMat = new THREE.MeshStandardMaterial({
    color: 0x82786d,
    roughness: 0.44,
    metalness: 0.42,
    emissive: 0x000000,
  });

  const brassMat = new THREE.MeshStandardMaterial({
    color: 0xe6bb5a,
    roughness: 0.30,
    metalness: 0.78,
    emissive: 0x000000,
  });

  const interiorMat = new THREE.MeshStandardMaterial({
    color: 0x3b2314,
    roughness: 0.92,
  });

  const keyholeMat = new THREE.MeshBasicMaterial({
    color: 0x0e0a08,
  });

  const treasureGlowMat = new THREE.MeshStandardMaterial({
    color: 0xffd86b,
    emissive: 0xdba028,
    emissiveIntensity: 0.95,
    roughness: 0.22,
    metalness: 0.3,
  });

  const width = 0.96;
  const footHeight = 0.035;
  const baseHeight = 0.41;
  const depth = 0.60;
  const lidRadius = depth / 2;
  const lidArchScaleY = 0.82;
  const bodyCenterY = footHeight + baseHeight / 2;
  const hingeY = footHeight + baseHeight;

  // Schlanke unsichtbare Hitbox für extrem schnelles Raycasting (12 Dreiecke statt 68 Meshes)
  const hitboxMat = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 0,
    depthWrite: false,
  });
  const hitbox = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.14, footHeight + baseHeight + lidRadius + 0.12, depth + 0.14),
    hitboxMat
  );
  hitbox.position.y = (footHeight + baseHeight + lidRadius) * 0.5;
  hitbox.userData = { interactableType: 'chest' };
  group.add(hitbox);

  // Geometrie-Sammler für Korpus (statisch) nach Material
  const bodyWoodParts: THREE.BufferGeometry[] = [];
  const bodyDarkWoodParts: THREE.BufferGeometry[] = [];
  const bodyIronParts: THREE.BufferGeometry[] = [];
  const bodyBrassParts: THREE.BufferGeometry[] = [];
  const bodyKeyholeParts: THREE.BufferGeometry[] = [];

  // 1. Vier Eckfüße
  for (const fx of [-width / 2 + 0.06, width / 2 - 0.06]) {
    for (const fz of [-depth / 2 + 0.06, depth / 2 - 0.06]) {
      bodyIronParts.push(
        preparePart(new THREE.BoxGeometry(0.11, footHeight, 0.11), [fx, footHeight / 2, fz])
      );
    }
  }

  // 2. Hauptkorpus & Planken-Fugen
  bodyWoodParts.push(
    preparePart(new THREE.BoxGeometry(width, baseHeight, depth), [0, bodyCenterY, 0])
  );
  for (const plankY of [footHeight + 0.13, footHeight + 0.27]) {
    bodyDarkWoodParts.push(
      preparePart(new THREE.BoxGeometry(width + 0.006, 0.012, depth + 0.006), [0, plankY, 0])
    );
  }

  // Rahmen am Korpus
  for (const trimY of [footHeight + 0.025, hingeY - 0.022]) {
    bodyIronParts.push(
      preparePart(new THREE.BoxGeometry(width + 0.022, 0.04, depth + 0.022), [0, trimY, 0])
    );
  }

  // 4 Eckbeschläge + Nieten
  for (const cx of [-width / 2 + 0.015, width / 2 - 0.015]) {
    for (const cz of [-depth / 2 + 0.015, depth / 2 - 0.015]) {
      bodyIronParts.push(
        preparePart(new THREE.BoxGeometry(0.055, baseHeight + 0.008, 0.055), [cx, bodyCenterY, cz])
      );
      for (const ry of [footHeight + 0.08, footHeight + 0.21, footHeight + 0.34]) {
        bodyBrassParts.push(
          preparePart(new THREE.SphereGeometry(0.012, 6, 5), [
            cx + (cx > 0 ? 0.028 : -0.028),
            ry,
            cz + (cz > 0 ? 0.026 : -0.026),
          ])
        );
      }
    }
  }

  // Zwei Beschlagbänder + Nieten
  for (const xOffset of [-0.27, 0.27]) {
    bodyIronParts.push(
      preparePart(new THREE.BoxGeometry(0.068, baseHeight + 0.01, depth + 0.028), [
        xOffset,
        bodyCenterY,
        0,
      ])
    );
    for (const zSign of [-1, 1]) {
      for (const ry of [footHeight + 0.09, footHeight + 0.21, footHeight + 0.33]) {
        bodyBrassParts.push(
          preparePart(new THREE.SphereGeometry(0.012, 6, 5), [
            xOffset,
            ry,
            zSign * (depth / 2 + 0.015),
          ])
        );
      }
    }
  }

  // Seitliche Tragegriffe
  for (const side of [-1, 1]) {
    bodyIronParts.push(
      preparePart(
        new THREE.CylinderGeometry(0.055, 0.055, 0.018, 10),
        [side * (width / 2 + 0.012), bodyCenterY + 0.02, 0],
        [0, 0, Math.PI / 2]
      )
    );
    bodyBrassParts.push(
      preparePart(
        new THREE.TorusGeometry(0.062, 0.013, 8, 16),
        [side * (width / 2 + 0.028), bodyCenterY - 0.02, 0],
        [side * 0.15, Math.PI / 2, 0]
      )
    );
  }

  // Frontschloss, Schlüsselloch, Vorhängeschloss, Scharniere
  bodyBrassParts.push(
    preparePart(new THREE.BoxGeometry(0.16, 0.19, 0.028), [0, hingeY - 0.11, depth / 2 + 0.016])
  );
  bodyKeyholeParts.push(
    preparePart(
      new THREE.CylinderGeometry(0.015, 0.015, 0.012, 8),
      [0, hingeY - 0.09, depth / 2 + 0.031],
      [Math.PI / 2, 0, 0]
    ),
    preparePart(new THREE.BoxGeometry(0.014, 0.036, 0.012), [0, hingeY - 0.115, depth / 2 + 0.031])
  );
  bodyBrassParts.push(
    preparePart(new THREE.BoxGeometry(0.075, 0.08, 0.032), [0, hingeY - 0.195, depth / 2 + 0.028])
  );
  bodyIronParts.push(
    preparePart(new THREE.TorusGeometry(0.026, 0.008, 6, 12, Math.PI), [
      0,
      hingeY - 0.155,
      depth / 2 + 0.028,
    ])
  );
  for (const hx of [-0.27, 0.27]) {
    bodyBrassParts.push(
      preparePart(
        new THREE.CylinderGeometry(0.022, 0.022, 0.09, 10),
        [hx, hingeY, -depth / 2 - 0.01],
        [0, 0, Math.PI / 2]
      )
    );
  }

  const bodyWoodMesh = buildMergedMesh(bodyWoodParts, woodMat, true, true);
  if (bodyWoodMesh) group.add(bodyWoodMesh);
  const bodyDarkWoodMesh = buildMergedMesh(bodyDarkWoodParts, darkWoodMat, false, true);
  if (bodyDarkWoodMesh) group.add(bodyDarkWoodMesh);
  const bodyIronMesh = buildMergedMesh(bodyIronParts, ironMat, true, true);
  if (bodyIronMesh) group.add(bodyIronMesh);
  const bodyBrassMesh = buildMergedMesh(bodyBrassParts, brassMat, true, true);
  if (bodyBrassMesh) group.add(bodyBrassMesh);
  const bodyKeyholeMesh = buildMergedMesh(bodyKeyholeParts, keyholeMat, false, false);
  if (bodyKeyholeMesh) group.add(bodyKeyholeMesh);

  // 3. Innenraum & leuchtender Schatz (sichtbar bei geöffnetem Deckel)
  const innerRecess = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.12, 0.05, depth - 0.12),
    interiorMat
  );
  innerRecess.position.y = hingeY - 0.015;
  group.add(innerRecess);

  const treasureGem = new THREE.Mesh(
    new THREE.OctahedronGeometry(0.14, 1),
    treasureGlowMat
  );
  treasureGem.position.set(0, hingeY + 0.03, 0);
  treasureGem.scale.set(1.5, 0.55, 1.05);
  group.add(treasureGem);

  // Alle 6 Goldmünzen zu 1 Draw Call mergen
  const coinOffsets: [number, number, number][] = [
    [-0.24, 0.018, 0.08],
    [-0.18, 0.024, -0.05],
    [0.21, 0.018, 0.06],
    [0.25, 0.022, -0.07],
    [0.08, 0.02, 0.12],
    [-0.09, 0.02, -0.11],
  ];
  const coinParts = coinOffsets.map(([cx, cy, cz]) =>
    preparePart(
      new THREE.CylinderGeometry(0.035, 0.035, 0.012, 10),
      [cx, hingeY + cy, cz],
      [(cx + cz) * 0.4, 0, 0]
    )
  );
  const treasureCoinsMesh = buildMergedMesh(coinParts, brassMat, false, false);
  if (treasureCoinsMesh) group.add(treasureCoinsMesh);

  const innerLight = new THREE.PointLight(0xffcf5c, 0, 3.2);
  innerLight.position.set(0, hingeY + 0.22, 0.05);
  group.add(innerLight);

  // 4. Scharnier-Drehpunkt (Pivot) & gewölbter Tonnendeckel (gemerged auf 3 Draw Calls)
  const lidPivot = new THREE.Group();
  lidPivot.position.set(0, hingeY, -depth / 2);
  group.add(lidPivot);

  const lidCenterZ = depth / 2;
  const lidIronParts: THREE.BufferGeometry[] = [];
  const lidBrassParts: THREE.BufferGeometry[] = [];

  lidIronParts.push(
    preparePart(new THREE.BoxGeometry(width + 0.026, 0.042, depth + 0.026), [0, 0.021, lidCenterZ])
  );

  // Gewölbter Holz-Tonnendeckel
  const lidArchGeo = new THREE.CylinderGeometry(
    lidRadius,
    lidRadius,
    width,
    18,
    1,
    false,
    0,
    Math.PI
  );
  lidArchGeo.rotateZ(Math.PI / 2);
  const lidArch = new THREE.Mesh(lidArchGeo, woodMat);
  lidArch.scale.set(1, lidArchScaleY, 1);
  lidArch.position.set(0, 0.02, lidCenterZ);
  lidArch.castShadow = true;
  lidArch.receiveShadow = true;
  lidPivot.add(lidArch);

  // Gewölbte Eisenbänder + 20 Messingnieten entlang der Deckelbänder
  const lidBandOffsets = [-width / 2 + 0.015, -0.27, 0.27, width / 2 - 0.015];
  for (const bx of lidBandOffsets) {
    const isEdge = Math.abs(bx) > 0.35;
    const bandWidth = isEdge ? 0.045 : 0.068;
    const archBandGeo = new THREE.CylinderGeometry(
      lidRadius + 0.012,
      lidRadius + 0.012,
      bandWidth,
      18,
      1,
      false,
      0,
      Math.PI
    );
    archBandGeo.rotateZ(Math.PI / 2);
    lidIronParts.push(
      preparePart(archBandGeo, [bx, 0.02, lidCenterZ], [0, 0, 0], [1, lidArchScaleY, 1])
    );

    for (const angleDeg of [25, 62, 90, 118, 155]) {
      const rad = (angleDeg * Math.PI) / 180;
      lidBrassParts.push(
        preparePart(new THREE.SphereGeometry(0.012, 6, 5), [
          bx,
          0.02 + Math.sin(rad) * (lidRadius + 0.014) * lidArchScaleY,
          lidCenterZ + Math.cos(rad) * (lidRadius + 0.014),
        ])
      );
    }
  }

  // Messing-Überfalle vorne am Deckel
  lidBrassParts.push(
    preparePart(new THREE.BoxGeometry(0.085, 0.095, 0.022), [0, 0.005, depth + 0.018])
  );

  const lidIronMesh = buildMergedMesh(lidIronParts, ironMat, true, false);
  if (lidIronMesh) lidPivot.add(lidIronMesh);
  const lidBrassMesh = buildMergedMesh(lidBrassParts, brassMat, true, false);
  if (lidBrassMesh) lidPivot.add(lidBrassMesh);

  let currentOpenAngle = 0;

  const update = (dtSeconds: number, isOpen: boolean, isHovered: boolean) => {
    // Zielwinkel: geschlossen = 0 rad, geöffnet = -1.25 rad (~72 Grad nach hinten aufgeklappt)
    const targetAngle = isOpen ? -1.25 : 0;
    const lerpFactor = Math.min(1, dtSeconds * 8.5);
    currentOpenAngle += (targetAngle - currentOpenAngle) * lerpFactor;
    lidPivot.rotation.x = currentOpenAngle;

    // Licht und Inhalt im Inneren erscheinen, sobald sich der Deckel öffnet
    const openRatio = Math.min(1, Math.abs(currentOpenAngle) / 1.25);
    innerLight.intensity = openRatio * 1.4;
    const showContents = openRatio > 0.05;
    treasureGem.visible = showContents;
    if (treasureCoinsMesh) {
      treasureCoinsMesh.visible = showContents;
    }

    // Dezente Hervorhebung bei Maus-Hover
    woodMat.emissive.setHex(isHovered ? 0x2b1d0c : 0x000000);
    ironMat.emissive.setHex(isHovered ? 0x221d16 : 0x000000);
    brassMat.emissive.setHex(isHovered ? 0x3b2c0e : 0x000000);
  };

  return { group, update };
}

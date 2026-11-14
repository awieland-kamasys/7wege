import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  createBushFoliageTexture,
  createWhiteMarbleGravelTexture,
} from '../textures/GroundTextures';
import { getTerrainHeight } from '../utils/terrainHeight';
import {
  HEDGE_MAZE_CONFIG,
  HEDGE_MAZE_GRID,
  HEDGE_MAZE_ENTRANCE,
  HEDGE_MAZE_EXIT,
  HEDGE_MAZE_TOWER_CLEARING,
  MAZE_CONNECT_WAYPOINTS,
  MAZE_GATE_POSTS_POS,
} from '../data/paths';
import { disposeObject3D } from '../utils/threeUtils';

export interface HedgeMazeEntity {
  group: THREE.Group;
  hedgeMesh: THREE.Mesh;
  groundMesh: THREE.Mesh;
  curbMesh?: THREE.Mesh;
  entrancePos: { x: number; z: number };
  exitPos: { x: number; z: number };
  towerClearingPos: { x: number; z: number; radius: number };
  isWalkableInMaze: (x: number, z: number) => boolean;
  isInMazeGrid: (x: number, z: number) => boolean;
  isCollidingWithHedges: (x: number, z: number, playerRadius?: number) => boolean;
  dispose: () => void;
}

/**
 * Erstellt das oben offene Hecken-Labyrinth im Großen Westen:
 * - 13 Spalten x 11 Zeilen Grid mit geschwungenen Gängen, Sackgassen und Lösungspfad.
 * - Oben offene, ca. 2.3 m hohe grüne Heckenwände aus dichten Blättern mit Bump-Relief.
 * - Zierliche Buchsbaumpfeiler an Eingang und Ausgang.
 * - Kies-Pfadboden in allen begehbaren Gängen.
 * - Runder Vorplatz hinter dem West-Ausgang für den zukünftigen Turm.
 */
export function createHedgeMaze(
  onMeshLoaded?: (mesh: THREE.Mesh) => void
): HedgeMazeEntity {
  const group = new THREE.Group();
  group.name = 'HedgeMaze';

  const { centerPos, cols, rows, cellSize, wallHeight } = HEDGE_MAZE_CONFIG;
  const halfWidth = (cols * cellSize) / 2; // ca. 10.4m
  const halfDepth = (rows * cellSize) / 2; // ca. 8.8m

  // 1. Texturen & Materialien
  const foliageTex = createBushFoliageTexture('none');
  if (foliageTex.map) {
    foliageTex.map.repeat.set(1.5, 2.0);
    foliageTex.map.colorSpace = THREE.SRGBColorSpace;
  }
  if (foliageTex.bumpMap) {
    foliageTex.bumpMap.repeat.set(1.5, 2.0);
  }

  const hedgeMat = new THREE.MeshStandardMaterial({
    color: 0x24582e, // Sattes, natürliches Heckengrün
    map: foliageTex.map ?? undefined,
    bumpMap: foliageTex.bumpMap ?? undefined,
    bumpScale: 0.12,
    roughness: 0.88,
    metalness: 0.05,
    flatShading: true,
  });

  const marbleTex = createWhiteMarbleGravelTexture();
  if (marbleTex.map) {
    marbleTex.map.repeat.set(1.2, 1.2);
    marbleTex.map.colorSpace = THREE.SRGBColorSpace;
  }
  if (marbleTex.bumpMap) {
    marbleTex.bumpMap.repeat.set(1.2, 1.2);
  }

  const pathMat = new THREE.MeshStandardMaterial({
    color: 0xffffff, // Reines Weiß, damit die Textur in vollem Marmorkies-Glanz erstrahlt
    map: marbleTex.map ?? undefined,
    bumpMap: marbleTex.bumpMap ?? undefined,
    bumpScale: 0.08,
    roughness: 0.78,
    metalness: 0.02,
  });

  const whitePostMat = new THREE.MeshStandardMaterial({
    color: 0xfcfcfc, // Strahlend weißer Marmor / weißer Stein für Eingangspfosten und Portale
    roughness: 0.28,
    metalness: 0.05,
  });

  // 2. Geometrien sammeln
  const hedgeGeometries: THREE.BufferGeometry[] = [];

  const wallMargin = 0.04;
  const boxW = cellSize - wallMargin;
  const boxD = cellSize - wallMargin;

  // Durchlaufe das Grid:
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      // Welt-Koordinaten der Zelle:
      const worldX = centerPos.x - halfWidth + (c + 0.5) * cellSize;
      const worldZ = centerPos.z - halfDepth + (r + 0.5) * cellSize;
      const groundY = getTerrainHeight(worldX, worldZ);

      const cellValue = HEDGE_MAZE_GRID[r][c];

      if (cellValue === 1) {
        // Heckenwand (Quader mit leichter Wölbung an der Krone)
        const wallGeo = new THREE.BoxGeometry(boxW, wallHeight, boxD, 3, 2, 3);
        const posAttr = wallGeo.attributes.position;
        const halfH = wallHeight / 2;

        for (let i = 0; i < posAttr.count; i++) {
          const vx = posAttr.getX(i);
          const vy = posAttr.getY(i);
          const vz = posAttr.getZ(i);

          // Nur obere Kante sanft kissenartig nach oben wölben
          if (vy > halfH - 0.05) {
            const factorX = 1 - (vx / (boxW / 2)) ** 2;
            const factorZ = 1 - (vz / (boxD / 2)) ** 2;
            const bulge = Math.max(0, factorX * factorZ) * 0.18;
            posAttr.setY(i, vy + bulge);
          }
        }
        wallGeo.computeVertexNormals();

        wallGeo.translate(worldX, groundY + wallHeight / 2, worldZ);
        hedgeGeometries.push(wallGeo);
      }
    }
  }

  // 3c. Dichte Hecken-Umrandung um den Turm-Vorplatz (Riegel nach Süden/Westen/Norden)
  // Umschließt den Vorplatz von 26° bis 334° (lässt nur den Durchgang nach Osten zum Labyrinth frei)
  const towerRadius = HEDGE_MAZE_TOWER_CLEARING.radius;
  const numWallSegments = 24;
  const startAngle = (26 * Math.PI) / 180;
  const endAngle = (334 * Math.PI) / 180;
  const angleStep = (endAngle - startAngle) / numWallSegments;

  for (let i = 0; i < numWallSegments; i++) {
    const a1 = startAngle + i * angleStep;
    const a2 = a1 + angleStep;
    const aMid = (a1 + a2) / 2;

    const wx = HEDGE_MAZE_TOWER_CLEARING.x + Math.cos(aMid) * towerRadius;
    const wz = HEDGE_MAZE_TOWER_CLEARING.z + Math.sin(aMid) * towerRadius;
    const wy = getTerrainHeight(wx, wz);

    const chordLen = 2 * towerRadius * Math.sin(angleStep / 2) * 1.12;
    const wallThick = 0.95;

    const arcWallGeo = new THREE.BoxGeometry(chordLen, wallHeight, wallThick);
    arcWallGeo.rotateY(-aMid + Math.PI / 2);
    arcWallGeo.translate(wx, wy + wallHeight / 2, wz);
    hedgeGeometries.push(arcWallGeo);
  }

  // 3d. Weiße Steinborden (Randsteine / Curbstones) entlang des geschwungenen Weges
  // Fassen den weißen Marmorkiesweg links und rechts mit edlen, plastischen weißen Werksteinen ein,
  // sodass die Wegränder gestochen scharf, erhaben und ohne verwaschene Übergänge abschließen.
  const curbGeometries: THREE.BufferGeometry[] = [];
  const curbWidth = 0.14; // 14 cm Bordsteinbreite
  const curbHeight = 0.10; // 10 cm Höhe (6cm im Erdreich verankert, 4cm erhaben)
  const pathHalfW = 0.77; // Halbbreite zur Bordstein-Mitte (lichte Gangbreite ca. 1.40m bis 1.54m)

  // Glatte Kurve aus Wegpunkten für stufenlose, knickfreie Linienführung
  const connectPoints = MAZE_CONNECT_WAYPOINTS.map(
    (pt) => new THREE.Vector3(pt.x, 0, pt.z)
  );
  const connectCurve = new THREE.CatmullRomCurve3(connectPoints, false, 'centripetal', 0.2);
  const numCurbSteps = 38; // 38 feine Segmente für absolut glatte Bogenführung

  for (let i = 0; i < numCurbSteps; i++) {
    const t1 = i / numCurbSteps;
    const t2 = (i + 1) / numCurbSteps;

    const p1 = connectCurve.getPoint(t1);
    const p2 = connectCurve.getPoint(t2);

    const segDx = p2.x - p1.x;
    const segDz = p2.z - p1.z;
    const segLen = Math.hypot(segDx, segDz);
    if (segLen < 1e-4) continue;

    // Normalenvektor quer zur Pfadrichtung im Grundriss
    const nx = -segDz / segLen;
    const nz = segDx / segLen;
    const angle = Math.atan2(segDx, segDz);

    const midX = (p1.x + p2.x) / 2;
    const midZ = (p1.z + p2.z) / 2;

    // 1. Linke Steinborde (+Normalenrichtung)
    const lx = midX + nx * pathHalfW;
    const lz = midZ + nz * pathHalfW;
    const ly = getTerrainHeight(lx, lz);

    const leftCurbGeo = new THREE.BoxGeometry(curbWidth, curbHeight, segLen * 1.05);
    leftCurbGeo.rotateY(angle);
    leftCurbGeo.translate(lx, ly + 0.02, lz);
    curbGeometries.push(leftCurbGeo);

    // 2. Rechte Steinborde (-Normalenrichtung)
    const rx = midX - nx * pathHalfW;
    const rz = midZ - nz * pathHalfW;
    const ry = getTerrainHeight(rx, rz);

    const rightCurbGeo = new THREE.BoxGeometry(curbWidth, curbHeight, segLen * 1.05);
    rightCurbGeo.rotateY(angle);
    rightCurbGeo.translate(rx, ry + 0.02, rz);
    curbGeometries.push(rightCurbGeo);
  }

  // 3e. Beidseitige Heckenwände und weiße Steinborden am geraden Verbindungskorridor
  // vom Labyrinth-Ausgang bis zum Vorplatz des Fantasy-Turms (doppelt so lange Allee, ca. 38m)
  const connWestStartX = HEDGE_MAZE_EXIT.x; // -46.6
  const connWestEndX = HEDGE_MAZE_TOWER_CLEARING.x + 5.1; // -84.4 (Eintritt in den Vorplatz)
  const connWestLen = Math.abs(connWestStartX - connWestEndX);
  const numConnSegments = 20;
  const connSegLen = connWestLen / numConnSegments;
  const corridorWallThick = 0.95;
  const northHedgeZ = HEDGE_MAZE_EXIT.z - pathHalfW - corridorWallThick / 2; // -6.245
  const southHedgeZ = HEDGE_MAZE_EXIT.z + pathHalfW + corridorWallThick / 2; // -3.755

  for (let i = 0; i < numConnSegments; i++) {
    const segMidX = connWestStartX - (i + 0.5) * connSegLen;

    // A. Nördliche Heckenwand (rechts vom Weg)
    const northY = getTerrainHeight(segMidX, northHedgeZ);
    const northHedgeGeo = new THREE.BoxGeometry(connSegLen * 1.03, wallHeight, corridorWallThick, 3, 2, 3);
    const nPosAttr = northHedgeGeo.attributes.position;
    const halfH = wallHeight / 2;
    for (let p = 0; p < nPosAttr.count; p++) {
      const vx = nPosAttr.getX(p);
      const vy = nPosAttr.getY(p);
      const vz = nPosAttr.getZ(p);
      if (vy > halfH - 0.05) {
        const factorX = 1 - (vx / (connSegLen / 2)) ** 2;
        const factorZ = 1 - (vz / (corridorWallThick / 2)) ** 2;
        const bulge = Math.max(0, factorX * factorZ) * 0.18;
        nPosAttr.setY(p, vy + bulge);
      }
    }
    northHedgeGeo.computeVertexNormals();
    northHedgeGeo.translate(segMidX, northY + wallHeight / 2, northHedgeZ);
    hedgeGeometries.push(northHedgeGeo);

    // B. Südliche Heckenwand (links vom Weg)
    const southY = getTerrainHeight(segMidX, southHedgeZ);
    const southHedgeGeo = new THREE.BoxGeometry(connSegLen * 1.03, wallHeight, corridorWallThick, 3, 2, 3);
    const sPosAttr = southHedgeGeo.attributes.position;
    for (let p = 0; p < sPosAttr.count; p++) {
      const vx = sPosAttr.getX(p);
      const vy = sPosAttr.getY(p);
      const vz = sPosAttr.getZ(p);
      if (vy > halfH - 0.05) {
        const factorX = 1 - (vx / (connSegLen / 2)) ** 2;
        const factorZ = 1 - (vz / (corridorWallThick / 2)) ** 2;
        const bulge = Math.max(0, factorX * factorZ) * 0.18;
        sPosAttr.setY(p, vy + bulge);
      }
    }
    southHedgeGeo.computeVertexNormals();
    southHedgeGeo.translate(segMidX, southY + wallHeight / 2, southHedgeZ);
    hedgeGeometries.push(southHedgeGeo);

    // C. Linke Steinborde (Norden, Z = -5.0 - pathHalfW)
    const lWy = getTerrainHeight(segMidX, HEDGE_MAZE_EXIT.z - pathHalfW);
    const westLeftCurb = new THREE.BoxGeometry(connSegLen * 1.03, curbHeight, curbWidth);
    westLeftCurb.translate(segMidX, lWy + 0.02, HEDGE_MAZE_EXIT.z - pathHalfW);
    curbGeometries.push(westLeftCurb);

    // D. Rechte Steinborde (Süden, Z = -5.0 + pathHalfW)
    const rWy = getTerrainHeight(segMidX, HEDGE_MAZE_EXIT.z + pathHalfW);
    const westRightCurb = new THREE.BoxGeometry(connSegLen * 1.03, curbHeight, curbWidth);
    westRightCurb.translate(segMidX, rWy + 0.02, HEDGE_MAZE_EXIT.z + pathHalfW);
    curbGeometries.push(westRightCurb);
  }

  // 4. Mesh-Zusammenführung
  // Der weiße Marmorkies-Untergrund wird ohne schwebende Platten oder Kantenartefakte
  // direkt über die Splatmap (Blau-Kanal) auf das 3D-Hauptgelände projiziert.
  // Ein leichtgewichtiges groundMesh bleibt für Typsicherheit, Schnittstellen und Tests erhalten:
  const mergedHedgeGeo = BufferGeometryUtils.mergeGeometries(hedgeGeometries, false);
  mergedHedgeGeo.computeBoundingSphere();
  const hedgeMesh = new THREE.Mesh(mergedHedgeGeo, hedgeMat);
  hedgeMesh.name = 'HedgeMazeWalls';
  hedgeMesh.castShadow = true;
  hedgeMesh.receiveShadow = true;
  hedgeMesh.frustumCulled = true;
  hedgeMesh.matrixAutoUpdate = false;
  hedgeMesh.updateMatrix();
  group.add(hedgeMesh);

  // Weiße Steinborden zu einem einzigen, performanten Mesh mergen (1 Draw Call)
  let curbMesh: THREE.Mesh | undefined;
  if (curbGeometries.length > 0) {
    const mergedCurbGeo = BufferGeometryUtils.mergeGeometries(curbGeometries, false);
    mergedCurbGeo.computeBoundingSphere();
    curbMesh = new THREE.Mesh(mergedCurbGeo, whitePostMat);
    curbMesh.name = 'WhiteStoneCurbs';
    curbMesh.castShadow = true;
    curbMesh.receiveShadow = true;
    curbMesh.frustumCulled = true;
    curbMesh.matrixAutoUpdate = false;
    curbMesh.updateMatrix();
    group.add(curbMesh);
  }

  const dummyGroundGeo = new THREE.BufferGeometry();
  const groundMesh = new THREE.Mesh(dummyGroundGeo, pathMat);
  groundMesh.name = 'HedgeMazeGround';
  groundMesh.visible = false;
  group.add(groundMesh);

  if (onMeshLoaded) {
    onMeshLoaded(groundMesh);
  }

  // 5. Dekorative Buchsbaum-Pfeiler an Eingang und Ausgang (mit edlem weißem Marmorsockel)
  const createPortalPillar = (x: number, z: number) => {
    const pillarGroup = new THREE.Group();
    const py = getTerrainHeight(x, z);

    // Weißer Steinsockel
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.38, 0.45, 8), whitePostMat);
    base.position.set(x, py + 0.22, z);
    base.castShadow = true;
    base.receiveShadow = true;
    pillarGroup.add(base);

    // Getrimmte Buchsbaum-Kugel
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.38, 12, 10), hedgeMat);
    sphere.position.set(x, py + 0.72, z);
    sphere.scale.set(1.0, 1.15, 1.0);
    sphere.castShadow = true;
    sphere.receiveShadow = true;
    pillarGroup.add(sphere);

    group.add(pillarGroup);
  };

  // Eingang (Ostseite, Z = -5.0): Pfeiler stehen sichtbar vor der Heckenwand (Außenkante X = -26.6)
  // links und rechts des 1.6m breiten Eingangspfades (Sockelradius 0.38m)
  createPortalPillar(-26.15, HEDGE_MAZE_ENTRANCE.z - 1.25);
  createPortalPillar(-26.15, HEDGE_MAZE_ENTRANCE.z + 1.25);

  // Ausgang Labyrinth (Westseite): Pfeiler am Beginn der Heckenallee
  createPortalPillar(-46.85, HEDGE_MAZE_EXIT.z - 1.25);
  createPortalPillar(-46.85, HEDGE_MAZE_EXIT.z + 1.25);

  // Eintritt Turm-Vorplatz: Pfeiler am Ende der Heckenallee zum Vorplatz hin
  createPortalPillar(HEDGE_MAZE_TOWER_CLEARING.x + 5.1, HEDGE_MAZE_EXIT.z - 1.25);
  createPortalPillar(HEDGE_MAZE_TOWER_CLEARING.x + 5.1, HEDGE_MAZE_EXIT.z + 1.25);

  // 5b. Weiße Eingangspfosten am Abzweig von Weg 7 (Lupo)
  const entryWp = MAZE_CONNECT_WAYPOINTS[0];
  const nextWp = MAZE_CONNECT_WAYPOINTS[1];
  const edx = nextWp.x - entryWp.x;
  const edz = nextWp.z - entryWp.z;
  const elen = Math.hypot(edx, edz) || 1;
  const ePerpX = -edz / elen;
  const ePerpZ = edx / elen;

  const createWoodPost = (px: number, pz: number, withLantern: boolean) => {
    const postGroup = new THREE.Group();
    const py = getTerrainHeight(px, pz);

    // Weißer Marmorsockel am Boden
    const baseMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.24, 0.28, 0.22, 10),
      whitePostMat
    );
    baseMesh.position.set(px, py + 0.11, pz);
    baseMesh.castShadow = true;
    postGroup.add(baseMesh);

    // Weißer Säulenschaft des Eingangspfostens
    const postMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.16, 1.7, 10),
      whitePostMat
    );
    postMesh.position.set(px, py + 0.95, pz);
    postMesh.castShadow = true;
    postGroup.add(postMesh);

    // Weiße Kugelkrone auf dem Pfosten
    const sphere = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), whitePostMat);
    sphere.position.set(px, py + 1.9, pz);
    sphere.castShadow = true;
    postGroup.add(sphere);

    if (withLantern) {
      const lantern = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.32, 0.22),
        new THREE.MeshStandardMaterial({
          color: 0xffd166,
          emissive: 0xffa000,
          emissiveIntensity: 0.9,
          roughness: 0.2,
        })
      );
      lantern.position.set(px, py + 1.25, pz);
      postGroup.add(lantern);

      const light = new THREE.PointLight(0xffa726, 1.2, 5.0);
      light.position.set(px, py + 1.25, pz);
      postGroup.add(light);
    }

    group.add(postGroup);
  };

  // Die beiden Pfosten stehen vollständig in der Wiese neben Weg 7
  createWoodPost(MAZE_GATE_POSTS_POS.x - ePerpX * 1.15, MAZE_GATE_POSTS_POS.z - ePerpZ * 1.15, false);
  createWoodPost(MAZE_GATE_POSTS_POS.x + ePerpX * 1.15, MAZE_GATE_POSTS_POS.z + ePerpZ * 1.15, true);

  // 6. Logik-Hilfsfunktionen
  const isInMazeGrid = (x: number, z: number): boolean => {
    const relX = x - (centerPos.x - halfWidth);
    const relZ = z - (centerPos.z - halfDepth);
    const c = Math.floor(relX / cellSize);
    const r = Math.floor(relZ / cellSize);
    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      return HEDGE_MAZE_GRID[r][c] === 0;
    }
    return false;
  };

  const isWalkableInMaze = (x: number, z: number): boolean => {
    // 1. Liegt im Turm-Vorplatz? (Innerhalb der Hecken-Einfassung)
    const distTower = Math.hypot(x - HEDGE_MAZE_TOWER_CLEARING.x, z - HEDGE_MAZE_TOWER_CLEARING.z);
    if (distTower <= HEDGE_MAZE_TOWER_CLEARING.radius - 0.2) {
      return true;
    }

    // 2. Liegt auf dem kurzen Verbindungsgang zwischen Ausgang und Turmvorplatz?
    if (
      x <= HEDGE_MAZE_EXIT.x &&
      x >= HEDGE_MAZE_TOWER_CLEARING.x &&
      Math.abs(z - HEDGE_MAZE_EXIT.z) <= cellSize * 0.55
    ) {
      return true;
    }

    // 3. Liegt innerhalb der Grid-Grenzen des Labyrinths?
    const relX = x - (centerPos.x - halfWidth);
    const relZ = z - (centerPos.z - halfDepth);

    const c = Math.floor(relX / cellSize);
    const r = Math.floor(relZ / cellSize);

    if (r >= 0 && r < rows && c >= 0 && c < cols) {
      return HEDGE_MAZE_GRID[r][c] === 0;
    }

    return false;
  };

  const isCollidingWithHedges = (x: number, z: number, playerRadius = 0.35): boolean => {
    // 1. Kollisionsprüfung für die Hecken-Umrandung des Turm-Vorplatzes (Riegel nach Süden/Westen/Norden)
    const dxT = x - HEDGE_MAZE_TOWER_CLEARING.x;
    const dzT = z - HEDGE_MAZE_TOWER_CLEARING.z;
    const distT = Math.hypot(dxT, dzT);
    const towerR = HEDGE_MAZE_TOWER_CLEARING.radius;

    if (Math.abs(distT - towerR) < playerRadius + 0.45) {
      const angle = Math.atan2(dzT, dxT);
      const deg = ((angle * 180) / Math.PI + 360) % 360;
      if (deg >= 24 && deg <= 336) {
        return true;
      }
    }

    // 2. Prüfe, ob Spieler eine Heckenwand im Labyrinth-Grid berührt
    const relX = x - (centerPos.x - halfWidth);
    const relZ = z - (centerPos.z - halfDepth);

    const cCenter = Math.floor(relX / cellSize);
    const rCenter = Math.floor(relZ / cellSize);

    // Untersuche umgebende Zellen
    for (let r = Math.max(0, rCenter - 1); r <= Math.min(rows - 1, rCenter + 1); r++) {
      for (let c = Math.max(0, cCenter - 1); c <= Math.min(cols - 1, cCenter + 1); c++) {
        if (HEDGE_MAZE_GRID[r][c] === 1) {
          const wallMinX = centerPos.x - halfWidth + c * cellSize + wallMargin / 2;
          const wallMaxX = wallMinX + boxW;
          const wallMinZ = centerPos.z - halfDepth + r * cellSize + wallMargin / 2;
          const wallMaxZ = wallMinZ + boxD;

          // AABB-Kreis-Kollision
          const nearestX = Math.max(wallMinX, Math.min(x, wallMaxX));
          const nearestZ = Math.max(wallMinZ, Math.min(z, wallMaxZ));
          const distSq = (x - nearestX) ** 2 + (z - nearestZ) ** 2;

          if (distSq < playerRadius * playerRadius) {
            return true;
          }
        }
      }
    }

    return false;
  };

  const dispose = () => {
    disposeObject3D(group);
  };

  return {
    group,
    hedgeMesh,
    groundMesh,
    curbMesh,
    entrancePos: HEDGE_MAZE_ENTRANCE,
    exitPos: HEDGE_MAZE_EXIT,
    towerClearingPos: HEDGE_MAZE_TOWER_CLEARING,
    isWalkableInMaze,
    isInMazeGrid,
    isCollidingWithHedges,
    dispose,
  };
}

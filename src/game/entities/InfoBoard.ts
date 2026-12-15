import * as THREE from 'three';
import { createContactShadow } from '../utils/contactShadow';

export interface InfoBoardEntity {
  group: THREE.Group;
  /** Vordefinierte 3D-Ankerpunkte (2x3 Raster) auf der Tafelvorderseite für die späteren Prüfungs-Medaillen. */
  medalAnchors: readonly THREE.Vector3[];
}

/**
 * Erstellt die leere grüne Infotafel im Sachsenforst-Stil (dunkelgrüne Pfosten,
 * dunkelgrüne Tafelplatte mit markantem gelbem Kopfstreifen) neben der Schutzhütte.
 * Dient als Schautafel für die Medaillen abgeschlossener Prüfungen.
 */
export function createInfoBoard(): InfoBoardEntity {
  const group = new THREE.Group();
  group.name = 'InfoBoard';

  // Dunkelgrüner Forst-Stahl / Lack (wie auf der Vorlage)
  const forestGreenFrameMat = new THREE.MeshStandardMaterial({
    color: 0x0f3b28,
    roughness: 0.42,
    metalness: 0.28,
  });

  // Satiniertes Dunkelgrün der Tafel-Fläche
  const boardFaceMat = new THREE.MeshStandardMaterial({
    color: 0x134731,
    roughness: 0.50,
    metalness: 0.12,
  });

  // Markanter sonnengelber Kopfstreifen oben
  const yellowHeaderMat = new THREE.MeshStandardMaterial({
    color: 0xeac117,
    roughness: 0.40,
    metalness: 0.10,
  });

  // Dezente weiße Zier-/Trennlinie unter dem Kopfbereich
  const accentLineMat = new THREE.MeshStandardMaterial({
    color: 0xd8e2dc,
    roughness: 0.55,
  });

  // Dunkle Metallsockel am Boden
  const baseAnchorMat = new THREE.MeshStandardMaterial({
    color: 0x2a2f2c,
    roughness: 0.65,
    metalness: 0.45,
  });

  const boardWidth = 1.48;
  const boardHeight = 1.18;
  const boardDepth = 0.048;
  const boardBottomY = 0.82;
  const boardCenterY = boardBottomY + boardHeight / 2;

  const postWidth = 0.11;
  const postDepth = 0.11;
  const postHeight = 2.26;
  const postOffsetX = boardWidth / 2 + postWidth / 2 - 0.01;

  // Zwei dezente, enge Kernschatten ausschließlich direkt unter den beiden Standpfosten
  for (const side of [-1, 1]) {
    group.add(
      createContactShadow({
        shape: 'round',
        width: 0.30,
        depth: 0.30,
        offsetX: side * postOffsetX,
        opacity: 0.40,
        yOffset: 0.008,
      })
    );
  }

  // 1. Linker und rechter Standpfosten inkl. Bodenanker und Pfostenkappe
  const postGeo = new THREE.BoxGeometry(postWidth, postHeight, postDepth);
  const capGeo = new THREE.BoxGeometry(postWidth + 0.02, 0.032, postDepth + 0.02);
  const footGeo = new THREE.BoxGeometry(postWidth + 0.04, 0.08, postDepth + 0.04);

  for (const side of [-1, 1]) {
    const px = side * postOffsetX;

    const post = new THREE.Mesh(postGeo, forestGreenFrameMat);
    post.position.set(px, postHeight / 2 - 0.04, 0);
    post.castShadow = true;
    post.receiveShadow = true;
    group.add(post);

    const cap = new THREE.Mesh(capGeo, forestGreenFrameMat);
    cap.position.set(px, postHeight - 0.025, 0);
    cap.castShadow = true;
    group.add(cap);

    const foot = new THREE.Mesh(footGeo, baseAnchorMat);
    foot.position.set(px, 0.02, 0);
    foot.receiveShadow = true;
    group.add(foot);
  }

  // 2. Äußerer dunkelgrüner Metallrahmen rund um die Tafelplatte
  const topRail = new THREE.Mesh(
    new THREE.BoxGeometry(boardWidth + 0.02, 0.045, boardDepth + 0.022),
    forestGreenFrameMat
  );
  topRail.position.set(0, boardBottomY + boardHeight + 0.015, 0);
  topRail.castShadow = true;
  group.add(topRail);

  const bottomRail = new THREE.Mesh(
    new THREE.BoxGeometry(boardWidth + 0.02, 0.045, boardDepth + 0.022),
    forestGreenFrameMat
  );
  bottomRail.position.set(0, boardBottomY - 0.015, 0);
  bottomRail.castShadow = true;
  group.add(bottomRail);

  // 3. Große leere dunkelgrüne Tafelplatte (beidseitig sichtbar)
  const boardPanel = new THREE.Mesh(
    new THREE.BoxGeometry(boardWidth, boardHeight, boardDepth),
    boardFaceMat
  );
  boardPanel.position.set(0, boardCenterY, 0);
  boardPanel.castShadow = true;
  boardPanel.receiveShadow = true;
  group.add(boardPanel);

  // 4. Markanter gelber Kopfstreifen oben (Vorder- und Rückseite bündig)
  const yellowBarHeight = 0.085;
  const yellowBar = new THREE.Mesh(
    new THREE.BoxGeometry(boardWidth - 0.02, yellowBarHeight, boardDepth + 0.008),
    yellowHeaderMat
  );
  yellowBar.position.set(0, boardBottomY + boardHeight - yellowBarHeight / 2 - 0.012, 0);
  group.add(yellowBar);

  // Feine helle Trennlinie unter dem Kopfbereich
  const dividerLine = new THREE.Mesh(
    new THREE.BoxGeometry(boardWidth - 0.08, 0.008, boardDepth + 0.006),
    accentLineMat
  );
  dividerLine.position.set(0, boardBottomY + boardHeight - yellowBarHeight - 0.06, 0);
  group.add(dividerLine);

  // 5. Sechs vordefinierte Medaillen-Ankerpunkte (2 Reihen x 3 Spalten) auf der Vorderseite
  const frontZ = boardDepth / 2 + 0.02;
  const medalAnchors: THREE.Vector3[] = [];
  const colXs = [-0.42, 0, 0.42];
  const rowYs = [boardBottomY + 0.72, boardBottomY + 0.34];
  for (const ry of rowYs) {
    for (const cx of colXs) {
      medalAnchors.push(new THREE.Vector3(cx, ry, frontZ));
    }
  }

  // Statische Performance-Optimierung
  group.traverse((child) => {
    if ((child as THREE.Mesh).isMesh) {
      child.matrixAutoUpdate = false;
      child.updateMatrix();
    }
  });

  return { group, medalAnchors };
}

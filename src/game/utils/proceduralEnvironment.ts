import * as THREE from 'three';

/**
 * Erzeugt einmalig eine federleichte, prozedurale Wald-Umgebungsmap (PMREM / IBL)
 * ohne externe HDRI-Downloads (0 KB Netzwerk-Last).
 *
 * Verleiht metallischen und glänzenden PBR-Materialien (Edelsteine, Schatztruhe,
 * Steintor, Rüstungen, Wasserflächen) realistische, weiche Himmels- und Sonnenreflexe.
 */
export function createForestEnvironmentMap(renderer: THREE.WebGLRenderer): THREE.Texture | null {
  try {
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    pmremGenerator.compileEquirectangularShader();

    const envScene = new THREE.Scene();

    // Himmelskuppel mit weichem Übergang: kühles Himmelsblau -> heller Waldnebel -> tiefes Moosgrün
    const skyGeo = new THREE.SphereGeometry(20, 24, 16);
    const pos = skyGeo.attributes.position;
    const colors = new Float32Array(pos.count * 3);

    const zenithCol = new THREE.Color(0xb8cfe0);
    const horizonCol = new THREE.Color(0xebe8db);
    const groundCol = new THREE.Color(0x433d2b);
    const tmpCol = new THREE.Color();

    for (let i = 0; i < pos.count; i++) {
      const ny = pos.getY(i) / 20; // -1..+1
      if (ny >= 0) {
        const t = Math.pow(ny, 0.7);
        tmpCol.copy(horizonCol).lerp(zenithCol, t);
      } else {
        const t = Math.pow(-ny, 0.65);
        tmpCol.copy(horizonCol).lerp(groundCol, t);
      }
      colors[i * 3] = tmpCol.r;
      colors[i * 3 + 1] = tmpCol.g;
      colors[i * 3 + 2] = tmpCol.b;
    }
    skyGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const skyMat = new THREE.MeshBasicMaterial({
      vertexColors: true,
      side: THREE.BackSide,
    });
    const skyDome = new THREE.Mesh(skyGeo, skyMat);
    envScene.add(skyDome);

    // Warmer Sonnen-Highlight im Einklang mit der Haupt-DirectionalLight (16, 36, 14)
    const sunGeo = new THREE.SphereGeometry(3.2, 12, 12);
    const sunMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(2.6, 2.25, 1.75) });
    const sunDisc = new THREE.Mesh(sunGeo, sunMat);
    sunDisc.position.set(7.5, 16.0, 6.5);
    envScene.add(sunDisc);

    // Zarter warm-neutraler Gegenlicht-Akzent für plastische Konturen im Schatten
    const fillGeo = new THREE.SphereGeometry(4.5, 10, 10);
    const fillMat = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.82, 0.85, 0.82) });
    const fillDisc = new THREE.Mesh(fillGeo, fillMat);
    fillDisc.position.set(-10, 8, -9);
    envScene.add(fillDisc);

    const renderTarget = pmremGenerator.fromScene(envScene, 0.04);

    // Temporäre Geometrien, Materialien und Generator sofort wieder freigeben
    skyGeo.dispose();
    skyMat.dispose();
    sunGeo.dispose();
    sunMat.dispose();
    fillGeo.dispose();
    fillMat.dispose();
    pmremGenerator.dispose();

    return renderTarget.texture;
  } catch (err) {
    console.warn('[ProceduralEnvironment] PMREM-Umgebungsmap konnte nicht erstellt werden:', err);
    return null;
  }
}

import * as THREE from 'three';
import {
  DEFAULT_TERRAIN_PRESET,
  TERRAIN_PRESETS,
  TerrainPresetKey,
} from '../textures/TerrainPresets';

export interface MeadowGrassSpot {
  x: number;
  y: number;
  z: number;
  scale: number;
  scaleY: number;
  rotationY: number;
  tiltX: number;
  tiltZ: number;
  colorSeed: number;
}

export interface MeadowGrassEntity {
  mesh: THREE.InstancedMesh;
  update: (elapsedSeconds: number) => void;
  setPreset: (presetKey: TerrainPresetKey) => void;
  dispose: () => void;
}

interface BladeSpec {
  angle: number;
  offsetDist: number;
  height: number;
  width: number;
  bendMid: number;
  bendTip: number;
  tipSideShift: number;
}

/**
 * Erzeugt eine ultraleichte, 100 % opake 3D-Grasbüschel-Geometrie (7 zarte, gebogene Halme = 21 Dreiecke):
 * - Kein Alpha-Cutout / kein Overdraw (maximale Mobile-Performance)
 * - Fast senkrecht nach oben gerichtete Normalen für 1:1 Lichtverschmelzung mit dem Wiesenboden
 * - Sanfter Vertex-Farbverlauf von nahtloser Wiesen-Basis bis zur sonnenbeschienenen Spitze
 */
function createGrassTuftGeometry(): THREE.BufferGeometry {
  const blades: BladeSpec[] = [
    // 4 äußere, zart nach außen geneigte Grashalme
    { angle: 0.12, offsetDist: 0.085, height: 0.19, width: 0.028, bendMid: 0.044, bendTip: 0.118, tipSideShift: 0.008 },
    { angle: 1.72, offsetDist: 0.078, height: 0.21, width: 0.030, bendMid: 0.046, bendTip: 0.122, tipSideShift: -0.010 },
    { angle: 3.28, offsetDist: 0.088, height: 0.18, width: 0.027, bendMid: 0.040, bendTip: 0.110, tipSideShift: 0.009 },
    { angle: 4.86, offsetDist: 0.080, height: 0.20, width: 0.029, bendMid: 0.042, bendTip: 0.115, tipSideShift: -0.008 },
    // 3 innere, locker aufrechte Halme mit variierender Höhe
    { angle: 0.92, offsetDist: 0.038, height: 0.24, width: 0.028, bendMid: 0.026, bendTip: 0.078, tipSideShift: -0.007 },
    { angle: 2.68, offsetDist: 0.034, height: 0.16, width: 0.026, bendMid: 0.024, bendTip: 0.068, tipSideShift: 0.009 },
    { angle: 5.54, offsetDist: 0.042, height: 0.22, width: 0.027, bendMid: 0.030, bendTip: 0.085, tipSideShift: -0.006 },
  ];

  const positions: number[] = [];
  const normals: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  // Sanfter Farbverlauf im linearen Multiplikator-Raum: nahtlos zum Boden an der Wurzel, leicht sonnig an den Spitzen
  const rootColor: [number, number, number] = [0.94, 0.96, 0.91];
  const midColor: [number, number, number] = [1.03, 1.06, 0.96];
  const tipColor: [number, number, number] = [1.15, 1.19, 1.02];

  const normalVec = new THREE.Vector3();

  for (let b = 0; b < blades.length; b++) {
    const spec = blades[b];
    const baseVertex = b * 5;

    const dirX = Math.cos(spec.angle);
    const dirZ = Math.sin(spec.angle);
    const sideX = -dirZ;
    const sideZ = dirX;

    const ox = dirX * spec.offsetDist;
    const oz = dirZ * spec.offsetDist;
    const halfW = spec.width * 0.5;
    const midHalfW = halfW * 0.58;
    const midY = spec.height * 0.52;

    // 0: Wurzel links
    positions.push(ox - sideX * halfW, 0, oz - sideZ * halfW);
    // 1: Wurzel rechts
    positions.push(ox + sideX * halfW, 0, oz + sideZ * halfW);
    // 2: Mitte links
    positions.push(
      ox + dirX * spec.bendMid - sideX * midHalfW,
      midY,
      oz + dirZ * spec.bendMid - sideZ * midHalfW
    );
    // 3: Mitte rechts
    positions.push(
      ox + dirX * spec.bendMid + sideX * midHalfW,
      midY,
      oz + dirZ * spec.bendMid + sideZ * midHalfW
    );
    // 4: Spitze
    positions.push(
      ox + dirX * spec.bendTip + sideX * spec.tipSideShift,
      spec.height,
      oz + dirZ * spec.bendTip + sideZ * spec.tipSideShift
    );

    // Nahezu exakt nach oben gerichtete Normalen für 1:1 Helligkeit mit dem Wiesenboden darunter
    normalVec.set(dirX * 0.14, 0.99, dirZ * 0.14).normalize();
    for (let v = 0; v < 5; v++) {
      normals.push(normalVec.x, normalVec.y, normalVec.z);
    }

    colors.push(...rootColor, ...rootColor, ...midColor, ...midColor, ...tipColor);

    indices.push(
      baseVertex + 0,
      baseVertex + 1,
      baseVertex + 3,
      baseVertex + 0,
      baseVertex + 3,
      baseVertex + 2,
      baseVertex + 2,
      baseVertex + 3,
      baseVertex + 4
    );
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new THREE.Float32BufferAttribute(normals, 3));
  geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeBoundingSphere();

  return geometry;
}

/**
 * Erzeugt alle 3D-Wiesengras-Büschel als ein einziges opakes InstancedMesh (genau 1 Draw Call)
 * mit GPU-seitigem Wind-Wiegen im Vertex-Shader, einheitlicher beidseitiger Beleuchtung
 * (ohne Backface-Normal-Invertierung) und automatischer Preset-Farbanpassung.
 */
export function buildInstancedMeadowGrass(
  spots: MeadowGrassSpot[],
  initialPreset: TerrainPresetKey = DEFAULT_TERRAIN_PRESET
): MeadowGrassEntity {
  const geometry = createGrassTuftGeometry();

  const windUniforms = {
    uWindTime: { value: 0 },
  };

  // Gleiches mattes MeshStandardMaterial wie der Terrainboden für exakt identisches Licht- & IBL-Verhalten
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.96,
    metalness: 0.0,
    side: THREE.DoubleSide,
    fog: true,
  });

  material.customProgramCacheKey = () => 'meadow-grass-wind-v2';

  material.onBeforeCompile = (shader) => {
    shader.uniforms.uWindTime = windUniforms.uWindTime;

    // Uniforms strikt hinter #include <common> einfügen (WebGL 2 / ARM Mali Kompatibilität)
    shader.vertexShader = shader.vertexShader.replace(
      '#include <common>',
      `#include <common>\nuniform float uWindTime;`
    );

    // Organisches Wind-Wiegen der Halmspitzen bei fest verankerten Wurzeln
    shader.vertexShader = shader.vertexShader.replace(
      '#include <begin_vertex>',
      `
      #include <begin_vertex>
      #ifdef USE_INSTANCING
        vec2 grassWorldXZ = vec2(instanceMatrix[3][0], instanceMatrix[3][2]);
      #else
        vec2 grassWorldXZ = vec2(0.0);
      #endif
      float tipFactor = clamp(position.y / 0.24, 0.0, 1.0);
      float windBend = tipFactor * tipFactor;
      float wavePrimary = sin(uWindTime * 1.55 + grassWorldXZ.x * 0.40 + grassWorldXZ.y * 0.30);
      float waveSecondary = cos(uWindTime * 2.35 + grassWorldXZ.x * 0.82 - grassWorldXZ.y * 0.58) * 0.32;
      float windSway = (wavePrimary + waveSecondary) * 0.048 * windBend;
      transformed.x += windSway;
      transformed.z += windSway * 0.65;
      `
    );

    // WICHTIG: Bei DoubleSide dreht Three.js normalerweise die Normale auf Rückseiten um (nach unten -> schwarz!).
    // Für Grashalme behalten wir die nach oben gerichtete Normale auf beiden Seiten bei, damit sie einheitlich
    // von Sonne und Himmel beleuchtet werden und nahtlos mit der Wiese verschmelzen.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <normal_fragment_begin>',
      `
      float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
      vec3 normal = normalize( vNormal );
      vec3 nonPerturbedNormal = normal;
      `
    );
  };

  const count = spots.length;
  const mesh = new THREE.InstancedMesh(geometry, material, count);
  mesh.name = 'MeadowGrassInstanced';
  // 3D-Gras wirft keinen Schatten (spart 100 % Shadow-Pass-Kosten), empfängt aber weiche Baum- und Spielerschatten
  mesh.castShadow = false;
  mesh.receiveShadow = true;
  mesh.frustumCulled = false;

  const colorSeeds = new Float32Array(count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i++) {
    const spot = spots[i];
    dummy.position.set(spot.x, spot.y, spot.z);
    dummy.rotation.set(spot.tiltX, spot.rotationY, spot.tiltZ);
    dummy.scale.set(spot.scale, spot.scale * spot.scaleY, spot.scale);
    dummy.updateMatrix();
    mesh.setMatrixAt(i, dummy.matrix);
    colorSeeds[i] = spot.colorSeed;
  }
  mesh.instanceMatrix.needsUpdate = true;

  const tempColor = new THREE.Color();
  const baseColor = new THREE.Color();
  const lightColor = new THREE.Color();
  const sunTint = new THREE.Color(0xa6c458);

  const applyPresetColors = (presetKey: TerrainPresetKey): void => {
    const preset = TERRAIN_PRESETS[presetKey] || TERRAIN_PRESETS[DEFAULT_TERRAIN_PRESET];
    baseColor.set(preset.grassBaseColor);
    lightColor.set(preset.grassShadeLight);

    // Nur die frischen Basis- und helleren Wiesentöne verwenden (kein dunkles Schattierungsgrün)
    const brightBlades = preset.grassBladeColors.slice(1).map((hex) => new THREE.Color(hex));
    const palette = [
      baseColor.clone(),
      baseColor.clone(),
      lightColor.clone(),
      ...brightBlades,
    ];

    for (let i = 0; i < count; i++) {
      const seed = colorSeeds[i];
      const paletteIndex = Math.floor(seed * palette.length) % palette.length;
      tempColor.copy(palette[paletteIndex]);
      // Harmonisch an die Wiesen-Basisfarbe koppeln
      tempColor.lerp(baseColor, 0.30);

      // Dezente, frische Sonnen-Nuance analog zur Makro-Variation im TerrainMaterial
      const microFrac = (seed * 73.17) % 1;
      if (microFrac > 0.84) {
        tempColor.lerp(sunTint, 0.14);
      } else {
        const lumShift = 0.98 + microFrac * 0.12;
        tempColor.multiplyScalar(lumShift);
      }

      mesh.setColorAt(i, tempColor);
    }

    if (mesh.instanceColor) {
      mesh.instanceColor.needsUpdate = true;
    }
  };

  applyPresetColors(initialPreset);

  return {
    mesh,
    update: (elapsedSeconds: number) => {
      windUniforms.uWindTime.value = elapsedSeconds;
    },
    setPreset: (presetKey: TerrainPresetKey) => {
      applyPresetColors(presetKey);
    },
    dispose: () => {
      geometry.dispose();
      material.dispose();
    },
  };
}

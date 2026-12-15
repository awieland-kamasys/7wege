import * as THREE from 'three';
import {
  createGrassTexture,
  createPathTexture,
  createSnowTexture,
  createVeinedLavaRockTexture,
} from './GroundTextures';
import { createTerrainSplatMap } from './TerrainSplatMap';
import {
  DEFAULT_TERRAIN_PRESET,
  TerrainPresetKey,
} from './TerrainPresets';

export interface TerrainMaterialController {
  material: THREE.MeshStandardMaterial;
  setLavaPulse: (pulse: number) => void;
  setPreset: (presetKey: TerrainPresetKey) => void;
  getCurrentPreset: () => TerrainPresetKey;
  setSimpleMode: (simple: boolean) => void;
  isSimpleMode: () => boolean;
}

/**
 * Erzeugt das Splatmap-Terrain-Material:
 * - Gestochen scharfe gekachelte Waldwiese (55x Wiederholung) mit wählbarem Preset
 * - Gestochen scharfe gekachelte Kiesel-/Waldwege (38x Wiederholung) mit wählbarem Preset
 * - Gekachelter, tiefschwarzer Basalt- & Obsidianboden mit glühenden roten Magma-Adern am Lavasee (16x Wiederholung)
 * - 2048x2048 Splatmap für nahtlose, organische Übergänge ohne Unschärfe und ohne Kringel vor der Hütte
 * - Physikalisch korrekte sRGB-zu-Linear-Farbkorrektur gegen blasse oder verwaschene Farben
 */
export function createTerrainMaterial(
  initialPreset: TerrainPresetKey = DEFAULT_TERRAIN_PRESET,
  textureAnisotropy = 4
): TerrainMaterialController {
  let currentPreset = initialPreset;
  const aniso = Math.max(1, Math.min(8, Math.floor(textureAnisotropy)));

  const configureTex = (tex: THREE.CanvasTexture | null, repeat?: number): void => {
    if (!tex) return;
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.anisotropy = aniso;
    if (repeat !== undefined) {
      tex.repeat.set(repeat, repeat);
    }
  };

  let grassTex = createGrassTexture(currentPreset);
  configureTex(grassTex.map);
  // Wichtig: grassTex.map bleibt auf repeat (1, 1), damit vMapUv 0..1 für die Splatmap bleibt;
  // die separate bumpMap nutzt dank Three.js bumpMapTransform ihre eigene 50x50-Kachelung!
  configureTex(grassTex.bumpMap, 50);

  let pathTex = createPathTexture(currentPreset);
  configureTex(pathTex.map);
  configureTex(pathTex.bumpMap, 38);

  const lavaTex = createVeinedLavaRockTexture();
  configureTex(lavaTex.map);
  configureTex(lavaTex.emissiveMap);
  configureTex(lavaTex.bumpMap, 16);

  const snowTex = createSnowTexture();
  configureTex(snowTex.map);
  configureTex(snowTex.bumpMap, 46);

  const splatMap = createTerrainSplatMap();
  if (splatMap) {
    splatMap.anisotropy = Math.min(4, aniso);
  }

  let simpleMode = false;

  const uniforms: { [uniform: string]: THREE.IUniform } = {
    uSplatMap: { value: splatMap },
    uGrassMap: { value: grassTex.map },
    uPathMap: { value: pathTex.map },
    uLavaMap: { value: lavaTex.map },
    uLavaEmissive: { value: lavaTex.emissiveMap },
    uLavaPulse: { value: 1.0 },
    uSnowMap: { value: snowTex.map },
    uSimpleMode: { value: 0.0 },
  };

  // Sicheres Basis-Material: Als Basistextur nutzen wir die gekachelte Gras-Textur.
  // Sollte ein mobiler WebGL-Treiber den erweiterten Splatmap-Shader verwerfen,
  // rendert der Standard-Shader sanftes Gras statt greller roter/grüner/blauer Maskenfarben!
  const material = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    map: grassTex.map ?? undefined,
    emissiveMap: lavaTex.emissiveMap ?? undefined,
    emissive: new THREE.Color(0x000000),
    emissiveIntensity: 1.0,
    bumpMap: grassTex.bumpMap ?? undefined,
    bumpScale: 0.015,
    roughness: 0.96,
    metalness: 0.0,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, uniforms);

    // Uniform-Deklarationen hinter <common> einfügen.
    // NIEMALS an den Anfang prependen, da OpenGL ES 3.0 / WebGL 2 "#version 300 es"
    // als allererste Zeile vorschreibt (führt auf Samsung Galaxy S10 / Mali-GPUs sonst zum Shader-Absturz).
    const uniformsDecl = `
      uniform sampler2D uSplatMap;
      uniform sampler2D uGrassMap;
      uniform sampler2D uPathMap;
      uniform sampler2D uLavaMap;
      uniform sampler2D uLavaEmissive;
      uniform float uLavaPulse;
      uniform sampler2D uSnowMap;
      uniform float uSimpleMode;

      // Schnelle, mobile-freundliche sRGB-zu-Linear-Approximation ohne teures pow()
      vec3 terrainSrgbToLinear(vec3 c) {
        return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522278);
      }
    `;

    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <common>',
      `#include <common>\n${uniformsDecl}`
    );

    // Farb-Chunk überschreiben: Splatmap-basiertes Mischen von gekachelten Texturen
    // Wichtig für mobile ARM Mali-GPUs (Galaxy S10):
    // Alle Textur-Samplings müssen im einheitlichen Kontrollfluss (außerhalb dynamischer if/else-Blöcke)
    // liegen, damit implizite Mipmap-Ableitungen (dFdx/dFdy) stabil berechnet werden und keine fehlerhaften LOD-Stufen entstehen.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <map_fragment>',
      `
      vec4 terrainSplat = vec4(0.0);
      #ifdef USE_MAP
        vec4 colGrass = texture2D( uGrassMap, vMapUv * 55.0 );
        terrainSplat = texture2D( uSplatMap, vMapUv );
        vec4 colPath = texture2D( uPathMap, vMapUv * 38.0 );
        vec4 colLava = texture2D( uLavaMap, vMapUv * 16.0 );
        vec4 colSnow = texture2D( uSnowMap, vMapUv * 46.0 );

        vec3 grassLinear = terrainSrgbToLinear(colGrass.rgb);
        vec3 pathLinear = terrainSrgbToLinear(colPath.rgb);
        vec3 lavaLinear = terrainSrgbToLinear(colLava.rgb);
        vec3 snowLinear = terrainSrgbToLinear(colSnow.rgb);

        // Organische Makro-Farb- und Lichtvariation über weite Wiesenflächen (bricht Kachelmuster auf)
        float macroA = sin(vMapUv.x * 47.0 + sin(vMapUv.y * 31.0)) * 0.5 + 0.5;
        float macroB = cos(vMapUv.y * 59.0 - cos(vMapUv.x * 37.0)) * 0.5 + 0.5;
        float macroMix = macroA * 0.55 + macroB * 0.45;
        vec3 warmMeadowTint = mix(vec3(0.92, 0.93, 0.88), vec3(1.12, 1.05, 0.90), macroMix);
        grassLinear *= warmMeadowTint;

        // 1. Wiese zu Weg mit natürlichem Auslauf
        vec3 terrainDiff = mix(grassLinear, pathLinear, terrainSplat.r);

        // 2. Zu tiefschwarzem Obsidianboden um den Lavasee
        terrainDiff = mix(terrainDiff, lavaLinear * 0.85, terrainSplat.g);

        // 3. Zu alpiner Schneezone an der Bergmine (Blau-Kanal, fließender aber klarer Übergang)
        float snowMask = smoothstep(0.12, 0.72, terrainSplat.b);
        vec3 snowySurface = mix(snowLinear, snowLinear * vec3(0.92, 0.94, 0.97), terrainSplat.r * 0.35);
        terrainDiff = mix(terrainDiff, snowySurface, snowMask);

        // Bei aktivem uSimpleMode stufenlos zur reinen Wiese überblenden
        vec3 finalTerrain = mix(terrainDiff, grassLinear, clamp(uSimpleMode, 0.0, 1.0));
        diffuseColor.rgb *= finalTerrain;
      #endif
      `
    );

    // Emissive-Chunk überschreiben: nutzt das bereits gelesene terrainSplat (spart 1 Textur-Lookup pro Pixel!)
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <emissivemap_fragment>',
      `
      #ifdef USE_EMISSIVEMAP
        vec4 lavaEmiss = texture2D( uLavaEmissive, vMapUv * 18.0 );

        // Intensives, dynamisch pulsierendes dunkelrotes Glutlicht im Basaltkessel (im SimpleMode ausgeblendet)
        totalEmissiveRadiance = lavaEmiss.rgb * terrainSplat.g * (uLavaPulse * 2.4) * (1.0 - clamp(uSimpleMode, 0.0, 1.0));
      #endif
      `
    );
  };

  const setLavaPulse = (pulse: number) => {
    uniforms.uLavaPulse.value = pulse;
  };

  const setPreset = (presetKey: TerrainPresetKey) => {
    currentPreset = presetKey;
    const prevGrass = grassTex;
    const prevPath = pathTex;

    const nextGrass = createGrassTexture(presetKey);
    const nextPath = createPathTexture(presetKey);

    configureTex(nextGrass.map);
    configureTex(nextGrass.bumpMap, 50);
    configureTex(nextPath.map);
    configureTex(nextPath.bumpMap, 38);

    if (nextGrass.map) {
      uniforms.uGrassMap.value = nextGrass.map;
      material.map = nextGrass.map;
    }
    if (nextGrass.bumpMap) {
      material.bumpMap = nextGrass.bumpMap;
    }

    if (nextPath.map) {
      uniforms.uPathMap.value = nextPath.map;
    }

    grassTex = nextGrass;
    pathTex = nextPath;

    // Alte geklonte Preset-Texturen aus dem GPU-VRAM freigeben
    prevGrass.map?.dispose();
    prevGrass.bumpMap?.dispose();
    prevPath.map?.dispose();
    prevPath.bumpMap?.dispose();

    material.needsUpdate = true;
  };

  const setSimpleMode = (simple: boolean) => {
    simpleMode = simple;
    uniforms.uSimpleMode.value = simple ? 1.0 : 0.0;
  };

  const isSimpleMode = () => simpleMode;

  const getCurrentPreset = () => currentPreset;

  return { material, setLavaPulse, setPreset, getCurrentPreset, setSimpleMode, isSimpleMode };
}

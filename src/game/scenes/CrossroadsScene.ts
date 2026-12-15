import * as THREE from 'three';
import * as BufferGeometryUtils from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {
  CAVE_ENTRANCE_POS,
  DEVIL_NPC_POS,
  GIANT_NPC_POS,
  GREY_MAN_NPC_POS,
  HELL_CHASM_POS,
  HUNTING_LODGE_POS,
  LUMBER_CAMP_POS,
  NIXIE_NPC_POS,
  PATH_1_END_CLEARING,
  PATH_1_WAYPOINTS,
  PATH_2_END_CLEARING,
  PATH_2_WAYPOINTS,
  PATH_3_END_CLEARING,
  PATH_3_WAYPOINTS,
  PATH_4_END_CLEARING,
  PATH_4_WAYPOINTS,
  PATH_5_END_CLEARING,
  PATH_5_FIRE_POS,
  PATH_5_WAYPOINTS,
  PATH_6_END_CLEARING,
  PATH_6_WAYPOINTS,
  PATH_7_END_CLEARING,
  PATH_7_GATE_BLOCK_POS,
  PATH_7_WAYPOINTS,
  PathPoint2D,
  POND_CENTER_POS,
  SEVEN_PATHS,
  START_PLAYER_POS,
  WEIR_BRIDGE_POS,
  WILD_HUNTER_NPC_POS,
  WOOD_WOMAN_LODGE_NPC_POS,
  WOOD_WOMAN_NPC_POS,
  CLOSED_GATE_POS,
  CREATURE_NPC_POS,
  WORLD_TREE_POS,
  GIANT_WORLD_TREE_POS,
  GIANT_RIGHT_WORLD_TREE_POS,
  HOLLOW_TREE_POS,
} from '../data/paths';
import { createClosedGate, ClosedGateEntity } from '../entities/ClosedGate';
import { createCreatureNpc, CreatureNpcEntity } from '../entities/CreatureNpc';
import { createWorldTree, WorldTreeEntity } from '../entities/WorldTree';
import { createDevilNpc, DevilNpcEntity } from '../entities/DevilNpc';
import { createGiantNpc, GiantNpcEntity } from '../entities/GiantNpc';
import { createGreyManNpc, GreyManNpcEntity } from '../entities/GreyManNpc';
import { createGuideNpc, GuideNpcEntity } from '../entities/GuideNpc';
import { createPlayerCharacter, PlayerCharacterEntity } from '../entities/PlayerCharacter';
import { createHellChasm, HellChasmEntity } from '../entities/HellChasm';
import { createHuntingLodge, HuntingLodgeEntity } from '../entities/HuntingLodge';
import { createLogCabin } from '../entities/LogCabin';
import { createLumberjackCamp, LumberjackCampEntity } from '../entities/LumberjackCamp';
import { createMountainCave, MountainCaveEntity } from '../entities/MountainCave';
import { createNixieNpc, NixieNpcEntity } from '../entities/NixieNpc';
import { createNixiePond, NixiePondEntity } from '../entities/NixiePond';
import { createSignpost, SignpostEntity } from '../entities/Signpost';
import { createInfoBoard, InfoBoardEntity } from '../entities/InfoBoard';
import { createTreasureChest, TreasureChestEntity } from '../entities/TreasureChest';
import { createWeirBridgeScene, WeirBridgeEntity } from '../entities/WeirBridgeScene';
import { createWildHunterNpc, WildHunterNpcEntity } from '../entities/WildHunterNpc';
import { createPathBoulder, PathBoulderEntity } from '../entities/PathBoulder';
import { createPathPuddle, PathPuddleEntity } from '../entities/PathPuddle';
import { createPathStream, PathStreamEntity } from '../entities/PathStream';
import { createPathLog, PathLogEntity } from '../entities/PathLog';
import { createPathFire, PathFireEntity } from '../entities/PathFire';
import { createPathHerbs, PathHerbsEntity } from '../entities/PathHerbs';
import { createPath7GateBlock, Path7GateBlockEntity } from '../entities/Path7GateBlock';
import {
  createBarkTexture,
  createFrostyBarkTexture,
  createPineFoliageTexture,
  createSnowyPineFoliageTexture,
  createStoneTexture,
  createVeinedLavaRockTexture,
} from '../textures/GroundTextures';
import { createTerrainMaterial, TerrainMaterialController } from '../textures/TerrainMaterial';
import { TerrainPresetKey } from '../textures/TerrainPresets';
import { createWoodWomanNpc, WoodWomanNpcEntity } from '../entities/WoodWomanNpc';
import { createMushroomCreatures, MushroomCreaturesEntity } from '../entities/MushroomCreatureNpc';
import { buildMergedTreeStumps, TreeStumpInstance } from '../entities/TreeStump';
import { buildMergedMushroomClusters, MushroomClusterOptions, MushroomType } from '../entities/MushroomCluster';
import { buildMergedBirdhouses, BirdhouseInstance } from '../entities/Birdhouse';
import { buildMergedFlowerClusters, FlowerClusterOptions, FlowerType } from '../entities/ForestFlowers';
import { buildMergedForestBushes, ForestBushInstance, BushType, BushFlowerColor } from '../entities/ForestBush';
import { buildInstancedMeadowGrass, MeadowGrassEntity, MeadowGrassSpot } from '../entities/MeadowGrass';
import { Vector2D } from '../systems/CrossroadsState';
import { disposeObject3D } from '../utils/threeUtils';
import { getTerrainHeight } from '../utils/terrainHeight';
import { PointLightPool } from '../utils/pointLightPool';
import { setGltfTextureAnisotropy } from '../utils/gltfCache';
import { createForestEnvironmentMap } from '../utils/proceduralEnvironment';
import { computeTerrainNormal, getRoundContactShadowTexture } from '../utils/contactShadow';

export type ScenePickResult =
  | { kind: 'npc'; point: Vector2D }
  | { kind: 'grey_man'; point: Vector2D }
  | { kind: 'nixie'; point: Vector2D }
  | { kind: 'giant'; point: Vector2D }
  | { kind: 'wood_woman'; point: Vector2D }
  | { kind: 'devil'; point: Vector2D }
  | { kind: 'wild_hunter'; point: Vector2D }
  | { kind: 'wood_woman_lodge'; point: Vector2D }
  | { kind: 'gate'; point: Vector2D }
  | { kind: 'boulder'; point: Vector2D }
  | { kind: 'puddle'; point: Vector2D }
  | { kind: 'stream'; point: Vector2D }
  | { kind: 'log'; point: Vector2D }
  | { kind: 'fire'; point: Vector2D }
  | { kind: 'herbs'; point: Vector2D }
  | { kind: 'gemstone'; pathId: number; point: Vector2D }
  | { kind: 'cave'; point: Vector2D }
  | { kind: 'pond'; point: Vector2D }
  | { kind: 'weir'; point: Vector2D }
  | { kind: 'lumber_camp'; point: Vector2D }
  | { kind: 'hell_chasm'; point: Vector2D }
  | { kind: 'hunting_lodge'; point: Vector2D }
  | { kind: 'herb_garden'; point: Vector2D }
  | { kind: 'chest'; point: Vector2D }
  | { kind: 'sign'; pathId: number; point: Vector2D }
  | { kind: 'path'; pathId: number; point: Vector2D }
  | { kind: 'hut'; point: Vector2D }
  | { kind: 'signpost'; point: Vector2D }
  | { kind: 'signpost_cap'; point: Vector2D }
  | { kind: 'signpost_base'; point: Vector2D }
  | { kind: 'creature'; point: Vector2D }
  | { kind: 'mushroom_creature'; pathId: number; point: Vector2D }
  | { kind: 'world_tree'; point: Vector2D }
  | { kind: 'path7_gate_block'; point: Vector2D }
  | { kind: 'ground'; point: Vector2D };

interface ForestTreeInstance {
  x: number;
  z: number;
  scale: number;
  useDarkCrown: boolean;
  isBurned: boolean;
  isSnowy?: boolean;
  birdhouseAngle?: number;
}



/**
 * Three.js-Szene der Waldkreuzung mit 7 Wegen,
 * - Weg 1: Bergmassiv mit Höhleneingang & Graumännchen
 * - Weg 2: Waldteich mit Stein, Nixe & verfluchtem Schatz
 * - Weg 3: Brücke über Bach mit geschlossenem Wehr, kleinem Stausee & Riese
 * - Weg 4: Holzfällerlager auf einer Waldlichtung & Holzweibchen
 * - Weg 5: Feuriger Höllenschlund & Der Teufel
 * - Zentrale Lichtung: Schutzhütte, Schatztruhe, Wegweiser und Waldhüter Arvid
 */
export class CrossroadsScene {
  public readonly scene: THREE.Scene;
  public readonly camera: THREE.PerspectiveCamera;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly canvas: HTMLCanvasElement;
  private isContextLost = false;
  private overridePixelRatio: number | null = null;
  private shadowsEnabled = true;
  private readonly onContextLostHandler: (event: Event) => void;
  private readonly onContextRestoredHandler: () => void;
  private readonly playerCharacter: PlayerCharacterEntity;
  private readonly targetMarker: THREE.Mesh;
  private readonly signpost: SignpostEntity;
  private readonly guideNpc: GuideNpcEntity;
  private readonly mountainCave: MountainCaveEntity;
  private readonly greyManNpc: GreyManNpcEntity;
  private readonly nixiePond: NixiePondEntity;
  private readonly nixieNpc: NixieNpcEntity;
  private readonly weirBridge: WeirBridgeEntity;
  private readonly giantNpc: GiantNpcEntity;
  private readonly lumberCamp: LumberjackCampEntity;
  private readonly woodWomanNpc: WoodWomanNpcEntity;
  private readonly hellChasm: HellChasmEntity;
  private readonly devilNpc: DevilNpcEntity;
  private readonly huntingLodge: HuntingLodgeEntity;
  private readonly wildHunterNpc: WildHunterNpcEntity;
  private readonly woodWomanLodgeNpc: WoodWomanNpcEntity;
  private readonly closedGate: ClosedGateEntity;
  private readonly creatureNpc: CreatureNpcEntity;
  private readonly mushroomCreatures: MushroomCreaturesEntity;
  private readonly worldTree: WorldTreeEntity;
  private readonly giantWorldTree: WorldTreeEntity;
  private readonly giantRightWorldTree: WorldTreeEntity;
  private readonly hollowTree: WorldTreeEntity;
  private readonly path1Boulder: PathBoulderEntity;
  private readonly path2Puddle: PathPuddleEntity;
  private readonly path3Stream: PathStreamEntity;
  private readonly path4Log: PathLogEntity;
  private readonly path5Fire: PathFireEntity;
  private readonly path6Herbs: PathHerbsEntity;
  private readonly path7GateBlock: Path7GateBlockEntity;
  private readonly treasureChest: TreasureChestEntity;
  private readonly infoBoard: InfoBoardEntity;
  private snowfallPoints: THREE.Points | null = null;
  private snowfallFlakes: Array<{
    topY: number;
    speedY: number;
    swaySpeed: number;
    phase: number;
  }> = [];
  private readonly pathGemstones = new Map<
    number,
    {
      mesh: THREE.Mesh;
      material: THREE.MeshPhysicalMaterial;
      light: THREE.PointLight;
      baseColor: number;
    }
  >();
  private readonly pickableObjects: THREE.Object3D[] = [];
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();

  private cameraOrbitAngle = Math.atan2(START_PLAYER_POS.x, START_PLAYER_POS.z);
  private cameraPitch = 0.34;
  private cameraDistance = 4.8;
  private hoveredPathId: number | null = null;
  private isNpcHovered = false;
  private isGreyManHovered = false;
  private isNixieHovered = false;
  private isGiantHovered = false;
  private isWoodWomanHovered = false;
  private isDevilHovered = false;
  private isWildHunterHovered = false;
  private isWoodWomanLodgeHovered = false;
  private isGateHovered = false;
  private isPath7GateBlockHovered = false;
  private isCreatureHovered = false;
  private isBoulderHovered = false;
  private isPuddleHovered = false;
  private isStreamHovered = false;
  private isLogHovered = false;
  private isFireHovered = false;
  private isHerbsHovered = false;
  private isChestHovered = false;
  private readonly gemstonePulseTimers = new Map<number, number>();
  private lastPlayerPos: Vector2D = { ...START_PLAYER_POS };
  private elapsedSeconds = 0;
  private terrainMatController: TerrainMaterialController | null = null;
  private meadowGrass: MeadowGrassEntity | null = null;
  private isMobileDevice = false;
  private optimalTextureAnisotropy = 4;
  private forestEnvMap: THREE.Texture | null = null;
  private sunLight!: THREE.DirectionalLight;
  private shadowExtent = 18;
  private shadowMapSize = 1024;
  private readonly sunDirectionOffset = new THREE.Vector3(16, 36, 14);
  private readonly tempShadowFocus = new THREE.Vector3();
  private readonly pointLightPool: PointLightPool;

  // Nebelfarben: Warmer, sanfter Morgendunst auf der Lichtung und finster-dunkelroter Nebel im Höllenschlund
  private readonly defaultFogColor = new THREE.Color(0xdfe2d8);
  private readonly hellFogColor = new THREE.Color(0x160708);
  private readonly currentFogColor = new THREE.Color(0xdfe2d8);

  // Wiederverwendbare Hilfsobjekte zur Vermeidung von Garbage-Collection-Rucklern im Render-Loop
  private readonly tempTargetFogColor = new THREE.Color();
  private readonly tempTargetCamPos = new THREE.Vector3();
  private readonly currentLookTarget = new THREE.Vector3();
  private isLookTargetInit = false;
  private cachedCanvasRect: DOMRect | null = null;
  private readonly treeInstances: ForestTreeInstance[] = [];

  // Schauplatz-Streaming / On-Demand Asset-Laden
  private readonly loadedPaths = new Set<number>();
  private backgroundStreamTimer: number | null = null;

  // Live-Performancemessung
  private currentFps = 60;
  private frameCount = 0;
  private fpsTimer = 0;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    this.scene = new THREE.Scene();
    // Dichter Waldnebel: im Nahbereich um die Spielfigur klar (0-10m), ab 10m einsetzend, ab 25m im dichten Nebel verborgen
    this.scene.background = this.currentFogColor;
    this.scene.fog = new THREE.Fog(this.defaultFogColor.getHex(), 10.0, 25.0);

    // Far-Plane auf 75m gesetzt: erlaubt am weiten Lavasee freie Sicht über den gesamten Krater,
    // während im Wald der dichte 25m-Nebel für automatische Verdeckung sorgt.
    this.camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      75.0
    );

    this.renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      powerPreference: 'high-performance',
      precision: 'highp', // Erzwingt volle FP32-Präzision auf ARM Mali GPUs (verhindert PBR-Fehlfarben / NaN-Glitches auf Android)
    });
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(this.getOptimalPixelRatio());
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    // Filmic Tone Mapping & sRGB-Ausgabe für natürliche Wald- & Hautfarben ohne Ausbrennen bei Lava/Schnee
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;

    // Anisotrope Texturfilterung für gestochen scharfe Wege, Wiesen und 3D-Modelle auf flachen Blickwinkeln
    this.isMobileDevice =
      /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
    const maxAniso = this.renderer.capabilities.getMaxAnisotropy();
    this.optimalTextureAnisotropy = Math.min(this.isMobileDevice ? 4 : 8, Math.max(1, maxAniso));
    setGltfTextureAnisotropy(this.optimalTextureAnisotropy);
    this.shadowMapSize = this.isMobileDevice ? 1024 : 2048;

    // Prozedurale Wald-Umgebungsmap (PMREM / IBL, 0 KB Download) für edle Metall- & Kristallreflexe
    this.forestEnvMap = createForestEnvironmentMap(this.renderer);
    if (this.forestEnvMap) {
      this.scene.environment = this.forestEnvMap;
      this.scene.environmentIntensity = 0.34;
    }

    // Zentraler fester Pool aus 6 Punktlichtern (verhindert 20+ aktive Shader-Lichter & Shader-Recompiles)
    this.pointLightPool = new PointLightPool(this.scene, 6);

    // Resilienz gegen WebGL-Kontextverlust (verhindert Totalabsturz auf mobilen Browsern wie iOS Safari)
    this.onContextLostHandler = (event: Event) => {
      event.preventDefault();
      this.isContextLost = true;
      console.warn('[WebGL] WebGL-Kontext verloren! Pausiere Render-Loop...');
    };
    this.onContextRestoredHandler = () => {
      console.info('[WebGL] WebGL-Kontext wiederhergestellt!');
      this.isContextLost = false;
      this.renderer.setSize(window.innerWidth, window.innerHeight);
      this.renderer.setPixelRatio(this.getOptimalPixelRatio());
    };
    this.canvas.addEventListener('webglcontextlost', this.onContextLostHandler);
    this.canvas.addEventListener('webglcontextrestored', this.onContextRestoredHandler);

    this.setupLights();
    this.buildTerrainAndPaths();

    // Schutzhütte direkt in die Mitte der Kreuzung stellen (offene Vorderseite nach +Z, Low-Poly-Hitbox)
    const cabin = createLogCabin();
    cabin.position.set(0, 0, 0);
    this.registerPickableMeshes(cabin);
    this.scene.add(cabin);

    // Schatztruhe vor der Schutzhütte platzieren (gemerged + 1 Box-Hitbox)
    this.treasureChest = createTreasureChest();
    this.treasureChest.group.position.set(0.85, 0, 2.0);
    this.treasureChest.group.rotation.y = -0.15;
    this.registerPickableMeshes(this.treasureChest.group);
    this.scene.add(this.treasureChest.group);

    // Wegweiser rechts vor der Schutzhütte platzieren
    this.signpost = createSignpost();
    this.signpost.group.position.set(2.3, 0, 2.4);
    this.registerPickableMeshes(this.signpost.group);
    this.scene.add(this.signpost.group);

    // Leere grüne Infotafel im Sachsenforst-Stil links neben der Schutzhütte (für spätere Prüfungs-Medaillen)
    this.infoBoard = createInfoBoard();
    this.infoBoard.group.position.set(-3.75, 0, 0.25);
    this.infoBoard.group.rotation.y = 0.35;
    this.scene.add(this.infoBoard.group);

    // Hinweisgeber-NPC (Waldhüter Arvid) direkt links vor der Schutzhütte platzieren (Low-Poly-Hitbox)
    this.guideNpc = createGuideNpc();
    this.guideNpc.group.position.set(-1.85, 0, 2.05);
    this.registerPickableMeshes(this.guideNpc.group);
    this.scene.add(this.guideNpc.group);


    // Bergmassiv mit Minenstollen am Ende des 1. Weges (Lazy On-Demand Streaming)
    this.mountainCave = createMountainCave((mesh) => {
      this.pickableObjects.push(mesh);
    }, { lazy: true });
    this.mountainCave.position.set(
      CAVE_ENTRANCE_POS.x,
      getTerrainHeight(CAVE_ENTRANCE_POS.x, CAVE_ENTRANCE_POS.z),
      CAVE_ENTRANCE_POS.z
    );
    this.mountainCave.rotation.y = CAVE_ENTRANCE_POS.rotationY;
    this.registerPickableMeshes(this.mountainCave);
    this.scene.add(this.mountainCave);

    // Das Graumännchen (NPC) direkt vor dem Höhleneingang am Ende des 1. Weges (Lazy Streaming, Hitbox)
    this.greyManNpc = createGreyManNpc({ lazy: true });
    this.greyManNpc.group.position.set(
      GREY_MAN_NPC_POS.x,
      getTerrainHeight(GREY_MAN_NPC_POS.x, GREY_MAN_NPC_POS.z),
      GREY_MAN_NPC_POS.z
    );
    this.registerPickableMeshes(this.greyManNpc.group);
    this.scene.add(this.greyManNpc.group);

    // Waldteich mit Nixenstein und verfluchtem Schatz am Ende des 2. Weges (Lazy Streaming)
    this.nixiePond = createNixiePond(undefined, { lazy: true });
    this.nixiePond.group.position.set(
      POND_CENTER_POS.x,
      getTerrainHeight(POND_CENTER_POS.x, POND_CENTER_POS.z),
      POND_CENTER_POS.z
    );
    this.registerPickableMeshes(this.nixiePond.group);
    this.scene.add(this.nixiePond.group);

    // Die Nixe / Meerjungfrau (NPC) im Waldteich am Ende des 2. Weges (Lazy Streaming, Hitbox)
    this.nixieNpc = createNixieNpc(undefined, { lazy: true });
    this.nixieNpc.group.position.set(
      NIXIE_NPC_POS.x,
      getTerrainHeight(NIXIE_NPC_POS.x, NIXIE_NPC_POS.z),
      NIXIE_NPC_POS.z
    );
    this.registerPickableMeshes(this.nixieNpc.group);
    this.scene.add(this.nixieNpc.group);

    // Brücke mit geschlossenem Wehr, kleinem Stausee und Bachlauf auf dem 3. Weg (Lazy Streaming)
    this.weirBridge = createWeirBridgeScene((mesh) => {
      this.pickableObjects.push(mesh);
    }, { lazy: true });
    this.weirBridge.group.position.set(
      WEIR_BRIDGE_POS.x,
      -1.50,
      WEIR_BRIDGE_POS.z
    );
    this.weirBridge.group.rotation.y = WEIR_BRIDGE_POS.rotationY;
    this.registerPickableMeshes(this.weirBridge.group);
    this.scene.add(this.weirBridge.group);

    // Der Riese (NPC) am Ufer hinter der Wehrbrücke am Ende des 3. Weges (Lazy Streaming, Hitbox)
    this.giantNpc = createGiantNpc(undefined, { lazy: true });
    this.giantNpc.group.position.set(
      GIANT_NPC_POS.x,
      getTerrainHeight(GIANT_NPC_POS.x, GIANT_NPC_POS.z),
      GIANT_NPC_POS.z
    );
    this.registerPickableMeshes(this.giantNpc.group);
    this.scene.add(this.giantNpc.group);

    // Stilisierter Höhlenbaum (stylized tree 3d model.glb) am Ende der tiefen Bachrinne (Lazy Streaming, Hitbox)
    this.worldTree = createWorldTree({
      modelUrl: '/assets/models/stylized tree 3d model.glb',
      scale: 23.4,
      rotationY: 2.24,
      sinkDepth: 0.85,
      hasMound: false,
      hasAura: true,
      lazy: true,
    });
    this.worldTree.group.position.set(
      WORLD_TREE_POS.x,
      getTerrainHeight(WORLD_TREE_POS.x, WORLD_TREE_POS.z),
      WORLD_TREE_POS.z
    );
    this.registerPickableMeshes(this.worldTree.group);
    this.scene.add(this.worldTree.group);

    // Zweiter uralter, riesiger Weltenbaum (fantasy tree 3d model.glb) direkt hinter dem Riesen (Lazy Streaming, Hitbox)
    this.giantWorldTree = createWorldTree({
      rotationY: 1.15,
      sinkDepth: 1.65,
      moundRadius: 4.8,
      moundTopRadius: 2.8,
      moundHeight: 0.75,
      moundOffsetY: -0.25,
      lazy: true,
    });
    this.giantWorldTree.group.position.set(
      GIANT_WORLD_TREE_POS.x,
      getTerrainHeight(GIANT_WORLD_TREE_POS.x, GIANT_WORLD_TREE_POS.z),
      GIANT_WORLD_TREE_POS.z
    );
    this.registerPickableMeshes(this.giantWorldTree.group);
    this.scene.add(this.giantWorldTree.group);

    // Dritter uralter, riesiger Weltenbaum (fantasy tree 3d model.glb) rechts neben dem Baum hinter dem Riesen (Lazy Streaming, Hitbox)
    this.giantRightWorldTree = createWorldTree({
      modelUrl: '/assets/models/fantasy tree 3d model.glb',
      scale: 24.0,
      rotationY: 2.45,
      sinkDepth: 1.65,
      moundRadius: 4.8,
      moundTopRadius: 2.8,
      moundHeight: 0.75,
      moundOffsetY: -0.25,
      hasAura: true,
      lazy: true,
    });
    this.giantRightWorldTree.group.position.set(
      GIANT_RIGHT_WORLD_TREE_POS.x,
      getTerrainHeight(GIANT_RIGHT_WORLD_TREE_POS.x, GIANT_RIGHT_WORLD_TREE_POS.z),
      GIANT_RIGHT_WORLD_TREE_POS.z
    );
    this.registerPickableMeshes(this.giantRightWorldTree.group);
    this.scene.add(this.giantRightWorldTree.group);

    // Magischer Baum (magical tree 3d model.glb) im Riesenteich rechts am Ende des Baches (Lazy Streaming, Hitbox)
    this.hollowTree = createWorldTree({
      modelUrl: '/assets/models/magical tree 3d model.glb',
      scale: 20.8,
      rotationY: 1.94,
      sinkDepth: 0.30,
      hasMound: false,
      hasAura: true,
      lazy: true,
    });
    this.hollowTree.group.position.set(
      HOLLOW_TREE_POS.x,
      getTerrainHeight(HOLLOW_TREE_POS.x, HOLLOW_TREE_POS.z),
      HOLLOW_TREE_POS.z
    );
    this.registerPickableMeshes(this.hollowTree.group);
    this.scene.add(this.hollowTree.group);

    // Lagerfeuerszene (Campfire Scene) auf der Waldlichtung am Ende des 4. Weges (Lazy Streaming, Hitbox)
    this.lumberCamp = createLumberjackCamp(undefined, { lazy: true });
    this.lumberCamp.group.position.set(
      LUMBER_CAMP_POS.x,
      0.80,
      LUMBER_CAMP_POS.z
    );
    this.lumberCamp.group.rotation.y = LUMBER_CAMP_POS.rotationY;
    this.registerPickableMeshes(this.lumberCamp.group);
    this.scene.add(this.lumberCamp.group);

    // Baumstümpfe rund um die Holzfällerinsel auf Weg 4 (Zeugnisse der Holzfällungen im Wald)
    const lumberStumpInstances: TreeStumpInstance[] = [
      // Nordost-Flanke (mit eingesteckter Holzfälleraxt)
      { x: 19.8, z: 41.6, scale: 1.15, height: 0.7, rotationY: 0.4, hasAxe: true, mossAmount: 0.7 },
      // Ost-Flanke
      { x: 21.4, z: 43.2, scale: 1.25, height: 0.45, rotationY: 1.1, mossAmount: 0.8 },
      // Ost-Südost (mit Baumpilzen)
      { x: 22.0, z: 45.6, scale: 1.05, height: 0.65, rotationY: 2.3, hasMushrooms: true, mossAmount: 0.5 },
      // Südost
      { x: 20.2, z: 47.8, scale: 0.95, height: 0.55, rotationY: 0.8, mossAmount: 0.6 },
      // Süd
      { x: 17.8, z: 49.2, scale: 1.1, height: 0.85, rotationY: 1.7, mossAmount: 0.4 },
      // Süd-Südwest
      { x: 15.2, z: 49.6, scale: 1.0, height: 0.6, rotationY: 2.8, mossAmount: 0.7 },
      // Südwest
      { x: 12.8, z: 48.0, scale: 1.2, height: 0.5, rotationY: 0.2, mossAmount: 0.9 },
      // West-Südwest
      { x: 11.4, z: 45.4, scale: 0.9, height: 0.58, rotationY: 1.4, mossAmount: 0.5 },
      // West (mit Baumpilzen)
      { x: 11.2, z: 42.8, scale: 1.15, height: 0.75, rotationY: 2.1, hasMushrooms: true, mossAmount: 0.6 },
      // Nordwest-Flanke
      { x: 12.6, z: 40.5, scale: 1.05, height: 0.62, rotationY: 0.9, mossAmount: 0.7 },
      // Nord-Nordwest am Lichtungsrand
      { x: 14.0, z: 39.4, scale: 0.85, height: 0.48, rotationY: 1.6, mossAmount: 0.6 },
      // Nord-Nordost am Lichtungsrand
      { x: 19.0, z: 39.5, scale: 1.1, height: 0.52, rotationY: 2.4, mossAmount: 0.5 },
      // Weiter östlich im lichten Gras
      { x: 23.2, z: 43.8, scale: 1.35, height: 0.68, rotationY: 0.6, mossAmount: 0.85 },
      // Weiter westlich im Moos
      { x: 10.0, z: 44.2, scale: 1.0, height: 0.55, rotationY: 1.9, mossAmount: 0.65 },
    ];
    const lumberStumpsGroup = buildMergedTreeStumps(lumberStumpInstances);
    this.scene.add(lumberStumpsGroup);

    // Das Holzweibchen (NPC) im Holzfällerlager am Ende des 4. Weges (Lazy Streaming, Hitbox)
    this.woodWomanNpc = createWoodWomanNpc(undefined, {
      interactableType: 'wood_woman',
      defaultFacingTarget: { x: 15.2, z: 35.0 },
      lazy: true,
    });
    this.woodWomanNpc.group.position.set(
      WOOD_WOMAN_NPC_POS.x,
      getTerrainHeight(WOOD_WOMAN_NPC_POS.x, WOOD_WOMAN_NPC_POS.z),
      WOOD_WOMAN_NPC_POS.z
    );
    this.registerPickableMeshes(this.woodWomanNpc.group);
    this.scene.add(this.woodWomanNpc.group);

    // Der feurige Höllenschlund am Ende des 5. Weges (3D-Lavakrater, Lazy Streaming)
    this.hellChasm = createHellChasm(
      (mesh) => {
        this.pickableObjects.push(mesh);
      },
      { lazy: true }
    );
    this.hellChasm.group.position.set(
      HELL_CHASM_POS.x,
      getTerrainHeight(HELL_CHASM_POS.x, HELL_CHASM_POS.z),
      HELL_CHASM_POS.z
    );
    this.registerPickableMeshes(this.hellChasm.group);
    this.scene.add(this.hellChasm.group);

    // Der Teufel / Dämonenkrieger (NPC) inmitten des Höllenschlundes (Lazy Streaming, Hitbox + Pool-Adoption für eyeLight)
    this.devilNpc = createDevilNpc(
      () => {
        this.pointLightPool.adoptFromSubtree(this.devilNpc.group);
      },
      { lazy: true }
    );
    this.devilNpc.group.position.set(
      DEVIL_NPC_POS.x,
      getTerrainHeight(DEVIL_NPC_POS.x, DEVIL_NPC_POS.z),
      DEVIL_NPC_POS.z
    );
    this.registerPickableMeshes(this.devilNpc.group);
    this.scene.add(this.devilNpc.group);

    // Mittelalterliche Burg mit Kräutergarten am Ende des 6. Weges (Lazy Streaming, Low-Poly-Hitboxen)
    this.huntingLodge = createHuntingLodge(undefined, { lazy: true });
    this.huntingLodge.group.position.set(
      HUNTING_LODGE_POS.x,
      getTerrainHeight(HUNTING_LODGE_POS.x, HUNTING_LODGE_POS.z),
      HUNTING_LODGE_POS.z
    );
    this.registerPickableMeshes(this.huntingLodge.group);
    this.scene.add(this.huntingLodge.group);

    // Der Wilde Jäger (NPC) an der Jagdhütte (Lazy Streaming, Hitbox)
    this.wildHunterNpc = createWildHunterNpc(undefined, { lazy: true });
    this.wildHunterNpc.group.position.set(
      WILD_HUNTER_NPC_POS.x,
      getTerrainHeight(WILD_HUNTER_NPC_POS.x, WILD_HUNTER_NPC_POS.z),
      WILD_HUNTER_NPC_POS.z
    );
    this.registerPickableMeshes(this.wildHunterNpc.group);
    this.scene.add(this.wildHunterNpc.group);

    // Holzweibchen (NPC) vor den Pflanzkübeln an der Jagdhütte (Lazy Streaming, Hitbox)
    this.woodWomanLodgeNpc = createWoodWomanNpc(undefined, {
      interactableType: 'wood_woman_lodge',
      defaultFacingTarget: WILD_HUNTER_NPC_POS,
      modelPath: '/assets/models/forest+creature+3d+model.glb',
      lazy: true,
    });
    this.woodWomanLodgeNpc.group.position.set(
      WOOD_WOMAN_LODGE_NPC_POS.x,
      getTerrainHeight(WOOD_WOMAN_LODGE_NPC_POS.x, WOOD_WOMAN_LODGE_NPC_POS.z),
      WOOD_WOMAN_LODGE_NPC_POS.z
    );
    this.registerPickableMeshes(this.woodWomanLodgeNpc.group);
    this.scene.add(this.woodWomanLodgeNpc.group);

    // Das geschlossene Tor mit flankierenden Steinmauern am Ende des 7. Weges (Lazy Streaming)
    this.closedGate = createClosedGate((mesh) => {
      this.pickableObjects.push(mesh);
    }, { lazy: true });
    this.closedGate.group.position.set(
      CLOSED_GATE_POS.x,
      getTerrainHeight(CLOSED_GATE_POS.x, CLOSED_GATE_POS.z),
      CLOSED_GATE_POS.z
    );
    this.closedGate.group.rotation.y = CLOSED_GATE_POS.rotationY;
    this.registerPickableMeshes(this.closedGate.group);
    this.scene.add(this.closedGate.group);

    // Fabelwesen Lupo (NPC) auf dem halben Weg vom Startpunkt zur Kreuzung (Weg 7, Hitbox)
    this.creatureNpc = createCreatureNpc(CREATURE_NPC_POS);
    this.registerPickableMeshes(this.creatureNpc.group);
    this.scene.add(this.creatureNpc.group);

    // Die 7 Hinweisgeber-Pilzwesen (mushroom+creature+3d+model.glb) auf den Pfaden 1 bis 7 (Hitboxen)
    this.mushroomCreatures = createMushroomCreatures();
    this.registerPickableMeshes(this.mushroomCreatures.group);
    this.scene.add(this.mushroomCreatures.group);

    // Magischer Felsbrocken, der Weg 1 (Silberstollen-Pfad) blockiert (Lazy Streaming)
    this.path1Boulder = createPathBoulder({ lazy: true });
    this.path1Boulder.group.position.y = getTerrainHeight(this.path1Boulder.group.position.x, this.path1Boulder.group.position.z) - 0.22;
    this.scene.add(this.path1Boulder.group);

    // Magischer Felsenteich, der Weg 2 (Nixenteich-Pfad) blockiert (Lazy Streaming)
    this.path2Puddle = createPathPuddle({ lazy: true });
    this.path2Puddle.group.position.y = getTerrainHeight(this.path2Puddle.group.position.x, this.path2Puddle.group.position.z) + 0.015;
    this.scene.add(this.path2Puddle.group);

    // Reißender Gebirgsbach, der Weg 3 (Quellenweg) blockiert (Lazy Streaming)
    this.path3Stream = createPathStream({ lazy: true });
    this.path3Stream.group.position.y = getTerrainHeight(this.path3Stream.group.position.x, this.path3Stream.group.position.z);
    this.scene.add(this.path3Stream.group);

    // Magischer Baumstamm, der Weg 4 (Holzfäller-Pfad) blockiert (Lazy Streaming)
    this.path4Log = createPathLog({ lazy: true });
    this.path4Log.group.position.y = getTerrainHeight(this.path4Log.group.position.x, this.path4Log.group.position.z) - 0.08;
    this.scene.add(this.path4Log.group);

    // Magisches Feuer, das Weg 5 (Höllenschlund-Pfad) blockiert (prozedural, 0 MB)
    this.path5Fire = createPathFire();
    this.path5Fire.group.position.y = getTerrainHeight(this.path5Fire.group.position.x, this.path5Fire.group.position.z);
    this.scene.add(this.path5Fire.group);

    // Hohe Kräuterpflanzen mit Geländer, die Weg 6 (Jägerpfad) blockieren (Lazy Streaming)
    this.path6Herbs = createPathHerbs({ lazy: true });
    this.path6Herbs.group.position.y = getTerrainHeight(this.path6Herbs.group.position.x, this.path6Herbs.group.position.z) - 0.08;
    this.scene.add(this.path6Herbs.group);

    // Anfangssperre auf Weg 7 im Rücken des Spielers zu Beginn (versperrt den Weg zum Tor vor dem Arvid-Gespräch)
    this.path7GateBlock = createPath7GateBlock();
    this.path7GateBlock.group.position.y = getTerrainHeight(this.path7GateBlock.group.position.x, this.path7GateBlock.group.position.z);
    this.scene.add(this.path7GateBlock.group);
    this.pickableObjects.push(...this.path7GateBlock.pickableMeshes);

    // Zu Spielbeginn sind das Steintor und der Torpilz unsichtbar, um jegliche Sichtbarkeit vor dem Arvid-Gespräch auszuschließen
    this.closedGate.group.visible = false;
    const gateMushroom = this.mushroomCreatures.group.getObjectByName('MushroomCreature_Path7');
    if (gateMushroom) {
      gateMushroom.visible = false;
    }

    // Bäume rund um die Lichtung, zwischen den 7 Wegen und entlang aller Kurven von Weg 1 bis 7
    this.buildForestRing();
    this.buildCurvedPath1Trees();
    this.buildCurvedPath2Trees();
    this.buildCurvedPath3Trees();
    this.buildCurvedPath4Trees();
    this.buildCurvedPath5Trees();
    this.buildCurvedPath6Trees();
    this.buildCurvedPath7Trees();
    this.buildInstancedForest();
    this.buildGrasslandWildflowers();
    this.buildMeadowGrass();
    this.buildForestMushrooms();
    this.buildHellChasmBackdropRocks();
    this.buildSnowfallSystem();
    this.buildNixiePondBushes();

    // Zielmarkierung für Maus-Bewegung (Click-to-Move)
    this.targetMarker = this.createTargetMarker();
    this.scene.add(this.targetMarker);

    // Spielfigur (animierter Wanderer / Entdecker) – Start auf Weg 7 mit Blick zur Kreuzung
    this.playerCharacter = createPlayerCharacter();
    const startY = getTerrainHeight(START_PLAYER_POS.x, START_PLAYER_POS.z);
    this.playerCharacter.group.position.set(START_PLAYER_POS.x, startY, START_PLAYER_POS.z);
    this.playerCharacter.group.rotation.y = Math.atan2(-START_PLAYER_POS.x, -START_PLAYER_POS.z);
    this.scene.add(this.playerCharacter.group);

    // Initiale Kamera-Ausrichtung hinter dem Spieler mit Blickrichtung zur Kreuzung (bodengeerdet)
    const targetY = startY + 1.25;
    const horizontalDist = Math.cos(this.cameraPitch) * this.cameraDistance;
    let initCamX = START_PLAYER_POS.x + Math.sin(this.cameraOrbitAngle) * horizontalDist;
    let initCamZ = START_PLAYER_POS.z + Math.cos(this.cameraOrbitAngle) * horizontalDist;
    if (this.path7GateBlock && !this.path7GateBlock.isRemoved() && !this.path7GateBlock.isDissolving()) {
      const clamped = this.clampCameraAgainstGateBlock(initCamX, initCamZ);
      initCamX = clamped.x;
      initCamZ = clamped.z;
    }
    const initCamGroundY = getTerrainHeight(initCamX, initCamZ);
    const camHeight = Math.max(
      initCamGroundY + 0.75,
      startY + 0.75,
      targetY + Math.sin(this.cameraPitch) * this.cameraDistance
    );
    this.camera.position.set(initCamX, camHeight, initCamZ);
    this.currentLookTarget.set(START_PLAYER_POS.x, targetY, START_PLAYER_POS.z);
    this.isLookTargetInit = true;
    this.camera.lookAt(this.currentLookTarget);

    // Alle in Entities & Kreuzung angelegten Punktlichter zentral in den festen 6-Slot-Pool übernehmen
    this.pointLightPool.adoptFromSubtree(this.scene);
    this.updateSunShadowFocus(START_PLAYER_POS.x, startY, START_PLAYER_POS.z);

    window.addEventListener('resize', this.onResize);
    this.startBackgroundAssetStreaming();
  }

  private setupLights(): void {
    // Warme, natürliche Wald-Halbkugelbeleuchtung (ausgewogen für sattere, echte Bodenschatten ohne Fake-Kleckse)
    const hemi = new THREE.HemisphereLight(0xeee9d8, 0x4f4632, 0.50);
    this.scene.add(hemi);

    const ambient = new THREE.AmbientLight(0xe5e0d4, 0.06);
    this.scene.add(ambient);

    // Spieler-gefolgte Hauptsonne mit engem 36x36m Shadow-Frustum und präzisen Bias-Werten direkt an Sohlen & Wänden
    const sunLight = new THREE.DirectionalLight(0xffe8c2, 1.34);
    sunLight.position.copy(this.sunDirectionOffset);
    sunLight.castShadow = true;
    sunLight.shadow.mapSize.width = this.shadowMapSize;
    sunLight.shadow.mapSize.height = this.shadowMapSize;
    sunLight.shadow.camera.near = 4;
    sunLight.shadow.camera.far = 92;
    sunLight.shadow.bias = -0.0002;
    sunLight.shadow.normalBias = 0.004;
    const d = this.shadowExtent;
    sunLight.shadow.camera.left = -d;
    sunLight.shadow.camera.right = d;
    sunLight.shadow.camera.top = d;
    sunLight.shadow.camera.bottom = -d;
    this.scene.add(sunLight);
    this.scene.add(sunLight.target);
    this.sunLight = sunLight;
  }

  /**
   * Zentriert die Shadow-Kamera mit Texel-Snapping rund um die Spielfigur.
   * Verhindert sowohl Schatten-Flimmern beim Laufen als auch das Abschneiden
   * von Schatten an fernen Schauplätzen (Mine, Burg, Tor).
   */
  private updateSunShadowFocus(playerX: number, playerY: number, playerZ: number): void {
    if (!this.sunLight) return;
    // Grobes Raster auf Vielfache der Texel-Weltgröße minimiert Schattenkanten-Schwimmen
    const snapStep = (this.shadowExtent * 2) / this.shadowMapSize * 4;
    const snappedX = Math.round(playerX / snapStep) * snapStep;
    const snappedZ = Math.round(playerZ / snapStep) * snapStep;
    const snappedY = Math.round(playerY / snapStep) * snapStep;

    this.tempShadowFocus.set(snappedX, snappedY, snappedZ);
    this.sunLight.target.position.copy(this.tempShadowFocus);
    this.sunLight.position.copy(this.tempShadowFocus).add(this.sunDirectionOffset);
    this.sunLight.target.updateMatrixWorld();
  }

  private buildTerrainAndPaths(): void {
    // 1. Splatmap-Terrain-System (gestochen scharfe gekachelte Waldwiese, Pfade & Obsidian-Lavaboden mit Anisotropie)
    this.terrainMatController = createTerrainMaterial(undefined, this.optimalTextureAnisotropy);

    // 2. Weitläufiges 3D-Gelände mit natürlicher Höhenmap und plastischem Relief
    const groundGeo = new THREE.PlaneGeometry(240, 240, 160, 160);
    groundGeo.rotateX(-Math.PI / 2);
    const posAttr = groundGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const vx = posAttr.getX(i);
      const vz = posAttr.getZ(i);
      const vy = getTerrainHeight(vx, vz);
      posAttr.setY(i, vy);
    }
    groundGeo.computeVertexNormals();

    const ground = new THREE.Mesh(groundGeo, this.terrainMatController.material);
    ground.receiveShadow = true;
    ground.userData = { interactableType: 'ground' };
    this.scene.add(ground);
    this.pickableObjects.push(ground);

    // 3. Sockel mit leuchtenden Edelsteinen an den Eingängen aller 7 Wege an der Kreuzung
    SEVEN_PATHS.forEach((pathData) => {
      const entrancePivot = new THREE.Group();
      entrancePivot.rotation.y = -pathData.angleRad;
      const gemGroup = this.createPathGemstone(pathData.id, pathData.colorHex);
      gemGroup.position.set(1.45, 0, -6.8);
      entrancePivot.add(gemGroup);
      this.scene.add(entrancePivot);
    });
  }

  private createPathGemstone(pathId: number, colorHex: number): THREE.Group {
    const group = new THREE.Group();

    // Kleiner steinerner Sockel unter dem Edelstein mit natürlicher Steintextur
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.36, 0.26, 8),
      this.getStonePedestalMaterial()
    );
    pedestal.position.y = 0.13;
    pedestal.castShadow = true;
    pedestal.receiveShadow = true;
    pedestal.userData = { interactableType: 'gemstone', pathId };
    group.add(pedestal);
    this.pickableObjects.push(pedestal);

    // Facettierter, opaker und spiegelnder Edelstein-Kristall mit brillanter Klarlack-Spiegelung
    const gemMat = new THREE.MeshPhysicalMaterial({
      color: colorHex,
      roughness: 0.12,
      metalness: 0.18,
      clearcoat: 1.0,
      clearcoatRoughness: 0.06,
      reflectivity: 0.95,
      transparent: false,
      opacity: 1.0,
      emissive: 0x000000,
      emissiveIntensity: 0,
      flatShading: true,
    });

    const gemMesh = new THREE.Mesh(new THREE.OctahedronGeometry(0.28, 0), gemMat);
    gemMesh.scale.set(1.0, 1.45, 1.0);
    gemMesh.position.y = 0.62;
    gemMesh.castShadow = true;
    gemMesh.userData = { interactableType: 'gemstone', pathId };
    group.add(gemMesh);
    this.pickableObjects.push(gemMesh);

    // Punktlicht für das Leuchten des aktiven Storyweg-Edelsteins
    const gemLight = new THREE.PointLight(colorHex, 0, 4.5);
    gemLight.position.set(0, 0.72, 0);
    group.add(gemLight);

    this.pathGemstones.set(pathId, {
      mesh: gemMesh,
      material: gemMat,
      light: gemLight,
      baseColor: colorHex,
    });

    return group;
  }

  /**
   * Ermittelt anhand der 3D-Koordinaten, ob ein Punkt auf einem der 7 Pfade oder dessen Endplatz liegt.
   */
  public getPathAtPosition(x: number, z: number, maxDist = 1.8): number | null {
    // Auf der zentralen Lichtung (Radius <= 6.8m) ist kein spezifischer Pfad aktiv
    if (Math.hypot(x, z) < 6.8) {
      return null;
    }

    const allPaths: Array<{
      id: number;
      waypoints: readonly PathPoint2D[];
      endClearing?: { x: number; z: number; radius: number };
    }> = [
      { id: 1, waypoints: PATH_1_WAYPOINTS, endClearing: PATH_1_END_CLEARING },
      { id: 2, waypoints: PATH_2_WAYPOINTS, endClearing: PATH_2_END_CLEARING },
      { id: 3, waypoints: PATH_3_WAYPOINTS, endClearing: PATH_3_END_CLEARING },
      { id: 4, waypoints: PATH_4_WAYPOINTS, endClearing: PATH_4_END_CLEARING },
      { id: 5, waypoints: PATH_5_WAYPOINTS, endClearing: PATH_5_END_CLEARING },
      { id: 6, waypoints: PATH_6_WAYPOINTS, endClearing: PATH_6_END_CLEARING },
      { id: 7, waypoints: PATH_7_WAYPOINTS, endClearing: PATH_7_END_CLEARING },
    ];

    for (const p of allPaths) {
      if (p.endClearing && Math.hypot(x - p.endClearing.x, z - p.endClearing.z) <= p.endClearing.radius) {
        return p.id;
      }
      for (let i = 0; i < p.waypoints.length - 1; i++) {
        const a = p.waypoints[i];
        const b = p.waypoints[i + 1];
        const abx = b.x - a.x;
        const abz = b.z - a.z;
        const lenSq = abx * abx + abz * abz;
        if (lenSq < 0.001) continue;

        const t = Math.max(0, Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / lenSq));
        const projX = a.x + t * abx;
        const projZ = a.z + t * abz;
        if (Math.hypot(x - projX, z - projZ) <= maxDist) {
          return p.id;
        }
      }
    }

    return null;
  }

  private defaultTrunkMat: THREE.MeshStandardMaterial | null = null;
  private burnedTrunkMat: THREE.MeshStandardMaterial | null = null;
  private snowyTrunkMat: THREE.MeshStandardMaterial | null = null;

  /**
   * Liefert das detailreich texturierte Rindenmaterial für Baumstämme (mit vertikaler Rindenstruktur und Relief-Bump-Map).
   */
  private getTrunkMaterial(burned = false, snowy = false): THREE.MeshStandardMaterial {
    if (burned) {
      if (!this.burnedTrunkMat) {
        const barkTex = createBarkTexture();
        if (barkTex.map) {
          barkTex.map.repeat.set(2.0, 2.0);
        }
        if (barkTex.bumpMap) {
          barkTex.bumpMap.repeat.set(2.0, 2.0);
        }
        this.burnedTrunkMat = new THREE.MeshStandardMaterial({
          color: 0x221a18,
          map: barkTex.map ?? undefined,
          bumpMap: barkTex.bumpMap ?? undefined,
          bumpScale: 0.06,
          roughness: 0.95,
        });
      }
      return this.burnedTrunkMat;
    }

    if (snowy) {
      if (!this.snowyTrunkMat) {
        const barkTex = createFrostyBarkTexture();
        if (barkTex.map) {
          barkTex.map.repeat.set(2.5, 3.5);
          barkTex.map.colorSpace = THREE.SRGBColorSpace;
        }
        if (barkTex.bumpMap) {
          barkTex.bumpMap.repeat.set(2.5, 3.5);
        }
        this.snowyTrunkMat = new THREE.MeshStandardMaterial({
          color: 0xd8e8f4, // Intensiv mit Raureif und Eiskristallen bedecktes Silberweiß
          map: barkTex.map ?? undefined,
          bumpMap: barkTex.bumpMap ?? undefined,
          bumpScale: 0.08,
          roughness: 0.62,
          metalness: 0.16,
        });
      }
      return this.snowyTrunkMat;
    }

    if (!this.defaultTrunkMat) {
      const barkTex = createBarkTexture();
      if (barkTex.map) {
        barkTex.map.repeat.set(2.0, 2.0);
        barkTex.map.colorSpace = THREE.SRGBColorSpace;
        barkTex.map.anisotropy = this.optimalTextureAnisotropy;
      }
      if (barkTex.bumpMap) {
        barkTex.bumpMap.repeat.set(2.0, 2.0);
        barkTex.bumpMap.anisotropy = this.optimalTextureAnisotropy;
      }
      this.defaultTrunkMat = new THREE.MeshStandardMaterial({
        color: 0xfff5e8,
        map: barkTex.map ?? undefined,
        bumpMap: barkTex.bumpMap ?? undefined,
        bumpScale: 0.042,
        roughness: 0.86,
      });
    }
    return this.defaultTrunkMat;
  }

  private stonePedestalMat: THREE.MeshStandardMaterial | null = null;

  /**
   * Liefert das detailreich texturierte Steinmaterial für die Sockel der 7 Edelsteine.
   */
  private getStonePedestalMaterial(): THREE.MeshStandardMaterial {
    if (!this.stonePedestalMat) {
      const stoneTex = createStoneTexture();
      if (stoneTex.map) {
        stoneTex.map.repeat.set(1.5, 1.2);
        stoneTex.map.colorSpace = THREE.SRGBColorSpace;
      }
      if (stoneTex.bumpMap) {
        stoneTex.bumpMap.repeat.set(1.5, 1.2);
      }
      this.stonePedestalMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        map: stoneTex.map ?? undefined,
        bumpMap: stoneTex.bumpMap ?? undefined,
        bumpScale: 0.06,
        roughness: 0.88,
        flatShading: true,
      });
    }
    return this.stonePedestalMat;
  }

  private defaultCrownDarkMat: THREE.MeshStandardMaterial | null = null;
  private defaultCrownLightMat: THREE.MeshStandardMaterial | null = null;
  private burnedCrownDarkMat: THREE.MeshStandardMaterial | null = null;
  private burnedCrownLightMat: THREE.MeshStandardMaterial | null = null;
  private snowyCrownDarkMat: THREE.MeshStandardMaterial | null = null;
  private snowyCrownLightMat: THREE.MeshStandardMaterial | null = null;

  /**
   * Liefert die detailreichen Nadelbaum-Materialien für die Baumkronen (mit Nadelbaum-Foliage-Textur und Bump-Map).
   */
  private getCrownMaterials(burned = false, snowy = false): { dark: THREE.MeshStandardMaterial; light: THREE.MeshStandardMaterial } {
    if (burned) {
      if (!this.burnedCrownDarkMat || !this.burnedCrownLightMat) {
        const foliageTex = createPineFoliageTexture();
        if (foliageTex.map) {
          foliageTex.map.repeat.set(1.0, 1.0);
          foliageTex.map.colorSpace = THREE.SRGBColorSpace;
        }
        if (foliageTex.bumpMap) foliageTex.bumpMap.repeat.set(1.0, 1.0);
        this.burnedCrownDarkMat = new THREE.MeshStandardMaterial({
          color: 0x221e1a,
          map: foliageTex.map ?? undefined,
          bumpMap: foliageTex.bumpMap ?? undefined,
          bumpScale: 0.08,
          roughness: 0.92,
          vertexColors: true,
        });
        this.burnedCrownLightMat = new THREE.MeshStandardMaterial({
          color: 0x2a221b,
          map: foliageTex.map ?? undefined,
          bumpMap: foliageTex.bumpMap ?? undefined,
          bumpScale: 0.08,
          roughness: 0.92,
          vertexColors: true,
        });
      }
      return { dark: this.burnedCrownDarkMat, light: this.burnedCrownLightMat };
    }

    if (snowy) {
      if (!this.snowyCrownDarkMat || !this.snowyCrownLightMat) {
        const foliageTex = createSnowyPineFoliageTexture();
        if (foliageTex.map) {
          foliageTex.map.repeat.set(1.0, 1.0);
          foliageTex.map.colorSpace = THREE.SRGBColorSpace;
        }
        if (foliageTex.bumpMap) foliageTex.bumpMap.repeat.set(1.0, 1.0);
        this.snowyCrownDarkMat = new THREE.MeshStandardMaterial({
          color: 0xe4eff7, // Glänzendes Schneeweiß mit blauem Eisschimmer
          map: foliageTex.map ?? undefined,
          bumpMap: foliageTex.bumpMap ?? undefined,
          bumpScale: 0.12,
          roughness: 0.82,
          vertexColors: true,
        });
        this.snowyCrownLightMat = new THREE.MeshStandardMaterial({
          color: 0xf8fbfd, // Strahlendes Neuschneeweiß
          map: foliageTex.map ?? undefined,
          bumpMap: foliageTex.bumpMap ?? undefined,
          bumpScale: 0.12,
          roughness: 0.78,
          vertexColors: true,
        });
      }
      return { dark: this.snowyCrownDarkMat, light: this.snowyCrownLightMat };
    }

    if (!this.defaultCrownDarkMat || !this.defaultCrownLightMat) {
      const foliageTex = createPineFoliageTexture();
      if (foliageTex.map) {
        foliageTex.map.repeat.set(1.0, 1.0);
        foliageTex.map.colorSpace = THREE.SRGBColorSpace;
        foliageTex.map.anisotropy = this.optimalTextureAnisotropy;
      }
      if (foliageTex.bumpMap) {
        foliageTex.bumpMap.repeat.set(1.0, 1.0);
        foliageTex.bumpMap.anisotropy = this.optimalTextureAnisotropy;
      }
      this.defaultCrownDarkMat = new THREE.MeshStandardMaterial({
        color: 0xdbe8cb,
        map: foliageTex.map ?? undefined,
        bumpMap: foliageTex.bumpMap ?? undefined,
        bumpScale: 0.075,
        roughness: 0.82,
        vertexColors: true,
      });
      this.defaultCrownLightMat = new THREE.MeshStandardMaterial({
        color: 0xf2f7e4,
        map: foliageTex.map ?? undefined,
        bumpMap: foliageTex.bumpMap ?? undefined,
        bumpScale: 0.075,
        roughness: 0.78,
        vertexColors: true,
      });
    }
    return { dark: this.defaultCrownDarkMat, light: this.defaultCrownLightMat };
  }

  /**
   * Prüft, ob ein Baum in der alpinen Schneezone von Weg 1 oder am Bergmassiv steht.
   */
  private isSnowZone(x: number, z: number): boolean {
    // Umkreis des Bergmassivs und Höhleneingangs
    const distCave = Math.hypot(x - CAVE_ENTRANCE_POS.x, z - CAVE_ENTRANCE_POS.z);
    if (distCave < 18.0) return true;

    // Im gesamten oberen Bergwerks-Bereich ab z < -31.0 (mit klarem Abstand zum Weg 2 / Nixenteich)
    if (z < -31.0 && x > 3.5 && x < 42.0) {
      return true;
    }
    return false;
  }

  private addTreeToForest(
    x: number,
    z: number,
    scale: number,
    useDarkCrown: boolean,
    isBurned = false,
    birdhouseAngle?: number,
    isSnowy?: boolean
  ): void {
    // Freiraum um die riesigen Weltenbäume (keine Fichten im Stamm- und Wurzelbereich)
    if (
      Math.hypot(x - WORLD_TREE_POS.x, z - WORLD_TREE_POS.z) < 13.0 ||
      Math.hypot(x - GIANT_WORLD_TREE_POS.x, z - GIANT_WORLD_TREE_POS.z) < 11.5 ||
      Math.hypot(x - GIANT_RIGHT_WORLD_TREE_POS.x, z - GIANT_RIGHT_WORLD_TREE_POS.z) < 11.5 ||
      Math.hypot(x - HOLLOW_TREE_POS.x, z - HOLLOW_TREE_POS.z) < 6.8
    ) {
      return;
    }
    // Komplette Freihaltung aller Nadelbäume auf der gesamten Seite des Riesen und rund um den Teich
    if (x >= 32.0 && z >= 8.0 && z <= 39.0) {
      return;
    }
    const snowy = isSnowy ?? (!isBurned && this.isSnowZone(x, z));
    this.treeInstances.push({ x, z, scale, useDarkCrown, isBurned, isSnowy: snowy, birdhouseAngle });
  }

  /**
   * Erzeugt den gesamten Wald als hocheffiziente THREE.InstancedMesh-Verbünde.
   * Reduziert die Draw Calls von über 1.500 auf genau 6 für die gesamte Spielwelt.
   */
  private buildInstancedForest(): void {
    const normalTrunkMat = this.getTrunkMaterial(false, false);
    const burnedTrunkMat = this.getTrunkMaterial(true, false);
    const snowyTrunkMat = this.getTrunkMaterial(false, true);
    const { dark: normalCrownDarkMat, light: normalCrownLightMat } = this.getCrownMaterials(false, false);
    const { dark: burnedCrownDarkMat, light: burnedCrownLightMat } = this.getCrownMaterials(true, false);
    const { dark: snowyCrownDarkMat, light: snowyCrownLightMat } = this.getCrownMaterials(false, true);

    // 1. Organischer Nadelbaum-Stamm mit 4 kräftigen Wurzelanläufen (12 Segmente, reicht 0.45m tief in den Boden)
    const trunkHeight = 2.6;
    const trunkGeo = new THREE.CylinderGeometry(0.18, 0.40, trunkHeight, 12, 3);
    const trunkPos = trunkGeo.attributes.position;
    for (let i = 0; i < trunkPos.count; i++) {
      const x = trunkPos.getX(i);
      const y = trunkPos.getY(i);
      const z = trunkPos.getZ(i);
      if (y < -trunkHeight * 0.2) {
        const angle = Math.atan2(z, x);
        const rootWave = Math.pow(Math.cos(angle * 2), 2);
        const depthFactor = ((-y) - trunkHeight * 0.2) / (trunkHeight * 0.3);
        const flare = 1.0 + rootWave * 0.48 * Math.min(1.0, Math.max(0, depthFactor));
        trunkPos.setXYZ(i, x * flare, y, z * flare);
      }
    }
    trunkGeo.computeVertexNormals();
    trunkGeo.translate(0, 0.85, 0);

    // 2. Mehrstufige Krone mit 5 gestaffelten, facettierten Nadelast-Etagen, organischem Überhang und Tiefenschatten
    const createBranchedTier = (
      radius: number,
      height: number,
      numBranches: number,
      branchDepth: number,
      rotY: number,
      yCenter: number
    ): THREE.BufferGeometry => {
      // 4 Segmente pro Ast garantieren sauber facettierte Äste (Bucht -> Flanke -> Spitze -> Flanke -> Bucht)
      const segmentsPerBranch = 4;
      const radialSegments = numBranches * segmentsPerBranch;
      const heightSegments = 3;
      const geo = new THREE.ConeGeometry(radius, height, radialSegments, heightSegments, false);
      const pos = geo.attributes.position;
      const colors = new Float32Array(pos.count * 3);

      for (let i = 0; i < pos.count; i++) {
        const x = pos.getX(i);
        const y = pos.getY(i);
        const z = pos.getZ(i);

        const planarDist = Math.hypot(x, z);
        let shade = 1.0;

        if (planarDist > 0.001) {
          const angle = Math.atan2(z, x);
          // Math.cos garantiert: Astspitze liegt bei cos = +1, Bucht bei cos = -1 (keine Nullstellen-Auslöschung!)
          const cosWave = Math.cos(angle * numBranches);
          const normY = y / height;

          if (normY < -0.3) {
            // Unterer Astkranz: Astspitzen ragen dezent und harmonisch nach außen (keine überbreiten Sägeblätter)
            const rFactor = 1.0 + (cosWave > 0 ? cosWave * branchDepth : cosWave * branchDepth * 0.45);
            // Sanfter, nadelbaumtypischer Ast-Überhang (dezent nach unten geneigt)
            const tipDip = cosWave > 0 ? cosWave * 0.05 * height : 0;
            pos.setXYZ(i, x * rFactor, y - tipDip, z * rFactor);
            // Sanfter, plastischer Tiefenschatten (Ambient Occlusion) ohne Absaufen ins Schwarze
            shade = cosWave > 0 ? 0.90 : 0.78;
          } else if (normY < 0.1) {
            // Mittlerer Ast-Rücken: wölbt sich harmonisch mit für organisches Nadelvolumen
            const rFactor = 1.0 + (cosWave > 0 ? cosWave * branchDepth * 0.40 : cosWave * branchDepth * 0.20);
            const midDip = cosWave > 0 ? cosWave * 0.02 * height : 0;
            pos.setXYZ(i, x * rFactor, y - midDip, z * rFactor);
            shade = 0.97;
          } else {
            // Obere Astschräge / Wipfelübergang
            const rFactor = 1.0 + (cosWave > 0 ? cosWave * branchDepth * 0.15 : 0);
            pos.setXYZ(i, x * rFactor, y, z * rFactor);
            shade = 1.08;
          }
        }

        colors[i * 3] = shade;
        colors[i * 3 + 1] = shade;
        colors[i * 3 + 2] = shade;
      }

      // Metrisch gleichmäßige, unverzerrte UV-Koordinaten (exaktes 1:1 Seitenverhältnis im 3D-Raum)
      const tileSize = 0.65;
      const perimeter = 2 * Math.PI * radius;
      const tilesU = Math.max(2, Math.round(perimeter / tileSize));
      const slantHeight = Math.hypot(radius, height);
      const tilesV = slantHeight / tileSize;

      const uvs = geo.attributes.uv;
      for (let i = 0; i < uvs.count; i++) {
        const u0 = uvs.getX(i);
        const v0 = uvs.getY(i);
        uvs.setXY(i, u0 * tilesU, v0 * tilesV);
      }
      uvs.needsUpdate = true;

      geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
      geo.computeVertexNormals();

      if (rotY !== 0) {
        geo.rotateY(rotY);
      }
      geo.translate(0, yCenter, 0);
      return geo;
    };

    // Schlankere, kompakte Baumkrone mit harmonischer Astbreite (ca. 3.2m statt 5.0m Spannweite)
    const crownLayers: THREE.BufferGeometry[] = [
      createBranchedTier(1.38, 1.35, 8, 0.16, 0.0, 2.15),
      createBranchedTier(1.18, 1.25, 7, 0.15, 0.28, 2.80),
      createBranchedTier(0.96, 1.15, 6, 0.14, -0.35, 3.42),
      createBranchedTier(0.74, 1.05, 5, 0.13, 0.45, 4.02),
      createBranchedTier(0.48, 1.05, 4, 0.12, -0.22, 4.58),
    ];

    const mergedCrownGeo = BufferGeometryUtils.mergeGeometries(crownLayers);
    for (const geo of crownLayers) {
      geo.dispose();
    }

    if (!mergedCrownGeo) {
      console.error('Kronengeometrie konnte nicht zusammengeführt werden.');
      return;
    }

    // 2. Bäume nach Typ gruppieren (Verschneite Bergzone, Wald, Verbrannte Zone)
    const snowyTrees = this.treeInstances.filter((t) => !t.isBurned && t.isSnowy);
    const snowyDark = snowyTrees.filter((t) => t.useDarkCrown);
    const snowyLight = snowyTrees.filter((t) => !t.useDarkCrown);

    const normalTrees = this.treeInstances.filter((t) => !t.isBurned && !t.isSnowy);
    const normalDark = normalTrees.filter((t) => t.useDarkCrown);
    const normalLight = normalTrees.filter((t) => !t.useDarkCrown);

    const burnedTrees = this.treeInstances.filter((t) => t.isBurned);
    const burnedDark = burnedTrees.filter((t) => t.useDarkCrown);
    const burnedLight = burnedTrees.filter((t) => !t.useDarkCrown);

    const dummy = new THREE.Object3D();
    const setMatrix = (instancedMesh: THREE.InstancedMesh, index: number, t: ForestTreeInstance) => {
      const treeY = getTerrainHeight(t.x, t.z);
      dummy.position.set(t.x, treeY, t.z);
      dummy.scale.set(t.scale, t.scale, t.scale);
      dummy.rotation.y = (t.x * 37.1 + t.z * 59.3) % 6.28;
      dummy.updateMatrix();
      instancedMesh.setMatrixAt(index, dummy.matrix);
    };

    // 3. Verschneite Bäume (Weg 1 Bergzone & Höhlenmassiv)
    if (snowyTrees.length > 0) {
      const snowyTrunkMesh = new THREE.InstancedMesh(trunkGeo, snowyTrunkMat, snowyTrees.length);
      snowyTrunkMesh.name = 'InstancedSnowyTrunks';
      snowyTrunkMesh.castShadow = true;
      snowyTrunkMesh.receiveShadow = true;
      for (let i = 0; i < snowyTrees.length; i++) {
        setMatrix(snowyTrunkMesh, i, snowyTrees[i]);
      }
      snowyTrunkMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(snowyTrunkMesh);
    }

    if (snowyDark.length > 0) {
      const snowyCrownDarkMesh = new THREE.InstancedMesh(mergedCrownGeo, snowyCrownDarkMat, snowyDark.length);
      snowyCrownDarkMesh.name = 'InstancedSnowyCrownsDark';
      snowyCrownDarkMesh.castShadow = true;
      snowyCrownDarkMesh.receiveShadow = true;
      for (let i = 0; i < snowyDark.length; i++) {
        setMatrix(snowyCrownDarkMesh, i, snowyDark[i]);
      }
      snowyCrownDarkMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(snowyCrownDarkMesh);
    }

    if (snowyLight.length > 0) {
      const snowyCrownLightMesh = new THREE.InstancedMesh(mergedCrownGeo, snowyCrownLightMat, snowyLight.length);
      snowyCrownLightMesh.name = 'InstancedSnowyCrownsLight';
      snowyCrownLightMesh.castShadow = true;
      snowyCrownLightMesh.receiveShadow = true;
      for (let i = 0; i < snowyLight.length; i++) {
        setMatrix(snowyCrownLightMesh, i, snowyLight[i]);
      }
      snowyCrownLightMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(snowyCrownLightMesh);
    }

    // 4. Normale Stämme (1 InstancedMesh für alle lebenden Sommer-Baumstämme)
    if (normalTrees.length > 0) {
      const normalTrunkMesh = new THREE.InstancedMesh(trunkGeo, normalTrunkMat, normalTrees.length);
      normalTrunkMesh.name = 'InstancedNormalTrunks';
      normalTrunkMesh.castShadow = true;
      normalTrunkMesh.receiveShadow = true;
      for (let i = 0; i < normalTrees.length; i++) {
        setMatrix(normalTrunkMesh, i, normalTrees[i]);
      }
      normalTrunkMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(normalTrunkMesh);
    }

    // 4. Normale Kronen (dunkel und hell getrennt nach Material)
    if (normalDark.length > 0) {
      const normalCrownDarkMesh = new THREE.InstancedMesh(mergedCrownGeo, normalCrownDarkMat, normalDark.length);
      normalCrownDarkMesh.name = 'InstancedNormalCrownsDark';
      normalCrownDarkMesh.castShadow = true;
      normalCrownDarkMesh.receiveShadow = true;
      for (let i = 0; i < normalDark.length; i++) {
        setMatrix(normalCrownDarkMesh, i, normalDark[i]);
      }
      normalCrownDarkMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(normalCrownDarkMesh);
    }

    if (normalLight.length > 0) {
      const normalCrownLightMesh = new THREE.InstancedMesh(mergedCrownGeo, normalCrownLightMat, normalLight.length);
      normalCrownLightMesh.name = 'InstancedNormalCrownsLight';
      normalCrownLightMesh.castShadow = true;
      normalCrownLightMesh.receiveShadow = true;
      for (let i = 0; i < normalLight.length; i++) {
        setMatrix(normalCrownLightMesh, i, normalLight[i]);
      }
      normalCrownLightMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(normalCrownLightMesh);
    }

    // 5. Verbrannte Bäume (Weg 5)
    if (burnedTrees.length > 0) {
      const burnedTrunkMesh = new THREE.InstancedMesh(trunkGeo, burnedTrunkMat, burnedTrees.length);
      burnedTrunkMesh.name = 'InstancedBurnedTrunks';
      burnedTrunkMesh.castShadow = true;
      burnedTrunkMesh.receiveShadow = true;
      for (let i = 0; i < burnedTrees.length; i++) {
        setMatrix(burnedTrunkMesh, i, burnedTrees[i]);
      }
      burnedTrunkMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(burnedTrunkMesh);
    }

    if (burnedDark.length > 0) {
      const burnedCrownDarkMesh = new THREE.InstancedMesh(mergedCrownGeo, burnedCrownDarkMat, burnedDark.length);
      burnedCrownDarkMesh.name = 'InstancedBurnedCrownsDark';
      burnedCrownDarkMesh.castShadow = true;
      burnedCrownDarkMesh.receiveShadow = true;
      for (let i = 0; i < burnedDark.length; i++) {
        setMatrix(burnedCrownDarkMesh, i, burnedDark[i]);
      }
      burnedCrownDarkMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(burnedCrownDarkMesh);
    }

    if (burnedLight.length > 0) {
      const burnedCrownLightMesh = new THREE.InstancedMesh(mergedCrownGeo, burnedCrownLightMat, burnedLight.length);
      burnedCrownLightMesh.name = 'InstancedBurnedCrownsLight';
      burnedCrownLightMesh.castShadow = true;
      burnedCrownLightMesh.receiveShadow = true;
      for (let i = 0; i < burnedLight.length; i++) {
        setMatrix(burnedCrownLightMesh, i, burnedLight[i]);
      }
      burnedCrownLightMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(burnedCrownLightMesh);
    }

    // 5b. Minimaler, dezenter Kernschatten knapp um den Wurzelanlauf aller Waldbäume (1 Draw Call)
    if (this.treeInstances.length > 0) {
      const shadowGeo = new THREE.PlaneGeometry(1.30, 1.30);
      shadowGeo.rotateX(-Math.PI / 2);
      const shadowMat = new THREE.MeshBasicMaterial({
        map: getRoundContactShadowTexture() ?? undefined,
        color: 0xffffff,
        transparent: true,
        opacity: 0.36,
        depthWrite: false,
        polygonOffset: true,
        polygonOffsetFactor: -4,
        polygonOffsetUnits: -4,
        fog: true,
      });
      const treeShadowsMesh = new THREE.InstancedMesh(shadowGeo, shadowMat, this.treeInstances.length);
      treeShadowsMesh.name = 'InstancedTreeContactShadows';
      treeShadowsMesh.castShadow = false;
      treeShadowsMesh.receiveShadow = false;
      treeShadowsMesh.frustumCulled = false;
      treeShadowsMesh.renderOrder = 2;
      treeShadowsMesh.raycast = () => {};

      const upVec = new THREE.Vector3(0, 1, 0);
      const terrainNorm = new THREE.Vector3();
      const shadowDummy = new THREE.Object3D();

      for (let i = 0; i < this.treeInstances.length; i++) {
        const t = this.treeInstances[i];
        const treeY = getTerrainHeight(t.x, t.z);
        computeTerrainNormal(t.x, t.z, terrainNorm, 0.40);
        const slopeLift = (1.0 - Math.min(1.0, terrainNorm.y)) * 0.14;
        shadowDummy.position.set(t.x, treeY + 0.015 + slopeLift, t.z);
        shadowDummy.quaternion.setFromUnitVectors(upVec, terrainNorm);
        shadowDummy.scale.set(t.scale, 1, t.scale);
        shadowDummy.updateMatrix();
        treeShadowsMesh.setMatrixAt(i, shadowDummy.matrix);
      }
      treeShadowsMesh.instanceMatrix.needsUpdate = true;
      this.scene.add(treeShadowsMesh);
    }

    // 6. Nistkästen AUSSCHLIESSLICH an den Bäumen am Rand der zentralen 7-Wege-Lichtung
    // Genau an den 7 Waldzwickeln zwischen den 7 Pfaden rund um die Schutzhütte (0, 0)
    const birdhouseInstances: BirdhouseInstance[] = [];

    // Nur Bäume am Rand der 7-Wege-Lichtung (Distanz 8.2m bis 13.5m zur Hütte), die NICHT an einem der 7 Pfade stehen
    const clearingTrees = normalTrees.filter((t) => {
      const dist = Math.hypot(t.x, t.z);
      if (dist < 8.2 || dist > 13.5) return false;
      if (this.isNearAnyPathCorridor(t.x, t.z, 3.6)) return false;
      return true;
    });

    // In jedem der 7 Lichtungs-Zwickel den vordersten Baum auswählen
    const numSectors = 7;
    for (let s = 0; s < numSectors; s++) {
      const sectorCenterAngle = SEVEN_PATHS[s].angleRad + Math.PI / 7;
      const sectorTrees = clearingTrees.filter((t) => {
        const treeAngle = Math.atan2(t.x, -t.z);
        let diff = Math.abs(treeAngle - sectorCenterAngle);
        while (diff > Math.PI) diff = Math.abs(diff - Math.PI * 2);
        return diff < 0.28;
      });

      sectorTrees.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
      const targetTree = sectorTrees[0];
      if (targetTree) {
        // Exakt zur Schutzhütte bei (0, 0) ausrichten
        const angle = Math.atan2(0 - targetTree.x, 0 - targetTree.z);
        const trunkRadiusAtHeight = 0.272 * targetTree.scale;
        const bx = targetTree.x + Math.sin(angle) * trunkRadiusAtHeight;
        const bz = targetTree.z + Math.cos(angle) * trunkRadiusAtHeight;

        birdhouseInstances.push({
          x: bx,
          y: getTerrainHeight(bx, bz) + 0.92 * targetTree.scale,
          z: bz,
          rotationY: angle,
          scale: targetTree.scale * 1.05,
        });
      }
    }

    if (birdhouseInstances.length > 0) {
      const mergedBirdhouses = buildMergedBirdhouses(birdhouseInstances);
      this.scene.add(mergedBirdhouses);
    }
  }

  private isNearAnyPathCorridor(x: number, z: number, dist = 3.6): boolean {
    return (
      this.isNearPath1Corridor(x, z, dist) ||
      this.isNearPath2Corridor(x, z, dist) ||
      this.isNearPath3Corridor(x, z, dist) ||
      this.isNearPath4Corridor(x, z, dist) ||
      this.isNearPath5Corridor(x, z, dist) ||
      this.isNearPath6Corridor(x, z, dist) ||
      this.isNearPath7Corridor(x, z, dist)
    );
  }

  private isNearCurvedCorridor(
    x: number,
    z: number,
    waypoints: readonly PathPoint2D[],
    endClearing?: { x: number; z: number; radius: number },
    minDistance = 3.2
  ): boolean {
    if (endClearing && Math.hypot(x - endClearing.x, z - endClearing.z) < endClearing.radius + 2.8) {
      return true;
    }
    for (let i = 0; i < waypoints.length - 1; i++) {
      const a = waypoints[i];
      const b = waypoints[i + 1];
      const abx = b.x - a.x;
      const abz = b.z - a.z;
      const t = Math.max(
        0,
        Math.min(1, ((x - a.x) * abx + (z - a.z) * abz) / (abx * abx + abz * abz))
      );
      const cx = a.x + t * abx;
      const cz = a.z + t * abz;
      if (Math.hypot(x - cx, z - cz) < minDistance) {
        return true;
      }
    }
    return false;
  }

  private isNearPath1Corridor(x: number, z: number, minDistance = 3.2): boolean {
    return this.isNearCurvedCorridor(x, z, PATH_1_WAYPOINTS, PATH_1_END_CLEARING, minDistance);
  }

  private isNearPath2Corridor(x: number, z: number, minDistance = 3.2): boolean {
    if (Math.hypot(x - POND_CENTER_POS.x, z - POND_CENTER_POS.z) < POND_CENTER_POS.radius + 0.3) {
      return true;
    }
    return this.isNearCurvedCorridor(x, z, PATH_2_WAYPOINTS, undefined, minDistance);
  }

  private isNearPath3Corridor(x: number, z: number, minDistance = 3.2): boolean {
    // Stausee (Oberwasser) und weitergeführten Gebirgsbach (Unterwasser links der Brücke) von Bäumen freihalten
    if (Math.hypot(x - WEIR_BRIDGE_POS.x, z - WEIR_BRIDGE_POS.z) < 10.6) {
      return true;
    }

    // Flusslauf links der Brücke (+lx bis +30m) und weitergeführter See rechts (-lx bis -19m) von Bäumen freihalten
    const dxBridge = x - WEIR_BRIDGE_POS.x;
    const dzBridge = z - WEIR_BRIDGE_POS.z;
    const cosBridge = Math.cos(WEIR_BRIDGE_POS.rotationY);
    const sinBridge = Math.sin(WEIR_BRIDGE_POS.rotationY);
    const streamLx = dxBridge * cosBridge - dzBridge * sinBridge;
    const streamLz = dxBridge * sinBridge + dzBridge * cosBridge;
    if (streamLx >= -19.0 && streamLx <= 30.0 && Math.abs(streamLz) < 3.2) {
      return true;
    }

    return this.isNearCurvedCorridor(x, z, PATH_3_WAYPOINTS, PATH_3_END_CLEARING, minDistance);
  }

  private isNearPath4Corridor(x: number, z: number, minDistance = 3.2): boolean {
    // Auch die gerodete Waldlichtung rund um das Holzfällerlager von hohen Waldbäumen freihalten
    if (Math.hypot(x - LUMBER_CAMP_POS.x, z - LUMBER_CAMP_POS.z) < LUMBER_CAMP_POS.radius + 1.8) {
      return true;
    }
    return this.isNearCurvedCorridor(x, z, PATH_4_WAYPOINTS, PATH_4_END_CLEARING, minDistance);
  }

  private isNearPath5Corridor(x: number, z: number, minDistance = 3.2): boolean {
    // Auch den Krater des feurigen Höllenschlunds von Waldbäumen freihalten
    if (Math.hypot(x - HELL_CHASM_POS.x, z - HELL_CHASM_POS.z) < HELL_CHASM_POS.radius + 1.8) {
      return true;
    }
    return this.isNearCurvedCorridor(x, z, PATH_5_WAYPOINTS, undefined, minDistance);
  }

  private isNearPath6Corridor(x: number, z: number, minDistance = 3.2): boolean {
    // Auch die Lichtung mit Jagdhütte und Kräutergarten von hohen Waldbäumen freihalten
    if (Math.hypot(x - HUNTING_LODGE_POS.x, z - HUNTING_LODGE_POS.z) < HUNTING_LODGE_POS.radius + 1.8) {
      return true;
    }
    return this.isNearCurvedCorridor(x, z, PATH_6_WAYPOINTS, PATH_6_END_CLEARING, minDistance);
  }

  private isNearPath7Corridor(x: number, z: number, minDistance = 3.2): boolean {
    // Auch den Vorplatz vor dem geschlossenen Tor von hohen Waldbäumen freihalten
    if (Math.hypot(x - CLOSED_GATE_POS.x, z - CLOSED_GATE_POS.z) < CLOSED_GATE_POS.radius + 1.8) {
      return true;
    }
    return this.isNearCurvedCorridor(x, z, PATH_7_WAYPOINTS, PATH_7_END_CLEARING, minDistance);
  }

  /**
   * Prüft, ob ein Punkt im Bereich des Hecken-Labyrinths, des Verbindungspfades von Weg 7
   * oder des Turm-Vorplatzes liegt, um diesen Bereich von wilden Waldbäumen und Wiesenblumen freizuhalten.
  /**
   * Prüft strikt, ob sich eine Koordinate auf den grünen Waldboden-Flächen befindet
   * und ausreichend Abstand zu allen braunen Wegen, Plätzen, Teichen, Felsen und Bauten hält.
   */
  private isPositionOnGreenGrass(x: number, z: number): boolean {
    // 1. Zentrale Lichtung / brauner Kreuzungsplatz (Radius 7.0m + 1.2m Puffer)
    if (Math.hypot(x, z) < 8.2) {
      return false;
    }

    // Zu weit außerhalb der Spielwelt
    if (Math.hypot(x, z) > 70.0) {
      return false;
    }

    // 2. Ausreichender Abstand zu allen kurvigen Wegen 1 bis 7 und deren Vorplätzen (minDistance 2.8m)
    if (
      this.isNearPath1Corridor(x, z, 2.8) ||
      this.isNearPath2Corridor(x, z, 2.8) ||
      this.isNearPath3Corridor(x, z, 2.8) ||
      this.isNearPath4Corridor(x, z, 2.8) ||
      this.isNearPath5Corridor(x, z, 4.0) ||
      this.isNearPath6Corridor(x, z, 2.8) ||
      this.isNearPath7Corridor(x, z, 2.8)
    ) {
      return false;
    }

    // 3. Das geschlossene Tor und die flankierenden Steinmauern
    if (Math.hypot(x - CLOSED_GATE_POS.x, z - CLOSED_GATE_POS.z) < 7.2) {
      return false;
    }

    // 4. Besondere Schauplätze, Vorplätze und Bauten
    // Nixenteich-Wasserfläche und Vorplatz
    if (Math.hypot(x - POND_CENTER_POS.x, z - POND_CENTER_POS.z) < POND_CENTER_POS.radius + 2.0) {
      return false;
    }
    // Wehrbrücke, Stausee & Bachbett
    if (Math.hypot(x - WEIR_BRIDGE_POS.x, z - WEIR_BRIDGE_POS.z) < 11.0) {
      return false;
    }
    // Holzfällerlager-Vorplatz & Rodungsfläche
    if (Math.hypot(x - LUMBER_CAMP_POS.x, z - LUMBER_CAMP_POS.z) < LUMBER_CAMP_POS.radius + 2.0) {
      return false;
    }
    // Feuriger Höllenschlund & Lavakrater
    if (Math.hypot(x - HELL_CHASM_POS.x, z - HELL_CHASM_POS.z) < HELL_CHASM_POS.radius + 2.5) {
      return false;
    }
    // Jagdhütte, Vorplatz & Kräutergarten
    if (Math.hypot(x - HUNTING_LODGE_POS.x, z - HUNTING_LODGE_POS.z) < HUNTING_LODGE_POS.radius + 2.0) {
      return false;
    }
    // Bergmassiv mit Stollenmundloch (gesamtes Bergareal ausschließen, damit keine Bäume in oder hinter den Felsen wachsen)
    const caveCos = Math.cos(CAVE_ENTRANCE_POS.rotationY);
    const caveSin = Math.sin(CAVE_ENTRANCE_POS.rotationY);
    const cdx = x - CAVE_ENTRANCE_POS.x;
    const cdz = z - CAVE_ENTRANCE_POS.z;
    const clx = cdx * caveCos - cdz * caveSin;
    const clz = cdx * caveSin + cdz * caveCos;
    if (Math.abs(clx) < 15.0 && clz < 3.2 && clz > -26.0) {
      return false;
    }

    return true;
  }

  private buildForestRing(): void {
    for (let i = 0; i < SEVEN_PATHS.length; i++) {
      const baseAngle = SEVEN_PATHS[i].angleRad + Math.PI / 7;

      for (let r = 9.2; r <= 44; r += 3.8) {
        for (const offset of [-0.16, 0, 0.16]) {
          const angle = baseAngle + offset + Math.sin(r * (i + 1)) * 0.05;
          const x = Math.sin(angle) * r;
          const z = -Math.cos(angle) * r;

          // Keine Bäume auf die kurvigen Korridore von Weg 1 bis Weg 7 setzen
          if (
            this.isNearPath1Corridor(x, z, 3.0) ||
            this.isNearPath2Corridor(x, z, 3.0) ||
            this.isNearPath3Corridor(x, z, 3.0) ||
            this.isNearPath4Corridor(x, z, 3.0) ||
            this.isNearPath5Corridor(x, z, 3.0) ||
            this.isNearPath6Corridor(x, z, 3.0) ||
            this.isNearPath7Corridor(x, z, 3.0)
          ) {
            continue;
          }

          const scale = 0.85 + ((i * 7 + Math.round(r)) % 5) * 0.14;
          this.addTreeToForest(x, z, scale, (i + Math.round(r)) % 2 === 0, false);
        }
      }
    }
  }

  /**
   * Platziert Bäume beidseitig entlang der Kurve von Weg 1 bis zum Bergmassiv.
   */
  private buildCurvedPath1Trees(): void {
    for (let i = 1; i < PATH_1_WAYPOINTS.length - 1; i++) {
      const prev = PATH_1_WAYPOINTS[i - 1];
      const curr = PATH_1_WAYPOINTS[i];
      const next = PATH_1_WAYPOINTS[i + 1];

      const dirX = next.x - prev.x;
      const dirZ = next.z - prev.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      const perpX = -dirZ / len;
      const perpZ = dirX / len;

      for (const side of [-1, 1]) {
        for (const dist of [3.4, 6.2]) {
          const tx = curr.x + perpX * side * dist;
          const tz = curr.z + perpZ * side * dist;
          if (
            this.isNearPath1Corridor(tx, tz, 2.7) ||
            this.isNearPath2Corridor(tx, tz, 2.7) ||
            this.isNearPath3Corridor(tx, tz, 2.7) ||
            this.isNearPath4Corridor(tx, tz, 2.7)
          ) {
            continue;
          }
          const scale = 0.95 + ((i + Math.round(dist)) % 3) * 0.15;
          this.addTreeToForest(tx, tz, scale, (i + side) % 2 === 0, false);
        }
      }
    }

    // Waldrandbäume weit außen links und rechts neben dem Bergmassiv und dem Vorplatz (keine Bäume in oder hinter den Felsen!)
    const cos = Math.cos(CAVE_ENTRANCE_POS.rotationY);
    const sin = Math.sin(CAVE_ENTRANCE_POS.rotationY);
    const caveSideTrees: readonly [number, number, number, boolean][] = [
      // Linker Waldrand weit außen neben dem Vorplatz
      [-12.5, 1.5, 1.3, true],
      [-13.8, -1.5, 1.4, false],
      [-11.5, 4.2, 1.25, false],
      [-9.5, 6.2, 1.15, true],
      // Rechter Waldrand weit außen neben dem Vorplatz
      [12.5, 1.5, 1.3, false],
      [13.8, -1.5, 1.4, true],
      [11.5, 4.2, 1.25, true],
      [9.5, 6.2, 1.15, false],
    ];

    for (const [lx, lz, scale, useDark] of caveSideTrees) {
      const wx = CAVE_ENTRANCE_POS.x + lx * cos + lz * sin;
      const wz = CAVE_ENTRANCE_POS.z - lx * sin + lz * cos;
      this.addTreeToForest(wx, wz, scale, useDark, false);
    }
  }

  /**
   * Platziert Bäume beidseitig entlang von Weg 2 und als malerische Waldkulisse rund um den Nixenteich.
   */
  private buildCurvedPath2Trees(): void {
    for (let i = 1; i < PATH_2_WAYPOINTS.length - 1; i++) {
      const prev = PATH_2_WAYPOINTS[i - 1];
      const curr = PATH_2_WAYPOINTS[i];
      const next = PATH_2_WAYPOINTS[i + 1];

      const dirX = next.x - prev.x;
      const dirZ = next.z - prev.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      const perpX = -dirZ / len;
      const perpZ = dirX / len;

      for (const side of [-1, 1]) {
        for (const dist of [3.4, 6.2]) {
          const tx = curr.x + perpX * side * dist;
          const tz = curr.z + perpZ * side * dist;
          if (
            this.isNearPath2Corridor(tx, tz, 2.7) ||
            this.isNearPath1Corridor(tx, tz, 2.7) ||
            this.isNearPath3Corridor(tx, tz, 2.7) ||
            this.isNearPath4Corridor(tx, tz, 2.7)
          ) {
            continue;
          }
          const scale = 0.95 + ((i + Math.round(dist)) % 3) * 0.15;
          this.addTreeToForest(tx, tz, scale, (i + side) % 2 === 0, false);
        }
      }
    }

    // Malerischer Baumkranz nah um das Nord-, Ost- und Südufer des Teichs (Westufer ist der Wegzugang)
    const pondTreeAngles = [
      -1.85, -1.45, -1.05, -0.65, -0.25, 0.15, 0.55, 0.95, 1.35, 1.75, 2.1,
    ];
    pondTreeAngles.forEach((angle, idx) => {
      for (const ringRadius of [5.2, 7.2]) {
        const tx = POND_CENTER_POS.x + Math.cos(angle + (ringRadius > 6.5 ? 0.14 : 0)) * ringRadius;
        const tz = POND_CENTER_POS.z + Math.sin(angle + (ringRadius > 6.5 ? 0.14 : 0)) * ringRadius;
        if (
          this.isNearCurvedCorridor(tx, tz, PATH_2_WAYPOINTS, undefined, 2.2) ||
          this.isNearPath3Corridor(tx, tz, 2.6) ||
          this.isNearPath4Corridor(tx, tz, 2.6)
        ) {
          continue;
        }
        const scale = 1.05 + (idx % 3) * 0.16;
        this.addTreeToForest(tx, tz, scale, idx % 2 === 0, false);
      }
    });
  }

  /**
   * Platziert Bäume beidseitig entlang von Weg 3 und rund um den Stausee und den Platz des Riesen.
   */
  private buildCurvedPath3Trees(): void {
    for (let i = 1; i < PATH_3_WAYPOINTS.length - 2; i++) {
      const prev = PATH_3_WAYPOINTS[i - 1];
      const curr = PATH_3_WAYPOINTS[i];
      const next = PATH_3_WAYPOINTS[i + 1];

      const dirX = next.x - prev.x;
      const dirZ = next.z - prev.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      const perpX = -dirZ / len;
      const perpZ = dirX / len;

      for (const side of [-1, 1]) {
        for (const dist of [3.4, 6.2]) {
          const tx = curr.x + perpX * side * dist;
          const tz = curr.z + perpZ * side * dist;
          if (
            this.isNearPath3Corridor(tx, tz, 2.7) ||
            this.isNearPath2Corridor(tx, tz, 2.7) ||
            this.isNearPath1Corridor(tx, tz, 2.7) ||
            this.isNearPath4Corridor(tx, tz, 2.7)
          ) {
            continue;
          }
          const scale = 0.95 + ((i + Math.round(dist)) % 3) * 0.15;
          this.addTreeToForest(tx, tz, scale, (i + side) % 2 === 0, false);
        }
      }
    }

    // Baumkulisse seitlich des Stausees: Auf der Seite des Riesen und am Teich komplett entfernt
  }

  /**
   * Platziert Bäume entlang von Weg 4 und bildet den verbliebenen Hochwald-Rand rund um die Holzfäller-Lichtung.
   */
  private buildCurvedPath4Trees(): void {
    for (let i = 1; i < PATH_4_WAYPOINTS.length - 1; i++) {
      const prev = PATH_4_WAYPOINTS[i - 1];
      const curr = PATH_4_WAYPOINTS[i];
      const next = PATH_4_WAYPOINTS[i + 1];

      const dirX = next.x - prev.x;
      const dirZ = next.z - prev.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      const perpX = -dirZ / len;
      const perpZ = dirX / len;

      for (const side of [-1, 1]) {
        for (const dist of [3.4, 6.2]) {
          const tx = curr.x + perpX * side * dist;
          const tz = curr.z + perpZ * side * dist;
          if (
            this.isNearPath4Corridor(tx, tz, 2.7) ||
            this.isNearPath3Corridor(tx, tz, 2.7) ||
            this.isNearPath2Corridor(tx, tz, 2.7) ||
            this.isNearPath1Corridor(tx, tz, 2.7)
          ) {
            continue;
          }
          const scale = 0.95 + ((i + Math.round(dist)) % 3) * 0.15;
          this.addTreeToForest(tx, tz, scale, (i + side) % 2 === 0, false);
        }
      }
    }

    // Äußerer Waldrand hinter den Baumstümpfen der Holzfäller-Lichtung
    const campEdgeAngles = [-0.9, -0.45, 0.0, 0.45, 0.9, 1.35, 1.8, 2.25, 2.7, 3.15, 3.6, 4.0];
    campEdgeAngles.forEach((angle, idx) => {
      for (const ringRadius of [8.8, 11.4]) {
        const tx = LUMBER_CAMP_POS.x + Math.cos(angle + (ringRadius > 10 ? 0.16 : 0)) * ringRadius;
        const tz = LUMBER_CAMP_POS.z + Math.sin(angle + (ringRadius > 10 ? 0.16 : 0)) * ringRadius;
        if (this.isNearPath4Corridor(tx, tz, 2.6)) {
          continue;
        }
        const scale = 1.1 + (idx % 3) * 0.15;
        this.addTreeToForest(tx, tz, scale, idx % 2 === 0, false);
      }
    });
  }

  /**
   * Platziert aschige, verbrannte Nadelbäume und schroffe Basaltfelsen entlang von Weg 5 zum Höllenschlund.
   */
  private buildCurvedPath5Trees(): void {
    // Glühende, spitze Lavasteine mit Adern entlang des Pfades
    const lavaRockTex = createVeinedLavaRockTexture();
    if (lavaRockTex.map) lavaRockTex.map.repeat.set(1.2, 2.0);
    if (lavaRockTex.emissiveMap) lavaRockTex.emissiveMap.repeat.set(1.2, 2.0);
    if (lavaRockTex.bumpMap) lavaRockTex.bumpMap.repeat.set(1.2, 2.0);

    const basaltMat = new THREE.MeshStandardMaterial({
      color: 0x161313,
      map: lavaRockTex.map ?? undefined,
      emissiveMap: lavaRockTex.emissiveMap ?? undefined,
      emissive: new THREE.Color(0xff3300),
      emissiveIntensity: 1.6,
      bumpMap: lavaRockTex.bumpMap ?? undefined,
      bumpScale: 0.1,
      roughness: 0.88,
      metalness: 0.22,
      flatShading: true,
    });

    for (let i = 1; i < PATH_5_WAYPOINTS.length - 1; i++) {
      const prev = PATH_5_WAYPOINTS[i - 1];
      const curr = PATH_5_WAYPOINTS[i];
      const next = PATH_5_WAYPOINTS[i + 1];

      const dirX = next.x - prev.x;
      const dirZ = next.z - prev.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      const perpX = -dirZ / len;
      const perpZ = dirX / len;

      for (const side of [-1, 1]) {
        for (const dist of [3.5, 6.4]) {
          const tx = curr.x + perpX * side * dist;
          const tz = curr.z + perpZ * side * dist;
          if (this.isNearPath5Corridor(tx, tz, 2.7)) {
            continue;
          }

          const isBeyondFire = tz >= PATH_5_FIRE_POS.z;

          if (isBeyondFire && (i + Math.round(dist)) % 3 === 0) {
            // Basaltfelsformation am Wegesrand erst ab dem Feuerhindernis mit sauberer Bodenverankerung (Clipping)
            const rRadius = 0.95 + (i % 2) * 0.45;
            const rHeight = 3.2 + (i % 3) * 0.8;
            const rock = new THREE.Mesh(
              new THREE.ConeGeometry(rRadius, rHeight, 5),
              basaltMat
            );
            const gy = getTerrainHeight(tx, tz);
            rock.position.set(tx, gy + rHeight / 2 - 1.25, tz);
            rock.rotation.set(0.06 * side, (i + side) * 0.7, 0.04);
            rock.castShadow = true;
            rock.receiveShadow = true;
            this.scene.add(rock);
          } else {
            // Vor dem Feuer: normale lebendige Sommerbäume (isBurned = false); ab dem Feuer: verbrannt (isBurned = true)
            const scale = 0.95 + ((i + Math.round(dist)) % 3) * 0.16;
            this.addTreeToForest(tx, tz, scale, (i + side) % 2 === 0, isBeyondFire);
          }
        }
      }
    }
  }

  /**
   * Platziert Bäume beidseitig entlang des 6. Weges (Jägerpfad) bis zur Lichtung mit der Jagdhütte.
   */
  private buildCurvedPath6Trees(): void {
    for (let i = 1; i < PATH_6_WAYPOINTS.length - 1; i++) {
      const prev = PATH_6_WAYPOINTS[i - 1];
      const curr = PATH_6_WAYPOINTS[i];
      const next = PATH_6_WAYPOINTS[i + 1];

      const dirX = next.x - prev.x;
      const dirZ = next.z - prev.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      const perpX = -dirZ / len;
      const perpZ = dirX / len;

      for (const side of [-1, 1]) {
        for (const dist of [3.6, 6.4]) {
          const tx = curr.x + perpX * side * dist;
          const tz = curr.z + perpZ * side * dist;
          if (
            this.isNearPath6Corridor(tx, tz, 3.2) ||
            this.isNearPath5Corridor(tx, tz, 2.7) ||
            this.isNearPath1Corridor(tx, tz, 2.7)
          ) {
            continue;
          }
          const scale = 0.95 + ((i + Math.round(dist)) % 3) * 0.15;
          this.addTreeToForest(tx, tz, scale, (i + side) % 2 === 0, false);
        }
      }
    }

    // Baumbestände rund um die Burgruine auf Weg 6:
    // Hinter der Ruine erstreckt sich ein weitläufiger, dichter Hochwald.
    // Rechts und links weit zurückgesetzt, damit die Ruine und der Kräutergarten
    // vollkommen unverdeckt bleiben und der Weg komplett frei ist.
    const castleSurroundingTrees: [number, number, number, boolean][] = [
      // 1. Dichter Hochwald hinter der Burgruine (in die Tiefe gestaffelt von X = -52 bis X = -73)
      // Erste Reihe direkt hinter der Ruine
      [-52.0, 21.0, 1.35, true],
      [-52.6, 23.2, 1.40, false],
      [-52.0, 25.4, 1.32, true],
      [-54.2, 19.8, 1.42, false],
      [-54.8, 22.0, 1.45, true],
      [-54.6, 24.4, 1.40, false],
      [-54.2, 26.6, 1.36, true],

      // Tiefenstaffelung 1 (X ca. -56.5 bis -58.5)
      [-56.5, 14.5, 1.38, true],
      [-57.2, 17.0, 1.42, false],
      [-56.8, 19.5, 1.45, true],
      [-57.5, 21.8, 1.48, false],
      [-57.0, 24.2, 1.50, true],
      [-57.8, 26.5, 1.46, false],
      [-56.5, 28.8, 1.42, true],
      [-57.2, 31.0, 1.38, false],
      [-56.8, 33.5, 1.35, true],
      [-58.8, 18.2, 1.44, false],
      [-59.2, 23.0, 1.52, true],
      [-58.5, 27.8, 1.45, false],

      // Tiefenstaffelung 2 (X ca. -60.0 bis -63.5)
      [-60.2, 12.0, 1.40, false],
      [-61.0, 14.8, 1.45, true],
      [-60.5, 17.2, 1.48, false],
      [-61.5, 19.8, 1.52, true],
      [-60.8, 22.4, 1.55, false],
      [-61.8, 24.8, 1.52, true],
      [-60.5, 27.2, 1.48, false],
      [-61.2, 29.5, 1.45, true],
      [-60.8, 32.0, 1.42, false],
      [-61.5, 34.5, 1.38, true],
      [-62.8, 16.5, 1.50, true],
      [-63.2, 21.8, 1.56, false],
      [-62.5, 26.8, 1.52, true],
      [-63.0, 31.5, 1.46, false],

      // Tiefenstaffelung 3 (X ca. -64.5 bis -68.2)
      [-64.5, 11.0, 1.42, true],
      [-65.2, 13.5, 1.46, false],
      [-64.8, 16.0, 1.50, true],
      [-65.8, 18.5, 1.54, false],
      [-65.0, 21.0, 1.58, true],
      [-66.2, 23.5, 1.60, false],
      [-65.2, 26.0, 1.58, true],
      [-66.0, 28.2, 1.54, false],
      [-64.8, 30.8, 1.50, true],
      [-65.5, 33.0, 1.46, false],
      [-64.5, 35.5, 1.40, true],
      [-67.5, 17.2, 1.55, true],
      [-68.0, 22.5, 1.62, false],
      [-67.2, 27.5, 1.58, true],
      [-68.2, 32.2, 1.52, false],

      // Tiefenstaffelung 4 (X ca. -69.0 bis -73.0, majestätischer Waldhorizont)
      [-69.0, 10.0, 1.45, false],
      [-70.2, 12.8, 1.50, true],
      [-69.5, 15.5, 1.55, false],
      [-71.0, 18.0, 1.60, true],
      [-70.0, 20.8, 1.62, false],
      [-71.5, 23.2, 1.65, true],
      [-70.5, 25.8, 1.62, false],
      [-71.8, 28.5, 1.60, true],
      [-70.0, 31.0, 1.55, false],
      [-71.2, 33.8, 1.50, true],
      [-69.5, 36.2, 1.45, false],

      // 2. Rechts der Burgruine (nach Norden weit abgerückt, Z <= 15.8, mind. 4.5m von der Burgwand entfernt)
      [-47.0, 14.8, 1.30, false],
      [-49.8, 15.2, 1.35, true],
      [-52.4, 15.8, 1.40, false],
      [-46.2, 12.5, 1.38, true],
      [-49.2, 12.8, 1.42, false],
      [-52.0, 13.0, 1.35, true],

      // 3. Links der Burgruine (nach Süden weit abgerückt, Z >= 30.6, mind. 4.5m von der Burgwand entfernt)
      [-47.0, 31.4, 1.30, true],
      [-49.8, 31.0, 1.35, false],
      [-52.4, 30.6, 1.40, true],
      [-46.2, 33.8, 1.38, false],
      [-49.2, 33.5, 1.42, true],
      [-52.0, 33.2, 1.35, false],
    ];

    for (const [x, z, scale, dark] of castleSurroundingTrees) {
      this.addTreeToForest(x, z, scale, dark, false);
    }
  }

  /**
   * Platziert Bäume entlang von Weg 7 (Torweg) und dichten Berg- und Nebelwald
   * rund um den Vorplatz sowie hinter den Steinmauern des geschlossenen Tores.
   */
  private buildCurvedPath7Trees(): void {
    for (let i = 1; i < PATH_7_WAYPOINTS.length - 1; i++) {
      const prev = PATH_7_WAYPOINTS[i - 1];
      const curr = PATH_7_WAYPOINTS[i];
      const next = PATH_7_WAYPOINTS[i + 1];

      const dirX = next.x - prev.x;
      const dirZ = next.z - prev.z;
      const len = Math.hypot(dirX, dirZ) || 1;
      const perpX = -dirZ / len;
      const perpZ = dirX / len;

      for (const side of [-1, 1]) {
        for (const dist of [3.4, 6.2]) {
          const tx = curr.x + perpX * side * dist;
          const tz = curr.z + perpZ * side * dist;
          if (
            this.isNearPath7Corridor(tx, tz, 2.7) ||
            this.isNearPath6Corridor(tx, tz, 2.7) ||
            this.isNearPath1Corridor(tx, tz, 2.7)
          ) {
            continue;
          }
          const scale = 0.95 + ((i + Math.round(dist)) % 3) * 0.15;
          this.addTreeToForest(tx, tz, scale, (i + side) % 2 === 0, false);
        }
      }
    }

    // Dichte Fichten und Bergwaldbäume hinter und seitlich der Steinmauern des Tores
    const gateCos = Math.cos(CLOSED_GATE_POS.rotationY);
    const gateSin = Math.sin(CLOSED_GATE_POS.rotationY);
    const gateTreesLocal: [number, number, number, boolean][] = [
      // Direkt hinter den Mauern und dem Tor (lokales Z < -2.0)
      [-10.5, -3.2, 1.35, true],
      [-7.2, -4.5, 1.4, false],
      [-3.8, -3.8, 1.3, true],
      [0.0, -4.2, 1.45, false],
      [3.8, -3.8, 1.3, true],
      [7.2, -4.5, 1.4, false],
      [10.5, -3.2, 1.35, true],

      // Zweite Reihe tiefer im Bergwald dahinter
      [-9.0, -7.5, 1.45, false],
      [-4.5, -8.0, 1.5, true],
      [0.0, -8.2, 1.55, false],
      [4.5, -8.0, 1.5, true],
      [9.0, -7.5, 1.45, false],

      // Flankierende Bäume am Rand des Vorplatzes vor den Mauern
      [-11.5, 2.5, 1.25, false],
      [-10.2, 6.0, 1.3, true],
      [11.5, 2.5, 1.25, false],
      [10.2, 6.0, 1.3, true],
    ];

    for (const [lx, lz, scale, dark] of gateTreesLocal) {
      const wx = CLOSED_GATE_POS.x + lx * gateCos + lz * gateSin;
      const wz = CLOSED_GATE_POS.z - lx * gateSin + lz * gateCos;
      if (!this.isNearPath7Corridor(wx, wz, 3.0)) {
        this.addTreeToForest(wx, wz, scale, dark, false);
      }
    }
  }

  /**
   * Verteilt farbenfrohe Waldblumen (Buschwindröschen, Vergissmeinnicht, Waldglockenblumen,
   * Goldhahnenfuß und Waldnelken) auf den grünen Wiesenflächen entlang aller 7 Waldwege
   * sowie im Waldsaum rund um die zentrale Kreuzungslichtung.
   */
  private buildGrasslandWildflowers(): void {
    const availableTypes: FlowerType[] = [
      'anemone',
      'forget_me_not',
      'bellflower',
      'buttercup',
      'campion',
      'mixed',
    ];

    const flowerSpots: FlowerClusterOptions[] = [];

    // 1. Farbenfrohe Blumentuffs im Waldsaum rund um die Kreuzungslichtung (Radius 8.4m bis 13.5m)
    for (let i = 0; i < SEVEN_PATHS.length; i++) {
      const midAngle = SEVEN_PATHS[i].angleRad + Math.PI / 7;
      for (const r of [8.8, 11.2, 13.0]) {
        for (const angleOffset of [-0.08, 0.08]) {
          const angle = midAngle + angleOffset + Math.sin(r * 2.3 + i) * 0.04;
          const fx = Math.sin(angle) * r;
          const fz = -Math.cos(angle) * r;

          if (this.isPositionOnGreenGrass(fx, fz)) {
            const type =
              availableTypes[
                (i * 3 + Math.round(r * 2) + (angleOffset > 0 ? 1 : 0)) % availableTypes.length
              ];
            const scale = 0.88 + ((i + Math.round(r)) % 3) * 0.12;
            flowerSpots.push({
              x: fx,
              z: fz,
              type,
              scale,
              rotationY: (i * 1.7 + r * 3) % (Math.PI * 2),
            });
          }
        }
      }
    }

    // 2. Entlang aller 7 Waldwege beidseitig im weichen Wiesengras
    const allPaths = [
      { id: 1, waypoints: PATH_1_WAYPOINTS, preferredType: 'anemone' as FlowerType },
      { id: 2, waypoints: PATH_2_WAYPOINTS, preferredType: 'forget_me_not' as FlowerType },
      { id: 3, waypoints: PATH_3_WAYPOINTS, preferredType: 'bellflower' as FlowerType },
      { id: 4, waypoints: PATH_4_WAYPOINTS, preferredType: 'buttercup' as FlowerType },
      { id: 5, waypoints: PATH_5_WAYPOINTS, preferredType: 'campion' as FlowerType },
      { id: 6, waypoints: PATH_6_WAYPOINTS, preferredType: 'mixed' as FlowerType },
      { id: 7, waypoints: PATH_7_WAYPOINTS, preferredType: 'anemone' as FlowerType },
    ];

    for (const p of allPaths) {
      const wps = p.waypoints;
      for (let i = 0; i < wps.length - 1; i++) {
        const a = wps[i];
        const b = wps[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        if (len < 0.001) continue;

        const ux = dx / len;
        const uz = dz / len;
        const perpX = -uz;
        const perpZ = ux;

        const tSteps = [0.20, 0.45, 0.70, 0.90];

        for (const t of tSteps) {
          const segX = a.x + dx * t;
          const segZ = a.z + dz * t;

          for (const side of [-1, 1]) {
            const distOptions = [2.2, 3.8, 5.5];
            for (let dIdx = 0; dIdx < distOptions.length; dIdx++) {
              if ((i * 4 + Math.round(t * 10) + dIdx + (side > 0 ? 1 : 0)) % 2 !== 0) {
                continue;
              }

              const baseDist = distOptions[dIdx];
              const jitterDist = baseDist + Math.sin(t * 9.0 + side * 3.5 + p.id) * 0.35;
              const jitterAlong = Math.cos(t * 8.0 + dIdx * 2.1) * 0.4;

              const fx = segX + ux * jitterAlong + perpX * side * jitterDist;
              const fz = segZ + uz * jitterAlong + perpZ * side * jitterDist;

              if (!this.isPositionOnGreenGrass(fx, fz)) {
                continue;
              }

              const typeCandidate =
                dIdx === 0 && (i + side) % 2 === 0
                  ? p.preferredType
                  : availableTypes[(i * 3 + Math.round(t * 7) + dIdx + p.id) % availableTypes.length];
              const scale = 0.85 + ((i + dIdx + p.id) % 3) * 0.12;
              const rotationY = (i * 1.3 + t * 4 + side * 2) * 1.1;

              flowerSpots.push({ x: fx, z: fz, type: typeCandidate, scale, rotationY });
            }
          }
        }
      }
    }

    // 3. Wiesenblumen rund um das geschlossene Tor
    const gateClearingFlowers: Array<{ lx: number; lz: number; type: FlowerType; scale: number }> = [
      { lx: -8.5, lz: 4.5, type: 'anemone', scale: 1.05 },
      { lx: -6.2, lz: 7.2, type: 'bellflower', scale: 0.95 },
      { lx: -9.8, lz: 1.5, type: 'forget_me_not', scale: 1.1 },
      { lx: 8.5, lz: 4.8, type: 'buttercup', scale: 1.0 },
      { lx: 6.8, lz: 7.5, type: 'campion', scale: 1.05 },
      { lx: 9.6, lz: 1.8, type: 'mixed', scale: 0.95 },
      { lx: -4.5, lz: 8.2, type: 'forget_me_not', scale: 1.0 },
      { lx: 4.8, lz: 8.0, type: 'anemone', scale: 1.05 },
    ];

    const gateCos = Math.cos(CLOSED_GATE_POS.rotationY);
    const gateSin = Math.sin(CLOSED_GATE_POS.rotationY);

    for (const spot of gateClearingFlowers) {
      const wx = CLOSED_GATE_POS.x + spot.lx * gateCos + spot.lz * gateSin;
      const wz = CLOSED_GATE_POS.z - spot.lx * gateSin + spot.lz * gateCos;

      if (this.isPositionOnGreenGrass(wx, wz)) {
        flowerSpots.push({
          x: wx,
          z: wz,
          type: spot.type,
          scale: spot.scale,
          rotationY: Math.random() * Math.PI * 2,
        });
      }
    }

    // Alle Blumen als genau 8 hochoptimierte Material-Meshes der Szene hinzufügen
    if (flowerSpots.length > 0) {
      const mergedFlowersGroup = buildMergedFlowerClusters(flowerSpots);
      this.scene.add(mergedFlowersGroup);
    }
  }

  /**
   * Prüft, ob an einer Koordinate opakes 3D-Wiesengras wachsen darf.
   * Erlaubt weiche Grasbüschel bis an den natürlichen Wegsaum (2.0m),
   * schließt aber strikt alle Wege, Schauplätze, den Lavakessel sowie die alpine Schneezone aus.
   */
  private isPositionForMeadowGrass(x: number, z: number): boolean {
    const distFromCenter = Math.hypot(x, z);
    if (distFromCenter < 7.8 || distFromCenter > 68.0) {
      return false;
    }

    // 1. Pfade (Weicher Saum ab ca. 2.0m Abstand zur Wegmitte; Teufelsweg 5 breiter freihalten)
    if (
      this.isNearPath1Corridor(x, z, 1.95) ||
      this.isNearPath2Corridor(x, z, 1.95) ||
      this.isNearPath3Corridor(x, z, 1.95) ||
      this.isNearPath4Corridor(x, z, 1.95) ||
      this.isNearPath5Corridor(x, z, 3.6) ||
      this.isNearPath6Corridor(x, z, 1.95) ||
      this.isNearPath7Corridor(x, z, 1.95)
    ) {
      return false;
    }

    // 2. Alpine Schneezone am Bergwerk / Nordost-Wald (analog TerrainSplatMap.ts inkl. Übergangspuffer)
    if (x >= -1.0 && x <= 62.0 && z <= -28.5) {
      return false;
    }
    if (Math.hypot(x - CAVE_ENTRANCE_POS.x, z - CAVE_ENTRANCE_POS.z) < 23.5) {
      return false;
    }

    // 3. Lavakrater & Feuerhindernis auf Weg 5
    if (Math.hypot(x - HELL_CHASM_POS.x, z - HELL_CHASM_POS.z) < 25.0) {
      return false;
    }
    if (Math.hypot(x - PATH_5_FIRE_POS.x, z - PATH_5_FIRE_POS.z) < 4.2) {
      return false;
    }

    // 4. Übrige Schauplätze, Wasserflächen und Bauten
    if (Math.hypot(x - CLOSED_GATE_POS.x, z - CLOSED_GATE_POS.z) < 6.4) {
      return false;
    }
    if (Math.hypot(x - POND_CENTER_POS.x, z - POND_CENTER_POS.z) < POND_CENTER_POS.radius + 1.4) {
      return false;
    }
    if (Math.hypot(x - WEIR_BRIDGE_POS.x, z - WEIR_BRIDGE_POS.z) < 10.5) {
      return false;
    }
    if (Math.hypot(x - LUMBER_CAMP_POS.x, z - LUMBER_CAMP_POS.z) < LUMBER_CAMP_POS.radius + 1.6) {
      return false;
    }
    if (Math.hypot(x - HUNTING_LODGE_POS.x, z - HUNTING_LODGE_POS.z) < HUNTING_LODGE_POS.radius + 1.6) {
      return false;
    }

    return true;
  }

  /**
   * Verteilt opake 3D-Wiesengras-Büschel als ein einziges InstancedMesh (1 Draw Call,
   * Wind-Vertex-Shader, automatische Mobile-Drosselung) im sichtbaren Waldsaum,
   * an allen grünen Wegrändern und rund um die Lichtungen.
   */
  private buildMeadowGrass(): void {
    const isMobile = this.isMobileDevice;
    const maxTufts = isMobile ? 1300 : 2800;
    const spots: MeadowGrassSpot[] = [];

    // Deterministischer Mulberry32-PRNG für reproduzierbare, natürliche Wiesenverteilung
    let seed = 0x7e9e42a1;
    const nextRand = (): number => {
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };

    const tryAddTuft = (x: number, z: number, edgeBias = 1.0): boolean => {
      if (spots.length >= maxTufts) return false;
      if (!this.isPositionForMeadowGrass(x, z)) return false;

      const groundY = getTerrainHeight(x, z);
      spots.push({
        x,
        // 2.5cm im Boden verankert, damit an Hanglagen keine Büschel schweben
        y: groundY - 0.025,
        z,
        scale: (0.76 + nextRand() * 0.56) * edgeBias,
        scaleY: 0.82 + nextRand() * 0.44,
        rotationY: nextRand() * Math.PI * 2,
        tiltX: (nextRand() - 0.5) * 0.14,
        tiltZ: (nextRand() - 0.5) * 0.14,
        colorSeed: nextRand(),
      });
      return true;
    };

    const tryAddClump = (
      cx: number,
      cz: number,
      clumpCount: number,
      spread: number,
      edgeBias: number
    ): void => {
      if (!tryAddTuft(cx, cz, edgeBias)) return;
      for (let k = 1; k < clumpCount; k++) {
        const ang = nextRand() * Math.PI * 2;
        const dist = 0.2 + nextRand() * spread;
        tryAddTuft(cx + Math.cos(ang) * dist, cz + Math.sin(ang) * dist, edgeBias * (0.85 + nextRand() * 0.25));
      }
    };

    // 1. Zentrale Waldkreuzung & umgebender Waldsaum (Radius 7.9m bis 23.5m)
    const clearingClumpAttempts = isMobile ? 260 : 540;
    for (let i = 0; i < clearingClumpAttempts && spots.length < maxTufts; i++) {
      const angle = nextRand() * Math.PI * 2;
      const r = 7.9 + Math.pow(nextRand(), 0.85) * 15.6;
      const gx = Math.sin(angle) * r;
      const gz = -Math.cos(angle) * r;
      const edgeBias = r < 10.2 ? 0.88 : 1.04;
      const clumpSize = r < 15.0 && nextRand() > 0.35 ? 2 : 1;
      tryAddClump(gx, gz, clumpSize, 0.55, edgeBias);
    }

    // 2. Beidseitig entlang aller 7 Waldwege (vom weichen Wegsaum 2.0m bis tief in die Wiese 7.8m)
    const allPaths: readonly (readonly PathPoint2D[])[] = [
      PATH_1_WAYPOINTS,
      PATH_2_WAYPOINTS,
      PATH_3_WAYPOINTS,
      PATH_4_WAYPOINTS,
      PATH_5_WAYPOINTS,
      PATH_6_WAYPOINTS,
      PATH_7_WAYPOINTS,
    ];
    const stepLen = isMobile ? 1.55 : 0.92;

    for (const wps of allPaths) {
      for (let i = 0; i < wps.length - 1 && spots.length < maxTufts; i++) {
        const a = wps[i];
        const b = wps[i + 1];
        const dx = b.x - a.x;
        const dz = b.z - a.z;
        const len = Math.hypot(dx, dz);
        if (len < 0.001) continue;

        const ux = dx / len;
        const uz = dz / len;
        const perpX = -uz;
        const perpZ = ux;
        const steps = Math.max(1, Math.floor(len / stepLen));

        for (let s = 0; s < steps && spots.length < maxTufts; s++) {
          const t = (s + nextRand() * 0.85) / steps;
          const segX = a.x + dx * t;
          const segZ = a.z + dz * t;

          for (const side of [-1, 1]) {
            // Weicher Gras-Saum nah am Weg (2.05m - 3.35m)
            const nearDist = 2.05 + nextRand() * 1.30;
            const nearAlong = (nextRand() - 0.5) * 0.65;
            tryAddClump(
              segX + ux * nearAlong + perpX * side * nearDist,
              segZ + uz * nearAlong + perpZ * side * nearDist,
              nextRand() > 0.55 ? 2 : 1,
              0.42,
              0.88
            );

            // Dichtere Wiesen-Büschel im offenen Seitenraum (3.5m - 7.8m)
            const farDist = 3.5 + nextRand() * 4.3;
            const farAlong = (nextRand() - 0.5) * 0.9;
            tryAddClump(
              segX + ux * farAlong + perpX * side * farDist,
              segZ + uz * farAlong + perpZ * side * farDist,
              !isMobile && nextRand() > 0.45 ? 2 : 1,
              0.58,
              1.05
            );
          }
        }
      }
    }

    // 3. Schauplatz-Wiesenränder rund um die sonnigen Lichtungen
    const meadowClearings: Array<{ x: number; z: number; minR: number; maxR: number }> = [
      { x: CLOSED_GATE_POS.x, z: CLOSED_GATE_POS.z, minR: 6.6, maxR: 13.5 },
      { x: POND_CENTER_POS.x, z: POND_CENTER_POS.z, minR: POND_CENTER_POS.radius + 1.6, maxR: POND_CENTER_POS.radius + 8.5 },
      { x: WEIR_BRIDGE_POS.x, z: WEIR_BRIDGE_POS.z, minR: 10.8, maxR: 17.0 },
      { x: LUMBER_CAMP_POS.x, z: LUMBER_CAMP_POS.z, minR: LUMBER_CAMP_POS.radius + 1.8, maxR: LUMBER_CAMP_POS.radius + 8.0 },
      { x: HUNTING_LODGE_POS.x, z: HUNTING_LODGE_POS.z, minR: HUNTING_LODGE_POS.radius + 1.8, maxR: HUNTING_LODGE_POS.radius + 8.0 },
    ];
    const clearingAttemptsEach = isMobile ? 28 : 65;

    for (const clearing of meadowClearings) {
      for (let i = 0; i < clearingAttemptsEach && spots.length < maxTufts; i++) {
        const ang = nextRand() * Math.PI * 2;
        const r = clearing.minR + nextRand() * (clearing.maxR - clearing.minR);
        tryAddClump(
          clearing.x + Math.cos(ang) * r,
          clearing.z + Math.sin(ang) * r,
          nextRand() > 0.5 ? 2 : 1,
          0.52,
          0.98
        );
      }
    }

    if (spots.length > 0) {
      this.meadowGrass = buildInstancedMeadowGrass(spots, this.getTerrainPreset());
      this.scene.add(this.meadowGrass.mesh);
    }
  }

  /**
   * Verteilt idyllische Waldpilze (Fliegenpilze, Steinpilze, Pfifferlinge und bunte Mischgruppen)
   * ausschließlich auf den grünen Waldboden-Flächen unter den Bäumen – niemals auf braunen Wegen oder Plätzen.
   */
  private buildForestMushrooms(): void {
    const mushroomSpots: MushroomClusterOptions[] = [];

    // 1. Pilze unter Bäumen im dichten Waldring zwischen den 7 Pfaden
    for (let i = 0; i < SEVEN_PATHS.length; i++) {
      const baseAngle = SEVEN_PATHS[i].angleRad + Math.PI / 7;

      for (let r = 10.2; r <= 36; r += 3.8) {
        // Natürlicher Rhythmus: nicht unter jedem Baum, sondern alle paar Schritte
        if ((i * 3 + Math.round(r)) % 3 !== 0) {
          continue;
        }

        const offset = (i + Math.round(r)) % 2 === 0 ? 0.08 : -0.08;
        const angle = baseAngle + offset;
        const bx = Math.sin(angle) * r;
        const bz = -Math.cos(angle) * r;

        // Direkt unter dem Baum am Fuß des Stammes platzieren
        const shiftAngle = angle + 1.25;
        const mx = bx + Math.cos(shiftAngle) * 0.55;
        const mz = bz + Math.sin(shiftAngle) * 0.55;

        // Strikte Prüfung: Pilze dürfen ausschließlich auf Grünflächen stehen
        if (!this.isPositionOnGreenGrass(mx, mz)) {
          continue;
        }

        const types: MushroomType[] = ['fly_agaric', 'bolete', 'chanterelle', 'mixed'];
        const type = types[(i + Math.round(r / 2)) % types.length];
        const scale = 0.82 + ((i + Math.round(r)) % 3) * 0.12;

        mushroomSpots.push({
          x: mx,
          z: mz,
          type,
          scale,
          rotationY: shiftAngle,
        });
      }
    }

    // 2. Gezielte Pilznester an markanten Waldbäumen auf echten Grünflächen
    const specificMushroomSpots: Array<{
      x: number;
      z: number;
      type: MushroomType;
      scale: number;
    }> = [
      // Am Waldrand um die Kreuzung (auf den grünen Grasflächen zwischen den 7 Wegen)
      { x: -4.8, z: -9.8, type: 'fly_agaric', scale: 0.95 },
      { x: 5.2, z: -9.8, type: 'bolete', scale: 1.05 },
      { x: 10.8, z: -2.6, type: 'chanterelle', scale: 0.9 },
      { x: 8.8, z: 7.2, type: 'fly_agaric', scale: 1.0 },
      { x: -8.8, z: 7.2, type: 'mixed', scale: 0.92 },
      { x: -11.0, z: -2.4, type: 'bolete', scale: 0.95 },

      // Weg 1 (Silberstollen): Im dichten Fichtenwald unter den Bergbäumen
      { x: -4.8, z: -18.5, type: 'fly_agaric', scale: 0.95 },
      { x: -4.6, z: -25.8, type: 'bolete', scale: 1.0 },
      { x: 2.2, z: -35.5, type: 'chanterelle', scale: 0.9 },
      { x: 8.2, z: -43.0, type: 'mixed', scale: 0.88 },

      // Weg 2 (Nixenteich): Am moosigen Waldbodensaum
      { x: 12.8, z: -17.5, type: 'chanterelle', scale: 1.0 },
      { x: 18.5, z: -21.8, type: 'fly_agaric', scale: 0.92 },
      { x: 27.2, z: -24.5, type: 'bolete', scale: 1.05 },

      // Weg 3 (Wehrbrücke / Quellenweg): Unter den Auwaldbäumen
      { x: 14.8, z: -2.2, type: 'bolete', scale: 1.05 },
      { x: 21.2, z: 4.5, type: 'chanterelle', scale: 0.95 },
      { x: 25.8, z: 8.8, type: 'fly_agaric', scale: 1.0 },

      // Weg 4 (Holzfällerlager): Im Fichtenwald vor der Rodung
      { x: 9.8, z: 18.2, type: 'fly_agaric', scale: 1.05 },
      { x: 14.2, z: 25.8, type: 'bolete', scale: 0.95 },
      { x: 17.8, z: 34.2, type: 'mixed', scale: 1.0 },

      // Weg 6 (Jägerpfad): Im urigen Jagdrevierwald
      { x: -16.8, z: 10.8, type: 'fly_agaric', scale: 1.0 },
      { x: -24.8, z: 14.5, type: 'bolete', scale: 1.05 },
      { x: -32.5, z: 15.2, type: 'mixed', scale: 0.95 },
      { x: -35.2, z: 28.5, type: 'chanterelle', scale: 0.95 },

      // Weg 7 (Torweg): Im uralten Nebel- und Bergwald vor dem verschlossenen Tor
      { x: -14.5, z: -16.2, type: 'bolete', scale: 1.0 },
      { x: -22.2, z: -25.5, type: 'fly_agaric', scale: 0.95 },
      { x: -30.8, z: -27.8, type: 'mixed', scale: 1.05 },
      { x: -36.5, z: -37.2, type: 'chanterelle', scale: 0.95 },
    ];

    for (const spot of specificMushroomSpots) {
      if (!this.isPositionOnGreenGrass(spot.x, spot.z)) {
        continue;
      }

      mushroomSpots.push({
        x: spot.x,
        z: spot.z,
        type: spot.type,
        scale: spot.scale,
        rotationY: Math.sin(spot.x * 2.3 + spot.z) * Math.PI,
      });
    }

    if (mushroomSpots.length > 0) {
      const mergedMushrooms = buildMergedMushroomClusters(mushroomSpots);
      this.scene.add(mergedMushrooms);
    }
  }

  /**
   * Platziert malerische, üppige Wald- und Uferbüsche (Beerensträucher, Farne, dichte Laubbüsche)
   * unter den Bäumen und im ansteigenden Waldhang hinter dem Nixenteich.
   */
  private buildNixiePondBushes(): void {
    const bushInstances: ForestBushInstance[] = [];

    // Halbring hinter dem Teich: Winkel von Nordosten über Osten bis Südosten (-1.70 bis +1.80)
    const angles = [
      -1.70, -1.45, -1.20, -0.95, -0.70, -0.45, -0.20,
       0.05,  0.30,  0.55,  0.80,  1.05,  1.30,  1.55,  1.80
    ];

    // Farbige Blüten am Nixenteich: Jeweils eine Farbe pro Busch (Rot, Weiß, Gelb, Lila)
    const flowerColors: BushFlowerColor[] = ['red', 'white', 'yellow', 'purple'];

    angles.forEach((angle, idx) => {
      // 1. Buschreihe: Am Ufersaum direkt hinter dem Teich vor der ersten Baumreihe (Radius 4.9 bis 5.6 m)
      const r1 = 4.9 + (idx % 3) * 0.32;
      const bx1 = POND_CENTER_POS.x + Math.cos(angle) * r1;
      const bz1 = POND_CENTER_POS.z + Math.sin(angle) * r1;

      if (!this.isNearCurvedCorridor(bx1, bz1, PATH_2_WAYPOINTS, undefined, 2.0)) {
        const types: BushType[] = ['fern_bush', 'berry_bush', 'lush_bush'];
        bushInstances.push({
          x: bx1,
          z: bz1,
          scale: 0.90 + (idx % 4) * 0.14,
          rotationY: angle + 0.6,
          type: types[idx % types.length],
          flowerColor: flowerColors[idx % flowerColors.length],
        });
      }

      // 2. Buschreihe: Direkt unter den Bäumen der ersten und zweiten Reihe (Radius 6.4 bis 7.8 m)
      if (idx % 2 === 0) {
        const r2 = 6.4 + ((idx * 2) % 3) * 0.52;
        const offsetAngle = angle + 0.12;
        const bx2 = POND_CENTER_POS.x + Math.cos(offsetAngle) * r2;
        const bz2 = POND_CENTER_POS.z + Math.sin(offsetAngle) * r2;

        if (
          !this.isNearCurvedCorridor(bx2, bz2, PATH_2_WAYPOINTS, undefined, 2.0) &&
          !this.isNearPath3Corridor(bx2, bz2, 2.4)
        ) {
          const types: BushType[] = ['lush_bush', 'berry_bush', 'fern_bush'];
          bushInstances.push({
            x: bx2,
            z: bz2,
            scale: 1.15 + (idx % 3) * 0.18,
            rotationY: angle - 0.4,
            type: types[(idx + 1) % types.length],
            flowerColor: flowerColors[(idx + 2) % flowerColors.length],
          });
        }
      }

      // 3. Buschreihe: Ausladende, üppige Hintergrundbüsche am dichten Waldhang hinter den Bäumen (Radius 8.2 bis 9.3 m)
      if (idx % 3 === 0) {
        const r3 = 8.2 + (idx % 2) * 0.75;
        const offsetAngle = angle - 0.08;
        const bx3 = POND_CENTER_POS.x + Math.cos(offsetAngle) * r3;
        const bz3 = POND_CENTER_POS.z + Math.sin(offsetAngle) * r3;

        if (
          !this.isNearCurvedCorridor(bx3, bz3, PATH_2_WAYPOINTS, undefined, 2.0) &&
          !this.isNearPath3Corridor(bx3, bz3, 2.4)
        ) {
          bushInstances.push({
            x: bx3,
            z: bz3,
            scale: 1.35 + (idx % 2) * 0.22,
            rotationY: angle + 1.2,
            type: 'lush_bush',
            flowerColor: flowerColors[(idx + 1) % flowerColors.length],
          });
        }
      }
    });

    if (bushInstances.length > 0) {
      const bushesGroup = buildMergedForestBushes(bushInstances);
      this.scene.add(bushesGroup);
    }
  }



  /**
   * Errichtet eine monumentale, schroffe Felsenkulisse aus spitzen, hohen, dunklen Basalt- und Obsidianzacken
   * direkt hinter dem feurigen Höllenschlund am Ende von Weg 5.
   */
  private buildHellChasmBackdropRocks(): void {
    const rockGroup = new THREE.Group();
    rockGroup.name = 'HellChasmBackdropRocks';

    // Prozedurale Basalt- und Obsidianfels-Textur mit hellen roten, glühenden Magma-Adern
    const lavaRockTex = createVeinedLavaRockTexture();
    if (lavaRockTex.map) {
      lavaRockTex.map.repeat.set(1.5, 3.2);
    }
    if (lavaRockTex.emissiveMap) {
      lavaRockTex.emissiveMap.repeat.set(1.5, 3.2);
    }
    if (lavaRockTex.bumpMap) {
      lavaRockTex.bumpMap.repeat.set(1.5, 3.2);
    }

    const rockMats = [
      new THREE.MeshStandardMaterial({
        color: 0x161312,
        map: lavaRockTex.map ?? undefined,
        emissiveMap: lavaRockTex.emissiveMap ?? undefined,
        emissive: new THREE.Color(0xff3300),
        emissiveIntensity: 2.0,
        bumpMap: lavaRockTex.bumpMap ?? undefined,
        bumpScale: 0.12,
        roughness: 0.88,
        metalness: 0.22,
        flatShading: true,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x221a17,
        map: lavaRockTex.map ?? undefined,
        emissiveMap: lavaRockTex.emissiveMap ?? undefined,
        emissive: new THREE.Color(0xff4408),
        emissiveIntensity: 1.8,
        bumpMap: lavaRockTex.bumpMap ?? undefined,
        bumpScale: 0.1,
        roughness: 0.9,
        metalness: 0.18,
        flatShading: true,
      }),
      new THREE.MeshStandardMaterial({
        color: 0x2a1e1a,
        map: lavaRockTex.map ?? undefined,
        emissiveMap: lavaRockTex.emissiveMap ?? undefined,
        emissive: new THREE.Color(0xff2200),
        emissiveIntensity: 1.6,
        bumpMap: lavaRockTex.bumpMap ?? undefined,
        bumpScale: 0.1,
        roughness: 0.86,
        metalness: 0.24,
        flatShading: true,
      }),
    ];

    // Felsformationen: Zwei Drittel (ca. 240 Grad) des Lavasees mit spitzen, hohen Basaltzacken umschließen
    // Der Zugang vom Weg 5 her (Norden, ca. -90 Grad) bleibt frei, während Osten, Süden und Westen wie ein Kessel umrahmt sind.
    const rockConfigs: Array<{
      rx: number;
      rz: number;
      baseRadius: number;
      height: number;
      rotY: number;
      tiltX: number;
      tiltZ: number;
      matIdx: number;
    }> = [];

    const startAngle = -0.52; // -30 Grad (Osten)
    const endAngle = 3.66;   // +210 Grad (Westen) -> exakt 240 Grad (zwei Drittel des Umfangs)
    const totalAngle = endAngle - startAngle;

    // 1. Innerer Felsenkranz (18 scharfe Basaltnadeln direkt am Kraterrand)
    const innerCount = 18;
    for (let i = 0; i < innerCount; i++) {
      const frac = i / (innerCount - 1);
      const angle = startAngle + frac * totalAngle + Math.sin(i * 3.7) * 0.08;
      const rad = 10.2 + Math.sin(i * 2.3) * 1.3;
      const rx = Math.cos(angle) * rad;
      const rz = Math.sin(angle) * rad;
      const height = 12.5 + ((i * 7) % 5) * 1.2;
      const baseRadius = 2.4 + ((i * 3) % 4) * 0.28;
      const rotY = (i * 1.618) % (Math.PI * 2);
      const tiltX = Math.sin(angle) * 0.07;
      const tiltZ = -Math.cos(angle) * 0.07;
      const matIdx = i % 3;
      rockConfigs.push({ rx, rz, baseRadius, height, rotY, tiltX, tiltZ, matIdx });
    }

    // 2. Äußerer Ring: Monumentaler Felsengrat in zweiter Reihe (18 hohe Basaltzacken bis 24m)
    const outerCount = 18;
    for (let i = 0; i < outerCount; i++) {
      const frac = (i + 0.5) / outerCount;
      const angle = startAngle + frac * totalAngle + Math.cos(i * 4.1) * 0.07;
      const rad = 14.8 + Math.cos(i * 2.9) * 1.8;
      const rx = Math.cos(angle) * rad;
      const rz = Math.sin(angle) * rad;
      const height = 18.0 + ((i * 5) % 6) * 1.4;
      const baseRadius = 3.4 + ((i * 4) % 4) * 0.35;
      const rotY = (i * 2.718) % (Math.PI * 2);
      const tiltX = Math.sin(angle) * 0.09;
      const tiltZ = -Math.cos(angle) * 0.09;
      const matIdx = (i + 1) % 3;
      rockConfigs.push({ rx, rz, baseRadius, height, rotY, tiltX, tiltZ, matIdx });
    }

    // Alle 36 Basaltzacken nach Material zu genau 3 Draw Calls zusammenführen (statt 36 Einzel-Meshes)
    const geometriesByMat: THREE.BufferGeometry[][] = [[], [], []];
    const tmpMatrix = new THREE.Matrix4();
    const tmpPos = new THREE.Vector3();
    const tmpEuler = new THREE.Euler();
    const tmpQuat = new THREE.Quaternion();
    const tmpScale = new THREE.Vector3(1, 1, 1);

    for (const r of rockConfigs) {
      // Höhe um 4.0m vergrößern und Felsen um 3.5m tief im Boden versenken,
      // damit selbst an steilen Kraterhängen kein Basisfelsen in der Luft schwebt, sondern satt clippt!
      const totalHeight = r.height + 4.0;
      const rawGeo = new THREE.ConeGeometry(r.baseRadius, totalHeight, 6);
      const geo = rawGeo.index ? rawGeo.toNonIndexed() : rawGeo;
      if (geo !== rawGeo) rawGeo.dispose();

      const wx = HELL_CHASM_POS.x + r.rx;
      const wz = HELL_CHASM_POS.z + r.rz;
      const groundY = getTerrainHeight(wx, wz);
      tmpPos.set(wx, groundY + totalHeight / 2 - 3.5, wz);
      tmpEuler.set(r.tiltX, r.rotY, r.tiltZ);
      tmpQuat.setFromEuler(tmpEuler);
      tmpMatrix.compose(tmpPos, tmpQuat, tmpScale);
      geo.applyMatrix4(tmpMatrix);

      geometriesByMat[r.matIdx].push(geo);
    }

    for (let mIdx = 0; mIdx < geometriesByMat.length; mIdx++) {
      const list = geometriesByMat[mIdx];
      if (list.length === 0) continue;
      const merged = BufferGeometryUtils.mergeGeometries(list, false);
      for (const g of list) g.dispose();
      if (merged) {
        const mergedRockMesh = new THREE.Mesh(merged, rockMats[mIdx]);
        mergedRockMesh.castShadow = false; // Kraterkessel liegt tief im roten Nebel; spart Shadow-Pass-Kosten
        mergedRockMesh.receiveShadow = true;
        rockGroup.add(mergedRockMesh);
      }
    }

    this.scene.add(rockGroup);
  }

  /**
   * Erzeugt ein hochperformantes Partikelsystem für taumelnden Schneefall in der alpinen Zone
   * entlang des oberen Wegabschnitts von Weg 1 und über dem gesamten Bergmassiv vor der Mine.
   */
  private buildSnowfallSystem(): void {
    if (typeof document === 'undefined') return;

    // Weiche Schneeflocken-Sprite-Textur mit zartem Glow
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 28);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.35, 'rgba(240, 248, 255, 0.85)');
    grad.addColorStop(0.70, 'rgba(220, 238, 255, 0.35)');
    grad.addColorStop(1.0, 'rgba(200, 230, 255, 0.0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(32, 32, 28, 0, Math.PI * 2);
    ctx.fill();

    const flakeTexture = new THREE.CanvasTexture(canvas);
    flakeTexture.needsUpdate = true;

    const flakeCount = 550;
    const flakePositions = new Float32Array(flakeCount * 3);
    this.snowfallFlakes = [];

    for (let i = 0; i < flakeCount; i++) {
      let x = 0;
      let z = 0;
      let topY = 16.0;

      if (i < 250) {
        // Flocken über dem Minenplateau und Felsmassiv
        const angle = Math.random() * Math.PI * 2;
        const rad = Math.random() * 16.0;
        x = CAVE_ENTRANCE_POS.x + Math.sin(angle) * rad;
        z = CAVE_ENTRANCE_POS.z + Math.cos(angle) * rad;
        const ground = getTerrainHeight(x, z);
        topY = ground + 9.0 + Math.random() * 8.0;
      } else {
        // Flocken entlang des oberen Pfades von Weg 1 (erst ab z <= -29 m in der Steilkurve)
        const t = Math.random();
        const cx = 4.0 + t * 18.0 + (Math.random() - 0.5) * 8.0;
        const cz = -29.0 - t * 16.0 + (Math.random() - 0.5) * 8.0;
        x = cx;
        z = cz;
        const ground = getTerrainHeight(x, z);
        topY = ground + 7.5 + Math.random() * 6.0;
      }

      const groundY = getTerrainHeight(x, z);
      const startY = groundY + Math.random() * (topY - groundY);

      flakePositions[i * 3 + 0] = x;
      flakePositions[i * 3 + 1] = startY;
      flakePositions[i * 3 + 2] = z;

      this.snowfallFlakes.push({
        topY,
        speedY: 0.75 + Math.random() * 0.95,
        swaySpeed: 1.2 + Math.random() * 2.2,
        phase: Math.random() * Math.PI * 2,
      });
    }

    const flakeGeo = new THREE.BufferGeometry();
    flakeGeo.setAttribute('position', new THREE.BufferAttribute(flakePositions, 3));

    const flakeMat = new THREE.PointsMaterial({
      size: 0.28,
      map: flakeTexture,
      transparent: true,
      opacity: 0.88,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    this.snowfallPoints = new THREE.Points(flakeGeo, flakeMat);
    this.snowfallPoints.name = 'AlpineSnowfall';
    this.scene.add(this.snowfallPoints);
  }

  /**
   * Aktualisiert die Schneeflocken-Positionen: sanftes Herabsinken und horizontales Taumeln.
   */
  private updateSnowfall(dtSeconds: number): void {
    if (!this.snowfallPoints) return;
    const posAttr = this.snowfallPoints.geometry.attributes.position;
    const count = posAttr.count;

    for (let i = 0; i < count; i++) {
      const flake = this.snowfallFlakes[i];
      let y = posAttr.getY(i) - flake.speedY * dtSeconds;
      const sway = Math.sin(this.elapsedSeconds * flake.swaySpeed + flake.phase) * 0.25 * dtSeconds;
      const x = posAttr.getX(i) + sway;
      const z = posAttr.getZ(i) + sway * 0.4;

      const groundY = getTerrainHeight(x, z);
      if (y < groundY + 0.12) {
        y = flake.topY;
      }
      posAttr.setXYZ(i, x, y, z);
    }
    posAttr.needsUpdate = true;
  }

  private createTargetMarker(): THREE.Mesh {
    const geometry = new THREE.RingGeometry(0.28, 0.42, 24);
    geometry.rotateX(-Math.PI / 2);
    const material = new THREE.MeshBasicMaterial({
      color: 0xe2b86b,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.85,
    });
    const ring = new THREE.Mesh(geometry, material);
    ring.position.y = 0.08;
    ring.visible = false;
    return ring;
  }

  public triggerPlayerCelebrate(): void {
    this.playerCharacter.triggerCelebrate();
  }

  public triggerPlayerAgree(): void {
    this.playerCharacter.triggerAgree();
  }

  public getCameraOrbitAngle(): number {
    return this.cameraOrbitAngle;
  }

  public rotateCamera(deltaYaw: number, deltaPitch = 0): void {
    this.cameraOrbitAngle += deltaYaw;
    // Ermöglicht vollen Kamerablick: von horizontal nach vorn (0 Rad) bis zu 90 Grad (Vogelperspektive)
    this.cameraPitch = Math.max(-0.06, Math.min(Math.PI / 2 - 0.03, this.cameraPitch + deltaPitch));
  }

  public zoomCamera(deltaZoom: number): void {
    this.cameraDistance = Math.max(2.8, Math.min(12.5, this.cameraDistance + deltaZoom));
  }

  /**
   * Ermittelt die exakte Laufhöhe der Spielfigur.
   * Auf der Holzbrücke (Weg 3) läuft die Spielfigur oben auf den Holzbohlen (-1.50m).
   * Am Fantasy-Turm (Labyrinth-Ausgang) steigt die Spielfigur stufenweise die Steintreppe bis zur Aussichtsplattform hinauf und wieder hinab.
   */
  private getPlayerGroundHeight(x: number, z: number): number {
    const dxB = x - WEIR_BRIDGE_POS.x;
    const dzB = z - WEIR_BRIDGE_POS.z;
    const cosB = Math.cos(WEIR_BRIDGE_POS.rotationY);
    const sinB = Math.sin(WEIR_BRIDGE_POS.rotationY);
    const lx = dxB * cosB - dzB * sinB;
    const lz = dxB * sinB + dzB * cosB;
    if (Math.abs(lx) <= 2.1 && Math.abs(lz) <= 4.9) {
      return -1.50;
    }
    return getTerrainHeight(x, z);
  }

  /**
   * Hält die Kamera vor der Nebelwand auf Weg 7, solange die Wand aktiv ist.
   * Verhindert, dass die Kamera hinter die Barriere gleitet oder der Spieler verdeckt wird.
   * Gilt strikt nur lokal im Umkreis der Nebelwand auf Weg 7 (nicht im Labyrinth, Turm oder anderen Schauplätzen).
   */
  private clampCameraAgainstGateBlock(camX: number, camZ: number): { x: number; z: number } {
    // 1. Nur wenn die Kamera sich im Nahbereich der Nebelwand auf Weg 7 befindet (Wandbreite 18 m, Radius ca. 9 m)
    const distToBlock = Math.hypot(camX - PATH_7_GATE_BLOCK_POS.x, camZ - PATH_7_GATE_BLOCK_POS.z);
    if (distToBlock > 13.0) {
      return { x: camX, z: camZ };
    }

    const nx = Math.sin(PATH_7_GATE_BLOCK_POS.rotationY);
    const nz = Math.cos(PATH_7_GATE_BLOCK_POS.rotationY);
    const dAlong = (camX - PATH_7_GATE_BLOCK_POS.x) * nx + (camZ - PATH_7_GATE_BLOCK_POS.z) * nz;
    const dAcross = (camX - PATH_7_GATE_BLOCK_POS.x) * (-nz) + (camZ - PATH_7_GATE_BLOCK_POS.z) * nx;

    // 2. Nur innerhalb der Querbreite der Wand (18 m Breite = Halbwertsbreite ~9.0 m, mit Toleranz 10.0 m)
    // und unmittelbar hinter der Barrierefläche (-3.5 m bis 1.2 m) vor die Wand korrigieren
    if (Math.abs(dAcross) < 10.0 && dAlong > -3.5 && dAlong < 1.2) {
      const correction = 1.2 - dAlong;
      return {
        x: camX + nx * correction,
        z: camZ + nz * correction,
      };
    }
    return { x: camX, z: camZ };
  }

  /**
   * Setzt die Kamera und Spielfigur nach einem Schnellreise-Sprung sofort auf die Zielposition.
   */
  public snapCameraToPlayer(playerPos: Readonly<Vector2D>): void {
    this.lastPlayerPos = { x: playerPos.x, z: playerPos.z };
    const groundY = this.getPlayerGroundHeight(playerPos.x, playerPos.z);
    this.playerCharacter.group.position.set(playerPos.x, groundY, playerPos.z);
    this.playerCharacter.group.rotation.y = 0;
    this.cameraOrbitAngle = 0;

    const targetY = groundY + 1.25;
    const horizontalDist = Math.cos(this.cameraPitch) * this.cameraDistance;
    let targetCamX = playerPos.x + Math.sin(this.cameraOrbitAngle) * horizontalDist;
    let targetCamZ = playerPos.z + Math.cos(this.cameraOrbitAngle) * horizontalDist;
    if (this.path7GateBlock && !this.path7GateBlock.isRemoved() && !this.path7GateBlock.isDissolving()) {
      const clamped = this.clampCameraAgainstGateBlock(targetCamX, targetCamZ);
      targetCamX = clamped.x;
      targetCamZ = clamped.z;
    }
    const camGroundY = getTerrainHeight(targetCamX, targetCamZ);
    const camHeight = Math.max(
      camGroundY + 0.75,
      groundY + 0.75,
      targetY + Math.sin(this.cameraPitch) * this.cameraDistance
    );

    this.camera.position.set(targetCamX, camHeight, targetCamZ);
    this.currentLookTarget.set(playerPos.x, targetY, playerPos.z);
    this.isLookTargetInit = true;
    this.camera.lookAt(this.currentLookTarget);
    this.updateSunShadowFocus(playerPos.x, groundY, playerPos.z);
  }

  /**
   * Registriert ausschließlich interaktive Meshes (vorzugsweise schlanke Hitboxen)
   * und schließt temporäre Platzhalter-Fallbacks vom Raycasting aus.
   */
  private registerPickableMeshes(root: THREE.Object3D): void {
    root.traverse((child) => {
      if (
        (child as THREE.Mesh).isMesh &&
        child.userData?.interactableType &&
        !child.userData?.isFallback
      ) {
        this.pickableObjects.push(child);
      }
    });
  }

  public setHoveredPathId(pathId: number | null): void {
    this.hoveredPathId = pathId;
  }

  public setNpcHovered(hovered: boolean): void {
    this.isNpcHovered = hovered;
  }

  public setGreyManHovered(hovered: boolean): void {
    this.isGreyManHovered = hovered;
  }

  public setNixieHovered(hovered: boolean): void {
    this.isNixieHovered = hovered;
  }

  public setGiantHovered(hovered: boolean): void {
    this.isGiantHovered = hovered;
  }

  public setWoodWomanHovered(hovered: boolean): void {
    this.isWoodWomanHovered = hovered;
  }

  public setDevilHovered(hovered: boolean): void {
    this.isDevilHovered = hovered;
  }

  public setWildHunterHovered(hovered: boolean): void {
    this.isWildHunterHovered = hovered;
  }

  public setWoodWomanLodgeHovered(hovered: boolean): void {
    this.isWoodWomanLodgeHovered = hovered;
  }

  public setChestHovered(hovered: boolean): void {
    this.isChestHovered = hovered;
  }

  public setGateHovered(hovered: boolean): void {
    this.isGateHovered = hovered;
  }

  public setCreatureHovered(hovered: boolean): void {
    this.isCreatureHovered = hovered;
  }

  public setMushroomHovered(pathId: number | null): void {
    this.mushroomCreatures.setHovered(pathId);
  }

  public triggerMushroomJump(pathId: number): void {
    this.mushroomCreatures.triggerJump(pathId);
  }

  public startCreatureHobbing(): void {
    this.creatureNpc.startHobbing();
  }

  public triggerCreatureRunAway(onFled?: () => void): void {
    this.creatureNpc.startRunAway(onFled);
  }

  public setBoulderHovered(hovered: boolean): void {
    this.isBoulderHovered = hovered;
  }

  public setPuddleHovered(hovered: boolean): void {
    this.isPuddleHovered = hovered;
  }

  public setStreamHovered(hovered: boolean): void {
    this.isStreamHovered = hovered;
  }

  public setLogHovered(hovered: boolean): void {
    this.isLogHovered = hovered;
  }

  public setFireHovered(hovered: boolean): void {
    this.isFireHovered = hovered;
  }

  public setHerbsHovered(hovered: boolean): void {
    this.isHerbsHovered = hovered;
  }

  public setPath7GateBlockHovered(hovered: boolean): void {
    this.isPath7GateBlockHovered = hovered;
  }

  public pulseGemstone(pathId: number): void {
    this.gemstonePulseTimers.set(pathId, 1.3);
  }

  public triggerGuideCheers(): void {
    this.guideNpc.triggerCheers();
  }

  public removePath1BoulderVisual(onComplete?: () => void): void {
    this.path1Boulder.startDissolve(onComplete);
  }

  public isPath1BoulderRemoved(): boolean {
    return this.path1Boulder.isRemoved();
  }

  public removePath2PuddleVisual(onComplete?: () => void): void {
    this.path2Puddle.startDissolve(onComplete);
  }

  public isPath2PuddleRemoved(): boolean {
    return this.path2Puddle.isRemoved();
  }

  public removePath3StreamVisual(onComplete?: () => void): void {
    this.path3Stream.startDissolve(onComplete);
  }

  public isPath3StreamRemoved(): boolean {
    return this.path3Stream.isRemoved();
  }

  public removePath4LogVisual(onComplete?: () => void): void {
    this.path4Log.startDissolve(onComplete);
  }

  public isPath4LogRemoved(): boolean {
    return this.path4Log.isRemoved();
  }

  public removePath5FireVisual(onComplete?: () => void): void {
    this.path5Fire.startDissolve(onComplete);
  }

  public isPath5FireRemoved(): boolean {
    return this.path5Fire.isRemoved();
  }

  public removePath6HerbsVisual(onComplete?: () => void): void {
    this.path6Herbs.startDissolve(onComplete);
  }

  public isPath6HerbsRemoved(): boolean {
    return this.path6Herbs.isRemoved();
  }

  public removePath7GateBlockVisual(onComplete?: () => void): void {
    this.path7GateBlock.startDissolve(() => {
      onComplete?.();
    });
    // Sobald die Nebelwand sich auflöst, wird das Steintor und der Torpilz aufgedeckt
    this.closedGate.group.visible = true;
    const gateMushroom = this.mushroomCreatures.group.getObjectByName('MushroomCreature_Path7');
    if (gateMushroom) {
      gateMushroom.visible = true;
    }
  }

  public isPath7GateBlockRemoved(): boolean {
    return this.path7GateBlock.isRemoved();
  }

  public setSignpostCapHovered(hovered: boolean): void {
    this.signpost.setCapHovered(hovered);
  }

  public pulseSignpostCap(): void {
    this.signpost.pulseCap();
  }

  public setSignpostBaseHovered(hovered: boolean): void {
    this.signpost.setBaseHovered(hovered);
  }

  public pulseSignpostBase(active: boolean): void {
    this.signpost.pulseBase(active);
  }

  public pulseAllGemstones(): void {
    for (let id = 1; id <= 6; id++) {
      setTimeout(() => {
        this.pulseGemstone(id);
      }, (id - 1) * 75);
    }
  }

  public removeAllBarriersVisual(): void {
    if (!this.path1Boulder.isRemoved()) this.removePath1BoulderVisual();
    if (!this.path2Puddle.isRemoved()) this.removePath2PuddleVisual();
    if (!this.path3Stream.isRemoved()) this.removePath3StreamVisual();
    if (!this.path4Log.isRemoved()) this.removePath4LogVisual();
    if (!this.path5Fire.isRemoved()) this.removePath5FireVisual();
    if (!this.path6Herbs.isRemoved()) this.removePath6HerbsVisual();
  }

  private getCanvasRect(): DOMRect {
    if (!this.cachedCanvasRect) {
      this.cachedCanvasRect = this.canvas.getBoundingClientRect();
    }
    return this.cachedCanvasRect;
  }

  /**
   * Ermittelt per Raycasting, auf welches 3D-Objekt oder welchen Punkt am Boden die Maus zeigt.
   */
  public raycastFromMouse(clientX: number, clientY: number): ScenePickResult | null {
    const rect = this.getCanvasRect();
    if (rect.width === 0 || rect.height === 0) {
      return null;
    }

    this.pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;

    // Verwaiste/disposete Fallback-Meshes ohne Parent bei Bedarf kompakt aus pickableObjects entfernen
    for (let i = this.pickableObjects.length - 1; i >= 0; i--) {
      if (!this.pickableObjects[i].parent) {
        this.pickableObjects.splice(i, 1);
      }
    }

    this.raycaster.setFromCamera(this.pointerNdc, this.camera);
    const hits = this.raycaster.intersectObjects(this.pickableObjects, false);

    if (hits.length === 0) {
      return null;
    }

    for (const hit of hits) {
      const data = hit.object.userData;
      const point: Vector2D = { x: hit.point.x, z: hit.point.z };

      if (data.interactableType === 'world_tree') {
        return { kind: 'world_tree', point };
      }
      if (data.interactableType === 'creature') {
        return { kind: 'creature', point };
      }
      if (data.interactableType === 'mushroom_creature' && typeof data.pathId === 'number') {
        if (data.pathId === 7 && !this.closedGate.group.visible) {
          continue;
        }
        return { kind: 'mushroom_creature', pathId: data.pathId, point };
      }
      if (data.interactableType === 'gate') {
        if (!this.closedGate.group.visible) {
          continue;
        }
        return { kind: 'gate', point };
      }
      if (data.interactableType === 'path7_gate_block') {
        return { kind: 'path7_gate_block', point };
      }
      if (data.interactableType === 'gemstone' && typeof data.pathId === 'number') {
        return { kind: 'gemstone', pathId: data.pathId, point };
      }
      if (data.interactableType === 'wild_hunter') {
        return { kind: 'wild_hunter', point };
      }
      if (data.interactableType === 'wood_woman_lodge') {
        return { kind: 'wood_woman_lodge', point };
      }
      if (data.interactableType === 'hunting_lodge') {
        return { kind: 'hunting_lodge', point };
      }
      if (data.interactableType === 'herb_garden') {
        return { kind: 'herb_garden', point };
      }
      if (data.interactableType === 'devil') {
        return { kind: 'devil', point };
      }
      if (data.interactableType === 'hell_chasm') {
        return { kind: 'hell_chasm', point };
      }
      if (data.interactableType === 'wood_woman') {
        return { kind: 'wood_woman', point };
      }
      if (data.interactableType === 'lumber_camp') {
        return { kind: 'lumber_camp', point };
      }
      if (data.interactableType === 'giant') {
        return { kind: 'giant', point };
      }
      if (data.interactableType === 'weir') {
        return { kind: 'weir', point };
      }
      if (data.interactableType === 'nixie') {
        return { kind: 'nixie', point };
      }
      if (data.interactableType === 'pond') {
        return { kind: 'pond', point };
      }
      if (data.interactableType === 'grey_man') {
        return { kind: 'grey_man', point };
      }
      if (data.interactableType === 'cave') {
        return { kind: 'cave', point };
      }
      if (data.interactableType === 'npc') {
        return { kind: 'npc', point };
      }
      if (data.interactableType === 'chest') {
        return { kind: 'chest', point };
      }
      if (data.interactableType === 'sign' && typeof data.pathId === 'number') {
        return { kind: 'sign', pathId: data.pathId, point };
      }

      if (data.interactableType === 'hut') {
        return { kind: 'hut', point };
      }
      if (data.interactableType === 'signpost') {
        return { kind: 'signpost', point };
      }
      if (data.interactableType === 'signpost_cap') {
        return { kind: 'signpost_cap', point };
      }
      if (data.interactableType === 'signpost_base') {
        return { kind: 'signpost_base', point };
      }
      if (data.interactableType === 'path' && typeof data.pathId === 'number') {
        return { kind: 'path', pathId: data.pathId, point };
      }
    }

    const firstHit = hits[0];
    const hitPoint: Vector2D = { x: firstHit.point.x, z: firstHit.point.z };
    const pathId = this.getPathAtPosition(hitPoint.x, hitPoint.z);
    if (pathId !== null) {
      return { kind: 'path', pathId, point: hitPoint };
    }
    return {
      kind: 'ground',
      point: hitPoint,
    };
  }

  /**
   * Lädt die detailreichen 3D-GLB-Modelle für einen bestimmten Schauplatz/Pfad on-demand nach.
   * Reduziert die initiale Downloadgröße beim Spielstart um über 85 %!
   */
  public loadPathScenery(pathId: number): void {
    if (this.loadedPaths.has(pathId)) {
      return;
    }
    this.loadedPaths.add(pathId);

    switch (pathId) {
      case 1:
        this.path1Boulder.loadModel?.();
        this.mountainCave.loadModel?.();
        this.greyManNpc.loadModel?.();
        break;
      case 2:
        this.path2Puddle.loadModel?.();
        this.nixiePond.loadModel?.();
        this.nixieNpc.loadModel?.();
        break;
      case 3:
        this.path3Stream.loadModel?.();
        this.weirBridge.loadModel?.();
        this.giantNpc.loadModel?.();
        this.worldTree.loadModel?.();
        this.giantWorldTree.loadModel?.();
        this.giantRightWorldTree.loadModel?.();
        this.hollowTree.loadModel?.();
        break;
      case 4:
        this.path4Log.loadModel?.();
        this.lumberCamp.loadModel?.();
        this.woodWomanNpc.loadModel?.();
        break;
      case 5:
        this.hellChasm.loadModel?.();
        this.devilNpc.loadModel?.();
        break;
      case 6:
        this.path6Herbs.loadModel?.();
        this.huntingLodge.loadModel?.();
        this.wildHunterNpc.loadModel?.();
        this.woodWomanLodgeNpc.loadModel?.();
        break;
      case 7:
        this.closedGate.loadModel?.();
        break;
    }
  }

  /**
   * Sanfter Hintergrund-Lader (Idle-Streaming): Lädt nach und nach alle Pfade in entspannten
   * 2,5-Sekunden-Intervallen nach, solange der Spieler verweilt, ohne den Hauptthread zu blockieren.
   */
  private startBackgroundAssetStreaming(): void {
    let nextPath = 1;
    setTimeout(() => {
      this.backgroundStreamTimer = window.setInterval(() => {
        while (nextPath <= 7 && this.loadedPaths.has(nextPath)) {
          nextPath++;
        }
        if (nextPath > 7 || this.loadedPaths.size >= 7) {
          if (this.backgroundStreamTimer !== null) {
            window.clearInterval(this.backgroundStreamTimer);
            this.backgroundStreamTimer = null;
          }
          return;
        }
        this.loadPathScenery(nextPath);
        nextPath++;
      }, 2500);
    }, 2500);
  }

  public update(
    playerPos: Readonly<Vector2D>,
    selectedPathId: number | null,
    targetPos: Readonly<Vector2D> | null = null,
    dtSeconds = 0.016,
    isDialogueActive = false,
    isChestOpen = false
  ): void {
    this.elapsedSeconds += dtSeconds;

    // Blickrichtung der Spielfigur weich in Bewegungsrichtung drehen und Skelettanimation aktualisieren
    const moveDx = playerPos.x - this.lastPlayerPos.x;
    const moveDz = playerPos.z - this.lastPlayerPos.z;
    const moveDist = Math.hypot(moveDx, moveDz);
    const moveSpeed = dtSeconds > 0.0001 ? moveDist / dtSeconds : 0;
    if (moveDist > 0.002) {
      const targetRotation = Math.atan2(moveDx, moveDz);
      let angleDiff = targetRotation - this.playerCharacter.group.rotation.y;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      this.playerCharacter.group.rotation.y += angleDiff * Math.min(1.0, dtSeconds * 14.0);
    }
    this.lastPlayerPos = { x: playerPos.x, z: playerPos.z };
    const groundY = this.getPlayerGroundHeight(playerPos.x, playerPos.z);
    // Sanfte vertikale Interpolation, um sprunghafte Höhensprünge an Stufen oder Terrainübergängen auszuschließen
    const curPlayerY = this.playerCharacter.group.position.y;
    const diffPlayerY = Math.abs(curPlayerY - groundY);
    const smoothPlayerY = diffPlayerY > 1.2 ? groundY : THREE.MathUtils.lerp(curPlayerY, groundY, 0.35);
    this.playerCharacter.group.position.set(playerPos.x, smoothPlayerY, playerPos.z);
    this.playerCharacter.update(dtSeconds, moveSpeed, isDialogueActive);

    // Entfernungs-Culling: Entities, die weiter als 33m entfernt sind (durch Nebel ab 22m verborgen),
    // pausieren ihre rechenintensiven Animationen, Partikel- und Skelettberechnungen.
    const distCave = Math.hypot(playerPos.x - CAVE_ENTRANCE_POS.x, playerPos.z - CAVE_ENTRANCE_POS.z);
    const distPond = Math.hypot(playerPos.x - POND_CENTER_POS.x, playerPos.z - POND_CENTER_POS.z);
    const distWeir = Math.hypot(playerPos.x - WEIR_BRIDGE_POS.x, playerPos.z - WEIR_BRIDGE_POS.z);
    const distLumber = Math.hypot(playerPos.x - LUMBER_CAMP_POS.x, playerPos.z - LUMBER_CAMP_POS.z);
    const distHell = Math.hypot(playerPos.x - HELL_CHASM_POS.x, playerPos.z - HELL_CHASM_POS.z);
    const distLodge = Math.hypot(playerPos.x - HUNTING_LODGE_POS.x, playerPos.z - HUNTING_LODGE_POS.z);
    const distGate = Math.hypot(playerPos.x - CLOSED_GATE_POS.x, playerPos.z - CLOSED_GATE_POS.z);

    // Schauplatz-Streaming: Proximity- und On-Demand-Laden vor dem Auftauchen aus dem Nebel
    if (selectedPathId && selectedPathId >= 1 && selectedPathId <= 7) {
      this.loadPathScenery(selectedPathId);
    }
    if (distCave < 52) this.loadPathScenery(1);
    if (distPond < 48) this.loadPathScenery(2);
    if (distWeir < 48) this.loadPathScenery(3);
    if (distLumber < 48) this.loadPathScenery(4);
    if (distHell < 60) this.loadPathScenery(5);
    if (distLodge < 48) this.loadPathScenery(6);
    if (distGate < 45) this.loadPathScenery(7);

    // Lichtungs-Objekte (immer nah an der Kreuzung)
    this.guideNpc.update(
      this.elapsedSeconds,
      playerPos,
      this.isNpcHovered || isDialogueActive,
      dtSeconds
    );
    this.treasureChest.update(dtSeconds, isChestOpen, this.isChestHovered);

    // Weg 1: Bergmassiv mit Höhleneingang, Graumännchen & alpiner Schneefall
    if (distCave < 48) {
      this.updateSnowfall(dtSeconds);
      if (distCave < 33) {
        this.greyManNpc.update(
          this.elapsedSeconds,
          playerPos,
          this.isGreyManHovered || isDialogueActive,
          dtSeconds
        );
      }
    }
    // Weg 2: Waldteich & Nixe
    if (distPond < 33) {
      this.nixiePond.update(this.elapsedSeconds);
      this.nixieNpc.update(
        this.elapsedSeconds,
        playerPos,
        this.isNixieHovered || isDialogueActive
      );
    }
    // Weg 3: Wehrbrücke & Riese
    if (distWeir < 33) {
      this.weirBridge.update(this.elapsedSeconds);
      this.giantNpc.update(
        this.elapsedSeconds,
        playerPos,
        this.isGiantHovered || isDialogueActive
      );
    }

    // Die uralten Weltenbäume (sanft schwebende Kronenlichter nur in Spielernähe aktualisieren)
    if (Math.hypot(playerPos.x - WORLD_TREE_POS.x, playerPos.z - WORLD_TREE_POS.z) < 42) {
      this.worldTree.update(this.elapsedSeconds, dtSeconds);
    }
    if (Math.hypot(playerPos.x - GIANT_WORLD_TREE_POS.x, playerPos.z - GIANT_WORLD_TREE_POS.z) < 42) {
      this.giantWorldTree.update(this.elapsedSeconds, dtSeconds);
    }
    if (Math.hypot(playerPos.x - GIANT_RIGHT_WORLD_TREE_POS.x, playerPos.z - GIANT_RIGHT_WORLD_TREE_POS.z) < 42) {
      this.giantRightWorldTree.update(this.elapsedSeconds, dtSeconds);
    }
    if (Math.hypot(playerPos.x - HOLLOW_TREE_POS.x, playerPos.z - HOLLOW_TREE_POS.z) < 42) {
      this.hollowTree.update(this.elapsedSeconds, dtSeconds);
    }
    // Weg 4: Holzfällerlager & Holzweibchen
    if (distLumber < 33) {
      this.lumberCamp.update(this.elapsedSeconds);
      this.woodWomanNpc.update(
        this.elapsedSeconds,
        playerPos,
        this.isWoodWomanHovered || isDialogueActive,
        dtSeconds
      );
    }
    // Weg 5: Höllenschlund & Teufel (bereits ab 58m aktiv, damit der Krater vom Rand aus lebendig wirkt)
    if (distHell < 58) {
      this.hellChasm.update(this.elapsedSeconds);
      this.devilNpc.update(
        this.elapsedSeconds,
        playerPos,
        this.isDevilHovered || isDialogueActive,
        dtSeconds
      );
    }
    // Weg 6: Jagdhütte, Wilder Jäger & Kräuterweibchen
    if (distLodge < 33) {
      this.huntingLodge.update(this.elapsedSeconds);
      this.wildHunterNpc.update(
        this.elapsedSeconds,
        playerPos,
        this.isWildHunterHovered || isDialogueActive,
        dtSeconds
      );
      this.woodWomanLodgeNpc.update(
        this.elapsedSeconds,
        playerPos,
        this.isWoodWomanLodgeHovered || isDialogueActive,
        dtSeconds
      );
    }
    // Weg 7: Verschlossenes Tor
    if (this.closedGate.group.visible && distGate < 33) {
      this.closedGate.update(this.elapsedSeconds, playerPos, this.isGateHovered);
    }

    // Weg 7: Fabelwesen Lupo (flieht bei Gesprächsende in den Wald)
    this.creatureNpc.update(
      this.elapsedSeconds,
      playerPos,
      this.isCreatureHovered || isDialogueActive,
      dtSeconds
    );

    // Hinweisgeber-Pilzwesen auf den 7 Wegen
    this.mushroomCreatures.update(this.elapsedSeconds, playerPos, dtSeconds);

    // Hindernisse entlang der Wege
    this.path1Boulder.update(dtSeconds, this.isBoulderHovered);
    this.path2Puddle.update(dtSeconds, this.isPuddleHovered);
    this.path3Stream.update(dtSeconds, this.isStreamHovered);
    this.path4Log.update(dtSeconds, this.isLogHovered);
    this.path5Fire.update(dtSeconds, this.isFireHovered);
    this.path6Herbs.update(dtSeconds, this.isHerbsHovered);
    this.path7GateBlock.update(dtSeconds, this.isPath7GateBlockHovered);

    // Ziel-Markierung am Boden anzeigen, solange Click-to-Move aktiv ist
    if (targetPos) {
      this.targetMarker.visible = true;
      this.targetMarker.position.set(
        targetPos.x,
        getTerrainHeight(targetPos.x, targetPos.z) + 0.08,
        targetPos.z
      );
    } else {
      this.targetMarker.visible = false;
    }

    // Wegweiser und ausgewählten/gehoverten Pfad optisch hervorheben
    this.signpost.highlightSign(selectedPathId, this.hoveredPathId);
    this.signpost.update(dtSeconds);

    // Dynamisches Glühen der Magma-Adern im Basaltkessel des Höllenschlunds
    const groundPulse = 0.88 + 0.22 * Math.sin(this.elapsedSeconds * 2.8) + 0.1 * Math.cos(this.elapsedSeconds * 4.6);
    if (this.terrainMatController) {
      this.terrainMatController.setLavaPulse(groundPulse);
    }

    // Sanftes Wind-Wiegen des opaken 3D-Wiesengrases (GPU-Vertex-Shader)
    this.meadowGrass?.update(this.elapsedSeconds);

    // Edelstein am jeweils aktiven Storyweg (Weg 1 bis 7 bzw. aktuell gewählter Storyweg) leuchten lassen
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsedSeconds * 3.2);
    this.pathGemstones.forEach((gem, id) => {
      const pulseTimer = this.gemstonePulseTimers.get(id) ?? 0;
      if (pulseTimer > 0) {
        this.gemstonePulseTimers.set(id, Math.max(0, pulseTimer - dtSeconds));
      }
      const flash = pulseTimer > 0 ? (pulseTimer / 1.3) * 2.8 : 0;

      const isStoryPath = id >= 1 && id <= 7;
      const isActiveQuestPath =
        selectedPathId !== null ? id === selectedPathId && isStoryPath : isStoryPath;

      if (isActiveQuestPath || flash > 0) {
        gem.material.emissive.setHex(gem.baseColor);
        gem.material.emissiveIntensity = 1.05 + pulse * 0.65 + flash;
        // Virtuelle Punktlicht-Intensität (der zentrale PointLightPool aktiviert automatisch die nächsten Lichter)
        const shouldLight = selectedPathId === id || this.hoveredPathId === id || flash > 0;
        gem.light.intensity = shouldLight ? 1.35 + pulse * 0.75 + flash * 1.8 : 0;
        gem.mesh.position.y = 0.65 + Math.sin(this.elapsedSeconds * 2.4 + id) * 0.05;
        gem.mesh.rotation.y = this.elapsedSeconds * (flash > 0 ? 3.6 : 1.1);
      } else if (id === this.hoveredPathId || id === selectedPathId) {
        gem.material.emissive.setHex(gem.baseColor);
        gem.material.emissiveIntensity = 0.35;
        gem.light.intensity = 0.3;
        gem.mesh.position.y = 0.62;
        gem.mesh.rotation.y = this.elapsedSeconds * 0.8;
      } else {
        gem.material.emissive.setHex(0x000000);
        gem.material.emissiveIntensity = 0;
        gem.light.intensity = 0;
        gem.mesh.position.y = 0.62;
        gem.mesh.rotation.y = this.elapsedSeconds * 0.35;
      }
    });

    // Dynamische Shadow-Kamera und festen 6-Slot-Punktlicht-Pool auf Spielerposition nachführen
    this.updateSunShadowFocus(playerPos.x, smoothPlayerY, playerPos.z);
    this.pointLightPool.update(playerPos);


    // Dynamische Nebel- und Himmelanpassung:
    // Nähert sich die Spielfigur dem Höllenschlund am Ende des 5. Weges, färbt sich der Nebel unheilvoll dunkelrot/schwarz
    // und die Sichtweite öffnet sich weit über das gesamte Lavabecken hinweg!
    const distToDevil = Math.hypot(playerPos.x - DEVIL_NPC_POS.x, playerPos.z - DEVIL_NPC_POS.z);
    // Ab 42m beginnt die unheilvolle Rot-Verfärbung, ab <= 16m ist man voll im Lavakessel
    const hellFogFactor = 1.0 - Math.min(1.0, Math.max(0.0, (distToDevil - 16.0) / 26.0));
    this.tempTargetFogColor.copy(this.defaultFogColor).lerp(this.hellFogColor, hellFogFactor);
    this.currentFogColor.lerp(this.tempTargetFogColor, 0.05);

    this.scene.background = this.currentFogColor;
    if (this.scene.fog) {
      (this.scene.fog as THREE.Fog).color.copy(this.currentFogColor);
      // Im dichten Wald: near = 10.0m, far = 25.0m (geheimnisvoll dichter Waldnebel)
      // Am Lavasee: weite, monumentale Sicht über den gesamten Krater (near = 22.0m, far = 60.0m),
      // sodass der Teufel auf seinem Obsidianfelsen bereits vom Kraterrand aus glasklar zu sehen ist!
      const targetFar = THREE.MathUtils.lerp(25.0, 60.0, hellFogFactor);
      const targetNear = THREE.MathUtils.lerp(10.0, 22.0, hellFogFactor);
      (this.scene.fog as THREE.Fog).far = THREE.MathUtils.lerp((this.scene.fog as THREE.Fog).far, targetFar, 0.06);
      (this.scene.fog as THREE.Fog).near = THREE.MathUtils.lerp((this.scene.fog as THREE.Fog).near, targetNear, 0.06);
    }

    // Sanfte Verfolgerkamera mit Maus-Orbit, Neigung (Pitch) und Zoom (Distanz)
    const targetY = groundY + 1.25;
    const horizontalDist = Math.cos(this.cameraPitch) * this.cameraDistance;
    let targetCamX = playerPos.x + Math.sin(this.cameraOrbitAngle) * horizontalDist;
    let targetCamZ = playerPos.z + Math.cos(this.cameraOrbitAngle) * horizontalDist;

    // Nebelwand-Kameraschutz auf Weg 7: Kamera bleibt vor der Barriere, sodass der Spieler immer im Blickfeld bleibt
    if (
      this.path7GateBlock &&
      !this.path7GateBlock.isRemoved() &&
      !this.path7GateBlock.isDissolving() &&
      Math.hypot(playerPos.x - PATH_7_GATE_BLOCK_POS.x, playerPos.z - PATH_7_GATE_BLOCK_POS.z) < 18.0
    ) {
      const clamped = this.clampCameraAgainstGateBlock(targetCamX, targetCamZ);
      targetCamX = clamped.x;
      targetCamZ = clamped.z;
    }

    // Geländehöhe an der Kameraposition prüfen (Kamera darf niemals in den Boden einsinken!)
    const targetCamGroundY = getTerrainHeight(targetCamX, targetCamZ);
    const camHeight = Math.max(
      targetCamGroundY + 0.75,
      groundY + 0.75,
      targetY + Math.sin(this.cameraPitch) * this.cameraDistance
    );

    this.tempTargetCamPos.set(targetCamX, camHeight, targetCamZ);
    // Straffe, frame-rate-unabhängige Nachführung: Kamera klebt unmittelbar und ruhig am Charakter
    const camFollowAlpha = 1 - Math.exp(-18 * dtSeconds);
    const lookFollowAlpha = 1 - Math.exp(-22 * dtSeconds);
    this.camera.position.lerp(this.tempTargetCamPos, camFollowAlpha);

    // Absoluter Bodenschutz: Weich nach oben abfedern, falls die Kamera zu tief sinkt
    const currentCamGroundY = getTerrainHeight(this.camera.position.x, this.camera.position.z);
    const minCamY = currentCamGroundY + 0.75;
    if (this.camera.position.y < minCamY) {
      this.camera.position.y = THREE.MathUtils.lerp(this.camera.position.y, minCamY, lookFollowAlpha);
    }

    // Direkte, ruhige Blickpunkt-Interpolation
    if (!this.isLookTargetInit) {
      this.currentLookTarget.set(playerPos.x, targetY, playerPos.z);
      this.isLookTargetInit = true;
    } else {
      this.currentLookTarget.x = THREE.MathUtils.lerp(this.currentLookTarget.x, playerPos.x, lookFollowAlpha);
      this.currentLookTarget.y = THREE.MathUtils.lerp(this.currentLookTarget.y, targetY, lookFollowAlpha);
      this.currentLookTarget.z = THREE.MathUtils.lerp(this.currentLookTarget.z, playerPos.z, lookFollowAlpha);
    }

    this.camera.lookAt(this.currentLookTarget);
    this.playerCharacter.group.visible = true;

    if (!this.isContextLost) {
      this.renderer.render(this.scene, this.camera);
    }

    // Live-FPS ermitteln
    this.frameCount++;
    this.fpsTimer += dtSeconds;
    if (this.fpsTimer >= 0.5) {
      this.currentFps = this.frameCount / this.fpsTimer;
      this.frameCount = 0;
      this.fpsTimer = 0;
    }
  }

  /**
   * Liefert Live-Performancemetriken des WebGLRenderers zur Diagnose und Anzeige.
   */
  public getRenderMetrics(): {
    fps: number;
    drawCalls: number;
    triangles: number;
    geometries: number;
    textures: number;
    pixelRatio: number;
  } {
    return {
      fps: Math.round(this.currentFps),
      drawCalls: this.renderer.info.render.calls,
      triangles: this.renderer.info.render.triangles,
      geometries: this.renderer.info.memory.geometries,
      textures: this.renderer.info.memory.textures,
      pixelRatio: this.renderer.getPixelRatio(),
    };
  }

  /**
   * Ermittelt das optimale Pixelverhältnis (DPR):
   * Auf mobilen Geräten und kleineren Bildschirmen wird DPR auf 1.5 gedeckelt,
   * um die GPU-Füllrate und Fragment-Shader-Last um bis zu 60% zu senken.
   */
  private getOptimalPixelRatio(): number {
    if (this.overridePixelRatio !== null && this.overridePixelRatio > 0) {
      return this.overridePixelRatio;
    }
    const isMobile =
      /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
    const maxDpr = isMobile ? 1.5 : 2.0;
    return Math.min(window.devicePixelRatio || 1, maxDpr);
  }

  public setOverridePixelRatio(dpr: number | null): void {
    this.overridePixelRatio = dpr;
    this.renderer.setPixelRatio(this.getOptimalPixelRatio());
  }

  public getOverridePixelRatio(): number | null {
    return this.overridePixelRatio;
  }

  public setShadowsEnabled(enabled: boolean): void {
    this.shadowsEnabled = enabled;
    this.renderer.shadowMap.enabled = enabled;
    this.scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mat = (child as THREE.Mesh).material;
        if (mat) {
          if (Array.isArray(mat)) {
            mat.forEach((m) => {
              m.needsUpdate = true;
            });
          } else {
            mat.needsUpdate = true;
          }
        }
      }
    });
  }

  public isShadowsEnabled(): boolean {
    return this.shadowsEnabled;
  }

  public setTerrainSimpleMode(enabled: boolean): void {
    this.terrainMatController?.setSimpleMode(enabled);
  }

  public isTerrainSimpleMode(): boolean {
    return this.terrainMatController?.isSimpleMode() ?? false;
  }

  public getGpuDiagnostics(): {
    glVersion: string;
    unmaskedVendor: string;
    unmaskedRenderer: string;
    maxTextureSize: number;
    maxTextureImageUnits: number;
    maxVertexUniformVectors: number;
    devicePixelRatio: number;
    effectivePixelRatio: number;
    viewportWidth: number;
    viewportHeight: number;
    isContextLost: boolean;
    shadowsEnabled: boolean;
    terrainSimpleMode: boolean;
  } {
    const gl = this.renderer.getContext();
    let unmaskedVendor = 'Unbekannt';
    let unmaskedRenderer = 'Unbekannt';
    let maxTextureSize = 0;
    let maxTextureImageUnits = 0;
    let maxVertexUniformVectors = 0;
    let glVersion = 'Unbekannt';

    if (gl) {
      glVersion = gl.getParameter(gl.VERSION) || 'WebGL';
      const debugInfo = gl.getExtension('WEBGL_debug_renderer_info');
      if (debugInfo) {
        unmaskedVendor = gl.getParameter(debugInfo.UNMASKED_VENDOR_WEBGL) || unmaskedVendor;
        unmaskedRenderer = gl.getParameter(debugInfo.UNMASKED_RENDERER_WEBGL) || unmaskedRenderer;
      } else {
        unmaskedVendor = gl.getParameter(gl.VENDOR) || unmaskedVendor;
        unmaskedRenderer = gl.getParameter(gl.RENDERER) || unmaskedRenderer;
      }
      maxTextureSize = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 0;
      maxTextureImageUnits = gl.getParameter(gl.MAX_TEXTURE_IMAGE_UNITS) || 0;
      maxVertexUniformVectors = gl.getParameter(gl.MAX_VERTEX_UNIFORM_VECTORS) || 0;
    }

    return {
      glVersion,
      unmaskedVendor,
      unmaskedRenderer,
      maxTextureSize,
      maxTextureImageUnits,
      maxVertexUniformVectors,
      devicePixelRatio: window.devicePixelRatio || 1,
      effectivePixelRatio: this.renderer.getPixelRatio(),
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      isContextLost: this.isContextLost,
      shadowsEnabled: this.shadowsEnabled,
      terrainSimpleMode: this.isTerrainSimpleMode(),
    };
  }

  private onResize = (): void => {
    this.cachedCanvasRect = null;
    this.camera.aspect = window.innerWidth / window.innerHeight;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setPixelRatio(this.getOptimalPixelRatio());
  };

  public setTerrainPreset(presetKey: TerrainPresetKey): void {
    this.terrainMatController?.setPreset(presetKey);
    this.meadowGrass?.setPreset(presetKey);
  }

  public getTerrainPreset(): TerrainPresetKey {
    return this.terrainMatController?.getCurrentPreset() ?? 'erzgebirge';
  }

  public dispose(): void {
    if (this.backgroundStreamTimer !== null) {
      window.clearInterval(this.backgroundStreamTimer);
      this.backgroundStreamTimer = null;
    }
    this.canvas.removeEventListener('webglcontextlost', this.onContextLostHandler);
    this.canvas.removeEventListener('webglcontextrestored', this.onContextRestoredHandler);
    window.removeEventListener('resize', this.onResize);
    this.meadowGrass?.dispose();
    this.meadowGrass = null;
    this.forestEnvMap?.dispose();
    this.forestEnvMap = null;
    disposeObject3D(this.scene);
    this.renderer.dispose();
  }
}

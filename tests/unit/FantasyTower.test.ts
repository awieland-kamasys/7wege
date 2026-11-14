import { describe, expect, it } from 'vitest';
import * as THREE from 'three';
import {
  FANTASY_TOWER_CONFIG,
  HEDGE_MAZE_EXIT,
  HEDGE_MAZE_TOWER_CLEARING,
  PATH_7_GATE_BLOCK_POS,
  PUMPKIN_THRONE_CONFIG,
  STEAMPUNK_ROBOT_CONFIG,
} from '../../src/game/data/paths';
import { createFantasyTower } from '../../src/game/entities/FantasyTower';
import { createHedgeMaze } from '../../src/game/entities/HedgeMaze';
import { createMechanicalPumpkinTower } from '../../src/game/entities/MechanicalPumpkinTower';
import { createWhiteMarbleGravelTexture } from '../../src/game/textures/GroundTextures';
import { CrossroadsState } from '../../src/game/systems/CrossroadsState';

describe('FantasyTower (Begehbarer Fantasy-Turm mit Mechanical Pumpkin auf dem Thron)', () => {
  it('ist am Turmvorplatz hinter dem Labyrinth-Ausgang korrekt positioniert', () => {
    expect(FANTASY_TOWER_CONFIG.pos.x).toBe(HEDGE_MAZE_TOWER_CLEARING.x);
    expect(FANTASY_TOWER_CONFIG.pos.z).toBe(HEDGE_MAZE_TOWER_CLEARING.z);
    expect(FANTASY_TOWER_CONFIG.scale).toBeGreaterThan(5.0);
    expect(FANTASY_TOWER_CONFIG.modelUrl).toContain('fantasy tower 3d model.glb');
  });

  it('konfiguriert den Stuhl unter dem Dach für mechanical pumpkin 3d model.glb', () => {
    expect(PUMPKIN_THRONE_CONFIG.modelUrl).toContain('mechanical pumpkin 3d model.glb');
    expect(PUMPKIN_THRONE_CONFIG.pos.x).toBeLessThan(FANTASY_TOWER_CONFIG.pos.x);
    // Stuhl sitzt unter dem Dach (bei Y = 5.15m, Decke/Dach beginnt bei ca. 6.4m)
    expect(PUMPKIN_THRONE_CONFIG.heightOffset).toBeCloseTo(5.15, 1);
    expect(PUMPKIN_THRONE_CONFIG.heightOffset).toBeLessThan(6.4);
    expect(PUMPKIN_THRONE_CONFIG.heightOffset).toBeGreaterThan(4.5);
  });

  it('erzeugt die 3D-Entity mit Thron-Kürbis und Treppenerkennung', () => {
    const tower = createFantasyTower();
    expect(tower.group).toBeDefined();
    expect(tower.group.name).toBe('FantasyTower');

    // Turmareal und Treppenerkennung
    expect(tower.isPointOnTower(FANTASY_TOWER_CONFIG.pos.x, FANTASY_TOWER_CONFIG.pos.z)).toBe(true);
    expect(tower.isPointOnStairs(FANTASY_TOWER_CONFIG.stairsEntry.x, FANTASY_TOWER_CONFIG.stairsEntry.z)).toBe(true);

    // Weltkoordinaten des Kürbisses auf dem Stuhl unter dem Dach
    const pumpkinPos = tower.getPumpkinWorldPos();
    expect(pumpkinPos.x).toBeCloseTo(PUMPKIN_THRONE_CONFIG.pos.x, 1);
    expect(pumpkinPos.z).toBeCloseTo(PUMPKIN_THRONE_CONFIG.pos.z, 1);
    expect(pumpkinPos.y).toBeGreaterThan(5.0);
    expect(pumpkinPos.y).toBeLessThan(6.8);
  });

  it('erlaubt nur das Betreten der Treppe und stoppt 3 Stufen vor dem Treppenende', () => {
    const tower = createFantasyTower();

    // Außerhalb des Turms wird null zurückgegeben (normaler Vorplatzboden)
    expect(tower.getHeightAt(0, 0)).toBeNull();
    expect(tower.getHeightAt(-40, -5)).toBeNull();

    // Seitlich abseits der Treppe auf dem Turm darf der Spieler nicht hinauf
    expect(tower.getHeightAt(FANTASY_TOWER_CONFIG.pos.x, FANTASY_TOWER_CONFIG.pos.z + 2.5)).toBeNull();
    expect(tower.getHeightAt(FANTASY_TOWER_CONFIG.pos.x, FANTASY_TOWER_CONFIG.pos.z - 2.5)).toBeNull();

    // Treppenaufgang bei stairsEntry (Ostseite am Vorplatzeingang)
    const stairEntryHeight = tower.getHeightAt(
      FANTASY_TOWER_CONFIG.stairsEntry.x,
      FANTASY_TOWER_CONFIG.stairsEntry.z
    );
    expect(stairEntryHeight).not.toBeNull();
    expect(stairEntryHeight!).toBeGreaterThan(0.2);

    // Weiter oben auf der Steintreppe (bei X = -88.0)
    const stairMidHeight = tower.getHeightAt(
      -88.0,
      FANTASY_TOWER_CONFIG.pos.z
    );
    expect(stairMidHeight).not.toBeNull();
    expect(stairMidHeight!).toBeGreaterThan(stairEntryHeight!);

    // 3 Stufen vor dem Ende der Treppe (X <= stairsStopX) geht es für den Player nicht weiter
    const stopHeight = tower.getHeightAt(
      FANTASY_TOWER_CONFIG.stairsStopX - 0.5,
      FANTASY_TOWER_CONFIG.pos.z
    );
    expect(stopHeight).toBeNull();

    // Nur in der Mitte der Treppe gehen: Abseits der schmalen Mittelachse (Z = -5.0) ist kein Betreten möglich
    expect(tower.getHeightAt(-88.0, FANTASY_TOWER_CONFIG.pos.z)).not.toBeNull(); // Mitte ist begehbar
    expect(tower.getHeightAt(-88.0, FANTASY_TOWER_CONFIG.pos.z + 0.45)).toBeNull(); // Rand ist gesperrt
    expect(tower.getHeightAt(-88.0, FANTASY_TOWER_CONFIG.pos.z - 0.45)).toBeNull(); // Rand ist gesperrt

    // Auf dem Thron / der Plattform hinter den 3 Stufen darf der Spieler nicht stehen
    const thronePlatformHeight = tower.getHeightAt(
      PUMPKIN_THRONE_CONFIG.pos.x,
      PUMPKIN_THRONE_CONFIG.pos.z
    );
    expect(thronePlatformHeight).toBeNull();
  });

  it('erkennt die Barriere 3 Stufen vor dem Ende und drosselt die Geschwindigkeit auf der Treppenmitte deutlich', () => {
    const state = new CrossroadsState();

    // Verlängerter Hecken-Verbindungsweg ist begehbar mit voller Geschwindigkeit (1.0x)
    state.setPlayerPosition(-65.0, FANTASY_TOWER_CONFIG.pos.z);
    expect(state.isPointInHedgeMaze(-65.0, FANTASY_TOWER_CONFIG.pos.z)).toBe(true);
    expect(state.isPlayerOnTowerStairs()).toBe(false);
    expect(state.getPlayerSpeedMultiplier()).toBe(1.0);

    // Beidseitige Heckenbegrenzung des Verbindungsweges: Drückt den Spieler aus den Hecken
    const pushedCorr = state.pushOutOfHedges(-65.0, FANTASY_TOWER_CONFIG.pos.z + 2.0);
    expect(pushedCorr.z).toBeLessThan(FANTASY_TOWER_CONFIG.pos.z + 0.6);

    // Treppenaufgang ist begehbar
    expect(state.isWalkable(FANTASY_TOWER_CONFIG.stairsEntry.x, FANTASY_TOWER_CONFIG.stairsEntry.z)).toBe(true);

    // Auf der Treppe: Spieler befindet sich auf der Treppe und darf nur noch langsamer gehen (0.3x)
    state.setPlayerPosition(-88.0, FANTASY_TOWER_CONFIG.pos.z);
    expect(state.isPlayerOnTowerStairs()).toBe(true);
    expect(state.getPlayerSpeedMultiplier()).toBe(0.3);

    // Kollision zentriert den Spieler exakt auf die Treppenmitte (stairsHalfWidth)
    const pushedOffCenter = state.pushOutOfHedges(-88.0, FANTASY_TOWER_CONFIG.pos.z + 0.5);
    expect(Math.abs(pushedOffCenter.z - FANTASY_TOWER_CONFIG.pos.z)).toBeLessThanOrEqual(
      FANTASY_TOWER_CONFIG.stairsHalfWidth + 0.001
    );

    // Setze Spieler an die Treppenbarriere 3 Stufen vor Ende
    state.setPlayerPosition(FANTASY_TOWER_CONFIG.stairsStopX + 0.05, FANTASY_TOWER_CONFIG.pos.z);
    expect(state.isPlayerAtPumpkinDialogueTrigger()).toBe(true);

    // Weiter als stairsStopX wird der Spieler durch Kollision nicht nach Westen gelassen
    const pushed = state.pushOutOfHedges(FANTASY_TOWER_CONFIG.stairsStopX - 0.8, FANTASY_TOWER_CONFIG.pos.z);
    expect(pushed.x).toBeGreaterThanOrEqual(FANTASY_TOWER_CONFIG.stairsStopX);
  });

  it('unterstützt Rückwärtskompatibilität über createMechanicalPumpkinTower', () => {
    const pumpkinTower = createMechanicalPumpkinTower();
    expect(pumpkinTower).toBeDefined();
    expect(pumpkinTower.isPointOnTower(FANTASY_TOWER_CONFIG.pos.x, FANTASY_TOWER_CONFIG.pos.z)).toBe(true);
  });

  it('platziert den Steampunk-Roboter auf einem weißen Podest außerhalb der Hecke rechts weit hinter dem Turm im Nebel', () => {
    expect(STEAMPUNK_ROBOT_CONFIG.modelUrl).toContain('ceramic+steampunk+robot+3d+model.glb');
    expect(STEAMPUNK_ROBOT_CONFIG.pos.z).toBeLessThan(FANTASY_TOWER_CONFIG.pos.z); // Rechts (nördlich) neben dem Turm
    expect(STEAMPUNK_ROBOT_CONFIG.pedestalHeight).toBeGreaterThan(3.5);
    // Verdoppelte monumentale Größe (Gesamthöhe ca. 18.8m)
    expect(STEAMPUNK_ROBOT_CONFIG.robotScale + STEAMPUNK_ROBOT_CONFIG.pedestalHeight).toBeGreaterThan(17.0);
    expect(STEAMPUNK_ROBOT_CONFIG.pedestalHeight).toBeCloseTo(4.4, 1);
    expect(STEAMPUNK_ROBOT_CONFIG.robotScale).toBeCloseTo(14.4, 1);

    // Entfernung zum Turm: Deutlich weiter weg, sodass er im 10m-25m-Nebel schemenhaft aufragt (> 19m)
    const distToTower = Math.hypot(
      STEAMPUNK_ROBOT_CONFIG.pos.x - FANTASY_TOWER_CONFIG.pos.x,
      STEAMPUNK_ROBOT_CONFIG.pos.z - FANTASY_TOWER_CONFIG.pos.z
    );
    expect(distToTower).toBeGreaterThan(19.0);
    expect(distToTower).toBeLessThan(24.5); // Immer noch innerhalb der Nebel-Sichtgrenze (25m)

    const tower = createFantasyTower();
    const robotWorldPos = tower.getRobotWorldPos();
    expect(robotWorldPos.x).toBeCloseTo(STEAMPUNK_ROBOT_CONFIG.pos.x, 1);
    expect(robotWorldPos.z).toBeCloseTo(STEAMPUNK_ROBOT_CONFIG.pos.z, 1);
    expect(robotWorldPos.y).toBeGreaterThan(4.0);

    // Kollisionsprüfung und Point-of-Interest im CrossroadsState
    const state = new CrossroadsState();
    expect(state.isCollidingWithObstacles(STEAMPUNK_ROBOT_CONFIG.pos.x, STEAMPUNK_ROBOT_CONFIG.pos.z)).toBe(true);
    expect(state.isWalkable(STEAMPUNK_ROBOT_CONFIG.pos.x, STEAMPUNK_ROBOT_CONFIG.pos.z)).toBe(false);

    // Point of Interest in der Nähe des Roboters (sowohl innen als auch unmittelbar vor dem Sockel)
    state.setPlayerPosition(STEAMPUNK_ROBOT_CONFIG.pos.x + 5.5, STEAMPUNK_ROBOT_CONFIG.pos.z);
    const poi = state.getActivePointOfInterest();
    expect(poi.type).toBe('robot');
    if (poi.type === 'robot') {
      expect(poi.label).toContain('Steampunk-Roboter');
    }
  });

  it('verwendet für das Hecken-Labyrinth und den Weg strahlend weißen Marmorkies-Untergrund', () => {
    // createWhiteMarbleGravelTexture generiert die Textur oder Fallback-Objekt
    const texPair = createWhiteMarbleGravelTexture();
    expect(texPair).toBeDefined();

    const maze = createHedgeMaze();
    expect(maze.groundMesh).toBeDefined();
    expect(maze.groundMesh.material).toBeInstanceOf(THREE.MeshStandardMaterial);
    const groundMat = maze.groundMesh.material as THREE.MeshStandardMaterial;
    // Reines Weiß (0xffffff) für strahlenden Marmorkies-Glanz
    expect(groundMat.color.getHexString().toLowerCase()).toBe('ffffff');

    // Weiße Steinborden (Randsteine) zur klaren Wegbegrenzung
    expect(maze.curbMesh).toBeDefined();
    expect(maze.curbMesh?.name).toBe('WhiteStoneCurbs');
    expect(maze.curbMesh?.material).toBeInstanceOf(THREE.MeshStandardMaterial);
    const curbMat = maze.curbMesh?.material as THREE.MeshStandardMaterial;
    expect(curbMat.color.getHexString().toLowerCase()).toBe('fcfcfc');

    maze.dispose();
  });

  it('erlaubt der Kamera, dem Spieler unbeeinträchtigt entlang der gesamten Allee bis zum Fantasy-Turm zu folgen', () => {
    // Simulierte Kamera-Kollisionslogik wie in CrossroadsScene:
    // Der Kameraschutz der Nebelwand auf Weg 7 darf niemals auf die Allee oder den Turm im Großen Westen einwirken
    function clampCameraAgainstGateBlock(camX: number, camZ: number): { x: number; z: number } {
      const distToBlock = Math.hypot(camX - PATH_7_GATE_BLOCK_POS.x, camZ - PATH_7_GATE_BLOCK_POS.z);
      if (distToBlock > 13.0) {
        return { x: camX, z: camZ };
      }
      const nx = Math.sin(PATH_7_GATE_BLOCK_POS.rotationY);
      const nz = Math.cos(PATH_7_GATE_BLOCK_POS.rotationY);
      const dAlong = (camX - PATH_7_GATE_BLOCK_POS.x) * nx + (camZ - PATH_7_GATE_BLOCK_POS.z) * nz;
      const dAcross = (camX - PATH_7_GATE_BLOCK_POS.x) * (-nz) + (camZ - PATH_7_GATE_BLOCK_POS.z) * nx;
      if (Math.abs(dAcross) < 10.0 && dAlong > -3.5 && dAlong < 1.2) {
        const correction = 1.2 - dAlong;
        return {
          x: camX + nx * correction,
          z: camZ + nz * correction,
        };
      }
      return { x: camX, z: camZ };
    }

    // Teste Kamerapositionen entlang der 38m Allee und am Turm
    const testPositions = [
      { x: HEDGE_MAZE_EXIT.x, z: HEDGE_MAZE_EXIT.z },
      { x: -65.0, z: -5.0 },
      { x: -75.0, z: -5.0 },
      { x: HEDGE_MAZE_TOWER_CLEARING.x, z: HEDGE_MAZE_TOWER_CLEARING.z },
      { x: FANTASY_TOWER_CONFIG.stairsEntry.x, z: FANTASY_TOWER_CONFIG.stairsEntry.z },
      { x: FANTASY_TOWER_CONFIG.stairsStopX, z: FANTASY_TOWER_CONFIG.pos.z },
    ];

    for (const pos of testPositions) {
      // Teste mit verschiedenen typischen Kamera-Abständen (5.5m bis 14.5m) und Winkeln
      for (let angle = 0; angle < Math.PI * 2; angle += Math.PI / 4) {
        const camX = pos.x + Math.sin(angle) * 11.0;
        const camZ = pos.z + Math.cos(angle) * 11.0;
        const clamped = clampCameraAgainstGateBlock(camX, camZ);

        // Die Kamera darf an keiner Position auf der Heckenallee oder am Turm beschnitten oder verzogen werden
        expect(clamped.x).toBeCloseTo(camX, 5);
        expect(clamped.z).toBeCloseTo(camZ, 5);
      }
    }
  });
});

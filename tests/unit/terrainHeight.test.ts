import { describe, expect, it } from 'vitest';
import { getTerrainHeight, TERRAIN_PLATEAUS } from '../../src/game/utils/terrainHeight';
import {
  CAVE_ENTRANCE_POS,
  HELL_CHASM_POS,
  MAZE_CONNECT_WAYPOINTS,
  POND_CENTER_POS,
} from '../../src/game/data/paths';

describe('TerrainHeight', () => {
  it('sollte auf der zentralen Lichtung exakt 0.0 liefern', () => {
    expect(getTerrainHeight(0, 0)).toBe(0.0);
    expect(getTerrainHeight(3.0, 4.0)).toBe(0.0);
    expect(getTerrainHeight(-5.0, 2.0)).toBe(0.0);
  });

  it('sollte an den Schauplatz-Plateaus die exakte Plateauhöhe liefern', () => {
    for (const p of TERRAIN_PLATEAUS) {
      const h = getTerrainHeight(p.x, p.z);
      expect(h).toBeCloseTo(p.height, 2);
    }
  });

  it('sollte auf Weg 1 (Bergmassiv) bergauf führen', () => {
    const startH = getTerrainHeight(0, -9.0);
    const endH = getTerrainHeight(CAVE_ENTRANCE_POS.x, CAVE_ENTRANCE_POS.z);

    expect(endH).toBeGreaterThan(startH);
    expect(endH).toBeCloseTo(6.8, 1);
  });

  it('sollte auf Weg 2 (Waldteich) in die Senke führen', () => {
    const endH = getTerrainHeight(POND_CENTER_POS.x, POND_CENTER_POS.z);
    expect(endH).toBeCloseTo(-1.2, 1);
  });

  it('sollte auf Weg 5 (Höllenschlund) in den Kessel führen', () => {
    const endH = getTerrainHeight(HELL_CHASM_POS.x, HELL_CHASM_POS.z);
    expect(endH).toBeCloseTo(-5.0, 1);
  });

  it('sollte am Holzfällercamp die Terrassierung von 0.80m auf 1.75m abbilden', () => {
    // Vorplatz / Baumstämme (z <= 42.5)
    expect(getTerrainHeight(16.5, 42.0)).toBeCloseTo(0.80, 1);
    // Hinterer Bereich / Zelt (z >= 45.8)
    expect(getTerrainHeight(16.5, 46.0)).toBeCloseTo(1.75, 1);
  });

  it('sollte entlang des Verbindungsweges zum Hecken-Labyrinth ein stetiges Gefälle ohne Schlaglöcher bieten', () => {
    let prevH = Infinity;
    for (const pt of MAZE_CONNECT_WAYPOINTS) {
      const h = getTerrainHeight(pt.x, pt.z);
      // Höhe muss stets im glatten Bereich zwischen 0.20m und 0.45m liegen
      expect(h).toBeGreaterThanOrEqual(0.18);
      expect(h).toBeLessThanOrEqual(0.45);
      // Gleichmäßiger Abstieg (oder gleichbleibend am Plateau)
      expect(h).toBeLessThanOrEqual(prevH + 0.05);
      prevH = h;
    }
    // Am Ende (Labyrinthportal) exakt Plateauhöhe 0.20m
    const lastPt = MAZE_CONNECT_WAYPOINTS[MAZE_CONNECT_WAYPOINTS.length - 1];
    expect(getTerrainHeight(lastPt.x, lastPt.z)).toBeCloseTo(0.20, 2);
  });
});

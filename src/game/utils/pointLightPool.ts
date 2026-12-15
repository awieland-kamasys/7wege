import * as THREE from 'three';

interface VirtualLightSource {
  source: THREE.PointLight;
}

/**
 * Verwaltet einen festen Pool aus realen `THREE.PointLight`-Instanzen (Standard: 6),
 * damit Three.js die Shader-Konstante `NUM_POINT_LIGHTS` niemals dynamisch ändern
 * und alle PBR-Shader neu kompilieren muss.
 *
 * Alle in Entities definierten `THREE.PointLight`s werden als rein virtuelle
 * Datenquellen adoptiert (`visible = false`), behalten aber ihre Position im
 * Szenengraph sowie ihre bestehenden Flacker-/Hover-Animationen auf `.intensity`.
 * In jedem Frame belegt der Pool die 6 festen Licht-Slots mit den wirkungsvollsten
 * aktiven Lichtquellen in Spielernähe.
 */
export class PointLightPool {
  private readonly poolLights: THREE.PointLight[] = [];
  private readonly sources: VirtualLightSource[] = [];
  private readonly knownSet = new Set<THREE.PointLight>();
  private readonly poolSet = new Set<THREE.PointLight>();
  private readonly tempWorldPos = new THREE.Vector3();

  // Vorallozierte Sortierliste ohne Garbage-Collection im Render-Loop
  private readonly candidateBuffer: Array<{
    source: THREE.PointLight;
    x: number;
    y: number;
    z: number;
    score: number;
  }> = [];

  constructor(scene: THREE.Scene, poolSize = 6) {
    for (let i = 0; i < poolSize; i++) {
      const light = new THREE.PointLight(0xffffff, 0, 10, 2);
      light.name = `PooledPointLight_${i}`;
      light.visible = true; // Immer sichtbar -> konstantes NUM_POINT_LIGHTS ohne Shader-Recompile
      light.position.set(0, -100, 0);
      scene.add(light);
      this.poolLights.push(light);
      this.poolSet.add(light);
    }
  }

  /**
   * Registriert ein einzelnes `THREE.PointLight` als virtuelle Lichtquelle.
   */
  public adoptLight(light: THREE.PointLight): void {
    if (this.poolSet.has(light) || this.knownSet.has(light)) {
      return;
    }
    light.visible = false;
    this.knownSet.add(light);
    this.sources.push({ source: light });
  }

  /**
   * Durchsucht einen Teilbaum (oder die gesamte Szene) und übernimmt alle
   * dort enthaltenen `THREE.PointLight`s in den virtuellen Pool.
   */
  public adoptFromSubtree(root: THREE.Object3D): void {
    root.traverse((obj) => {
      if ((obj as THREE.PointLight).isPointLight) {
        this.adoptLight(obj as THREE.PointLight);
      }
    });
  }

  /**
   * Prüft ohne Allokationen, ob alle Vorfahren einer virtuellen Lichtquelle
   * bis zur Szene sichtbar sind (ignoriert das eigene `visible = false`).
   */
  private areAncestorsVisible(light: THREE.PointLight): boolean {
    let parent = light.parent;
    while (parent) {
      if (!parent.visible) {
        return false;
      }
      parent = parent.parent;
    }
    return true;
  }

  /**
   * Weist den festen Pool-Lichtern in jedem Frame die stärksten und nächstgelegenen
   * aktiven Lichtquellen rund um den Spieler zu.
   */
  public update(playerPos: Readonly<{ x: number; z: number }>, maxActiveRadius = 46): void {
    let count = 0;

    for (let i = 0; i < this.sources.length; i++) {
      const src = this.sources[i].source;
      if (src.intensity <= 0.01) continue;
      if (!src.parent || !this.areAncestorsVisible(src)) continue;

      src.getWorldPosition(this.tempWorldPos);
      const dx = this.tempWorldPos.x - playerPos.x;
      const dz = this.tempWorldPos.z - playerPos.z;
      const distSq = dx * dx + dz * dz;

      // Maximale Relevanzdistanz: Sichtweite + Lichtreichweite
      const reach = maxActiveRadius + (src.distance > 0 ? src.distance : 15);
      if (distSq > reach * reach) continue;

      const score = src.intensity / (1 + distSq * 0.025);

      if (count < this.candidateBuffer.length) {
        const entry = this.candidateBuffer[count];
        entry.source = src;
        entry.x = this.tempWorldPos.x;
        entry.y = this.tempWorldPos.y;
        entry.z = this.tempWorldPos.z;
        entry.score = score;
      } else {
        this.candidateBuffer.push({
          source: src,
          x: this.tempWorldPos.x,
          y: this.tempWorldPos.y,
          z: this.tempWorldPos.z,
          score,
        });
      }
      count++;
    }

    // Teil-Sortierung: nur die Top-N für den Pool nach vorn holen (kein Array.sort nötig)
    const activeSlots = Math.min(this.poolLights.length, count);
    for (let slot = 0; slot < activeSlots; slot++) {
      let bestIdx = slot;
      let bestScore = this.candidateBuffer[slot].score;
      for (let j = slot + 1; j < count; j++) {
        if (this.candidateBuffer[j].score > bestScore) {
          bestScore = this.candidateBuffer[j].score;
          bestIdx = j;
        }
      }
      if (bestIdx !== slot) {
        const tmp = this.candidateBuffer[slot];
        this.candidateBuffer[slot] = this.candidateBuffer[bestIdx];
        this.candidateBuffer[bestIdx] = tmp;
      }

      const winner = this.candidateBuffer[slot];
      const poolLight = this.poolLights[slot];
      poolLight.position.set(winner.x, winner.y, winner.z);
      poolLight.color.copy(winner.source.color);
      poolLight.intensity = winner.source.intensity;
      poolLight.distance = winner.source.distance;
      poolLight.decay = winner.source.decay;
    }

    // Nicht belegte Pool-Slots stummschalten (visible bleibt true -> kein Shader-Recompile)
    for (let slot = activeSlots; slot < this.poolLights.length; slot++) {
      this.poolLights[slot].intensity = 0;
    }
  }

  public getSourceCount(): number {
    return this.sources.length;
  }

  public getPoolSize(): number {
    return this.poolLights.length;
  }
}

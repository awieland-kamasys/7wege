import { ALL_CHARACTER_ITEMS, CharacterItem } from '../data/characterItems';
import { DialogueSystem } from './DialogueSystem';

export interface InventoryProgress {
  collected: number;
  total: number;
  percentage: number;
}

/**
 * Verwaltet die gesammelten Charakter-Items des Spielers.
 *
 * Charakter-Items werden als Belohnungen für bestandene Wegequests
 * aus der uralten Schatztruhe vor Waldhüter Arvids Hütte an der Waldkreuzung geborgen.
 *
 * Reine Spiellogik, unabhängig von Three.js und vollständig unit-testbar.
 */
export class InventorySystem {
  private readonly unlockedItemIds = new Set<string>();
  private readonly itemsById = new Map<string, CharacterItem>();

  constructor(initialUnlockedIds: string[] = []) {
    for (const item of ALL_CHARACTER_ITEMS) {
      this.itemsById.set(item.id, item);
    }
    for (const id of initialUnlockedIds) {
      if (this.itemsById.has(id)) {
        this.unlockedItemIds.add(id);
      }
    }
  }

  /**
   * Prüft, ob ein bestimmtes Item freigeschaltet ist.
   */
  public hasItem(itemId: string): boolean {
    return this.unlockedItemIds.has(itemId);
  }

  /**
   * Schaltet ein Item direkt frei. Gibt true zurück, wenn es neu hinzugefügt wurde.
   */
  public unlockItem(itemId: string): boolean {
    if (!this.itemsById.has(itemId)) {
      return false;
    }
    if (this.unlockedItemIds.has(itemId)) {
      return false;
    }
    this.unlockedItemIds.add(itemId);
    return true;
  }

  /**
   * Setzt alle gesammelten Items zurück (z. B. bei Spielneustart oder Debug-Testpunkt).
   */
  public reset(): void {
    this.unlockedItemIds.clear();
    this.itemsById.clear();
    for (const item of ALL_CHARACTER_ITEMS) {
      this.itemsById.set(item.id, item);
    }
  }

  /**
   * Gibt alle freigeschalteten Charakter-Items zurück.
   */
  public getUnlockedItems(): CharacterItem[] {
    return ALL_CHARACTER_ITEMS.map((item) => this.itemsById.get(item.id) ?? item).filter((item) =>
      this.unlockedItemIds.has(item.id)
    );
  }

  /**
   * Gibt alle im Spiel existierenden Charakter-Items geordnet zurück.
   */
  public getAllItems(): readonly CharacterItem[] {
    return ALL_CHARACTER_ITEMS.map((item) => this.itemsById.get(item.id) ?? item);
  }

  /**
   * Liefert den aktuellen Sammelfortschritt (gesammelt, gesamt, prozentual).
   */
  public getProgress(): InventoryProgress {
    const collected = this.unlockedItemIds.size;
    const total = ALL_CHARACTER_ITEMS.length;
    const percentage = total > 0 ? Math.round((collected / total) * 100) : 0;
    return { collected, total, percentage };
  }

  /**
   * Ermittelt, welche Charakter-Items aktuell als Belohnung in der Schatztruhe
   * für den Spieler bereitliegen (noch nicht abgeholt).
   *
   * Unterstützt sowohl die neuen StoryState-Flags aus den Obsidian-Canvases
   * als auch abwärtskompatibel klassische abgeschlossene Dialogknoten.
   */
  public getPendingChestRewards(dialogue: DialogueSystem): CharacterItem[] {
    const pending: CharacterItem[] = [];
    const story = dialogue.getStoryState();

    // Prüfen, welche Wegequests abgeschlossen sind (Story-Flag ODER klassischer Dialogabschluss)
    const comp1 = story.hasFlag('path1_solved') || dialogue.isDialogueCompleted('grey_root');
    const comp2 = story.hasFlag('path2_solved') || dialogue.isDialogueCompleted('nixie_root');
    const comp3 = story.hasFlag('path3_solved') || dialogue.isDialogueCompleted('giant_root');
    const comp4 = story.hasFlag('path4_solved') || dialogue.isDialogueCompleted('wood_woman_root');
    const comp5 = story.hasFlag('path5_solved') || dialogue.isDialogueCompleted('devil_root');
    const comp6 = story.hasFlag('path6_solved') || dialogue.isDialogueCompleted('hunter_root');

    const hasCompletedAnyPathQuest = comp1 || comp2 || comp3 || comp4 || comp5 || comp6;

    // Bevor die erste Wegequest gelöst wurde, ist die Truhe vollständig leer!
    if (!hasCompletedAnyPathQuest) {
      return [];
    }

    // 1. Erstbelohnung: Messingkompass (liegt erst in der Truhe, sobald die erste Wegequest gemeistert wurde)
    if (!this.hasItem('item_compass')) {
      const compass = this.itemsById.get('item_compass');
      if (compass) pending.push(compass);
    }

    // 2. Weg 1 (Silberstollen): Nach Gespräch mit Graumännchen
    if (comp1 && !this.hasItem('item_silver_ore')) {
      const base = this.itemsById.get('item_silver_ore');
      if (base) {
        let name = base.name;
        let description = base.description;
        let icon = base.icon;
        const choice = story.getFlag('path1_choice');

        if (choice === 'crystal' || dialogue.isDialogueCompleted('grey_resolution_crystal')) {
          name = 'Glanzquarz-Kristallstufe';
          description =
            'Ein kalt leuchtender Bergkristall als Zeichen deines mutigen Abstiegs in den tiefen Nordstollen.';
          icon = '💎';
        } else if (choice === 'honest' || dialogue.isDialogueCompleted('grey_resolution_honest')) {
          name = 'Aufrichtige Silberstufe';
          description =
            'Eine reine Silbererzstufe als Anerkennung für deinen persönlichen Abstieg in den brüchigen Silberstollen.';
          icon = '⛏️';
        } else if (choice === 'village') {
          name = 'Seil-Zeichen der Gemeinschaft';
          description =
            'Ein geknotetes Bergmannszeichen als Dank dafür, dass du das Dorf zur gemeinsamen Rettung gerufen hast.';
          icon = '🪢';
        } else if (choice === 'sealed') {
          name = 'Rufstein vom Mundloch';
          description =
            'Ein heller Klangstein aus dem Stolleneingang – Erinnerung daran, dass manchmal eine einzige klare Stimme ein Leben rettet.';
          icon = '🔔';
        } else if (choice === 'refused') {
          name = 'Alte Grubenmarke';
          description =
            'Eine abgenutzte Bergmannsmarke, die das Graumännchen dreißig Jahre lang am Stollen gehütet hat.';
          icon = '🏮';
        } else if (choice === 'strict' || dialogue.isDialogueCompleted('grey_resolution_strict')) {
          name = 'Siegel des Bergfriedens';
          description =
            'Ein schwerer Erzstein mit dem unerschütterlichen Eid der Bergleute, das alte Versprechen zu wahren.';
          icon = '🛡️';
        } else if (choice === 'nogo_sealed') {
          name = 'Taubes Schatten-Erz';
          description =
            'Ein eisig schwerer Brocken aus dem verstummten Stollen – stummes Mahnmal einer kalten Entscheidung.';
          icon = '🪨';
        }

        const customized: CharacterItem = { ...base, name, description, icon };
        this.itemsById.set(customized.id, customized);
        pending.push(customized);
      }
    }

    // 3. Weg 2 (Nixenteich): Nach Gespräch mit der Nixe
    if (comp2 && !this.hasItem('item_nixie_tear')) {
      const base = this.itemsById.get('item_nixie_tear');
      if (base) {
        let name = base.name;
        let description = base.description;
        let icon = base.icon;
        const choice = story.getFlag('path2_choice');

        if (choice === 'renounce' || dialogue.isDialogueCompleted('nixie_resolution_renounce')) {
          name = 'Perle der Entsagung';
          description =
            'Eine strahlend reine Quellperle, geschenkt für deine Weisheit, dem verfluchten Gold zu entsagen und das Unheil abzuwenden.';
          icon = '✨';
        } else if (choice === 'cleanse' || dialogue.isDialogueCompleted('nixie_resolution_cleanse')) {
          name = 'Talisman des Schlaffluchs';
          description =
            'Eine kühle Seerosenperle, die das Unglück für immer auf dem Grund des Teichs friedlich bannt.';
          icon = '💧';
        } else if (choice === 'take' || dialogue.isDialogueCompleted('nixie_resolution_take')) {
          name = 'Mahnende Fluchmünze';
          description =
            'Ein altes Goldstück mit eisigen Rändern – ewiges Mahnmal an die Kälte der Verlockung.';
          icon = '🪙';
        }

        const customized: CharacterItem = { ...base, name, description, icon };
        this.itemsById.set(customized.id, customized);
        pending.push(customized);
      }
    }

    // 4. Weg 3 (Quellenweg): Nach Gespräch mit dem Riesen
    if (comp3 && !this.hasItem('item_giant_quartz')) {
      const base = this.itemsById.get('item_giant_quartz');
      if (base) {
        let name = base.name;
        let description = base.description;
        let icon = base.icon;
        const choice = story.getFlag('path3_choice');

        if (choice === 'compromise' || dialogue.isDialogueCompleted('giant_resolution_compromise')) {
          name = 'Harmonie-Quellkristall';
          description =
            'Ein pulsierender Bergkristall als Symbol des Ausgleichs zwischen dem Dürretal und der Heimat des Riesen.';
          icon = '💠';
        } else if (choice === 'open' || dialogue.isDialogueCompleted('giant_resolution_open')) {
          name = 'Stromflut-Talisman';
          description =
            'Ein glatter Kiesel aus dem geöffneten Wehr, der das befreite Lebenswasser für die Menschen im Tal ehrt.';
          icon = '🌊';
        } else if (
          choice === 'keep' ||
          dialogue.isDialogueCompleted('giant_resolution_keep') ||
          dialogue.isDialogueCompleted('giant_resolution_closed')
        ) {
          name = 'Felswächter-Granit';
          description =
            'Ein urwüchsiger Granitbrocken aus der Hand des Riesen zum unerschütterlichen Schutz seiner Bergquelle.';
          icon = '🪨';
        }

        const customized: CharacterItem = { ...base, name, description, icon };
        this.itemsById.set(customized.id, customized);
        pending.push(customized);
      }
    }

    // 5. Weg 4 (Holzfällerlager): Nach Gespräch mit dem Holzweibchen
    if (comp4 && !this.hasItem('item_wood_talisman')) {
      const base = this.itemsById.get('item_wood_talisman');
      if (base) {
        let name = base.name;
        let description = base.description;
        let icon = base.icon;
        const choice = story.getFlag('path4_choice');

        if (
          choice === 'protect' ||
          dialogue.isDialogueCompleted('wood_resolution_protect') ||
          dialogue.isDialogueCompleted('wood_woman_resolution_forest')
        ) {
          name = 'Heiliger Eichenspross';
          description =
            'Ein unversehrter, duftender Eichentrieb als Zeichen für den unantastbaren Schutz des uralten Waldes.';
          icon = '🌱';
        } else if (
          choice === 'yield' ||
          dialogue.isDialogueCompleted('wood_resolution_yield') ||
          dialogue.isDialogueCompleted('wood_woman_resolution_village')
        ) {
          name = 'Harziger Nutzholz-Keil';
          description =
            'Ein geschnitzter Holzkeil mit Fichtenharz, der das Überleben der Dorfgemeinschaft im harten Winter sichert.';
          icon = '🪓';
        }

        const customized: CharacterItem = { ...base, name, description, icon };
        this.itemsById.set(customized.id, customized);
        pending.push(customized);
      }
    }

    // 6. Weg 5 (Höllenschlund): Nach Gespräch mit dem Entscheider
    if (comp5 && !this.hasItem('item_infernal_shard')) {
      const base = this.itemsById.get('item_infernal_shard');
      if (base) {
        let name = base.name;
        let description = base.description;
        let icon = base.icon;
        const choice = story.getFlag('path5_choice');

        if (choice === 'strength' || dialogue.isDialogueCompleted('devil_resolution_strength')) {
          name = 'Obsidian-Höllenglimmer';
          description =
            'Ein glühender Obsidian-Splitter, der von unbeugsamer Willenskraft vor dem Entscheider zeugt.';
          icon = '🌋';
        } else if (choice === 'trick' || dialogue.isDialogueCompleted('devil_resolution_trick')) {
          name = 'Gewitzter Schwefelfunke';
          description =
            'Ein glimmender Funke, der den Triumph des scharfen Verstandes über die Ränke des Entscheiders besiegelt.';
          icon = '🔥';
        } else if (choice === 'reject' || dialogue.isDialogueCompleted('devil_resolution_reject')) {
          name = 'Reines Schutzkreuz';
          description =
            'Ein kühler Basaltkristall, der jeglicher Versuchung am Höllenschlund standhaft getrotzt hat.';
          icon = '🛡️';
        }

        const customized: CharacterItem = { ...base, name, description, icon };
        this.itemsById.set(customized.id, customized);
        pending.push(customized);
      }
    }

    // 7. Weg 6 (Jägerpfad): Nach Gespräch mit dem Wilden Jäger
    if (comp6 && !this.hasItem('item_hunter_badge')) {
      const base = this.itemsById.get('item_hunter_badge');
      if (base) {
        let name = base.name;
        let description = base.description;
        let icon = base.icon;
        const choice = story.getFlag('path6_choice');

        if (choice === 'balance' || dialogue.isDialogueCompleted('hunter_resolution_balance')) {
          name = 'Pakt-Münze des Forstes';
          description =
            'Ein graviertes Siegel, das den gerechten Ausgleich zwischen Jagdrecht und pflanzlicher Heilkunst besiegelt.';
          icon = '⚖️';
        } else if (choice === 'mercy' || dialogue.isDialogueCompleted('hunter_resolution_mercy')) {
          name = 'Heilsames Lebenskraut';
          description =
            'Ein Bündel seltener Heilkräuter, gerettet zur Linderung und zum Schutz des Lebens im Wald.';
          icon = '🌿';
        } else if (choice === 'law' || dialogue.isDialogueCompleted('hunter_resolution_law')) {
          name = 'Silberner Hirschorden';
          description =
            'Ein prachtvolles Jagdabzeichen in Silber als Zeichen des Respekts vor der alten Waldordnung.';
          icon = '🦌';
        }

        const customized: CharacterItem = { ...base, name, description, icon };
        this.itemsById.set(customized.id, customized);
        pending.push(customized);
      }
    }

    // 8. Weg 7 (Torweg): Nach Abschluss des Finales oder wenn mindestens 6 Items geborgen sind
    if (
      (story.isSceneCompleted('gate_finale') ||
        dialogue.isDialogueCompleted('gate_root') ||
        this.unlockedItemIds.size >= 6) &&
      !this.hasItem('item_valley_key')
    ) {
      const item = this.itemsById.get('item_valley_key');
      if (item) pending.push(item);
    }

    return pending;
  }

  /**
   * Hebt alle aktuell bereitliegenden Belohnungen aus der Schatztruhe ab
   * und nimmt sie in die Sammlung auf.
   * Gibt die Liste der neu erhaltenen Items zurück.
   */
  public collectChestRewards(dialogue: DialogueSystem): CharacterItem[] {
    const pending = this.getPendingChestRewards(dialogue);
    const newlyCollected: CharacterItem[] = [];

    for (const item of pending) {
      if (this.unlockItem(item.id)) {
        newlyCollected.push(item);
      }
    }

    return newlyCollected;
  }
}

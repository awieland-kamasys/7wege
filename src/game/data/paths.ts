export interface PathPoint2D {
  x: number;
  z: number;
}

export interface ForestPathData {
  id: number;
  name: string;
  directionLabel: string;
  angleRad: number;
  subtitle: string;
  colorHex: number;
}

const FULL_CIRCLE = Math.PI * 2;

/**
 * Wegpunkte für den erweiterten 1. Weg (Silberstollen-Pfad):
 * Startet an der Kreuzung nach Norden (-Z), beschreibt im Nebel eine langgezogene Rechtskurve
 * nach Nordosten und endet auf einem kleinen Felsvorplatz vor dem Berg mit Höhleneingang.
 */
export const PATH_1_WAYPOINTS: readonly PathPoint2D[] = [
  { x: 0, z: -5.5 },
  { x: 0, z: -14.0 },
  { x: 0.6, z: -21.5 },
  { x: 3.8, z: -28.5 },
  { x: 9.2, z: -34.8 },
  { x: 15.8, z: -40.2 },
  { x: 22.0, z: -45.0 },
];

/**
 * Standard-Startpunkt der Spielfigur bei Spielstart:
 * Auf Weg 7 (Torweg) ca. 35.0 m von der Kreuzung entfernt (bei Wegpunkt 3) mit Blickrichtung zur Kreuzung.
 * Kreuzung und Hütte liegen tief im dichten Waldnebel.
 */
export const START_PLAYER_POS: PathPoint2D = {
  x: -26.0,
  z: -23.4,
};

/**
 * Position des Fabelwesens (Fantasy Creature NPC Lupo):
 * Auf Weg 7 bei ca. 21.7 m von der Kreuzung (ca. 13.3 m vor der Startposition des Spielers).
 * Von Lupos Standort aus liegt die Waldkreuzung noch vollständig im dichten Waldnebel (Distanz 21.7m > clearingRadius 10m).
 * Der Abstand zwischen Spielerstart und Lupo beträgt stimmungsvolle ca. 13.3 Meter.
 */
export const CREATURE_NPC_POS: PathPoint2D = {
  x: -16.5,
  z: -14.1,
};

/**
 * Position und Kollisionsradius des Felsbrockens, der Weg 1 versperrt.
 * Exakt auf die Referenz-Entfernung wie das Feuer (~16.3 m von der Kreuzung) gesetzt.
 * Lässt sich durch Anklicken des rotierenden Edelsteins am Pfadanfang entfernen.
 */
export const PATH_1_BOULDER_POS = {
  x: 0.2,
  z: -16.3,
  radius: 1.55,
} as const;

/**
 * Vorplatz am Ende von Weg 1 direkt vor dem Bergmassiv und dem Stolleneingang.
 */
export const PATH_1_END_CLEARING = {
  x: 22.0,
  z: -45.0,
  radius: 4.2,
} as const;

/**
 * Position des Bergmassivs mit dem Höhleneingang (Stollenmundloch) am Ende von Weg 1.
 * rotationY = -0.885 richtet die lokale +Z-Achse (Stollenöffnung) exakt auf den Vorplatz (22.0, -45.0) aus.
 */
export const CAVE_ENTRANCE_POS = {
  x: 25.4,
  z: -47.8,
  rotationY: -0.885,
} as const;

/**
 * Position des Graumännchens (NPC vor dem Mineneingang am Ende von Weg 1).
 * Steht leicht seitlich versetzt auf dem Vorplatz vor dem Stollenmundloch,
 * sodass der Blick in die Mine frei bleibt und der ankommende Spieler direkt begrüßt wird.
 */
export const GREY_MAN_NPC_POS: PathPoint2D = {
  x: 23.2,
  z: -46.0,
};

/**
 * Wegpunkte für den 2. Weg (Nixenteich-Pfad):
 * Startet an der Kreuzung nach Nordosten, schwingt in einem sanften Bogen nach Osten
 * und endet auf einer Uferlichtung vor dem Waldteich mit der Nixe.
 */
export const PATH_2_WAYPOINTS: readonly PathPoint2D[] = [
  { x: 4.3, z: -3.4 },
  { x: 10.2, z: -8.1 },
  { x: 17.5, z: -11.8 },
  { x: 25.4, z: -14.0 },
  { x: 33.5, z: -14.8 },
  { x: 42.0, z: -14.2 },
];

/**
 * Position und Kollisionsradius der Wasserpfütze, die Weg 2 (Nixenteich-Pfad) versperrt.
 * Exakt auf die Referenz-Entfernung wie das Feuer (~16.3 m von der Kreuzung) gesetzt.
 * Lässt sich durch Anklicken des rotierenden Edelsteins am Pfadanfang entfernen.
 */
export const PATH_2_PUDDLE_POS = {
  x: 13.2,
  z: -9.6,
  radius: 2.33,
} as const;

/**
 * Ufer-Ende von Weg 2 direkt am Ufer des Waldteichs.
 */
export const PATH_2_END_CLEARING = {
  x: 42.0,
  z: -14.2,
  radius: 1.15,
} as const;

/**
 * Zentrum und Radius des Waldteichs am Ende von Weg 2.
 */
export const POND_CENTER_POS = {
  x: 46.8,
  z: -14.2,
  radius: 4.8,
} as const;

/**
 * Position der Nixe / Meerjungfrau im Waldteich am Ende von Weg 2.
 */
export const NIXIE_NPC_POS: PathPoint2D = {
  x: 45.2,
  z: -14.2,
};

/**
 * Wegpunkte für den 3. Weg (Quellenweg):
 * Startet an der Kreuzung nach Südosten, führt in einem sanften Bogen über eine Brücke mit Wehr,
 * unter der ein Bach hindurchfließt, und endet am Vorplatz beim Riesen neben dem kleinen Stausee.
 */
export const PATH_3_WAYPOINTS: readonly PathPoint2D[] = [
  { x: 5.4, z: 1.2 },
  { x: 12.7, z: 2.9 },
  { x: 20.2, z: 5.8 },
  { x: 27.6, z: 10.2 },
  { x: 34.8, z: 15.6 },
  { x: 42.0, z: 21.0 },
];

/**
 * Vorplatz am Ende von Weg 3 direkt hinter der Wehrbrücke beim Riesen.
 */
export const PATH_3_END_CLEARING = {
  x: 42.0,
  z: 21.0,
  radius: 4.2,
} as const;

/**
 * Position und Ausrichtung der Brücke mit dem geschlossenen Wehr und dem Stausee auf Weg 3.
 * rotationY richtet die lokale +Z-Achse exakt entlang des Brückensegments (34.8, 15.6) -> (42.0, 21.0) aus.
 */
export const WEIR_BRIDGE_POS = {
  x: 38.4,
  z: 18.3,
  rotationY: Math.atan2(7.2, 5.4),
} as const;

/**
 * Position des Riesen, der das geschlossene Wehr an der Brücke bewacht.
 */
export const GIANT_NPC_POS: PathPoint2D = {
  x: 43.4,
  z: 19.8,
};

/**
 * Position des stilisierten Höhlenbaums (stylized tree 3d model.glb),
 * am Ende des Baches, sodass der Gebirgsbach exakt in der Mitte der Wurzelhöhle hindurchfließt.
 */
export const WORLD_TREE_POS: PathPoint2D = {
  x: 48.9,
  z: 4.3,
};

/**
 * Position des zweiten riesigen Weltenbaums (fantasy tree 3d model.glb),
 * ca. 10 Meter hinter dem Riesen im Waldsaum auf Weg 3.
 */
export const GIANT_WORLD_TREE_POS: PathPoint2D = {
  x: 53.5,
  z: 20.3,
};

/**
 * Position des dritten riesigen Weltenbaums (fantasy tree 3d model.glb),
 * rechts neben dem Weltenbaum hinter dem Riesen im Waldsaum auf Weg 3.
 */
export const GIANT_RIGHT_WORLD_TREE_POS: PathPoint2D = {
  x: 52.8,
  z: 32.5,
};

/**
 * Position des magischen Baums (magical tree 3d model.glb),
 * im Riesenteich rechts der Brücke mit weitem Wasserabstand zur Brücke.
 */
export const HOLLOW_TREE_POS: PathPoint2D = {
  x: 28.8,
  z: 30.5,
};

/**
 * Position, Ausrichtung und Kollisionsradius des reißenden Bachlaufs, der Weg 3 (Quellenweg) versperrt.
 * Exakt auf die Referenz-Entfernung wie das Feuer (~16.3 m von der Kreuzung) gesetzt.
 * Lässt sich durch Anklicken des rotierenden Saphir-Edelsteins am Pfadanfang beseitigen.
 */
export const PATH_3_STREAM_POS = {
  x: 15.8,
  z: 4.1,
  radius: 1.55,
  rotationY: Math.atan2(7.5, 2.9),
} as const;

/**
 * Wegpunkte für den 4. Weg (Holzfäller-Pfad):
 * Startet an der Kreuzung nach Südsüdost, windet sich durch den Hochwald
 * und mündet auf einer gerodeten Waldlichtung mit einem Holzfällerlager und dem Holzweibchen.
 */
export const PATH_4_WAYPOINTS: readonly PathPoint2D[] = [
  { x: 2.4, z: 5.0 },
  { x: 5.6, z: 11.7 },
  { x: 9.2, z: 19.2 },
  { x: 12.6, z: 27.0 },
  { x: 15.2, z: 35.0 },
  { x: 16.5, z: 39.8 },
];

/**
 * Position, Ausrichtung und Kollisionsradius des Baumstamms, der Weg 4 (Holzfäller-Pfad) versperrt.
 * Exakt auf die Referenz-Entfernung wie das Feuer (~16.3 m von der Kreuzung) gesetzt.
 * Liegt quer über dem Pfad und lässt sich durch Anklicken des rotierenden Edelsteins am Pfadanfang entfernen.
 */
export const PATH_4_LOG_POS = {
  x: 7.1,
  z: 14.7,
  radius: 1.55,
  rotationY: Math.atan2(3.6, 7.5),
} as const;

/**
 * Begehbare Waldlichtung am Ende von Weg 4 rund um das Holzfällerlager.
 */
export const PATH_4_END_CLEARING = {
  x: 16.5,
  z: 42.5,
  radius: 5.4,
} as const;

/**
 * Zentrum und Ausrichtung des Holzfällerlagers auf der Waldlichtung am Ende von Weg 4.
 * rotationY = Math.PI dreht das Lagerfeuer-Camp um 180 Grad in Richtung des ankommenden Pfades.
 */
export const LUMBER_CAMP_POS = {
  x: 16.5,
  z: 43.8,
  radius: 7.2,
  rotationY: Math.PI,
} as const;

/**
 * Position des Holzweibchens im Holzfällerlager am Ende von Weg 4:
 * Steht kurz vor der Campfire-Insel am Übergang des ankommenden Waldweges auf die Lichtung.
 */
export const WOOD_WOMAN_NPC_POS: PathPoint2D = {
  x: 16.6,
  z: 40.4,
};

/**
 * Wegpunkte für den 5. Weg (Höllenschlund-Pfad):
 * Startet an der Kreuzung nach Südsüdwest, windet sich durch schroffe Felsspalten
 * und mündet auf einem Basalt-Vorplatz am Rande eines gewaltigen, feurigen Höllenschlundes.
 */
export const PATH_5_WAYPOINTS: readonly PathPoint2D[] = [
  { x: -2.4, z: 5.0 },
  { x: -6.2, z: 12.2 },
  { x: -10.8, z: 20.0 },
  { x: -15.5, z: 28.2 },
  { x: -19.2, z: 36.5 },
  { x: -21.2, z: 44.8 },
];

/**
 * Position und Kollisionsradius der Flammenwand/des Feuers, das Weg 5 (Höllenschlund-Pfad) versperrt.
 * Sitzt weiter hinten im Pfad und lässt sich durch Anklicken des rotierenden Edelsteins am Pfadanfang löschen.
 */
export const PATH_5_FIRE_POS = {
  x: -7.5,
  z: 14.5,
  radius: 1.55,
} as const;


/**
 * Ende von Weg 5 direkt am Kraterrand des feurigen Höllenschlunds.
 */
export const PATH_5_END_CLEARING = {
  x: -21.2,
  z: 44.8,
  radius: 1.15,
} as const;

/**
 * Zentrum und Ausdehnung des feurigen Höllenschlundes am Ende von Weg 5.
 */
export const HELL_CHASM_POS = {
  x: -22.5,
  z: 52.0,
  radius: 8.5,
} as const;

/**
 * Position des Teufels auf seinem Obsidianfelsen inmitten des Höllenschlundes.
 */
export const DEVIL_NPC_POS: PathPoint2D = {
  x: -22.5,
  z: 52.0,
};

/**
 * Wegpunkte für den 6. Weg (Jägerpfad zur Jagdhütte):
 * Startet an der Kreuzung nach Südwesten, führt durch eine weite Waldschneise
 * und mündet auf einer idyllischen Waldlichtung vor einer Jagdhütte mit duftendem Kräutergarten.
 */
export const PATH_6_WAYPOINTS: readonly PathPoint2D[] = [
  { x: -5.4, z: 1.2 },
  { x: -12.8, z: 2.8 },
  { x: -20.5, z: 5.4 },
  { x: -28.2, z: 9.6 },
  { x: -35.8, z: 14.8 },
  { x: -39.0, z: 20.5 },
];

/**
 * Position, Ausrichtung und Kollisionsradius der hohen Kräuterpflanzen mit Geländer auf Weg 6 (Jägerpfad).
 * Exakt auf die Referenz-Entfernung wie das Feuer (~16.3 m von der Kreuzung) gesetzt.
 * Lässt sich durch Anklicken des rotierenden Amethyst-Edelsteins am Pfadanfang beseitigen.
 */
export const PATH_6_HERBS_POS = {
  x: -15.9,
  z: 3.8,
  radius: 1.55,
  rotationY: Math.atan2(-7.7, 2.6),
} as const;

/**
 * Begehbare Waldlichtung am Ende von Weg 6 vor der Jagdhütte und dem Kräutergarten.
 */
export const PATH_6_END_CLEARING = {
  x: -40.0,
  z: 22.2,
  radius: 6.4,
} as const;

/**
 * Zentrum der Jagdhütte und des Kräutergartens auf der Lichtung am Ende von Weg 6.
 */
export const HUNTING_LODGE_POS = {
  x: -44.2,
  z: 22.8,
  radius: 7.8,
} as const;

/**
 * Position des Wilden Jägers an der Jagdhütte (auf dem Vorplatz vor und neben den Pflanzkübeln).
 */
export const WILD_HUNTER_NPC_POS: PathPoint2D = {
  x: -38.6,
  z: 21.0,
};

/**
 * Position des Holzweibchens, das vor den Pflanzkübeln mit dem Wilden Jäger diskutiert.
 */
export const WOOD_WOMAN_LODGE_NPC_POS: PathPoint2D = {
  x: -38.6,
  z: 24.2,
};

/**
 * Wegpunkte für den 7. Weg (Torweg):
 * Startet an der Kreuzung nach Nordwesten, zieht durch dichten, uralten Nebelwald
 * und mündet auf einem steinigen Waldvorplatz vor einem mächtigen, fest geschlossenen Tor.
 */
export const PATH_7_WAYPOINTS: readonly PathPoint2D[] = [
  { x: -4.3, z: -3.4 },
  { x: -11.5, z: -9.5 },
  { x: -18.8, z: -16.2 },
  { x: -26.0, z: -23.4 },
  { x: -33.2, z: -30.8 },
  { x: -40.5, z: -38.5 },
];

/**
 * Begehbarer Vorplatz am Ende von Weg 7 vor dem geschlossenen Tor.
 */
export const PATH_7_END_CLEARING = {
  x: -40.5,
  z: -38.5,
  radius: 5.5,
} as const;

/**
 * Position, Ausrichtung und Kollisionsradius der Wegsperre im Rücken des Spielers zu Beginn auf Weg 7.
 * Liegt bei x: -31.5, z: -29.1 (ca. 8 m im Rücken der Startposition des Spielers und weit vor dem Torvorplatz {-40.5, -38.5})
 * und riegelt den schmalen Waldwegkorridor blickdicht und unüberwindbar ab.
 * Die Ausrichtung (rotationY) ist so gedreht, dass die Vorderseite zum Spieler/zur Kreuzung blickt.
 */
export const PATH_7_GATE_BLOCK_POS = {
  x: -31.5,
  z: -29.1,
  radius: 2.6,
  rotationY: Math.atan2(4.3 - (-40.5), 3.4 - (-38.5)),
} as const;

/**
 * Position und Ausrichtung des geschlossenen Tors am Ende von Weg 7.
 */
export const CLOSED_GATE_POS = {
  x: -42.8,
  z: -41.0,
  rotationY: 0.76,
  radius: 5.5,
} as const;

/**
 * Die sieben Waldwege, die sternförmig von der Waldkreuzung abgehen.
 */
export const SEVEN_PATHS: readonly ForestPathData[] = [
  {
    id: 1,
    name: '1. Silberstollen-Pfad',
    directionLabel: 'Norden',
    angleRad: (0 * FULL_CIRCLE) / 7,
    subtitle: 'Ein gewundener Bergpfad zum alten Stollen und dem Graumännchen.',
    colorHex: 0x6b8c7b,
  },
  {
    id: 2,
    name: '2. Nixenteich-Pfad',
    directionLabel: 'Nordost',
    angleRad: (1 * FULL_CIRCLE) / 7,
    subtitle: 'Führt zu einem stillen Waldteich, in dem die Nixe über einem verfluchten Schatz wacht.',
    colorHex: 0x3ea89c,
  },
  {
    id: 3,
    name: '3. Quellenweg',
    directionLabel: 'Südost',
    angleRad: (2 * FULL_CIRCLE) / 7,
    subtitle: 'Führt über eine Brücke mit geschlossenem Wehr und Stausee, bewacht vom Riesen.',
    colorHex: 0x4c858c,
  },
  {
    id: 4,
    name: '4. Holzfäller-Pfad',
    directionLabel: 'Südsüdost',
    angleRad: (3 * FULL_CIRCLE) / 7,
    subtitle: 'Führt auf eine Waldlichtung mit einem Holzfällerlager, in dem das Holzweibchen wartet.',
    colorHex: 0xb87d3e,
  },
  {
    id: 5,
    name: '5. Höllenschlund-Pfad',
    directionLabel: 'Südsüdwest',
    angleRad: (4 * FULL_CIRCLE) / 7,
    subtitle: 'Führt an den Rand eines flammenden Höllenschlunds, in dessen Mitte der Teufel wartet.',
    colorHex: 0xd43818,
  },
  {
    id: 6,
    name: '6. Jägerpfad',
    directionLabel: 'Südwest',
    angleRad: (5 * FULL_CIRCLE) / 7,
    subtitle: 'Führt zu einer Jagdhütte mit Kräutergarten, wo der Wilde Jäger mit dem Holzweibchen streitet.',
    colorHex: 0x487a42,
  },
  {
    id: 7,
    name: '7. Torweg',
    directionLabel: 'Nordwest',
    angleRad: (6 * FULL_CIRCLE) / 7,
    subtitle: 'Führt durch dichten Bergwald zu einem massiven, fest verschlossenen Tor.',
    colorHex: 0x6e5c8a,
  },
];

export interface MushroomCreatureData {
  pathId: number;
  name: string;
  role: string;
  pos: PathPoint2D;
  rotationY: number;
  collisionRadius: number;
}

/**
 * Die 7 Hinweisgeber-Pilzwesen (mushroom+creature+3d+model.glb),
 * jeweils eines auf jedem der sieben Waldwege vor den Wegsperren platziert.
 */
export const MUSHROOM_CREATURES_DATA: readonly MushroomCreatureData[] = [
  {
    pathId: 1,
    name: 'Pilzling Morchel',
    role: 'Hüter der Felssporen auf Weg 1',
    pos: { x: 2.3, z: -28.5 }, // Distanz: 28.6m (mitten in der großen Bergkurve nach dem Felsbrocken)
    rotationY: -0.24,
    collisionRadius: 0.34,
  },
  {
    pathId: 2,
    name: 'Pilzling Pfiffer',
    role: 'Hüter der Feuchtsporen auf Weg 2',
    pos: { x: 18.0, z: -10.4 }, // Distanz: 20.8m (kurz nach der Wasserpfütze)
    rotationY: -1.86,
    collisionRadius: 0.34,
  },
  {
    pathId: 3,
    name: 'Pilzling Bovist',
    role: 'Hüter der Quellsporen auf Weg 3',
    pos: { x: 33.2, z: 16.2 }, // Distanz: 36.9m (weit draußen vor der Wehrbrücke)
    rotationY: -2.4,
    collisionRadius: 0.34,
  },
  {
    pathId: 4,
    name: 'Pilzling Trüffel',
    role: 'Hüter der Baumsporen auf Weg 4',
    pos: { x: 11.2, z: 25.8 }, // Distanz: 28.1m (im tiefen Wald hinter dem umgestürzten Baumstamm)
    rotationY: -2.8,
    collisionRadius: 0.34,
  },
  {
    pathId: 5,
    name: 'Pilzling Feuerkappe',
    role: 'Hüter der Glutsporen auf Weg 5',
    pos: { x: -17.5, z: 35.5 }, // Distanz: 39.6m (weit draußen vor dem flammenden Krater)
    rotationY: 2.88,
    collisionRadius: 0.34,
  },
  {
    pathId: 6,
    name: 'Pilzling Kräuterhut',
    role: 'Hüter der Waldkräuter auf Weg 6',
    pos: { x: -21.2, z: 4.2 }, // Distanz: 21.6m (kurz nach den Fantasiepflanzen)
    rotationY: 1.73,
    collisionRadius: 0.34,
  },
  {
    pathId: 7,
    name: 'Pilzling Glimmling',
    role: 'Hüter der Tor-Aura auf Weg 7',
    pos: { x: -45.3, z: -37.5 }, // Distanz: 58.8m (direkt 1m neben dem geschlossenen Tor)
    rotationY: 2.1,
    collisionRadius: 0.34,
  },
];

/**
 * 2D-Grid für das oben offene Hecken-Labyrinth im Großen Westen:
 * 13 Spalten (X: von West nach Ost) x 11 Zeilen (Z: von Nord nach Süd).
 * 1 = Heckenwand (oben offen, ca. 2.3m hoch)
 * 0 = Freier, begehbarer Gang
 *
 * Eingang: Zeile 5, Spalte 12 (Ostseite, Richtung Lupo / Weg 7)
 * Ausgang: Zeile 5, Spalte 0  (Westseite, Richtung Turm-Vorplatz)
 */
export const HEDGE_MAZE_GRID: readonly (readonly number[])[] = [
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // Z0 (Nordwand)
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1], // Z1
  [1, 0, 1, 0, 1, 0, 1, 1, 1, 1, 1, 0, 1], // Z2
  [1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1], // Z3
  [1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1], // Z4
  [0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 0], // Z5 (Ausgang links C0, Eingang rechts C12)
  [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1], // Z6
  [1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1], // Z7
  [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1], // Z8
  [1, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1], // Z9
  [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1], // Z10 (Südwand)
] as const;

/**
 * Parameter und Positionierung des Hecken-Labyrinths im Großen Westen:
 */
export const HEDGE_MAZE_CONFIG = {
  centerPos: { x: -37.0, z: -5.0 },
  cols: 13,
  rows: 11,
  cellSize: 1.6,
  wallHeight: 2.3,
  wallThickness: 1.55,
} as const;

/**
 * Wegpunkte für den schmalen Verbindungspfad:
 * Beginnt exakt an der Pforte (Torpfosten) im Gras abseits von Weg 7,
 * schwingt in einem harmonischen Bogen durch den Hochwald und mündet
 * kerzengerade und rechtwinklig entlang der Achse Z = -5.0 exakt in den
 * Ost-Eingang des Heckenlabyrinths.
 */
export const MAZE_CONNECT_WAYPOINTS: readonly PathPoint2D[] = [
  { x: -20.6, z: -13.2 },
  { x: -21.4, z: -10.8 },
  { x: -22.4, z: -8.4 },
  { x: -23.8, z: -6.3 },
  { x: -25.2, z: -5.0 },
  { x: -27.4, z: -5.0 },
];

/**
 * Position der Pforte (zwei Wegpfähle mit Laterne) am Wiesenrand von Weg 7:
 * Steht vollständig abseits des Hauptweges im Gras.
 */
export const MAZE_GATE_POSTS_POS: PathPoint2D = {
  x: -20.6,
  z: -13.2,
};

/**
 * Wiesen-Übergangssegmente von der Pforte (abseits im Gras) hinüber zu Weg 7 (Torweg):
 * Ermöglicht dem Spieler ein absolut nahtloses, unterbrechungsfreies Durchwandern der Wiese
 * in jedem beliebigen Winkel (schräg links Richtung Kreuzung, quer rüber oder schräg rechts Richtung Lupo/Tor),
 * ohne an künstlichen Begrenzungen hängenzubleiben oder zurückzuspringen.
 */
export const MAZE_GATE_CONNECT_SEGMENTS: readonly [PathPoint2D, PathPoint2D][] = [
  // Nord-Zweig: Schräg links Richtung Kreuzung / Wegpunkt 1 von Weg 7 (-11.5, -9.5)
  [{ x: -20.6, z: -13.2 }, { x: -11.5, z: -9.5 }],
  // Zentral-Zweig: Quer herüber zur Mittellinie von Weg 7
  [{ x: -20.6, z: -13.2 }, { x: -15.5, z: -13.2 }],
  // Süd-Zweig: Schräg rechts Richtung Lupo / Wegpunkt 2 von Weg 7 (-18.8, -16.2)
  [{ x: -20.6, z: -13.2 }, { x: -18.8, z: -16.2 }],
  // Rand-Zweig entlang Weg 7 zwischen Wegpunkt 1 und Wegpunkt 2
  [{ x: -11.5, z: -9.5 }, { x: -18.8, z: -16.2 }],
];

/**
 * Eingangsposition des Heckenlabyrinths (Ostseite)
 */
export const HEDGE_MAZE_ENTRANCE: PathPoint2D = {
  x: -27.4,
  z: -5.0,
};

/**
 * Ausgangsposition des Heckenlabyrinths (Westseite)
 */
export const HEDGE_MAZE_EXIT: PathPoint2D = {
  x: -46.6,
  z: -5.0,
};

/**
 * Vorplatz hinter dem doppelt so langen geraden Hecken-Allee-Weg für den Fantasy-Turm:
 */
export const HEDGE_MAZE_TOWER_CLEARING = {
  x: -89.5,
  z: -5.0,
  radius: 5.5,
} as const;

/**
 * Konfiguration und Positionierung des Fantasy-Turms (fantasy tower 3d model.glb)
 * auf dem Vorplatz hinter der verdoppelten Hecken-Allee (~38m Gesamtweg) im Großen Westen.
 */
export const FANTASY_TOWER_CONFIG = {
  pos: {
    x: -89.5,
    z: -5.0,
  },
  scale: 9.0,
  rotationY: Math.PI / 2, // 90° Drehung, sodass die breite Steintreppe nach Osten (+X) zum Labyrinth-Ausgang zeigt
  modelUrl: '/assets/models/fantasy tower 3d model.glb',
  stairsRadius: 4.5,
  stairsEntry: { x: -85.7, z: -5.0 },
  stairsStopX: -89.35, // 3 Stufen vor dem Ende der Treppe stoppt die Begehbarkeit für den Spieler
  stairsHalfWidth: 0.22, // Der Spieler darf nur auf der Treppenmitte (schmaler Mittelstreifen) gehen
  stairsSpeedMultiplier: 0.3, // Auf der Treppe darf der Spieler nur in noch langsamerer Geschwindigkeit (1.95 m/s) gehen
  topPlatformHeight: 8.2,
} as const;

/**
 * Konfiguration des mechanischen Kürbisses (mechanical pumpkin 3d model.glb),
 * der auf dem Stuhl unter dem Dach des Turms thront.
 */
export const PUMPKIN_THRONE_CONFIG = {
  pos: {
    x: -91.50,
    z: -5.0,
  },
  heightOffset: 5.15, // Stuhl unter dem Dach (Sitzfläche bei Y = 5.15m)
  scale: 1.05,
  rotationY: Math.PI / 2, // Blickt nach Osten (+X) die Treppe hinab zum heraufsteigenden Spieler
  modelUrl: '/assets/models/mechanical pumpkin 3d model.glb',
} as const;

/**
 * Konfiguration des kolossalen Steampunk-Roboters (ceramic+steampunk+robot+3d+model.glb),
 * der außerhalb der Hecke weit hinter dem Turm im Waldnebel auf einem mächtigen weißen Marmor-Podest thront:
 * Entsprechend mit dem Turm weiter nach hinten gerückt (X = -106.0) und weiter links (Z = -16.0) im Waldnebel schemenhaft aufragend.
 */
export const STEAMPUNK_ROBOT_CONFIG = {
  pos: {
    x: -106.0, // Entsprechend mit dem Turm synchron nach hinten gerückt (X = -106.0)
    z: -16.0, // Weiter links (Z = -16.0)
  },
  pedestalHeight: 4.4,
  pedestalRadius: 4.8,
  pedestalColor: 0xf8f8f6,
  robotScale: 14.4, // Verdoppelte kolossale Größe: zusammen mit dem 4.4m-Podest exakt 18.8m hoch
  rotationY: 0.98, // Blickt erhaben nach Südsüdost in Richtung Vorplatz und Turm
  modelUrl: '/assets/models/ceramic+steampunk+robot+3d+model.glb',
  collisionRadius: 5.2,
} as const;

export const PUMPKIN_TOWER_CONFIG = FANTASY_TOWER_CONFIG;


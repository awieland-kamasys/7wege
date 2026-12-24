import fs from 'fs';
import path from 'path';

/**
 * Obsidian-Canvas-zu-TypeScript-Compiler für das 7Wege-Story- & OCEAN-System.
 *
 * Liest alle `.canvas`-Dateien unter `docs/Canvas/`, wertet Kartenfarben,
 * Kantenverbindungen (sowohl direkte Edge-Labels als auch rote Antwortkarten `color: "1"`)
 * sowie `@`-Direktiven aus und generiert:
 * 1. `src/game/data/generated/canvasDialogues.generated.ts` (typsichere Dialoge & NPC-Einstiegsregeln)
 * 2. `docs/OCEAN-Balance.md` (automatischer psychometrischer Balance-Bericht)
 */

const CANVAS_DIR = path.resolve('docs/Canvas');
const OUTPUT_TS = path.resolve('src/game/data/generated/canvasDialogues.generated.ts');
const OUTPUT_BALANCE_MD = path.resolve('docs/OCEAN-Balance.md');

const OCEAN_TRAITS = ['O', 'C', 'E', 'A', 'N'];

const DEFAULT_SPEAKERS = {
  arvid: { name: 'Waldhüter Arvid', role: 'Hüter der Schutzhütte & Wächter der Sieben Wege' },
  lupo: { name: 'Lupo', role: 'Hüterling auf dem Torweg' },
  morchel: { name: 'Pilzling Morchel', role: 'Hüter der Felssporen auf Weg 1' },
  graumaennchen: { name: 'Das Graumännchen', role: 'Hüter des alten Silberstollens' },
  nixe: { name: 'Die Nixe vom Spiegelteich', role: 'Wächterin auf dem Stein im Teich' },
  riese: { name: 'Der Riese am Wehr', role: 'Wächter über Stausee und Quellwehr' },
  holzweibchen: { name: 'Das Holzweibchen', role: 'Hüterin des Waldes im Holzfällerlager' },
  teufel: { name: 'Der Entscheider', role: 'Herr des Höllenschlundes' },
  wilderjaeger: { name: 'Der Wilde Jäger', role: 'Herr der Jagdhütte' },
  torpilz: { name: 'Pilzling Glimmling', role: 'Hüter der Tor-Aura auf Weg 7' },
  tor: { name: 'Das geschlossene Tor', role: 'Uraltes Portal des Wanderlandes' },
};

/**
 * Parst eine einzelne Obsidian-Canvas-Karte in sichtbaren Text + `@`-Direktiven.
 */
function parseCard(rawText, fallbackNpcId) {
  const lines = String(rawText ?? '').replace(/\r\n/g, '\n').split('\n');
  const directives = {};
  const contentLines = [];

  for (const line of lines) {
    const match = line.trim().match(/^@([a-zA-Z0-9_-]+)\s*:\s*(.+)$/);
    if (match) {
      const key = match[1].toLowerCase();
      const val = match[2].trim();
      if (!directives[key]) {
        directives[key] = [];
      }
      directives[key].push(val);
    } else {
      contentLines.push(line);
    }
  }

  // Überschrift (`### ...`), Blockquote (`> „...“`) und kursive Notizen (`*(...)*`) trennen
  let headingSpeaker = null;
  const rawQuoteLines = [];
  const quoteLines = [];
  const plainLines = [];

  for (const rawLine of contentLines) {
    const trimmed = rawLine.trim();
    if (!trimmed) continue;
    if (trimmed.startsWith('###')) {
      // Beispiel: "### ⛏️ Das Graumännchen (Start)" -> "Das Graumännchen"
      const cleaned = trimmed
        .replace(/^#+\s*/, '')
        .replace(/^[^\p{L}\p{N}]+/u, '')
        .replace(/\s*\([^)]*\)\s*$/, '')
        .trim();
      if (cleaned) headingSpeaker = cleaned;
      continue;
    }
    if (/^\*[^*].*\*$/.test(trimmed)) {
      // Kursive Regie- oder Kommentarzeile (z. B. "*Hüter der Schutzhütte*" oder "*(schließt)*")
      continue;
    }
    if (trimmed.startsWith('>')) {
      const rawQ = trimmed.replace(/^>\s*/, '').trim();
      if (rawQ) {
        rawQuoteLines.push(rawQ);
        const q = rawQ.replace(/^[„"»]+|[“"«]+$/g, '').trim();
        if (q) quoteLines.push(q);
      }
      continue;
    }
    plainLines.push(trimmed.replace(/^[„"»]+|[“"«]+$/g, '').trim());
  }

  const isRandom = directives.random?.[0] === 'true';
  const textVariants = isRandom && quoteLines.length > 1 ? [...quoteLines] : undefined;
  // Enthält eine mehrzeilige Karte sowohl gesprochene Rede als auch eingeklammerte Regiezeilen `(…)`,
  // bleiben Anführungszeichen und Absatzumbrüche sauber erhalten.
  const hasMixedStageBlock =
    !isRandom && rawQuoteLines.length > 1 && rawQuoteLines.some((line) => /^\(.*\)$/.test(line));
  const text = textVariants
    ? textVariants[0]
    : hasMixedStageBlock
      ? rawQuoteLines.join('\n\n')
      : (quoteLines.length > 0 ? quoteLines.join(' ') : plainLines.join(' ')).trim();
  const isNpcCard =
    directives.type?.[0]?.toLowerCase() === 'npc' ||
    (directives.type?.[0]?.toLowerCase() !== 'option' &&
      (Boolean(headingSpeaker) || quoteLines.length > 0 || Boolean(directives.speaker?.[0])));
  const defaultMeta = DEFAULT_SPEAKERS[fallbackNpcId] ?? {
    name: headingSpeaker ?? fallbackNpcId,
    role: 'Bewohner des Wanderlandes',
  };

  return {
    idOverride: directives.id?.[0] ?? null,
    isNpcCard,
    npcId: (directives.npc?.[0] ?? fallbackNpcId).toLowerCase(),
    speaker: directives.speaker?.[0] ?? defaultMeta.name,
    role: directives.role?.[0] ?? defaultMeta.role,
    sceneId: directives.scene?.[0] ?? null,
    priority: directives.priority?.[0] !== undefined ? Number(directives.priority[0]) : null,
    whenRaw: directives.when ?? [],
    oceanRaw: directives.ocean ?? [],
    doRaw: directives.do ?? [],
    summary: directives.summary?.[0] ?? null,
    lockedHint: directives.lockedhint?.[0] ?? null,
    tag: directives.tag?.[0] ?? null,
    repeatable: directives.repeatable?.[0] === 'true',
    storyManaged: directives.storymanaged?.[0] === 'true',
    autoNextRaw: directives.autonext?.[0] ?? null,
    autoCloseRaw: directives.autoclose?.[0] ?? null,
    autoActionRaw: directives.autoaction?.[0] ?? null,
    stageCamera: directives.camera?.[0] ?? null,
    stageAnim: directives.anim?.[0] ?? null,
    stageSfx: directives.sfx?.[0] ?? null,
    text,
    textVariants,
  };
}

/**
 * Parst `@ocean: O+2, C+1, N-1` in ein Objekt `{ O: 2, C: 1, N: -1 }`.
 */
function parseOceanDirectives(rawList, warnings, contextLabel) {
  const delta = {};
  for (const raw of rawList) {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      const m = part.match(/^([OCEAN])\s*([+-]?\d+)$/i);
      if (!m) {
        warnings.push(`[${contextLabel}] Ungültiger @ocean-Ausdruck: "${part}"`);
        continue;
      }
      const trait = m[1].toUpperCase();
      const val = Number(m[2]);
      delta[trait] = (delta[trait] ?? 0) + val;
    }
  }
  return Object.keys(delta).length > 0 ? delta : undefined;
}

/**
 * Parst `@when`-Ausdrücke (unterstützt `&&` und `||`):
 * - `flag.key` / `!flag.key` / `flag.key==wert`
 * - `scene.id` / `!scene.id`
 * - `item.id`
 * - `ocean.O >= 60`
 * - `archetype == chronist`
 */
function parseCondition(rawList, warnings, contextLabel) {
  if (!rawList || rawList.length === 0) return undefined;
  const combined = rawList.join(' && ');

  const orParts = combined.split('||').map((s) => s.trim()).filter(Boolean);
  if (orParts.length > 1) {
    return {
      type: 'any',
      conditions: orParts.map((p) => parseAndCondition(p, warnings, contextLabel)).filter(Boolean),
    };
  }
  return parseAndCondition(combined, warnings, contextLabel);
}

function parseAndCondition(expr, warnings, contextLabel) {
  const andParts = expr.split('&&').map((s) => s.trim()).filter(Boolean);
  if (andParts.length > 1) {
    return {
      type: 'all',
      conditions: andParts.map((p) => parseAtomicCondition(p, warnings, contextLabel)).filter(Boolean),
    };
  }
  return parseAtomicCondition(expr.trim(), warnings, contextLabel);
}

function parseAtomicCondition(atom, warnings, contextLabel) {
  // ocean.O >= 60
  let m = atom.match(/^ocean\.([OCEAN])\s*(>=|<=|>|<|==|!=)\s*(-?\d+)$/i);
  if (m) {
    return { type: 'ocean', trait: m[1].toUpperCase(), op: m[2], value: Number(m[3]) };
  }
  // hellMarks >= 1
  m = atom.match(/^hellMarks\s*(>=|<=|>|<|==|!=)\s*(-?\d+)$/i);
  if (m) {
    return { type: 'hellMarks', op: m[1], value: Number(m[2]) };
  }
  // archetype == chronist
  m = atom.match(/^archetype\s*==\s*([a-zA-Z0-9_-]+)$/);
  if (m) {
    return { type: 'archetype', archetypeId: m[1] };
  }
  // !flag.key
  m = atom.match(/^!flag\.([a-zA-Z0-9_.-]+)$/);
  if (m) {
    return { type: 'notFlag', key: m[1] };
  }
  // flag.key == value
  m = atom.match(/^flag\.([a-zA-Z0-9_.-]+)\s*==\s*(.+)$/);
  if (m) {
    return { type: 'flag', key: m[1], equals: parseScalar(m[2].trim()) };
  }
  // flag.key
  m = atom.match(/^flag\.([a-zA-Z0-9_.-]+)$/);
  if (m) {
    return { type: 'flag', key: m[1] };
  }
  // !scene.id
  m = atom.match(/^!scene\.([a-zA-Z0-9_.-]+)$/);
  if (m) {
    return { type: 'notSceneCompleted', sceneId: m[1] };
  }
  // scene.id
  m = atom.match(/^scene\.([a-zA-Z0-9_.-]+)$/);
  if (m) {
    return { type: 'sceneCompleted', sceneId: m[1] };
  }
  // item.id
  m = atom.match(/^item\.([a-zA-Z0-9_.-]+)$/);
  if (m) {
    return { type: 'hasItem', itemId: m[1] };
  }
  // visited.nodeId
  m = atom.match(/^visited\.([a-zA-Z0-9_.-]+)$/);
  if (m) {
    return { type: 'nodeVisited', nodeId: m[1] };
  }

  warnings.push(`[${contextLabel}] Unbekannte @when-Bedingung: "${atom}"`);
  return undefined;
}

/**
 * Parst `@do: flag.a=true, complete:path1, event:unblock_path_7` in StoryEffect[].
 */
function parseEffects(rawList, warnings, contextLabel) {
  const effects = [];
  for (const raw of rawList) {
    const parts = raw.split(',').map((s) => s.trim()).filter(Boolean);
    for (const part of parts) {
      let m = part.match(/^flag\.([a-zA-Z0-9_.-]+)\s*=\s*(.+)$/);
      if (m) {
        effects.push({ type: 'setFlag', key: m[1], value: parseScalar(m[2].trim()) });
        continue;
      }
      m = part.match(/^complete\s*:\s*([a-zA-Z0-9_.-]+)$/);
      if (m) {
        effects.push({ type: 'completeScene', sceneId: m[1] });
        continue;
      }
      m = part.match(/^nogo\s*:\s*([a-zA-Z0-9_.-]+)$/);
      if (m) {
        effects.push({ type: 'recordNoGo', reasonId: m[1] });
        continue;
      }
      m = part.match(/^event\s*:\s*([a-zA-Z0-9_.-]+)$/);
      if (m) {
        effects.push({ type: 'emitWorldEvent', event: m[1] });
        continue;
      }
      warnings.push(`[${contextLabel}] Unbekannter @do-Effekt: "${part}"`);
    }
  }
  return effects.length > 0 ? effects : undefined;
}

function parseScalar(raw) {
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  if (/^-?\d+(\.\d+)?$/.test(raw)) return Number(raw);
  return raw.replace(/^["']|["']$/g, '');
}

function cleanOptionLabel(label) {
  return String(label ?? '')
    .replace(/^\d+\.\s*/, '')
    .trim();
}

function compileCanvasFile(filePath, warnings) {
  const filename = path.basename(filePath);
  const fallbackNpcId = filename.replace(/\.canvas$/i, '').toLowerCase();
  const rawJson = JSON.parse(fs.readFileSync(filePath, 'utf8'));
  const rawNodes = Array.isArray(rawJson.nodes) ? rawJson.nodes : [];
  const rawEdges = Array.isArray(rawJson.edges) ? rawJson.edges : [];

  const nodeMap = new Map();
  const parsedMap = new Map();
  const canvasIdToGameId = new Map();

  for (const node of rawNodes) {
    if (node.type !== 'text') continue;
    const parsed = parseCard(node.text, fallbackNpcId);
    const gameId = parsed.idOverride ?? node.id;
    nodeMap.set(node.id, node);
    parsedMap.set(node.id, parsed);
    canvasIdToGameId.set(node.id, gameId);
  }

  // Ausgehende Kanten je Canvas-Knoten sammeln (sortiert nach X-Koordinate des Zielknotens für stabile Button-Reihenfolge)
  const outgoing = new Map();
  for (const edge of rawEdges) {
    if (!outgoing.has(edge.fromNode)) {
      outgoing.set(edge.fromNode, []);
    }
    outgoing.get(edge.fromNode).push(edge);
  }
  for (const edges of outgoing.values()) {
    edges.sort((a, b) => {
      const na = nodeMap.get(a.toNode);
      const nb = nodeMap.get(b.toNode);
      return (na?.x ?? 0) - (nb?.x ?? 0);
    });
  }

  const compiledNodes = {};
  const entryRules = [];
  const balanceEntries = [];

  for (const rawNode of rawNodes) {
    if (rawNode.type !== 'text') continue;
    const parsed = parsedMap.get(rawNode.id);
    // Spieler-Antwortkarten (keine NPC-Überschrift/Zitat) werden als Optionen des Vorgängerknotens verarbeitet
    if (!parsed.isNpcCard) continue;

    const gameId = canvasIdToGameId.get(rawNode.id);
    const contextLabel = `${filename}#${gameId}`;
    const edges = outgoing.get(rawNode.id) ?? [];

    const options = [];

    edges.forEach((edge, idx) => {
      const targetRaw = nodeMap.get(edge.toNode);
      if (!targetRaw) {
        warnings.push(`[${contextLabel}] Kante "${edge.id}" zeigt auf unbekannten Knoten "${edge.toNode}".`);
        return;
      }

      const targetParsed = parsedMap.get(targetRaw.id);
      if (!targetParsed.isNpcCard) {
        // Fall 1: NPC-Karte -> Spieler-Antwortkarte -> Ziel-NPC-Karte (oder Ende)
        const optParsed = targetParsed;
        const optCtx = `${filename}#${optParsed.idOverride ?? targetRaw.id}`;
        const nextEdges = outgoing.get(targetRaw.id) ?? [];
        const nextEdge = nextEdges[0];
        const nextNodeId = nextEdge ? canvasIdToGameId.get(nextEdge.toNode) ?? null : null;

        const ocean = parseOceanDirectives(optParsed.oceanRaw, warnings, optCtx);
        const when = parseCondition(optParsed.whenRaw, warnings, optCtx);
        const effects = parseEffects(optParsed.doRaw, warnings, optCtx);

        if (ocean) {
          balanceEntries.push({
            file: filename,
            nodeId: gameId,
            optionText: optParsed.text,
            ocean,
          });
        }

        const optObj = {
          id: optParsed.idOverride ?? `opt_${gameId}_${idx + 1}`,
          playerText: optParsed.text || cleanOptionLabel(edge.label) || 'Weiter',
          nextNodeId,
        };
        if (!nextNodeId) optObj.action = { type: 'close' };
        if (when) optObj.when = when;
        if (optParsed.lockedHint) optObj.lockedHint = optParsed.lockedHint;
        if (ocean) optObj.ocean = ocean;
        if (effects) optObj.effects = effects;
        if (optParsed.summary) optObj.summary = optParsed.summary;
        if (optParsed.tag) optObj.tag = optParsed.tag;

        options.push(optObj);
      } else {
        // Fall 2: Direkte Verbindung NPC-Karte -> Ziel-NPC-Karte über Edge-Label
        const label = cleanOptionLabel(edge.label);
        if (!label || /^\(.*\)$/.test(label)) {
          // Rein dokumentarische Kante wie "(Nach Beendigung)" überspringen
          return;
        }
        const nextNodeId = canvasIdToGameId.get(targetRaw.id) ?? null;
        options.push({
          id: `opt_${gameId}_${idx + 1}`,
          playerText: label,
          nextNodeId,
        });
      }
    });

    const onEnter = parseEffects(parsed.doRaw, warnings, contextLabel);
    const dialogueNode = {
      id: gameId,
      speaker: parsed.speaker,
      speakerRole: parsed.role,
      text: parsed.text,
      options,
      npcId: parsed.npcId,
    };

    if (parsed.textVariants) dialogueNode.textVariants = parsed.textVariants;

    if (parsed.sceneId) dialogueNode.sceneId = parsed.sceneId;
    if (parsed.repeatable) dialogueNode.repeatable = true;
    if (parsed.storyManaged) dialogueNode.storyManaged = true;
    if (onEnter) dialogueNode.onEnter = onEnter;

    if (parsed.autoNextRaw) {
      const [target, delayStr] = parsed.autoNextRaw.split(/\s+/);
      dialogueNode.autoNextNodeId = target;
      if (delayStr) dialogueNode.autoAdvanceDelayMs = Number(delayStr);
    } else if (parsed.autoActionRaw) {
      const [actionType, delayStr] = parsed.autoActionRaw.split(/\s+/);
      dialogueNode.autoAction = { type: actionType };
      if (delayStr) dialogueNode.autoAdvanceDelayMs = Number(delayStr);
    } else if (parsed.autoCloseRaw !== null) {
      dialogueNode.autoAction = { type: 'close' };
      const delayNum = Number(parsed.autoCloseRaw);
      if (Number.isFinite(delayNum) && delayNum > 0) {
        dialogueNode.autoAdvanceDelayMs = delayNum;
      }
    }

    if (parsed.stageCamera || parsed.stageAnim || parsed.stageSfx) {
      dialogueNode.stage = {};
      if (parsed.stageCamera) dialogueNode.stage.cameraFocus = parsed.stageCamera;
      if (parsed.stageAnim) dialogueNode.stage.animation = parsed.stageAnim;
      if (parsed.stageSfx) dialogueNode.stage.sfx = parsed.stageSfx;
    }

    // Automatischer Abschluss-Button, falls ein Endknoten weder Optionen noch Auto-Aktion hat
    if (
      dialogueNode.options.length === 0 &&
      !dialogueNode.autoNextNodeId &&
      !dialogueNode.autoAction
    ) {
      dialogueNode.options.push({
        id: `opt_${gameId}_close`,
        playerText: 'Gespräch beenden',
        nextNodeId: null,
        action: { type: 'close' },
        tag: 'close',
      });
    }

    compiledNodes[gameId] = dialogueNode;

    // Einstiegsregel für den NPC-Router erfassen (wenn @priority gesetzt oder gelbe Startkarte color === '3')
    if (parsed.priority !== null || rawNode.color === '3') {
      const when = parseCondition(parsed.whenRaw, warnings, contextLabel);
      const rule = {
        npcId: parsed.npcId,
        startNodeId: gameId,
        priority: parsed.priority !== null ? parsed.priority : 100,
      };
      if (when) rule.when = when;
      if (parsed.repeatable) rule.repeatable = true;
      entryRules.push(rule);
    }
  }

  return { filename, compiledNodes, entryRules, balanceEntries };
}

function buildBalanceReport(balanceEntries, warnings) {
  const totals = {
    O: { pos: 0, neg: 0, count: 0 },
    C: { pos: 0, neg: 0, count: 0 },
    E: { pos: 0, neg: 0, count: 0 },
    A: { pos: 0, neg: 0, count: 0 },
    N: { pos: 0, neg: 0, count: 0 },
  };

  for (const entry of balanceEntries) {
    for (const trait of OCEAN_TRAITS) {
      const v = entry.ocean[trait];
      if (typeof v === 'number' && v !== 0) {
        totals[trait].count += 1;
        if (v > 0) totals[trait].pos += v;
        if (v < 0) totals[trait].neg += Math.abs(v);
      }
    }
  }

  const lines = [
    '# OCEAN-Balance-Report (Automatisch generiert)',
    '',
    'Dieser Bericht wird automatisch von `scripts/compile-dialogues.mjs` aus allen Obsidian-Canvases unter `docs/Canvas/` erzeugt.',
    '',
    '## Gesamtverteilung der OCEAN-Impulse',
    '',
    '| Dimension | Erwähnungen | Summe (+) | Summe (−) | Netto-Spanne |',
    '| :--- | :---: | :---: | :---: | :---: |',
  ];

  for (const trait of OCEAN_TRAITS) {
    const t = totals[trait];
    lines.push(`| **${trait}** | ${t.count} | +${t.pos} | -${t.neg} | ${t.pos + t.neg} |`);
  }

  lines.push('', '## Einzelne Entscheidungen mit OCEAN-Impulsen', '');
  if (balanceEntries.length === 0) {
    lines.push('_Noch keine `@ocean`-Direktiven in den Canvas-Dateien vorhanden._');
  } else {
    lines.push('| Canvas | Knoten | Antwortoption | OCEAN-Impuls |');
    lines.push('| :--- | :--- | :--- | :--- |');
    for (const entry of balanceEntries) {
      const deltaStr = OCEAN_TRAITS.filter((tr) => entry.ocean[tr])
        .map((tr) => `${tr}${entry.ocean[tr] > 0 ? '+' : ''}${entry.ocean[tr]}`)
        .join(', ');
      lines.push(`| ${entry.file} | \`${entry.nodeId}\` | ${entry.optionText} | \`${deltaStr}\` |`);
    }
  }

  if (warnings.length > 0) {
    lines.push('', '## Compiler-Warnungen', '');
    for (const w of warnings) {
      lines.push(`- ⚠️ ${w}`);
    }
  }

  lines.push('');
  return lines.join('\n');
}

function main() {
  if (!fs.existsSync(CANVAS_DIR)) {
    console.error(`Canvas-Ordner nicht gefunden: ${CANVAS_DIR}`);
    process.exit(1);
  }

  const files = fs
    .readdirSync(CANVAS_DIR)
    .filter((f) => f.endsWith('.canvas'))
    .sort();

  const allNodes = {};
  const allEntryRules = [];
  const allBalanceEntries = [];
  const warnings = [];

  for (const file of files) {
    const res = compileCanvasFile(path.join(CANVAS_DIR, file), warnings);
    for (const [id, node] of Object.entries(res.compiledNodes)) {
      if (allNodes[id]) {
        warnings.push(`Doppelte Knoten-ID "${id}" in ${file}!`);
      }
      allNodes[id] = node;
    }
    allEntryRules.push(...res.entryRules);
    allBalanceEntries.push(...res.balanceEntries);
  }

  // Referentielle Integrität prüfen
  for (const node of Object.values(allNodes)) {
    for (const opt of node.options) {
      if (opt.nextNodeId && !allNodes[opt.nextNodeId]) {
        warnings.push(`Knoten "${node.id}" -> Option "${opt.id}" verweist auf unbekanntes Ziel "${opt.nextNodeId}".`);
      }
    }
    if (node.autoNextNodeId && !allNodes[node.autoNextNodeId]) {
      warnings.push(`Knoten "${node.id}" -> autoNextNodeId verweist auf unbekanntes Ziel "${node.autoNextNodeId}".`);
    }
  }

  fs.mkdirSync(path.dirname(OUTPUT_TS), { recursive: true });

  const tsContent = [
    '// AUTOMATISCH GENERIERT aus docs/Canvas/*.canvas via `npm run compile:dialogues`.',
    '// Bitte nicht manuell bearbeiten – Änderungen direkt in Obsidian Canvas vornehmen!',
    '',
    "import type { DialogueNode } from '../npcDialogues';",
    "import type { NpcEntryRule } from '../storyTypes';",
    '',
    `export const CANVAS_DIALOGUE_NODES: Readonly<Record<string, DialogueNode>> = ${JSON.stringify(allNodes, null, 2)};`,
    '',
    `export const CANVAS_NPC_ENTRY_RULES: readonly NpcEntryRule[] = ${JSON.stringify(allEntryRules, null, 2)};`,
    '',
  ].join('\n');

  fs.writeFileSync(OUTPUT_TS, tsContent, 'utf8');
  fs.writeFileSync(OUTPUT_BALANCE_MD, buildBalanceReport(allBalanceEntries, warnings), 'utf8');

  console.log(
    `✔ ${files.length} Canvas-Dateien kompiliert -> ${Object.keys(allNodes).length} Knoten, ${allEntryRules.length} Einstiegsregeln, ${allBalanceEntries.length} OCEAN-Entscheidungen.`
  );
  if (warnings.length > 0) {
    console.warn(`⚠ ${warnings.length} Warnung(en):`);
    for (const w of warnings) {
      console.warn(`  - ${w}`);
    }
  }
}

main();

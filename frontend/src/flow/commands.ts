/**
 * Explore screen pure voice command parser and executor.
 *
 * Supports commands in English, Hindi, and Gujarati:
 * - "where am I" (nearest labelled vertex/line + coarse position)
 * - "repeat" (last spoken line)
 * - "next corner" (move to / announce the next vertex by index)
 * - "describe" (read scene name + facts)
 * - "help" (list commands)
 * - "faster" / "slower" / "normal speed" (speech rate setting)
 * - "next peak" / "previous trough" / "next zero" / "how many peaks" (graph landmarks)
 *
 * All functions are pure and use scene data and geometry public exports only.
 */

import { toScreen, type NormPoint, type ScreenPoint, type Viewport } from '../core/geometry';
import type { DiagramScene, Point } from '../core/scene';
import type { SpeechRateSetting } from '../drivers/speech';
import {
  resolveTarget,
  type ResolvedTarget,
  resolveSemantic,
  matchSemanticPhrase,
  type SemanticName,
  matchLandmarkCommand,
  resolveLandmarkStep,
  landmarkCountSpeech,
  type LandmarkCommand,
} from '../guide';
import { directionOf, nearestElement, type NearestElement } from '../core/compass';
import { DEFAULT_RADII, hitTest } from '../core/hitTest';
import { speakableName } from '../core/speakable';
import { walkCommandOf } from '../core/walk';
import { joinAnnouncements } from './explore';
import { buildOverview } from './overview';
import { walkPhrases } from './walk';
import { t, tf } from '../i18n';

export type CommandType =
  | 'where_am_i'
  | 'repeat'
  | 'next_corner'
  | 'describe'
  | 'help'
  | 'set_rate'
  | 'guide_to'
  | 'guide_semantic'
  | 'stop'
  | 'walk_start'
  | 'walk_next'
  | 'landmark'
  | 'unknown';

export interface ParsedCommand {
  readonly type: CommandType;
  readonly raw: string;
  readonly rateSetting?: SpeechRateSetting;
  readonly targetLabel?: string;
  readonly semanticTarget?: SemanticName;
  readonly landmark?: LandmarkCommand;
}

export interface ExploreCommandContext {
  readonly scene: DiagramScene;
  readonly view: Viewport;
  readonly cursorNorm: NormPoint | null;
  readonly lastSpoken: string;
  readonly currentCornerIndex: number;
  readonly currentRate: SpeechRateSetting;
  readonly isGuiding?: boolean;
  readonly isGuideActive?: boolean;
  readonly isWalkActive?: boolean;
}

export interface ExploreCommandResult {
  readonly speech: string;
  readonly nextCornerIndex?: number;
  readonly nextCursor?: ScreenPoint;
  readonly nextRate?: SpeechRateSetting;
  readonly earcon?: 'success' | 'error' | 'listening' | 'start' | 'back';
  readonly guideTarget?: ResolvedTarget;
  readonly stopGuide?: boolean;
  readonly stopWalk?: boolean;
  readonly walkRepeat?: boolean;
}

function normalizeInput(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[.,/#!$%^&*;:{}=\-_`~()?।]/g, '')
    .replace(/\s+/g, ' ');
}

export function extractGuideTargetLabel(norm: string): string | null {
  // English: take me to ..., find ..., guide me to ..., guide to ...
  let m = norm.match(/^(?:take me to|guide me to|guide to)\s+(?:point|vertex|corner|line|bar)?\s*(.+)$/i);
  if (m && m[1]) return m[1].trim();

  m = norm.match(/^find\s+(?:point|vertex|corner|line|bar)?\s*(.+)$/i);
  if (m && m[1]) return m[1].trim();

  // English: go to point <x> (exclude 'go to next corner')
  if (norm !== 'go to next corner' && norm !== 'go to corner') {
    m = norm.match(/^go to\s+(?:point|vertex|corner|line|bar)?\s*(.+)$/i);
    if (m && m[1] && m[1] !== 'next corner' && m[1] !== 'next vertex' && m[1] !== 'corner') {
      return m[1].trim();
    }
  }

  // Hindi: मुझे [बिंदु] <label> पर ले चलो / ले जाओ
  m = norm.match(/^मुझे\s+(?:बिंदु|शीर्ष|कोना|रेखा)?\s*(.+?)\s*पर ले (?:चलो|जाओ)$/);
  if (m && m[1]) return m[1].trim();

  // Hindi: <label> पर ले चलो / ले जाओ
  m = norm.match(/^(.+?)\s*पर ले (?:चलो|जाओ)$/);
  if (m && m[1]) return m[1].trim();

  // Hindi: <label> खोजें / ढूंढें / खोजो / ढूंढो
  m = norm.match(/^(?:बिंदु|शीर्ष|कोना|रेखा)?\s*(.+?)\s*(?:खोजें|ढूंढें|खोजो|ढूंढो)$/);
  if (m && m[1]) return m[1].trim();

  m = norm.match(/^(?:खोजें|ढूंढें)\s+(?:बिंदु|शीर्ष|कोना|रेखा)?\s*(.+)$/);
  if (m && m[1]) return m[1].trim();

  // Gujarati: મને [બિંદુ] <label> પર લઈ જાઓ
  m = norm.match(/^મને\s+(?:બિંદુ|ખૂણો|રેખા)?\s*(.+?)\s*પર લઈ જાઓ$/);
  if (m && m[1]) return m[1].trim();

  // Gujarati: <label> પર લઈ જાઓ
  m = norm.match(/^(.+?)\s*પર લઈ જાઓ$/);
  if (m && m[1]) return m[1].trim();

  // Gujarati: <label> શોધો
  m = norm.match(/^(?:બિંદુ|ખૂણો|રેખા)?\s*(.+?)\s*શોધો$/);
  if (m && m[1]) return m[1].trim();

  m = norm.match(/^શોધો\s+(?:બિંદુ|ખૂણો|રેખા)?\s*(.+)$/);
  if (m && m[1]) return m[1].trim();

  return null;
}

interface CommandPhraseSpec {
  readonly phraseSet: ReadonlySet<string>;
  readonly wordSet: ReadonlySet<string>;
}

function makePhraseSpec(phrases: readonly string[]): CommandPhraseSpec {
  const normPhrases = phrases.map(normalizeInput);
  const phraseSet = new Set(normPhrases);
  const wordSet = new Set(normPhrases.flatMap((p) => p.split(' ').filter(Boolean)));
  return { phraseSet, wordSet };
}

function matchesCommand(
  norm: string,
  words: readonly string[],
  spec: CommandPhraseSpec,
): boolean {
  if (spec.phraseSet.has(norm)) {
    return true;
  }
  if (words.length > 0 && words.length <= 3) {
    return words.every((w) => spec.wordSet.has(w));
  }
  return false;
}

const REPEAT_PHRASES: readonly string[] = [
  // English
  'repeat',
  'say again',
  'repeat that',
  'what did you say',
  'again',
  'repeat last',
  // Hindi
  'दोहराएं',
  'फिर से बोलो',
  'फिर बोलो',
  'क्या कहा',
  'दोबारा',
  'phir se bolo',
  'dohrayen',
  // Gujarati
  'ફરી બોલો',
  'ફરીથી બોલો',
  'દોહરાવો',
  'શું કહ્યું',
  'fari bolo',
];

const NEXT_CORNER_PHRASES: readonly string[] = [
  // English
  'next corner',
  'next vertex',
  'next point',
  'corner',
  'go to next corner',
  'advance corner',
  // Hindi
  'अगला कोना',
  'अगला शीर्ष',
  'अगला बिंदु',
  'कोना',
  'agla kona',
  // Gujarati
  'આગળનો ખૂણો',
  'આગળનો પોઇન્ટ',
  'ખૂણો',
  'aagal no khuno',
];

const DESCRIBE_PHRASES: readonly string[] = [
  // English
  'describe',
  'describe diagram',
  'what is this',
  "what's this",
  'read scene',
  'diagram facts',
  'facts',
  'summary',
  // Hindi
  'वर्णन करें',
  'चित्र का वर्णन',
  'यह क्या है',
  'तथ्य',
  'वर्णन',
  'varnan',
  // Gujarati
  'વર્ણન કરો',
  'આ શું છે',
  'માહિતી',
  'વિગત',
  'varnan',
];

const HELP_PHRASES: readonly string[] = [
  // English
  'help',
  'commands',
  'what can i say',
  'list commands',
  'help me',
  // Hindi
  'मदद',
  'सहायता',
  'कमांड्स',
  'मैं क्या बोल सकता हूँ',
  'madad',
  // Gujarati
  'મદદ',
  'સહાય',
  'હું શું કહી શકું',
  'કમાન્ડ',
  'sahay',
];

const RATE_FAST_PHRASES: readonly string[] = [
  'faster',
  'speed up',
  'speak faster',
  'fast speech',
  'तेज़',
  'गति बढ़ाएं',
  'ઝડપી',
  'ઝડપ વધારો',
];

const RATE_SLOW_PHRASES: readonly string[] = [
  'slower',
  'slow down',
  'speak slower',
  'slow speech',
  'धीमा',
  'धीमी गति',
  'ધીમું',
  'ધીમી ગતિ',
];

const RATE_NORMAL_PHRASES: readonly string[] = [
  'normal speed',
  'reset speed',
  'regular speed',
  'normal rate',
  'सामान्य गति',
  'સામાન્ય ગતિ',
];

const REPEAT_SPEC = makePhraseSpec(REPEAT_PHRASES);
const NEXT_CORNER_SPEC = makePhraseSpec(NEXT_CORNER_PHRASES);
const DESCRIBE_SPEC = makePhraseSpec(DESCRIBE_PHRASES);
const HELP_SPEC = makePhraseSpec(HELP_PHRASES);
const RATE_FAST_SPEC = makePhraseSpec(RATE_FAST_PHRASES);
const RATE_SLOW_SPEC = makePhraseSpec(RATE_SLOW_PHRASES);
const RATE_NORMAL_SPEC = makePhraseSpec(RATE_NORMAL_PHRASES);

/** Pure parser for voice commands supporting English, Hindi, and Gujarati. */
export function parseExploreCommand(
  transcript: string,
  guideActiveOrOptions: boolean | { isGuideActive?: boolean; isWalkActive?: boolean } = false,
): ParsedCommand {
  const walkCmd = walkCommandOf(transcript, walkPhrases());
  if (walkCmd === 'start') {
    return { type: 'walk_start', raw: transcript };
  }
  if (walkCmd === 'next') {
    return { type: 'walk_next', raw: transcript };
  }

  // Graph landmarks work with Guide on (it leads the finger) or off (the place is spoken).
  const landmark = matchLandmarkCommand(transcript);
  if (landmark) {
    return { type: 'landmark', landmark, raw: transcript };
  }

  const norm = normalizeInput(transcript);
  const words = norm.length > 0 ? norm.split(' ') : [];
  const isGuide =
    typeof guideActiveOrOptions === 'boolean'
      ? guideActiveOrOptions
      : Boolean(guideActiveOrOptions?.isGuideActive);
  const isWalk =
    typeof guideActiveOrOptions === 'boolean'
      ? false
      : Boolean(guideActiveOrOptions?.isWalkActive);

  if (isGuide || isWalk) {
    if (
      norm === 'stop' ||
      norm === 'stop guide' ||
      norm === 'stop guiding' ||
      norm === 'cancel guide' ||
      norm === 'end guide' ||
      norm === 'रुकें' ||
      norm === 'रुक जाओ' ||
      norm === 'रोको' ||
      norm === 'गाइड रोको' ||
      norm === 'बंद करो' ||
      norm === 'गाइड बंद करो' ||
      norm === 'स्टॉप' ||
      norm === 'स्टॉप करो' ||
      norm === 'स्टॉप गाइड' ||
      norm === 'गाइड स्टॉप करो' ||
      norm === 'गाइड स्टॉप' ||
      norm === 'ઊભા રહો' ||
      norm === 'રોકો' ||
      norm === 'બંધ કરો' ||
      norm === 'થોભો' ||
      norm === 'ગાઇડ બંધ કરો' ||
      norm === 'ગાઈડ રોકો' ||
      norm === 'સ્ટોપ' ||
      norm === 'સ્ટોપ કરો' ||
      norm === 'સ્ટોપ ગાઇડ' ||
      norm === 'સ્ટોપ ગાઈડ' ||
      norm === 'ગાઇડ સ્ટોપ કરો' ||
      norm === 'ગાઈડ સ્ટોપ કરો' ||
      norm === 'ગાઇડ સ્ટોપ' ||
      norm === 'ગાઈડ સ્ટોપ'
    ) {
      return { type: 'stop', raw: transcript };
    }
  }

  // Guide commands (active only when guide feature flag & setting are active)
  if (isGuide) {

    // Semantic guide targets (peak, trough, origin, tallestBar, shortestBar, rightAngle, longestSide)
    const semTarget = matchSemanticPhrase(norm);
    if (semTarget) {
      return { type: 'guide_semantic', semanticTarget: semTarget, raw: transcript };
    }

    const targetLabel = extractGuideTargetLabel(norm);
    if (targetLabel && targetLabel.length > 0) {
      const semFromLabel = matchSemanticPhrase(targetLabel);
      if (semFromLabel) {
        return { type: 'guide_semantic', semanticTarget: semFromLabel, raw: transcript };
      }
      return { type: 'guide_to', targetLabel, raw: transcript };
    }
  }

  // 1. Where am I
  if (
    // English
    norm === 'where am i' ||
    norm === 'where am i now' ||
    norm === 'where i am' ||
    norm === 'my position' ||
    norm === 'my location' ||
    norm === 'location' ||
    norm === 'what is here' ||
    norm === "what's here" ||
    norm.startsWith('where am i') ||
    // Hindi
    norm === 'कहाँ हूँ मैं' ||
    norm === 'कहाँ हूँ' ||
    norm === 'मैं कहाँ हूँ' ||
    norm === 'मेरी स्थिति' ||
    norm === 'यहाँ क्या है' ||
    norm.includes('कहाँ हूँ') ||
    norm.includes('kahan hoon') ||
    norm.includes('kahan hu') ||
    // Gujarati
    norm === 'હું ક્યાં છું' ||
    norm === 'ક્યાં છું' ||
    norm === 'મારી જગ્યા' ||
    norm === 'અહીં શું છે' ||
    norm.includes('ક્યાં છું') ||
    norm.includes('kya chu')
  ) {
    return { type: 'where_am_i', raw: transcript };
  }

  // 2. Repeat
  if (matchesCommand(norm, words, REPEAT_SPEC)) {
    return { type: 'repeat', raw: transcript };
  }

  // 3. Next corner
  if (matchesCommand(norm, words, NEXT_CORNER_SPEC)) {
    return { type: 'next_corner', raw: transcript };
  }

  // 4. Describe
  if (matchesCommand(norm, words, DESCRIBE_SPEC)) {
    return { type: 'describe', raw: transcript };
  }

  // 5. Help
  if (matchesCommand(norm, words, HELP_SPEC)) {
    return { type: 'help', raw: transcript };
  }

  // 6. Speech rate commands
  if (matchesCommand(norm, words, RATE_FAST_SPEC)) {
    return { type: 'set_rate', rateSetting: 'fast', raw: transcript };
  }

  if (matchesCommand(norm, words, RATE_SLOW_SPEC)) {
    return { type: 'set_rate', rateSetting: 'slow', raw: transcript };
  }

  if (matchesCommand(norm, words, RATE_NORMAL_SPEC)) {
    return { type: 'set_rate', rateSetting: 'normal', raw: transcript };
  }

  return { type: 'unknown', raw: transcript };
}

/** Pure helper to describe a coarse normalized 2D position. */
export function getCoarsePosition(pos: NormPoint): string {
  const { x, y } = pos;
  const isCentreX = x >= 0.35 && x <= 0.65;
  const isCentreY = y >= 0.35 && y <= 0.65;

  if (isCentreX && isCentreY) {
    return t('pos.centre');
  }

  const vertical = y < 0.35 ? 'top' : y > 0.65 ? 'bottom' : '';
  const horizontal = x < 0.35 ? 'left' : x > 0.65 ? 'right' : '';

  if (vertical === 'top' && horizontal === 'left') return t('pos.topLeft');
  if (vertical === 'top' && horizontal === 'right') return t('pos.topRight');
  if (vertical === 'bottom' && horizontal === 'left') return t('pos.bottomLeft');
  if (vertical === 'bottom' && horizontal === 'right') return t('pos.bottomRight');

  if (vertical === 'top') return t('pos.top');
  if (vertical === 'bottom') return t('pos.bottom');
  if (horizontal === 'left') return t('pos.left');
  if (horizontal === 'right') return t('pos.right');

  return t('pos.centre');
}

/**
 * Pure function describing where the cursor is relative to the scene:
 * - coarse position (e.g. "centre", "top left")
 * - nearest element from nearestElement with no distance cap:
 *   - name ("side CA", "corner B", "the curve", "x-axis", "bar Q2")
 *   - distance word (touching <= 14 px, close <= 60 px, far otherwise)
 *   - side it is on in one compass word ("to your left", "to your right", etc.)
 * - empty scene: position only.
 * All words through i18n in en, hi and gu.
 */
export function whereAmI(
  scene: DiagramScene,
  view: Viewport,
  cursorNorm?: NormPoint | null,
): string {
  const currentPos: NormPoint = cursorNorm ?? { x: 0.5, y: 0.5 };
  const coarsePos = getCoarsePosition(currentPos);
  const finger: ScreenPoint = toScreen(currentPos, view);
  const barHit = hitTest(scene, finger, view, DEFAULT_RADII);
  let nearest: NearestElement | null = null;

  if (barHit.kind === 'bar') {
    nearest = {
      id: barHit.id,
      elementKind: 'bar-edge',
      distPx: 0,
      dxPx: 0,
      dyPx: 0,
    };
  } else {
    nearest = nearestElement(scene, finger, view);

    // Architecture rule (tech.md, Requirement 4.6): Vertex hits take priority over line hits within vertex radius (DEFAULT_RADII.vertex).
    // nearestElement measures pure geometric distance without hit-testing priority, so a finger
    // touching a corner that has incident segments might have dist 0 to the segment but dist > 0
    // to the vertex. If any vertex is within vertex hit radius (DEFAULT_RADII.vertex), it takes precedence.
    if (scene.points && scene.points.length > 0 && nearest && nearest.elementKind !== 'vertex') {
      let bestVertex: Point | null = null;
      let bestVertexDist = Infinity;
      let bestVertexDx = 0;
      let bestVertexDy = 0;
      const ox = view.offsetX;
      const oy = view.offsetY;
      const sc = view.scale;
      for (const p of scene.points) {
        const vx = ox + p.x * sc;
        const vy = oy + p.y * sc;
        const dx = vx - finger.x;
        const dy = vy - finger.y;
        const d = Math.hypot(dx, dy);
        if (d < bestVertexDist) {
          bestVertexDist = d;
          bestVertex = p;
          bestVertexDx = dx;
          bestVertexDy = dy;
        }
      }
      if (bestVertex && bestVertexDist <= DEFAULT_RADII.vertex) {
        nearest = {
          id: bestVertex.id,
          elementKind: 'vertex',
          distPx: bestVertexDist,
          dxPx: bestVertexDx,
          dyPx: bestVertexDy,
        };
      }
    }
  }

  if (!nearest) {
    return coarsePos;
  }

  let elemName = '';
  switch (nearest.elementKind) {
    case 'vertex': {
      const p = scene.points?.find((pt) => pt.id === nearest.id);
      const name = speakableName(p?.label ?? undefined, nearest.id);
      elemName = name !== null ? tf('whereAmI.corner', { name }) : t('vertex.unnamed');
      break;
    }
    case 'segment': {
      const s = scene.segments?.find((seg) => seg.id === nearest.id);
      const name = speakableName(s?.label ?? undefined, nearest.id);
      elemName = name !== null ? tf('whereAmI.side', { name }) : t('line.unnamed');
      break;
    }
    case 'polyline': {
      elemName = t('whereAmI.curve');
      break;
    }
    case 'axis': {
      elemName = nearest.id === 'y-axis' ? t('whereAmI.yAxis') : t('whereAmI.xAxis');
      break;
    }
    case 'bar-edge': {
      const b = scene.bars?.find((bar) => bar.id === nearest.id);
      const name = speakableName(b?.label, nearest.id);
      elemName = name !== null ? tf('whereAmI.bar', { name }) : t('line.unnamed');
      break;
    }
  }

  let distWord: string;
  if (nearest.distPx <= DEFAULT_RADII.line) {
    distWord = t('whereAmI.touching');
  } else if (nearest.distPx <= 60) {
    distWord = t('whereAmI.close');
  } else {
    distWord = t('whereAmI.far');
  }

  const dir = directionOf({ x: 0, y: 0 }, { x: nearest.dxPx, y: nearest.dyPx });
  const dirWord = dir ? t(`whereAmI.dir.${dir}`) : null;

  const detail = dirWord
    ? tf('whereAmI.detailWithDir', { name: elemName, dist: distWord, dir: dirWord })
    : tf('whereAmI.detail', { name: elemName, dist: distWord });

  return joinAnnouncements([coarsePos, detail]);
}

/** Find nearest labelled vertex to a normalized point. */
export function findNearestVertex(
  points: readonly Point[] | undefined,
  target: NormPoint,
): { point: Point; dist: number } | null {
  if (!points || points.length === 0) return null;
  let best: { point: Point; dist: number } | null = null;

  for (const p of points) {
    const dist = Math.hypot(p.x - target.x, p.y - target.y);
    if (!best || dist < best.dist) {
      best = { point: p, dist };
    }
  }

  return best;
}

const PHONETIC_LETTER_MAP: Record<string, string> = {
  // Devanagari (Hindi)
  'ए': 'a', 'अ': 'a', 'बी': 'b', 'ब': 'b', 'सी': 'c', 'स': 'c',
  'डी': 'd', 'द': 'd', 'ई': 'e', 'इ': 'e', 'एफ': 'f', 'जी': 'g', 'एच': 'h',
  'आई': 'i', 'आइ': 'i', 'जे': 'j', 'के': 'k', 'एल': 'l', 'एम': 'm', 'एन': 'n',
  'ओ': 'o', 'पी': 'p', 'प': 'p', 'क्यू': 'q', 'आर': 'r', 'र': 'r',
  'एस': 's', 'टी': 't', 'ट': 't', 'त': 't', 'यू': 'u', 'वी': 'v',
  'डब्ल्यू': 'w', 'एक्स': 'x', 'वाई': 'y', 'जेड': 'z', 'ज़ेड': 'z',
  // Gujarati
  'એ': 'a', 'અ': 'a', 'બી': 'b', 'બ': 'b', 'સી': 'c', 'સ': 'c',
  'ડી': 'd', 'દ': 'd', 'ઈ': 'e', 'ઇ': 'e', 'એફ': 'f', 'જી': 'g',
  'એચ': 'h', 'આઈ': 'i', 'આઇ': 'i', 'જે': 'j', 'કે': 'k', 'એલ': 'l',
  'એમ': 'm', 'એન': 'n', 'ઓ': 'o', 'પી': 'p', 'પ': 'p', 'ક્યૂ': 'q',
  'આર': 'r', 'એસ': 's', 'ટી': 't', 'ટ': 't', 'યુ': 'u', 'વી': 'v',
  'ડબલ્યુ': 'w', 'એક્સ': 'x', 'વાય': 'y', 'ઝેડ': 'z',
};

function toPhoneticLatin(term: string): string {
  const trimmed = term.trim();
  if (PHONETIC_LETTER_MAP[trimmed]) {
    return PHONETIC_LETTER_MAP[trimmed];
  }
  const tokens = trimmed.split(/\s+/);
  if (tokens.length > 1 && tokens.every((tok) => Boolean(PHONETIC_LETTER_MAP[tok]))) {
    return tokens.map((tok) => PHONETIC_LETTER_MAP[tok]).join('');
  }
  return trimmed;
}

/** Find element in scene by label or ID matching query. */
export function findElementByLabelOrId(
  scene: DiagramScene,
  query: string,
): { id: string; label: string } | null {
  const q = query.toLowerCase().trim();
  const strippedQ = q
    .replace(
      /^(?:point|vertex|corner|line|segment|bar|polyline|बिंदु|शीर्ष|कोना|रेखा|બિંદુ|ખૂણો|રેખા)\s+/i,
      '',
    )
    .trim();
  const mappedQ = toPhoneticLatin(q);
  const mappedStrippedQ = toPhoneticLatin(strippedQ);

  const matches = (label: string, id: string): boolean => {
    return (
      label === q ||
      id === q ||
      label === strippedQ ||
      id === strippedQ ||
      label === mappedQ ||
      id === mappedQ ||
      label === mappedStrippedQ ||
      id === mappedStrippedQ
    );
  };

  // 1. Points
  if (scene.points) {
    for (const p of scene.points) {
      const pLabel = (p.label ?? '').toLowerCase().trim();
      const pId = p.id.toLowerCase().trim();
      if (matches(pLabel, pId)) {
        return { id: p.id, label: p.label || p.id };
      }
    }
  }

  // 2. Segments
  if (scene.segments) {
    for (const s of scene.segments) {
      const sLabel = (s.label ?? '').toLowerCase().trim();
      const sId = s.id.toLowerCase().trim();
      if (matches(sLabel, sId)) {
        return { id: s.id, label: s.label || s.id };
      }
    }
  }

  // 3. Polylines
  if (scene.polylines) {
    for (const pl of scene.polylines) {
      const plLabel = (pl.label ?? '').toLowerCase().trim();
      const plId = pl.id.toLowerCase().trim();
      if (matches(plLabel, plId)) {
        return { id: pl.id, label: pl.label || pl.id };
      }
    }
  }

  // 4. Bars
  if (scene.bars) {
    for (const b of scene.bars) {
      const bLabel = (b.label ?? '').toLowerCase().trim();
      const bId = b.id.toLowerCase().trim();
      if (matches(bLabel, bId)) {
        return { id: b.id, label: b.label || b.id };
      }
    }
  }

  return null;
}

/** Pure execution of an Explore voice command. */
export function executeExploreCommand(
  cmd: ParsedCommand,
  ctx: ExploreCommandContext,
): ExploreCommandResult {
  const { scene, view, cursorNorm, lastSpoken, currentCornerIndex, currentRate } = ctx;

  switch (cmd.type) {
    case 'stop': {
      if (ctx.isGuiding) {
        return {
          speech: t('guide.stopped'),
          stopGuide: true,
          stopWalk: ctx.isWalkActive,
          earcon: 'back',
        };
      }
      if (ctx.isWalkActive) {
        return {
          speech: t('walk.stopped'),
          stopWalk: true,
        };
      }
      return {
        speech: t('guide.notGuiding'),
        earcon: 'back',
      };
    }

    case 'guide_to': {
      if (!cmd.targetLabel) {
        return { speech: t('commands.unrecognized'), earcon: 'error' };
      }
      // Check if targetLabel is a semantic target
      const sem = matchSemanticPhrase(cmd.targetLabel);
      if (sem) {
        const resolved = resolveSemantic(scene, sem);
        if (!resolved) {
          return {
            speech: t(`guide.semantic.none.${sem}`),
            earcon: 'error',
          };
        }
        return {
          speech: t('guide.start').replace('{label}', resolved.label),
          guideTarget: resolved,
          earcon: 'success',
        };
      }
      const found = findElementByLabelOrId(scene, cmd.targetLabel);
      if (!found) {
        return {
          speech: t('guide.notFound').replace('{label}', cmd.targetLabel),
          earcon: 'error',
        };
      }
      const resolved = resolveTarget(scene, { kind: 'element', elementId: found.id });
      if (!resolved) {
        return {
          speech: t('guide.notFound').replace('{label}', cmd.targetLabel),
          earcon: 'error',
        };
      }
      return {
        speech: t('guide.start').replace('{label}', resolved.label),
        guideTarget: resolved,
        earcon: 'success',
      };
    }

    case 'guide_semantic': {
      if (!cmd.semanticTarget) {
        return { speech: t('commands.unrecognized'), earcon: 'error' };
      }
      const resolved = resolveSemantic(scene, cmd.semanticTarget);
      if (!resolved) {
        return {
          speech: t(`guide.semantic.none.${cmd.semanticTarget}`),
          earcon: 'error',
        };
      }
      return {
        speech: t('guide.start').replace('{label}', resolved.label),
        guideTarget: resolved,
        earcon: 'success',
      };
    }

    case 'landmark': {
      const lmCmd = cmd.landmark;
      if (!lmCmd) {
        return { speech: t('commands.unrecognized'), earcon: 'error' };
      }
      if (lmCmd.action === 'count') {
        return { speech: landmarkCountSpeech(scene, lmCmd.kind), earcon: 'success' };
      }
      const step = resolveLandmarkStep(scene, lmCmd.kind, cursorNorm?.x ?? null, lmCmd.action);
      if (step.status !== 'ok') {
        const key =
          step.status === 'noMore'
            ? `landmark.noMore.${lmCmd.kind}`
            : step.status === 'none'
              ? `landmark.none.${lmCmd.kind}`
              : step.status === 'noAxis'
                ? 'landmark.noAxis'
                : 'landmark.notGraph';
        return { speech: t(key), earcon: 'error' };
      }
      // Moving the cursor there means a second "next peak" goes on to the one after.
      const nextCursor = toScreen(step.target, view);
      if (ctx.isGuideActive) {
        return {
          speech: t('guide.start').replace('{label}', step.target.label),
          guideTarget: step.target,
          nextCursor,
          earcon: 'success',
        };
      }
      return {
        speech: tf('landmark.at', { label: step.target.label, pos: getCoarsePosition(step.target) }),
        nextCursor,
        earcon: 'success',
      };
    }

    case 'where_am_i': {
      const speech = whereAmI(scene, view, cursorNorm);
      return { speech, earcon: 'success' };
    }

    case 'repeat': {
      if (ctx.isWalkActive) {
        return {
          speech: '',
          walkRepeat: true,
        };
      }
      const speech = lastSpoken.trim().length > 0 ? lastSpoken : t('commands.noSpoken');
      return { speech };
    }

    case 'walk_start':
    case 'walk_next': {
      return {
        speech: '',
      };
    }

    case 'next_corner': {
      const points = scene.points ?? [];
      if (points.length === 0) {
        return { speech: t('commands.noPoints'), earcon: 'error' };
      }
      const nextIndex = (currentCornerIndex + 1) % points.length;
      const pt = points[nextIndex];
      if (!pt) {
        return { speech: t('commands.noPoints'), earcon: 'error' };
      }
      const ptCoarse = getCoarsePosition({ x: pt.x, y: pt.y });
      const label = speakableName(pt.label ?? undefined, pt.id) ?? t('vertex.unnamed');
      const nextCursor = toScreen(pt, view);

      if (ctx.isGuideActive) {
        const resolved = resolveTarget(scene, { kind: 'element', elementId: pt.id });
        if (resolved) {
          return {
            speech: t('guide.start').replace('{label}', resolved.label),
            nextCornerIndex: nextIndex,
            nextCursor,
            guideTarget: resolved,
            earcon: 'success',
          };
        }
      }

      const speech = t('commands.cornerAnnounce')
        .replace('{index}', String(nextIndex + 1))
        .replace('{total}', String(points.length))
        .replace('{label}', label)
        .replace('{pos}', ptCoarse);

      return {
        speech,
        nextCornerIndex: nextIndex,
        nextCursor,
        earcon: 'success',
      };
    }

    case 'describe': {
      const overview = buildOverview(scene);
      let factsText = '';
      if (scene.facts && scene.facts.length > 0) {
        factsText = scene.facts.join('. ');
      } else {
        factsText = t('commands.noFacts');
      }

      let speech: string;
      if (overview.length > 0) {
        speech = joinAnnouncements([overview, factsText]);
      } else {
        const title = scene.title ?? t('app.name');
        speech = t('commands.describe')
          .replace('{title}', title)
          .replace('{facts}', factsText);
      }
      return { speech, earcon: 'success' };
    }

    case 'help': {
      return { speech: t('commands.help'), earcon: 'success' };
    }

    case 'set_rate': {
      const targetRate = cmd.rateSetting ?? currentRate;
      let speech = t('rate.setNormal');
      if (targetRate === 'slow') speech = t('rate.setSlow');
      else if (targetRate === 'fast') speech = t('rate.setFast');

      return {
        speech,
        nextRate: targetRate,
        earcon: 'success',
      };
    }

    case 'unknown':
    default: {
      return { speech: t('commands.unrecognized'), earcon: 'error' };
    }
  }
}

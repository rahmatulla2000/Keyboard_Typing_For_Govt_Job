/**
 * Bijoy Keyboard Layout Engine - Bangla Typing Platform
 *
 * Implements the standard Bijoy (বিজয় বাংলা কীবোর্ড) layout:
 * - QWERTY row: ঙ য ড প ট চ জ হ গ ড় (Shift: ং য় ঢ ফ ঠ ছ ঝ ঞ ঘ ঢ়)
 * - Home row:   ৃ ু ি া ্ ব ক ত দ (Shift: র্ ূ ী অ । ভ খ থ ধ)
 * - Bottom row: ্র ও ে র ন স ম (Shift: ্য ৌ ৈ ল ণ ষ শ)
 * - Backslash:  ৎ (Shift: ঃ)
 * - Digit4 Shift: ৳, Digit7 Shift: ঁ
 *
 * Link Key (G = ্) + Kar produces standalone vowels (স্বরবর্ণ):
 * - Shift+F = অ
 * - G + F = আ, G + D = ই, G + Shift+D = ঈ, G + S = উ, G + Shift+S = ঊ
 * - G + A = ঋ, G + C = এ, G + Shift+C = ঐ, X = ও, G + Shift+X = ঔ
 */

export interface BijoyKey {
  normal: string;
  shifted: string;
  normalLabel: string;
  shiftLabel: string;
}

export const BIJOY_LAYOUT: Record<string, BijoyKey> = {
  // ── Number row ──────────────────────────────────────────────────────────────
  Backquote:    { normal: "'", shifted: '"', normalLabel: "'", shiftLabel: '"' },
  Digit1:       { normal: '১', shifted: '!', normalLabel: '১', shiftLabel: '!' },
  Digit2:       { normal: '২', shifted: '@', normalLabel: '২', shiftLabel: '@' },
  Digit3:       { normal: '৩', shifted: '#', normalLabel: '৩', shiftLabel: '#' },
  Digit4:       { normal: '৪', shifted: '৳', normalLabel: '৪', shiftLabel: '৳' },
  Digit5:       { normal: '৫', shifted: '%', normalLabel: '৫', shiftLabel: '%' },
  Digit6:       { normal: '৬', shifted: '^', normalLabel: '৬', shiftLabel: '^' },
  Digit7:       { normal: '৭', shifted: 'ঁ', normalLabel: '৭', shiftLabel: 'ঁ' },
  Digit8:       { normal: '৮', shifted: '*', normalLabel: '৮', shiftLabel: '*' },
  Digit9:       { normal: '৯', shifted: '(', normalLabel: '৯', shiftLabel: '(' },
  Digit0:       { normal: '০', shifted: ')', normalLabel: '০', shiftLabel: ')' },
  Minus:        { normal: '-', shifted: '_', normalLabel: '-', shiftLabel: '_' },
  Equal:        { normal: '=', shifted: '+', normalLabel: '=', shiftLabel: '+' },

  // ── QWERTY row ──────────────────────────────────────────────────────────────
  KeyQ:         { normal: 'ঙ', shifted: 'ং', normalLabel: 'ঙ', shiftLabel: 'ং' },
  KeyW:         { normal: 'য', shifted: '\u09DF', normalLabel: 'য', shiftLabel: '\u09DF' },
  KeyE:         { normal: 'ড', shifted: 'ঢ', normalLabel: 'ড', shiftLabel: 'ঢ' },
  KeyR:         { normal: 'প', shifted: 'ফ', normalLabel: 'প', shiftLabel: 'ফ' },
  KeyT:         { normal: 'ট', shifted: 'ঠ', normalLabel: 'ট', shiftLabel: 'ঠ' },
  KeyY:         { normal: 'চ', shifted: 'ছ', normalLabel: 'চ', shiftLabel: 'ছ' },
  KeyU:         { normal: 'জ', shifted: 'ঝ', normalLabel: 'জ', shiftLabel: 'ঝ' },
  KeyI:         { normal: 'হ', shifted: 'ঞ', normalLabel: 'হ', shiftLabel: 'ঞ' },
  KeyO:         { normal: 'গ', shifted: 'ঘ', normalLabel: 'গ', shiftLabel: 'ঘ' },
  KeyP:         { normal: '\u09DC', shifted: '\u09DD', normalLabel: '\u09DC', shiftLabel: '\u09DD' },
  BracketLeft:  { normal: '[', shifted: '{', normalLabel: '[', shiftLabel: '{' },
  BracketRight: { normal: ']', shifted: '}', normalLabel: ']', shiftLabel: '}' },
  Backslash:    { normal: 'ৎ', shifted: 'ঃ', normalLabel: 'ৎ', shiftLabel: 'ঃ' },

  // ── ASDF row (Home Row) ─────────────────────────────────────────────────────
  KeyA:         { normal: 'ৃ', shifted: 'র্', normalLabel: 'ৃ', shiftLabel: 'র্' },
  KeyS:         { normal: 'ু', shifted: 'ূ', normalLabel: 'ু', shiftLabel: 'ূ' },
  KeyD:         { normal: 'ি', shifted: 'ী', normalLabel: 'ি', shiftLabel: 'ী' },
  KeyF:         { normal: 'া', shifted: 'অ', normalLabel: 'া', shiftLabel: 'অ' },
  KeyG:         { normal: '্', shifted: '।', normalLabel: '্', shiftLabel: '।' },
  KeyH:         { normal: 'ব', shifted: 'ভ', normalLabel: 'ব', shiftLabel: 'ভ' },
  KeyJ:         { normal: 'ক', shifted: 'খ', normalLabel: 'ক', shiftLabel: 'খ' },
  KeyK:         { normal: 'ত', shifted: 'থ', normalLabel: 'ত', shiftLabel: 'থ' },
  KeyL:         { normal: 'দ', shifted: 'ধ', normalLabel: 'দ', shiftLabel: 'ধ' },
  Semicolon:    { normal: ';', shifted: ':', normalLabel: ';', shiftLabel: ':' },
  Quote:        { normal: "'", shifted: '"', normalLabel: "'", shiftLabel: '"' },

  // ── ZXCV row (Bottom Row) ───────────────────────────────────────────────────
  KeyZ:         { normal: '্র', shifted: '্য', normalLabel: '্র', shiftLabel: '্য' },
  KeyX:         { normal: 'ও', shifted: 'ৌ', normalLabel: 'ও', shiftLabel: 'ৌ' },
  KeyC:         { normal: 'ে', shifted: 'ৈ', normalLabel: 'ে', shiftLabel: 'ৈ' },
  KeyV:         { normal: 'র', shifted: 'ল', normalLabel: 'র', shiftLabel: 'ল' },
  KeyB:         { normal: 'ন', shifted: 'ণ', normalLabel: 'ন', shiftLabel: 'ণ' },
  KeyN:         { normal: 'স', shifted: 'ষ', normalLabel: 'স', shiftLabel: 'ষ' },
  KeyM:         { normal: 'ম', shifted: 'শ', normalLabel: 'ম', shiftLabel: 'শ' },
  Comma:        { normal: ',', shifted: '<', normalLabel: ',', shiftLabel: '<' },
  Period:       { normal: '.', shifted: '>', normalLabel: '.', shiftLabel: '>' },
  Slash:        { normal: '/', shifted: '?', normalLabel: '/', shiftLabel: '?' },

  // ── Space ───────────────────────────────────────────────────────────────────
  Space:        { normal: ' ', shifted: ' ', normalLabel: 'Space', shiftLabel: 'Space' },
};

export function getBijoyChar(code: string, isShifted: boolean): string {
  const key = BIJOY_LAYOUT[code];
  if (!key) return '';
  return isShifted ? key.shifted : key.normal;
}

/**
 * Link key (G = '্') + kar -> standalone vowel (স্বরবর্ণ)
 * Also 'ে' + 'া' -> 'ো' (o-kar)
 */
const LINK_VOWEL_MAP: Record<string, string> = {
  'া': 'আ',
  'ি': 'ই',
  'ী': 'ঈ',
  'ু': 'উ',
  'ূ': 'ঊ',
  'ৃ': 'ঋ',
  'ে': 'এ',
  'ৈ': 'ঐ',
  'ৌ': 'ঔ',
  'ঔ': 'ঔ',
};

export function composeBijoyInput(prevText: string, nextChar: string): string {
  if (prevText.endsWith('্') && LINK_VOWEL_MAP[nextChar]) {
    return prevText.slice(0, -1) + LINK_VOWEL_MAP[nextChar];
  }
  if (prevText.endsWith('ে') && nextChar === 'া') {
    return prevText.slice(0, -1) + 'ো';
  }
  return prevText + nextChar;
}

const BIJOY_COMPOSED_CHARS: Record<string, { sequence: [string, string]; shiftSecond: boolean; triggerChar: string }> = {
  'আ': { sequence: ['KeyG', 'KeyF'], shiftSecond: false, triggerChar: '্' },
  'ই': { sequence: ['KeyG', 'KeyD'], shiftSecond: false, triggerChar: '্' },
  'ঈ': { sequence: ['KeyG', 'KeyD'], shiftSecond: true, triggerChar: '্' },
  'উ': { sequence: ['KeyG', 'KeyS'], shiftSecond: false, triggerChar: '্' },
  'ঊ': { sequence: ['KeyG', 'KeyS'], shiftSecond: true, triggerChar: '্' },
  'ঋ': { sequence: ['KeyG', 'KeyA'], shiftSecond: false, triggerChar: '্' },
  'এ': { sequence: ['KeyG', 'KeyC'], shiftSecond: false, triggerChar: '্' },
  'ঐ': { sequence: ['KeyG', 'KeyC'], shiftSecond: true, triggerChar: '্' },
  'ঔ': { sequence: ['KeyG', 'KeyX'], shiftSecond: true, triggerChar: '্' },
  'ো': { sequence: ['KeyC', 'KeyF'], shiftSecond: false, triggerChar: 'ে' },
};

/**
 * Find which physical key(s) (and whether Shift is needed) produce a given Bengali character in Bijoy.
 */
function normalizeBnChar(text: string): string {
  return text
    .normalize('NFC')
    .replace(/\u09A1\u09BC/g, '\u09DC')
    .replace(/\u09A2\u09BC/g, '\u09DD')
    .replace(/\u09AF\u09BC/g, '\u09DF');
}

export function findBijoyKeyForChar(
  char: string,
  prevTypedChar?: string
): { code: string; shift: boolean; sequence?: string[] } | null {
  if (!char) return null;
  const nChar = normalizeBnChar(char);
  if (nChar === ' ') return { code: 'Space', shift: false };

  const comp = BIJOY_COMPOSED_CHARS[nChar];
  if (comp) {
    if (prevTypedChar === comp.triggerChar) {
      return { code: comp.sequence[1], shift: comp.shiftSecond, sequence: [comp.sequence[1]] };
    }
    return { code: comp.sequence[0], shift: false, sequence: comp.sequence };
  }

  for (const [code, key] of Object.entries(BIJOY_LAYOUT)) {
    if (normalizeBnChar(key.normal) === nChar) return { code, shift: false };
    if (normalizeBnChar(key.shifted) === nChar) return { code, shift: true };
  }
  return null;
}

// ─── VIRTUAL KEYBOARD ROW DEFINITIONS ────────────────────────────────────────

export const KEYBOARD_ROWS: string[][] = [
  ['Backquote', 'Digit1', 'Digit2', 'Digit3', 'Digit4', 'Digit5', 'Digit6', 'Digit7', 'Digit8', 'Digit9', 'Digit0', 'Minus', 'Equal'],
  ['KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP', 'BracketLeft', 'BracketRight', 'Backslash'],
  ['KeyA', 'KeyS', 'KeyD', 'KeyF', 'KeyG', 'KeyH', 'KeyJ', 'KeyK', 'KeyL', 'Semicolon', 'Quote'],
  ['KeyZ', 'KeyX', 'KeyC', 'KeyV', 'KeyB', 'KeyN', 'KeyM', 'Comma', 'Period', 'Slash'],
];

export type Finger =
  | 'left-pinky' | 'left-ring' | 'left-middle' | 'left-index' | 'left-thumb'
  | 'right-index' | 'right-middle' | 'right-ring' | 'right-pinky' | 'right-thumb';

export const KEY_FINGER_MAP: Record<string, Finger> = {
  Backquote: 'left-pinky', Digit1: 'left-pinky', Digit2: 'left-ring',
  Digit3: 'left-middle', Digit4: 'left-index', Digit5: 'left-index',
  Digit6: 'right-index', Digit7: 'right-index', Digit8: 'right-middle',
  Digit9: 'right-ring', Digit0: 'right-pinky', Minus: 'right-pinky', Equal: 'right-pinky',
  KeyQ: 'left-pinky', KeyW: 'left-ring', KeyE: 'left-middle',
  KeyR: 'left-index', KeyT: 'left-index',
  KeyY: 'right-index', KeyU: 'right-index', KeyI: 'right-middle',
  KeyO: 'right-ring', KeyP: 'right-pinky',
  BracketLeft: 'right-pinky', BracketRight: 'right-pinky', Backslash: 'right-pinky',
  KeyA: 'left-pinky', KeyS: 'left-ring', KeyD: 'left-middle',
  KeyF: 'left-index', KeyG: 'left-index',
  KeyH: 'right-index', KeyJ: 'right-index', KeyK: 'right-middle',
  KeyL: 'right-ring', Semicolon: 'right-pinky', Quote: 'right-pinky',
  ShiftLeft: 'left-pinky', ShiftRight: 'right-pinky',
  KeyZ: 'left-pinky', KeyX: 'left-ring', KeyC: 'left-middle',
  KeyV: 'left-index', KeyB: 'left-index',
  KeyN: 'right-index', KeyM: 'right-index',
  Comma: 'right-middle', Period: 'right-ring', Slash: 'right-pinky',
  Space: 'left-thumb',
};

export const FINGER_COLORS: Record<Finger, string> = {
  'left-pinky':   '#ef4444',
  'left-ring':    '#f97316',
  'left-middle':  '#eab308',
  'left-index':   '#22c55e',
  'left-thumb':   '#3b82f6',
  'right-thumb':  '#3b82f6',
  'right-index':  '#a855f7',
  'right-middle': '#ec4899',
  'right-ring':   '#14b8a6',
  'right-pinky':  '#6366f1',
};

export const FINGER_LABELS_BN: Record<Finger, string> = {
  'left-pinky': 'বাম কনিষ্ঠা (Left Pinky)',
  'left-ring': 'বাম অনামিকা (Left Ring)',
  'left-middle': 'বাম মধ্যমা (Left Middle)',
  'left-index': 'বাম তর্জনী (Left Index)',
  'left-thumb': 'বাম বৃদ্ধাঙ্গুলি (Space)',
  'right-thumb': 'ডান বৃদ্ধাঙ্গুলি (Space)',
  'right-index': 'ডান তর্জনী (Right Index)',
  'right-middle': 'ডান মধ্যমা (Right Middle)',
  'right-ring': 'ডান অনামিকা (Right Ring)',
  'right-pinky': 'ডান কনিষ্ঠা (Right Pinky)',
};

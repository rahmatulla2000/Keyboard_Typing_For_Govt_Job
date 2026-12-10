/**
 * Avro Phonetic Engine - Bangla Typing Platform
 *
 * Implements a subset of the Avro Phonetic layout (OpenBangla / Avro-compatible).
 * Converts English phonetic keystrokes to Unicode Bengali characters in real time.
 *
 * Key features:
 * - Vowel and consonant mapping
 * - Hasanta (্) for conjunct formation
 * - Kar and phala support
 * - Context-aware composition
 *
 * References:
 * - Unicode Bengali block: U+0980–U+09FF
 * - Avro Phonetic layout as documented at avrophonetic.com
 */

// ─── BASIC MAPPINGS ───────────────────────────────────────────────────────────

/** Standalone vowels (used at word start or after space) */
const VOWELS: Record<string, string> = {
  a: 'আ',
  A: 'আ',
  i: 'ই',
  I: 'ঈ',
  u: 'উ',
  U: 'ঊ',
  e: 'এ',
  o: 'ও',
  O: 'ও',
};

/** Vowel signs (kars) - used after consonants */
const KARS: Record<string, string> = {
  a: 'া',  // aa-kar
  A: 'া',
  i: 'ি',  // i-kar (hraswa)
  I: 'ী',  // ii-kar (dirgha)
  u: 'ু',  // u-kar (hraswa)
  U: 'ূ',  // uu-kar (dirgha)
  e: 'ে',  // e-kar
  o: 'ো',  // o-kar (compound)
  O: 'ো',
};

/** Special vowels that need multi-char input */
const MULTI_VOWELS: Array<{ pattern: string; output: string }> = [
  { pattern: 'OI', output: 'ৈ' },   // oi-kar
  { pattern: 'OU', output: 'ৌ' },   // ou-kar
  { pattern: 'rri', output: 'ৃ' },  // ri-kar
];

/** Standalone special vowels */
const MULTI_VOWELS_STANDALONE: Array<{ pattern: string; output: string }> = [
  { pattern: 'OI', output: 'ঐ' },
  { pattern: 'OU', output: 'ঔ' },
  { pattern: 'rri', output: 'ঋ' },
];

/** Consonant mappings - ordered longest-first for greedy matching */
const CONSONANTS: Array<{ pattern: string; output: string }> = [
  // Special conjunct consonants first
  { pattern: 'kkhO', output: 'ক্ষ' },
  { pattern: 'shO', output: 'শ' },
  { pattern: 'shh', output: 'ষ' },
  { pattern: 'ng', output: 'ঙ' },
  { pattern: 'ngh', output: 'ঙ' },
  { pattern: 'chh', output: 'ছ' },
  { pattern: 'ch', output: 'চ' },
  { pattern: 'jh', output: 'ঝ' },
  { pattern: 'Th', output: 'ঠ' },
  { pattern: 'th', output: 'থ' },
  { pattern: 'dh', output: 'ধ' },
  { pattern: 'Dh', output: 'ঢ' },
  { pattern: 'ph', output: 'ফ' },
  { pattern: 'bh', output: 'ভ' },
  { pattern: 'kh', output: 'খ' },
  { pattern: 'gh', output: 'ঘ' },
  { pattern: 'rr', output: 'ড়' },
  { pattern: 'rh', output: 'ঢ়' },
  { pattern: 'Ng', output: 'ঞ' },
  { pattern: 'NG', output: 'ঞ' },
  // Single character consonants
  { pattern: 'k', output: 'ক' },
  { pattern: 'K', output: 'ক' },
  { pattern: 'g', output: 'গ' },
  { pattern: 'G', output: 'গ' },
  { pattern: 'c', output: 'চ' },
  { pattern: 'j', output: 'জ' },
  { pattern: 'J', output: 'জ' },
  { pattern: 'T', output: 'ট' },
  { pattern: 'D', output: 'ড' },
  { pattern: 'N', output: 'ণ' },
  { pattern: 't', output: 'ত' },
  { pattern: 'd', output: 'দ' },
  { pattern: 'n', output: 'ন' },
  { pattern: 'p', output: 'প' },
  { pattern: 'P', output: 'প' },
  { pattern: 'f', output: 'ফ' },
  { pattern: 'b', output: 'ব' },
  { pattern: 'B', output: 'ব' },
  { pattern: 'v', output: 'ভ' },
  { pattern: 'm', output: 'ম' },
  { pattern: 'M', output: 'ম' },
  { pattern: 'z', output: 'য' },
  { pattern: 'Z', output: 'য' },
  { pattern: 'y', output: 'য়' },
  { pattern: 'Y', output: 'য়' },
  { pattern: 'r', output: 'র' },
  { pattern: 'R', output: 'র' },
  { pattern: 'l', output: 'ল' },
  { pattern: 'L', output: 'ল' },
  { pattern: 's', output: 'স' },
  { pattern: 'S', output: 'শ' },
  { pattern: 'h', output: 'হ' },
  { pattern: 'H', output: 'হ' },
  { pattern: 'w', output: 'ও' },
  { pattern: 'x', output: 'ক্স' },
  { pattern: 'q', output: 'ক' },
  { pattern: 'Q', output: 'ক' },
];

/** Phala mappings (য-ফলা, র-ফলা, etc.) */
const PHALAS: Array<{ pattern: string; output: string }> = [
  { pattern: 'rr', output: '্র' },   // r-phala (reph alternative) - actually handled via hasanta
  { pattern: 'y', output: '্য' },    // ya-phala
];

/** Punctuation and special characters */
const PUNCTUATION: Record<string, string> = {
  '।': '।',  // Daari (Bengali full stop)
  '.': '।',   // Map period to daari in Bangla context
  ',': ',',
  '?': '?',
  '!': '!',
  ':': ':',
  ';': ';',
  '"': '"',
  "'": "'",
  '-': '-',
  '(': '(',
  ')': ')',
};

const HASANTA = '্';     // U+09CD - virama/halant
const ZWJ = '\u200D';    // zero-width joiner (not used here but kept for reference)

// ─── HELPERS ──────────────────────────────────────────────────────────────────

function isVowelChar(ch: string): boolean {
  return 'aAiIuUeOoRrE'.includes(ch);
}

function isConsonantStart(ch: string): boolean {
  return 'kKgGcjJtTdDnNpPfbBvmMzZyYrRlLsShHwxqQ'.includes(ch);
}

function endsWithConsonant(text: string): boolean {
  if (!text) return false;
  const lastChar = text[text.length - 1];
  // Bengali consonants range: U+0995–U+09B9, plus special chars
  const cp = lastChar.codePointAt(0) ?? 0;
  return (cp >= 0x0995 && cp <= 0x09B9) || cp === 0x09CE || lastChar === HASANTA;
}

// ─── MAIN CONVERSION FUNCTION ─────────────────────────────────────────────────

/**
 * Convert a full phonetic English string to Bengali Unicode.
 * This is called each time the input buffer changes.
 *
 * @param input - raw English phonetic string
 * @returns Bengali Unicode string
 */
export function convertAvroToUnicode(input: string): string {
  if (!input.trim()) return input;

  let output = '';
  let i = 0;

  while (i < input.length) {
    const remaining = input.slice(i);

    // ── 1. Try multi-character consonant patterns (greedy, longest first) ──
    let matched = false;
    for (const cons of CONSONANTS) {
      if (remaining.startsWith(cons.pattern)) {
        const after = remaining.slice(cons.pattern.length);

        // Check for hasanta (double consonant conjunct) or vowel following
        if (after.startsWith('`')) {
          // Explicit hasanta request
          output += cons.output + HASANTA;
          i += cons.pattern.length + 1;
          matched = true;
          break;
        }

        if (isVowelChar(after[0] ?? '')) {
          // Consonant followed by a vowel → apply kar
          const vowelMatched = tryMatchVowel(after, true);
          if (vowelMatched) {
            output += cons.output + vowelMatched.kar;
            i += cons.pattern.length + vowelMatched.length;
            matched = true;
            break;
          }
        }

        if (!after || !isConsonantStart(after[0] ?? '') || isVowelChar(after[0] ?? '')) {
          // End of input or followed by non-consonant: add inherent 'a' or just consonant
          if (!after || !isConsonantStart(after[0] ?? '')) {
            output += cons.output;
          } else {
            // Followed by another consonant → hasanta for conjunct
            output += cons.output + HASANTA;
          }
          i += cons.pattern.length;
          matched = true;
          break;
        }

        // Consonant cluster: add hasanta between them
        output += cons.output + HASANTA;
        i += cons.pattern.length;
        matched = true;
        break;
      }
    }

    if (matched) continue;

    // ── 2. Try standalone vowels ──
    const vowelResult = tryMatchVowel(remaining, false);
    if (vowelResult) {
      output += vowelResult.standalone;
      i += vowelResult.length;
      continue;
    }

    // ── 3. Space → preserve as-is ──
    if (input[i] === ' ') {
      output += ' ';
      i++;
      continue;
    }

    // ── 4. Numbers → Bengali numerals ──
    const bnDigit = toBengaliDigit(input[i]);
    if (bnDigit) {
      output += bnDigit;
      i++;
      continue;
    }

    // ── 5. Pass through punctuation / unknowns ──
    output += PUNCTUATION[input[i]] ?? input[i];
    i++;
  }

  return output;
}

// ─── VOWEL HELPER ─────────────────────────────────────────────────────────────

interface VowelMatch {
  standalone: string;
  kar: string;
  length: number;
}

function tryMatchVowel(text: string, asKar: boolean): VowelMatch | null {
  // Try multi-char vowels first
  for (const mv of asKar ? MULTI_VOWELS : MULTI_VOWELS_STANDALONE) {
    if (text.startsWith(mv.pattern)) {
      return {
        standalone: asKar ? '' : mv.output,
        kar: asKar ? mv.output : '',
        length: mv.pattern.length,
      };
    }
  }

  // Single-char vowels
  const ch = text[0];
  if (ch && VOWELS[ch]) {
    return {
      standalone: VOWELS[ch],
      kar: KARS[ch] ?? '',
      length: 1,
    };
  }

  return null;
}

// ─── BENGALI NUMERALS ─────────────────────────────────────────────────────────

const BENGALI_DIGITS: Record<string, string> = {
  '0': '০', '1': '১', '2': '২', '3': '৩', '4': '৪',
  '5': '৫', '6': '৬', '7': '৭', '8': '৮', '9': '৯',
};

function toBengaliDigit(ch: string): string | null {
  return BENGALI_DIGITS[ch] ?? null;
}

// ─── WORD-LEVEL CONVERSION (for practice exercises) ───────────────────────────

/**
 * Convert a space-separated phonetic sentence.
 * Each word is converted independently for clean output.
 */
export function convertSentence(input: string): string {
  return input
    .split(/(\s+)/)
    .map(token => (/\s/.test(token) ? token : convertAvroToUnicode(token)))
    .join('');
}

// ─── KNOWN WORD DICTIONARY (for accuracy) ─────────────────────────────────────

/**
 * Common Bangla words with their correct phonetic input.
 * Used for suggestions and correction.
 */
export const COMMON_WORDS: Record<string, string> = {
  ami: 'আমি',
  tumi: 'তুমি',
  se: 'সে',
  amra: 'আমরা',
  apni: 'আপনি',
  ki: 'কি',
  keno: 'কেন',
  kothay: 'কোথায়',
  bangla: 'বাংলা',
  bangladesh: 'বাংলাদেশ',
  dhaka: 'ঢাকা',
  school: 'স্কুল',
  bari: 'বাড়ি',
  ghor: 'ঘর',
  pani: 'পানি',
  bhat: 'ভাত',
  dal: 'ডাল',
  mach: 'মাছ',
  goru: 'গরু',
  manush: 'মানুষ',
};

/** Reverse map from Bengali character to Avro phonetic keystrokes (first keystroke for guidance) */
const BN_TO_AVRO_HINT: Record<string, string> = {
  'অ': 'o', 'আ': 'a', 'ই': 'i', 'ঈ': 'I', 'উ': 'u', 'ঊ': 'U', 'ঋ': 'rri', 'এ': 'e', 'ঐ': 'OI', 'ও': 'O', 'ঔ': 'OU',
  'া': 'a', 'ি': 'i', 'ী': 'I', 'ু': 'u', 'ূ': 'U', 'ৃ': 'rri', 'ে': 'e', 'ৈ': 'OI', 'ো': 'o', 'ৌ': 'OU',
  'ক': 'k', 'খ': 'kh', 'গ': 'g', 'ঘ': 'gh', 'ঙ': 'ng',
  'চ': 'ch', 'ছ': 'chh', 'জ': 'j', 'ঝ': 'jh', 'ঞ': 'Ng',
  'ট': 'T', 'ঠ': 'Th', 'ড': 'D', 'ঢ': 'Dh', 'ণ': 'N',
  'ত': 't', 'থ': 'th', 'দ': 'd', 'ধ': 'dh', 'ন': 'n',
  'প': 'p', 'ফ': 'ph', 'ব': 'b', 'ভ': 'bh', 'ম': 'm',
  'য': 'z', 'র': 'r', 'ল': 'l', 'শ': 'S', 'ষ': 'shh', 'স': 's', 'হ': 'h',
  'ড়': 'rr', 'ঢ়': 'rh', 'য়': 'y', 'ৎ': 't', 'ং': 'ng', 'ঃ': ':', 'ঁ': '^', '্': '`',
  '।': '.', ',': ',', '?': '?', '!': '!', ' ': ' ',
  '০': '0', '১': '1', '২': '2', '৩': '3', '৪': '4', '৫': '5', '৬': '6', '৭': '7', '৮': '8', '৯': '9',
};

function charToKeyCode(ch: string): { code: string; shift: boolean } | null {
  if (ch === ' ') return { code: 'Space', shift: false };
  if (ch === '.') return { code: 'Period', shift: false };
  if (ch === ',') return { code: 'Comma', shift: false };
  if (ch === '?') return { code: 'Slash', shift: true };
  if (ch === '!') return { code: 'Digit1', shift: true };
  if (ch === '`') return { code: 'Backquote', shift: false };
  if (ch >= '0' && ch <= '9') return { code: `Digit${ch}`, shift: false };
  if (ch >= 'a' && ch <= 'z') return { code: `Key${ch.toUpperCase()}`, shift: false };
  if (ch >= 'A' && ch <= 'Z') return { code: `Key${ch}`, shift: true };
  return null;
}

/**
 * Find the next physical key(s) to press in Avro mode for a target Bengali character.
 */
export function findAvroKeyForChar(char: string): { code: string; shift: boolean; hint: string; sequence: string[] } | null {
  const hint = BN_TO_AVRO_HINT[char];
  if (!hint) return null;
  const sequence: string[] = [];
  let firstMapped: { code: string; shift: boolean } | null = null;

  for (let i = 0; i < hint.length; i++) {
    const mapped = charToKeyCode(hint[i]);
    if (mapped) {
      if (i === 0) firstMapped = mapped;
      sequence.push(mapped.code);
    }
  }

  if (!firstMapped) return null;
  return { ...firstMapped, hint, sequence };
}

export default convertAvroToUnicode;

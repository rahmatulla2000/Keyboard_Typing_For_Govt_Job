/**
 * WPM Calculation Utility - Bangla Typing Platform
 *
 * WPM calculation for Bengali text:
 * - Standard: 1 word = 5 characters (CPM ÷ 5)
 * - Bengali characters include consonants, vowel signs (kars), and spaces
 * - Each Unicode code point in the user's typed output counts as 1 character
 *
 * This is the industry-standard method used by typing platforms
 * and is consistent regardless of language (Bengali or English).
 */

export interface TypingStats {
  wpm: number;
  cpm: number;
  rawWpm: number;
  accuracy: number;
  correct: number;
  incorrect: number;
  backspaces: number;
  timeSpent: number; // seconds
}

/**
 * Normalize Bengali Unicode:
 * Standard NFC decomposes ড় (U+09DC), ঢ় (U+09DD), য় (U+09DF) into base+nukta
 * because they are in Unicode Full_Composition_Exclusion. Re-compose them so
 * each maps 1-to-1 to its Bijoy/Avro key (P, Shift+P, Shift+W).
 */
export function normalizeBengali(text: string): string {
  return text
    .normalize('NFC')
    .replace(/\u09A1\u09BC/g, '\u09DC')
    .replace(/\u09A2\u09BC/g, '\u09DD')
    .replace(/\u09AF\u09BC/g, '\u09DF');
}

/**
 * Calculate typing statistics.
 *
 * @param typed - The characters the user has typed (Bengali Unicode output)
 * @param target - The target Bengali text
 * @param timeSpentSeconds - Time elapsed in seconds
 * @param backspaces - Number of backspace presses
 * @returns TypingStats object
 */
export function calculateStats(
  typed: string,
  target: string,
  timeSpentSeconds: number,
  backspaces: number
): TypingStats {
  if (timeSpentSeconds <= 0) {
    return { wpm: 0, cpm: 0, rawWpm: 0, accuracy: 0, correct: 0, incorrect: 0, backspaces, timeSpent: 0 };
  }

  // Count character-level correctness
  let correct = 0;
  let incorrect = 0;

  // Convert strings to arrays of normalized Bengali code points
  const typedChars = [...normalizeBengali(typed)];
  const targetChars = [...normalizeBengali(target)];

  for (let i = 0; i < typedChars.length; i++) {
    if (typedChars[i] === targetChars[i]) {
      correct++;
    } else {
      incorrect++;
    }
  }

  // If typed is shorter than target, remaining chars are "not attempted" (not counted as errors)
  // This matches the approach used by Monkeytype and Typing.com

  const totalTyped = typedChars.length;
  const minutes = timeSpentSeconds / 60;

  // CPM = all typed characters per minute (gross)
  const cpm = Math.round(totalTyped / minutes);

  // Raw WPM = gross CPM ÷ 5
  const rawWpm = Math.round(cpm / 5);

  // Net WPM = (correct chars / 5) / minutes
  const wpm = Math.round((correct / 5) / minutes);

  // Accuracy = correct / total typed × 100
  const accuracy = totalTyped > 0
    ? Math.round((correct / totalTyped) * 100 * 10) / 10
    : 0;

  return {
    wpm: Math.max(0, wpm),
    cpm: Math.max(0, cpm),
    rawWpm: Math.max(0, rawWpm),
    accuracy,
    correct,
    incorrect,
    backspaces,
    timeSpent: timeSpentSeconds,
  };
}

/**
 * Compare character-by-character for real-time highlighting.
 * Returns an array of { char, status } objects.
 */
export type CharStatus = 'correct' | 'incorrect' | 'pending' | 'current';

export interface CharResult {
  char: string;
  status: CharStatus;
}

/**
 * Split Bengali text into grapheme clusters (syllables like কা, কি, ক্ষ)
 * so partial keystrokes (like typing only ক for কি) stay in 'current' instead of turning green early.
 */
function splitGraphemes(text: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const seg = new Intl.Segmenter('bn', { granularity: 'grapheme' });
    return Array.from(seg.segment(text), s => s.segment);
  }
  return [...text];
}

export function compareTyped(
  typed: string,
  target: string,
  isComposingLastChar = false,
  isFinished = false
): CharResult[] {
  const typedChars = [...normalizeBengali(typed)];
  const targetGraphemes = splitGraphemes(normalizeBengali(target));
  const result: CharResult[] = [];

  let offset = 0;
  for (let gIdx = 0; gIdx < targetGraphemes.length; gIdx++) {
    const grapheme = targetGraphemes[gIdx];
    const gLen = [...grapheme].length;
    const gStart = offset;
    const gEnd = offset + gLen;
    offset = gEnd;

    if (typedChars.length >= gEnd) {
      // Entire grapheme has been typed
      const typedSlice = typedChars.slice(gStart, gEnd).join('');
      const isLastCompleted = gEnd === typedChars.length;
      if (!isFinished && isLastCompleted && isComposingLastChar && typedSlice !== grapheme) {
        result.push({ char: grapheme, status: 'current' });
      } else {
        result.push({
          char: grapheme,
          status: typedSlice === grapheme ? 'correct' : 'incorrect',
        });
      }
    } else if (typedChars.length > gStart) {
      // Partially inside this grapheme (e.g. typed ক for কি):
      // If the typed prefix matches target prefix, keep it 'current' (blue), otherwise 'incorrect' (red)
      const typedPrefix = typedChars.slice(gStart).join('');
      const targetPrefix = [...grapheme].slice(0, typedChars.length - gStart).join('');
      result.push({
        char: grapheme,
        status: !isFinished && typedPrefix === targetPrefix ? 'current' : 'incorrect',
      });
    } else if (!isFinished && typedChars.length === gStart) {
      result.push({
        char: grapheme,
        status: isComposingLastChar ? 'pending' : 'current',
      });
    } else {
      result.push({ char: grapheme, status: 'pending' });
    }
  }

  return result;
}

/**
 * Format seconds into MM:SS display string
 */
export function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

/**
 * Calculate XP earned from a typing session
 */
export function calculateXP(wpm: number, accuracy: number, duration: number): number {
  const baseXP = 10;
  const wpmBonus = Math.floor(wpm / 10) * 5;
  const accuracyBonus = accuracy >= 95 ? 20 : accuracy >= 85 ? 10 : 0;
  const durationBonus = Math.floor(duration / 60) * 2;
  return baseXP + wpmBonus + accuracyBonus + durationBonus;
}

/**
 * Determine typing level from WPM
 */
export function getTypingLevel(wpm: number): { level: string; labelBn: string; color: string } {
  if (wpm < 10) return { level: 'Beginner', labelBn: 'নতুন শিক্ষার্থী', color: '#94a3b8' };
  if (wpm < 20) return { level: 'Novice', labelBn: 'প্রাথমিক', color: '#60a5fa' };
  if (wpm < 35) return { level: 'Intermediate', labelBn: 'মধ্যবর্তী', color: '#34d399' };
  if (wpm < 50) return { level: 'Advanced', labelBn: 'উন্নত', color: '#f59e0b' };
  if (wpm < 70) return { level: 'Expert', labelBn: 'বিশেষজ্ঞ', color: '#f97316' };
  return { level: 'Master', labelBn: 'মাস্টার', color: '#a855f7' };
}

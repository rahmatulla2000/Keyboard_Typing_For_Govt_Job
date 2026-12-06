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

  // Convert strings to arrays of Unicode code points (handles multi-byte Bengali chars correctly)
  const typedChars = [...typed];
  const targetChars = [...target];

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

export function compareTyped(
  typed: string,
  target: string,
  isComposingLastChar = false
): CharResult[] {
  const typedChars = [...typed];
  const targetChars = [...target];
  const result: CharResult[] = [];

  for (let i = 0; i < targetChars.length; i++) {
    if (i < typedChars.length) {
      const isLastTyped = i === typedChars.length - 1;
      if (isLastTyped && isComposingLastChar && typedChars[i] !== targetChars[i]) {
        result.push({ char: targetChars[i], status: 'current' });
      } else {
        result.push({
          char: targetChars[i],
          status: typedChars[i] === targetChars[i] ? 'correct' : 'incorrect',
        });
      }
    } else if (i === typedChars.length) {
      result.push({ char: targetChars[i], status: isComposingLastChar ? 'pending' : 'current' });
    } else {
      result.push({ char: targetChars[i], status: 'pending' });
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

export interface KeyStat {
  attempts: number;
  misses: number;
  missedChars?: Record<string, number>;
}

const STORAGE_KEY_PREFIX = 'bt_problem_keys_v1_';

function storageKeyForTrack(track: 'BN' | 'EN'): string {
  return `${STORAGE_KEY_PREFIX}${track.toLowerCase()}`;
}

export function getProblemKeysMap(track: 'BN' | 'EN' = 'BN'): Record<string, KeyStat> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(storageKeyForTrack(track));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function recordKeyAttempt(
  code: string,
  isCorrect: boolean,
  track: 'BN' | 'EN' = 'BN',
  expectedChar?: string
): void {
  if (typeof window === 'undefined' || !code) return;
  if (!code.startsWith('Key') && !code.startsWith('Digit') && !['Semicolon', 'Quote', 'Comma', 'Period', 'Slash', 'Minus', 'Equal', 'BracketLeft', 'BracketRight'].includes(code)) {
    return;
  }
  try {
    const map = getProblemKeysMap(track);
    const cur = map[code] ?? { attempts: 0, misses: 0 };
    const missedChars = { ...(cur.missedChars ?? {}) };
    if (!isCorrect && expectedChar && expectedChar.trim()) {
      missedChars[expectedChar] = (missedChars[expectedChar] ?? 0) + 1;
    }
    map[code] = {
      attempts: cur.attempts + 1,
      misses: cur.misses + (isCorrect ? 0 : 1),
      missedChars,
    };
    localStorage.setItem(storageKeyForTrack(track), JSON.stringify(map));
  } catch {
    // ignore storage errors
  }
}

export function getTopMissedChar(stat: KeyStat): string | null {
  if (!stat.missedChars) return null;
  let bestChar: string | null = null;
  let bestCount = 0;
  for (const [ch, cnt] of Object.entries(stat.missedChars)) {
    if (cnt > bestCount) {
      bestCount = cnt;
      bestChar = ch;
    }
  }
  return bestChar;
}

export function resetProblemKeys(track: 'BN' | 'EN' = 'BN'): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(storageKeyForTrack(track));
  } catch {
    // ignore
  }
}

export interface BanglaCharStat {
  attempts: number;
  misses: number;
  keyHint?: string;
}

const BANGLA_CHAR_STORAGE_KEY = 'bt_bangla_char_stats_v1';

export function getBanglaCharStatsMap(): Record<string, BanglaCharStat> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = localStorage.getItem(BANGLA_CHAR_STORAGE_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function recordBanglaCharAttempt(
  char: string,
  isCorrect: boolean,
  keyHint?: string
): void {
  if (typeof window === 'undefined' || !char || !char.trim()) return;
  try {
    const map = getBanglaCharStatsMap();
    const cur = map[char] ?? { attempts: 0, misses: 0 };
    map[char] = {
      attempts: cur.attempts + 1,
      misses: cur.misses + (isCorrect ? 0 : 1),
      keyHint: keyHint ?? cur.keyHint,
    };
    localStorage.setItem(BANGLA_CHAR_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function resetBanglaCharStats(): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(BANGLA_CHAR_STORAGE_KEY);
  } catch {
    // ignore
  }
}

export function getKeyDisplayLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const map: Record<string, string> = {
    Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
    Minus: '-', Equal: '=', BracketLeft: '[', BracketRight: ']',
  };
  return map[code] ?? code;
}

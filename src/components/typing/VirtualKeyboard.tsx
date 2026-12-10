'use client';
/**
 * Virtual Keyboard Component (Typing.com-inspired Bangla Guidance)
 * - Displays physical QWERTY key + Bangla Bijoy/Avro mapping
 * - Brightly highlights the NEXT key (and Shift key if needed)
 * - Shows which finger to use in Bengali & English
 * - Flashes the currently pressed key
 */
import {
  BIJOY_LAYOUT,
  KEYBOARD_ROWS,
  KEY_FINGER_MAP,
  FINGER_COLORS,
  FINGER_LABELS_BN,
  type Finger,
} from '@/lib/typing/bijoy-engine';
import { clsx } from 'clsx';
import { useEffect, useState } from 'react';
import BijoyGuide from './BijoyGuide';
import { BookOpen } from 'lucide-react';

interface VirtualKeyboardProps {
  mode: 'AVRO' | 'BIJOY' | 'ENGLISH';
  pressedKey?: string;
  nextKey?: string;
  upcomingKeys?: string[];
  nextShift?: boolean;
  nextChar?: string;
  hint?: string;
  showFingers?: boolean;
  showShift?: boolean;
  onKeyClick?: (code: string, shift: boolean) => void;
}

const KEY_WIDTH: Record<string, number> = {
  Backspace: 2,
  Tab: 1.5,
  CapsLock: 1.75,
  Enter: 2,
  ShiftLeft: 2.5,
  ShiftRight: 2.5,
  Space: 7,
  ControlLeft: 1.5,
  AltLeft: 1.5,
};

const SPECIAL_KEYS: Record<string, { label: string }> = {
  Backspace: { label: 'âŒ« Back' },
  Tab: { label: 'Tab â‡¥' },
  CapsLock: { label: 'Caps' },
  Enter: { label: 'Enter â†µ' },
  ShiftLeft: { label: 'â‡§ Shift' },
  ShiftRight: { label: 'Shift â‡§' },
  Space: { label: 'Space (à¦¸à§à¦ªà§‡à¦¸)' },
  ControlLeft: { label: 'Ctrl' },
  AltLeft: { label: 'Alt' },
};

const AVRO_KEY_LABELS: Record<string, { main: string; shift?: string }> = {
  KeyQ: { main: 'à¦•' }, KeyW: { main: 'à¦“' }, KeyE: { main: 'à¦', shift: 'à§‡' },
  KeyR: { main: 'à¦°', shift: 'à¦¡à¦¼' }, KeyT: { main: 'à¦¤', shift: 'à¦Ÿ' }, KeyY: { main: 'à¦¯à¦¼' },
  KeyU: { main: 'à¦‰', shift: 'à¦Š' }, KeyI: { main: 'à¦‡', shift: 'à¦ˆ' }, KeyO: { main: 'à¦“', shift: 'à§‹' },
  KeyP: { main: 'à¦ª' },
  KeyA: { main: 'à¦†', shift: 'à¦¾' }, KeyS: { main: 'à¦¸', shift: 'à¦¶' }, KeyD: { main: 'à¦¦', shift: 'à¦¡' },
  KeyF: { main: 'à¦«' }, KeyG: { main: 'à¦—' }, KeyH: { main: 'à¦¹' },
  KeyJ: { main: 'à¦œ' }, KeyK: { main: 'à¦•' }, KeyL: { main: 'à¦²' },
  KeyZ: { main: 'à¦¯' }, KeyX: { main: 'à¦•à§à¦¸' }, KeyC: { main: 'à¦š' },
  KeyV: { main: 'à¦­' }, KeyB: { main: 'à¦¬' }, KeyN: { main: 'à¦¨', shift: 'à¦£' },
  KeyM: { main: 'à¦®' },
  Period: { main: 'à¥¤' }, Comma: { main: ',' }, Slash: { main: '/', shift: '?' },
};

function getEnglishLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const map: Record<string, string> = {
    Backquote: '`', Minus: '-', Equal: '=',
    BracketLeft: '[', BracketRight: ']', Backslash: '\\',
    Semicolon: ';', Quote: "'", Comma: ',', Period: '.', Slash: '/',
  };
  return map[code] ?? '';
}

export default function VirtualKeyboard({
  mode,
  pressedKey,
  nextKey,
  upcomingKeys = [],
  nextShift = false,
  nextChar,
  hint,
  showFingers = true,
  showShift = false,
  onKeyClick,
}: VirtualKeyboardProps) {
  const [manualShift, setManualShift] = useState(showShift);
  const [capsLock, setCapsLock] = useState(false);
  const [showGuide, setShowGuide] = useState(false);
  const shiftActive = manualShift || nextShift;

  // Sync physical CapsLock state when user presses keys on their physical keyboard
  useEffect(() => {
    const onWinKey = (e: KeyboardEvent) => {
      if (typeof e.getModifierState === 'function') {
        setCapsLock(e.getModifierState('CapsLock'));
      }
    };
    window.addEventListener('keydown', onWinKey);
    window.addEventListener('keyup', onWinKey);
    return () => {
      window.removeEventListener('keydown', onWinKey);
      window.removeEventListener('keyup', onWinKey);
    };
  }, []);

  const nextFinger = nextKey ? (KEY_FINGER_MAP[nextKey] as Finger | undefined) : undefined;
  const nextEngLabel = nextKey ? (nextKey === 'Space' ? 'Space' : getEnglishLabel(nextKey)) : '';

  const getKeyStyle = (code: string): React.CSSProperties => {
    if (!showFingers) return {};
    const finger = KEY_FINGER_MAP[code] as Finger | undefined;
    if (!finger) return {};
    return {
      borderBottomColor: FINGER_COLORS[finger],
      borderBottomWidth: 3,
    };
  };

  const renderKey = (code: string) => {
    const isPressed = pressedKey === code;
    const isNextShiftKey = nextShift && (code === 'ShiftLeft' || code === 'ShiftRight');
    const isPrimaryNext = nextKey === code;
    const isUpcoming = !isPrimaryNext && upcomingKeys.includes(code);
    const isNext = isPrimaryNext || isNextShiftKey;
    const isSpecial = code in SPECIAL_KEYS;
    const widthMultiplier = KEY_WIDTH[code] ?? 1;

    const bijoyData = BIJOY_LAYOUT[code];
    const avroData = AVRO_KEY_LABELS[code];
    const engLabel = getEnglishLabel(code);

    let mainLabel = '';
    let subLabel = '';

    const isLetter = code.startsWith('Key');
    const engUpper = isLetter ? (capsLock !== shiftActive) : shiftActive;

    if (isSpecial) {
      mainLabel = code === 'CapsLock' ? (capsLock ? 'Caps â—' : 'Caps') : SPECIAL_KEYS[code].label;
    } else if (mode === 'ENGLISH') {
      mainLabel = engUpper ? engLabel.toUpperCase() : engLabel.toLowerCase();
      subLabel = '';
    } else if (mode === 'BIJOY' && bijoyData) {
      mainLabel = shiftActive ? bijoyData.shifted : bijoyData.normal;
      subLabel = shiftActive ? bijoyData.normal : bijoyData.shifted;
    } else if (mode === 'AVRO') {
      mainLabel = avroData ? (shiftActive && avroData.shift ? avroData.shift : avroData.main) : engLabel;
      subLabel = avroData?.shift ?? '';
    } else {
      mainLabel = engLabel;
    }

    return (
      <button
        type="button"
        key={code}
        style={{
          minWidth: `${widthMultiplier * 3.1}rem`,
          flex: code === 'Space' ? '1' : undefined,
          ...getKeyStyle(code),
        }}
        onClick={() => {
          if (code === 'ShiftLeft' || code === 'ShiftRight') {
            setManualShift(s => !s);
          } else if (code === 'CapsLock') {
            setCapsLock(c => !c);
          } else {
            const effectiveShift = mode === 'ENGLISH' && isLetter ? engUpper : shiftActive;
            onKeyClick?.(code, effectiveShift);
            if (manualShift) setManualShift(false);
          }
        }}
        className={clsx(
          'h-12 m-0.5 rounded-lg border text-sm font-medium relative overflow-hidden flex items-center justify-center select-none transition-all duration-100 cursor-pointer',
          code === 'CapsLock' && capsLock && !isPressed && '!bg-emerald-600 !text-white !border-emerald-700 ring-2 ring-emerald-300 z-10',
          (code === 'ShiftLeft' || code === 'ShiftRight') && manualShift && !isPressed && '!bg-amber-500 !text-white !border-amber-600 z-10',
          isPressed && '!bg-emerald-500 !text-white !border-emerald-600 scale-95 shadow-inner z-20',
          isPrimaryNext && !isPressed && '!bg-blue-600 !text-white !border-blue-700 ring-4 ring-amber-400 animate-pulse scale-105 z-20 shadow-xl',
          isNextShiftKey && !isPressed && '!bg-amber-500 !text-white !border-amber-600 ring-4 ring-amber-300 animate-pulse z-20 shadow-lg',
          isUpcoming && !isPressed && !isNext && '!bg-amber-100 dark:!bg-amber-900/60 !border-amber-400 !text-amber-900 dark:!text-amber-100 ring-2 ring-amber-300 z-10',
          !isPressed && !isNext && !isUpcoming && 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-700 shadow-sm'
        )}
      >
        {/* Top-left secondary/shift Bangla character */}
        {!isSpecial && subLabel && (
          <span className={clsx('absolute top-0.5 left-1.5 text-[10px] font-bangla', isNext ? 'text-sky-100' : 'text-gray-400')}>
            {subLabel}
          </span>
        )}

        {/* Top-right English physical key hint */}
        {!isSpecial && engLabel && mode !== 'ENGLISH' && (
          <span className={clsx('absolute top-0.5 right-1.5 text-[10px] font-mono', isNext ? 'text-sky-100 font-bold' : 'text-gray-400')}>
            {engLabel}
          </span>
        )}

        {/* Prominent main character */}
        <span className={clsx(
          isSpecial ? 'text-[11px] font-mono' : mode === 'ENGLISH' ? 'text-base font-mono font-bold' : 'text-base font-bangla font-semibold mt-1'
        )}>
          {mainLabel || <span className="opacity-30">Â·</span>}
        </span>
      </button>
    );
  };

  const rows = [
    [...KEYBOARD_ROWS[0], 'Backspace'],
    ['Tab', ...KEYBOARD_ROWS[1]],
    ['CapsLock', ...KEYBOARD_ROWS[2], 'Enter'],
    ['ShiftLeft', ...KEYBOARD_ROWS[3], 'ShiftRight'],
    ['ControlLeft', 'AltLeft', 'Space'],
  ];

  return (
    <div className="bg-gray-100 dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 shadow-lg space-y-3">
      {/* Top guidance bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className={clsx(
            'text-xs font-semibold px-3 py-1 rounded-full',
            mode === 'ENGLISH'
              ? 'bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300'
              : mode === 'AVRO'
                ? 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-400'
                : 'bg-purple-100 dark:bg-purple-900/40 text-purple-700 dark:text-purple-400'
          )}>
            {mode === 'ENGLISH' ? 'English QWERTY' : mode === 'AVRO' ? 'Avro à¦«à§‹à¦¨à§‡à¦Ÿà¦¿à¦• à¦•à§€à¦¬à§‹à¦°à§à¦¡' : 'à¦¬à¦¿à¦œà¦¯à¦¼ à¦•à§€à¦¬à§‹à¦°à§à¦¡ à¦²à§‡à¦†à¦‰à¦Ÿ'}
          </span>

          {nextKey && (
            <div className="flex items-center gap-2 bg-sky-50 dark:bg-sky-900/30 border border-sky-200 dark:border-sky-700 px-3 py-1 rounded-full text-xs">
              <span className="text-gray-600 dark:text-gray-300 font-bangla">{mode === 'ENGLISH' ? 'Press:' : 'à¦šà¦¾à¦ªà§à¦¨:'}</span>
              {nextShift && (
                <span className="px-1.5 py-0.5 bg-amber-500 text-white rounded font-mono font-bold">Shift +</span>
              )}
              <span className="px-2 py-0.5 bg-sky-500 text-white rounded font-mono font-bold">
                {nextEngLabel}
              </span>
              {nextChar && (
                <span className="font-bangla font-bold text-sky-700 dark:text-sky-300">
                  (&ldquo;{nextChar === ' ' ? (mode === 'ENGLISH' ? 'Space' : 'à¦¸à§à¦ªà§‡à¦¸') : nextChar}&rdquo;{hint && hint !== nextEngLabel.toLowerCase() ? ` Â· ${hint}` : ''})
                </span>
              )}
              {nextFinger && (
                <span className="hidden sm:inline-flex items-center gap-1 text-gray-500 dark:text-gray-400 font-bangla">
                  Â· <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ background: FINGER_COLORS[nextFinger] }} />
                  {mode === 'ENGLISH'
                    ? (FINGER_LABELS_BN[nextFinger].match(/\(([^)]+)\)/)?.[1] ?? FINGER_LABELS_BN[nextFinger])
                    : FINGER_LABELS_BN[nextFinger]}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-2">
          {mode === 'BIJOY' && (
            <button
              type="button"
              onClick={() => setShowGuide(g => !g)}
              className={clsx(
                'text-xs px-3 py-1 rounded-full border transition-colors flex items-center gap-1 font-bangla',
                showGuide
                  ? 'border-purple-500 bg-purple-600 text-white font-semibold'
                  : 'border-purple-300 dark:border-purple-700 bg-purple-50 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 hover:bg-purple-100'
              )}
            >
              <BookOpen size={13} /> à¦¬à¦¿à¦œà¦¯à¦¼ à¦¨à¦¿à¦°à§à¦¦à§‡à¦¶à¦¿à¦•à¦¾
            </button>
          )}
          <button
            type="button"
            onClick={() => setManualShift(s => !s)}
            className={clsx(
              'text-xs px-3 py-1 rounded-full border transition-colors',
              shiftActive
                ? 'border-amber-400 bg-amber-50 dark:bg-amber-900/30 text-amber-700 font-semibold'
                : 'border-gray-300 dark:border-gray-600 text-gray-500 hover:border-gray-400'
            )}
          >
            Shift {shiftActive ? 'â†‘ ON' : 'OFF'}
          </button>
        </div>
      </div>

      {showGuide && mode === 'BIJOY' && (
        <div className="pt-1">
          <BijoyGuide compact />
        </div>
      )}

      {/* Keyboard rows */}
      <div className="space-y-1 overflow-x-auto pb-1">
        {rows.map((row, ri) => (
          <div key={ri} className="flex items-center justify-center min-w-[680px]">
            {row.map(code => renderKey(code))}
          </div>
        ))}
      </div>

      {/* Finger legend + key color legend */}
      {showFingers && (
        <div className="pt-1 space-y-1.5">
          <div className="flex flex-wrap gap-3 justify-center text-[11px] font-bangla text-gray-600 dark:text-gray-400">
            <span className="inline-flex items-center gap-1"><span className="w-3 h-3 rounded bg-blue-600 inline-block" /> {mode === 'ENGLISH' ? 'Next Key' : 'à¦à¦–à¦¨ à¦šà¦¾à¦ªà§à¦¨ (Next Key)'}</span>
            <span className="inline-flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-500 inline-block" /> {mode === 'ENGLISH' ? 'Hold Shift' : 'Shift à¦§à¦°à§‡ à¦°à¦¾à¦–à§à¦¨'}</span>
            <span className="inline-flex items-center gap-1"><span className="w-3 h-3 rounded bg-amber-200 border border-amber-400 inline-block" /> {mode === 'ENGLISH' ? 'Upcoming Key' : 'à¦ªà¦°à¦¬à¦°à§à¦¤à§€ à¦•à§€'}</span>
            <span className="inline-flex items-center gap-1"><span className="w-3 h-3 rounded bg-emerald-500 inline-block" /> {mode === 'ENGLISH' ? 'Pressed' : 'à¦šà¦¾à¦ªà¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡'}</span>
          </div>
          <div className="flex flex-wrap gap-3 justify-center">
            {(['left-pinky', 'left-ring', 'left-middle', 'left-index', 'left-thumb', 'right-index', 'right-middle', 'right-ring', 'right-pinky'] as Finger[]).map(finger => {
              const active = nextFinger === finger;
              return (
                <div
                  key={finger}
                  className={clsx(
                    'flex items-center gap-1.5 text-xs px-2 py-0.5 rounded-full transition-all font-bangla',
                    active
                      ? 'bg-sky-100 dark:bg-sky-900/40 text-sky-800 dark:text-sky-200 font-bold ring-1 ring-sky-400'
                      : 'text-gray-500'
                  )}
                >
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: FINGER_COLORS[finger] }} />
                  <span>
                    {mode === 'ENGLISH'
                      ? (FINGER_LABELS_BN[finger].match(/\(([^)]+)\)/)?.[1] ?? FINGER_LABELS_BN[finger])
                      : FINGER_LABELS_BN[finger].split(' (')[0]}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

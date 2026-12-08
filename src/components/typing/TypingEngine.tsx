'use client';
/**
 * TypingEngine Component
 * - Real-time character comparison & highlighted current character
 * - Live WPM / CPM / accuracy calculation
 * - Emits nextKey, nextShift, nextChar, hint, pressedKey for VirtualKeyboard guidance
 */
import React, { useEffect, useRef, useState, useCallback } from 'react';
import { calculateStats, compareTyped, formatTime, normalizeBengali, type TypingStats } from '@/lib/typing-utils';
import { convertAvroToUnicode, findAvroKeyForChar } from '@/lib/avro-engine';
import { getBijoyChar, findBijoyKeyForChar, composeBijoyInput } from '@/lib/bijoy-engine';
import { clsx } from 'clsx';

export interface KeyGuidanceState {
  nextKey?: string;
  upcomingKeys?: string[];
  nextShift?: boolean;
  pressedKey?: string;
  nextChar?: string;
  hint?: string;
}

export interface VirtualKeyInput {
  code: string;
  shift: boolean;
  seq: number;
}

interface TypingEngineProps {
  targetText: string;
  mode: 'AVRO' | 'BIJOY';
  duration?: number;
  onComplete?: (stats: TypingStats, typed: string) => void;
  onProgress?: (stats: TypingStats) => void;
  onKeyStateChange?: (state: KeyGuidanceState) => void;
  virtualKeyInput?: VirtualKeyInput | null;
  autoStart?: boolean;
  showTimer?: boolean;
  disabled?: boolean;
}

export default function TypingEngine({
  targetText,
  mode,
  duration = 0,
  onComplete,
  onProgress,
  onKeyStateChange,
  virtualKeyInput,
  autoStart = true,
  showTimer = true,
  disabled = false,
}: TypingEngineProps) {
  const normalizedTarget = normalizeBengali(targetText);
  const [typedText, setTypedText] = useState('');
  const [avroBuffer, setAvroBuffer] = useState('');
  const [started, setStarted] = useState(!autoStart);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(duration);
  const [timeSpent, setTimeSpent] = useState(0);
  const [backspaces, setBackspaces] = useState(0);
  const [pressedKey, setPressedKey] = useState<string | undefined>();
  const [stats, setStats] = useState<TypingStats>({
    wpm: 0, cpm: 0, rawWpm: 0, accuracy: 0, correct: 0, incorrect: 0, backspaces: 0, timeSpent: 0,
  });

  const inputRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    inputRef.current?.focus();
  }, []);

  // Emit next-key guidance whenever typedText, mode, or pressedKey changes
  useEffect(() => {
    if (!onKeyStateChange) return;
    if (finished) {
      onKeyStateChange({ pressedKey });
      return;
    }

    const typedChars = [...normalizeBengali(typedText)];
    const targetChars = [...normalizedTarget];
    const nextChar = targetChars[typedChars.length];
    const lookaheadChar = targetChars[typedChars.length + 1];

    if (!nextChar) {
      onKeyStateChange({ pressedKey });
      return;
    }

    if (mode === 'BIJOY') {
      const prevChar = typedChars[typedChars.length - 1];
      // If user just typed '্' (G) or 'ে' (C) to compose a standalone vowel or 'ো', keep guiding on the same target char
      const targetAtPrev = targetChars[typedChars.length - 1];
      const isComposingLink = prevChar === '্' && targetAtPrev && ['আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ঔ'].includes(targetAtPrev);
      const isComposingOkar = prevChar === 'ে' && targetAtPrev === 'ো';
      const activeTargetChar = (isComposingLink || isComposingOkar) ? targetAtPrev : nextChar;
      const found = findBijoyKeyForChar(activeTargetChar, prevChar);
      const next2 = lookaheadChar ? findBijoyKeyForChar(lookaheadChar) : null;
      const upcoming = [
        ...(found?.sequence?.slice(1) ?? []),
        ...(next2?.code ? [next2.code] : []),
      ];
      onKeyStateChange({
        nextKey: found?.code,
        upcomingKeys: upcoming,
        nextShift: found?.shift ?? false,
        nextChar: activeTargetChar,
        pressedKey,
      });
    } else {
      const found = findAvroKeyForChar(nextChar);
      const next2 = lookaheadChar ? findAvroKeyForChar(lookaheadChar) : null;
      const upcoming = [
        ...(found?.sequence.slice(1) ?? []),
        ...(next2?.code ? [next2.code] : []),
      ];
      onKeyStateChange({
        nextKey: found?.code,
        upcomingKeys: upcoming,
        nextShift: found?.shift ?? false,
        nextChar,
        hint: found?.hint,
        pressedKey,
      });
    }
  }, [typedText, targetText, mode, finished, pressedKey, onKeyStateChange]);

  // Timer
  useEffect(() => {
    if (!started || finished) return;
    startTimeRef.current = Date.now() - timeSpent * 1000;

    timerRef.current = setInterval(() => {
      const elapsed = Math.floor((Date.now() - startTimeRef.current) / 1000);
      setTimeSpent(elapsed);

      if (duration > 0) {
        const left = Math.max(0, duration - elapsed);
        setTimeLeft(left);
        if (left <= 0) {
          handleFinish(typedText, elapsed);
        }
      }
    }, 500);

    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, [started, finished, duration]);

  // Live stats update
  useEffect(() => {
    if (!started || timeSpent === 0) return;
    const live = calculateStats(typedText, targetText, timeSpent, backspaces);
    setStats(live);
    onProgress?.(live);
  }, [typedText, timeSpent]);

  const handleFinish = useCallback((finalTyped: string, elapsed: number) => {
    if (finished) return;
    setFinished(true);
    if (timerRef.current) clearInterval(timerRef.current);
    const finalStats = calculateStats(finalTyped, targetText, Math.max(elapsed, 1), backspaces);
    setStats(finalStats);
    onComplete?.(finalStats, finalTyped);
  }, [finished, targetText, backspaces, onComplete]);

  const typedCharsArr = [...normalizeBengali(typedText)];
  const targetCharsArr = [...normalizedTarget];
  const lastTypedChar = typedCharsArr[typedCharsArr.length - 1];
  const targetAtLastTyped = typedCharsArr.length > 0 ? targetCharsArr[typedCharsArr.length - 1] : undefined;

  const isComposingBijoy =
    !finished &&
    mode === 'BIJOY' &&
    ((lastTypedChar === '্' && !!targetAtLastTyped && ['আ', 'ই', 'ঈ', 'উ', 'ঊ', 'ঋ', 'এ', 'ঐ', 'ঔ'].includes(targetAtLastTyped)) ||
      (lastTypedChar === 'ে' && targetAtLastTyped === 'ো'));

  // Complete only after full length is typed and not mid-composition (e.g. 'g' before 'f')
  useEffect(() => {
    if (finished || !started) return;
    if (typedCharsArr.length >= targetCharsArr.length && !isComposingBijoy) {
      handleFinish(typedText, timeSpent);
    }
  }, [typedText, targetText, finished, started, isComposingBijoy, timeSpent, typedCharsArr.length, targetCharsArr.length, handleFinish]);

  const processInput = useCallback((code: string, keyChar: string, shiftKey: boolean) => {
    if (disabled || finished) return;

    setPressedKey(code);
    setTimeout(() => setPressedKey(undefined), 150);

    if (autoStart && !started) {
      setStarted(true);
    }

    if (code === 'Backspace' || keyChar === 'Backspace') {
      setBackspaces(b => b + 1);
      if (mode === 'AVRO') {
        setAvroBuffer(prev => {
          const newBuf = prev.slice(0, -1);
          const newBn = convertAvroToUnicode(newBuf);
          setTypedText(newBn);
          return newBuf;
        });
      } else {
        setTypedText(prev => {
          const chars = [...prev];
          chars.pop();
          return chars.join('');
        });
      }
      return;
    }

    if (mode === 'AVRO') {
      setAvroBuffer(prev => {
        const newBuf = prev + keyChar;
        const newBn = convertAvroToUnicode(newBuf);
        setTypedText(newBn);
        return newBuf;
      });
    } else {
      const bn = getBijoyChar(code, shiftKey);
      if (bn) {
        setTypedText(prev => composeBijoyInput(prev, bn));
      }
    }
  }, [disabled, finished, mode, started, autoStart]);

  // Handle virtual keyboard clicks
  useEffect(() => {
    if (!virtualKeyInput) return;
    const { code, shift } = virtualKeyInput;
    let keyChar = '';
    if (code === 'Backspace') keyChar = 'Backspace';
    else if (code === 'Space') keyChar = ' ';
    else if (code === 'Period') keyChar = '.';
    else if (code === 'Comma') keyChar = ',';
    else if (code === 'Slash') keyChar = shift ? '?' : '/';
    else if (code.startsWith('Key')) {
      const letter = code.slice(3);
      keyChar = shift ? letter.toUpperCase() : letter.toLowerCase();
    } else if (code.startsWith('Digit')) {
      keyChar = shift && code === 'Digit1' ? '!' : code.slice(5);
    }
    if (keyChar || mode === 'BIJOY') {
      processInput(code, keyChar, shift);
    }
    inputRef.current?.focus();
  }, [virtualKeyInput]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (disabled || finished) return;
    e.preventDefault();

    if (e.key !== 'Backspace' && e.key.length > 1 && !['Enter', 'Space'].includes(e.key)) return;
    if (e.ctrlKey || e.altKey || e.metaKey) return;

    const keyChar = e.key === 'Enter' ? '\n' : e.key;
    processInput(e.code, keyChar, e.shiftKey);
  }, [disabled, finished, processInput]);

  const charResults = compareTyped(typedText, normalizedTarget, isComposingBijoy, finished);

  return (
    <div className="select-none">
      {showTimer && (
        <div className="flex items-center justify-between mb-4 px-2">
          <div className="flex items-center gap-6 text-sm">
            <div className="text-center">
              <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 latin">{stats.wpm}</div>
              <div className="text-xs text-gray-400 font-bangla">WPM</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600 dark:text-green-400 latin">{stats.accuracy}%</div>
              <div className="text-xs text-gray-400 font-bangla">নির্ভুলতা</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-gray-700 dark:text-gray-300 latin">
                {[...typedText].length}/{[...targetText].length}
              </div>
              <div className="text-xs text-gray-400 font-bangla">অক্ষর</div>
            </div>
          </div>

          {duration > 0 ? (
            <div className={clsx(
              'text-3xl font-bold font-mono latin',
              timeLeft <= 10 ? 'text-red-500' : 'text-gray-700 dark:text-gray-300'
            )}>
              {formatTime(timeLeft)}
            </div>
          ) : (
            <div className="text-xl font-mono text-gray-500 dark:text-gray-400 latin">
              {formatTime(timeSpent)}
            </div>
          )}
        </div>
      )}

      {/* Target Text Display */}
      <div
        ref={inputRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        className={clsx(
          'relative bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 border-2 outline-none cursor-text',
          'text-2xl leading-loose font-bangla',
          finished ? 'border-green-400 dark:border-green-600' :
          started ? 'border-indigo-400 dark:border-indigo-600' :
          'border-gray-200 dark:border-gray-700 hover:border-indigo-300',
          'transition-colors duration-200'
        )}
        aria-label="টাইপিং এলাকা - এখানে ক্লিক করে টাইপ করুন"
      >
        {!started && !finished && (
          <div className="mb-3 inline-flex items-center gap-2 bg-gray-800 text-white text-xs px-3 py-1.5 rounded-lg font-bangla shadow">
            ⌨️ এখানে ক্লিক করে টাইপ শুরু করুন ({mode === 'AVRO' ? 'Avro' : 'বিজয়'})
          </div>
        )}

        <div className="break-words leading-[2.4] tracking-wide">
          {charResults.map((cr, i) => {
            const isSpace = cr.char === ' ';
            if (isSpace) {
              return (
                <span
                  key={i}
                  className={clsx(
                    'inline-flex items-center justify-center min-w-[1rem] mx-0.5 rounded-md font-mono text-sm align-middle transition-colors',
                    cr.status === 'correct' && 'text-emerald-500/70',
                    cr.status === 'incorrect' && 'bg-red-100 dark:bg-red-900/40 text-red-600 dark:text-red-400 px-1',
                    cr.status === 'current' && 'bg-sky-500 text-white px-1.5 py-0.5 shadow-sm font-bold',
                    cr.status === 'pending' && 'text-gray-300 dark:text-gray-600',
                  )}
                  aria-label="space"
                >
                  {cr.status === 'current' || cr.status === 'incorrect' ? '␣' : '·'}
                </span>
              );
            }
            return (
              <span
                key={i}
                className={clsx(
                  cr.status === 'correct' && 'char-correct',
                  cr.status === 'incorrect' && 'char-incorrect',
                  cr.status === 'current' && 'bg-sky-500 text-white px-0.5 rounded shadow-sm',
                  cr.status === 'pending' && 'char-pending',
                )}
              >
                {cr.char}
              </span>
            );
          })}
        </div>

        {mode === 'AVRO' && avroBuffer && (
          <div className="mt-3 pt-3 border-t border-gray-200 dark:border-gray-700 text-sm text-gray-400 font-mono">
            Input: <span className="text-indigo-500">{avroBuffer}</span>
          </div>
        )}
      </div>

      <div className="flex items-center justify-between mt-3 px-1 text-xs text-gray-400">
        <span className="font-bangla">
          {mode === 'AVRO' ? '📝 Avro ফোনেটিক মোড' : '⌨️ বিজয় কীবোর্ড মোড'}
        </span>
        <span>Backspace: {backspaces}</span>
      </div>

      {finished && (
        <div className="mt-4 p-4 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-xl">
          <div className="flex items-center gap-2 text-green-700 dark:text-green-400 font-semibold font-bangla mb-2">
            ✓ সম্পন্ন হয়েছে!
          </div>
          <div className="grid grid-cols-4 gap-3 text-center">
            {[
              { label: 'WPM', value: stats.wpm },
              { label: 'নির্ভুলতা', value: `${stats.accuracy}%` },
              { label: 'সঠিক', value: stats.correct },
              { label: 'ভুল', value: stats.incorrect },
            ].map(s => (
              <div key={s.label} className="bg-white dark:bg-gray-800 rounded-lg p-2">
                <div className="font-bold text-gray-900 dark:text-white">{s.value}</div>
                <div className="text-xs text-gray-400 font-bangla">{s.label}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import { useState, Suspense } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TypingEngine, { type KeyGuidanceState, type VirtualKeyInput } from '@/components/typing/TypingEngine';
import VirtualKeyboard from '@/components/typing/VirtualKeyboard';
import BanglaNotepad from '@/components/typing/BanglaNotepad';
import { useSearchParams } from 'next/navigation';
import { type TypingStats } from '@/lib/typing/typing-utils';
import { Keyboard, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import UsernameGate from '@/components/auth/UsernameGate';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import toast from 'react-hot-toast';

const LETTER_DRILLS_AVRO = [
  'à¦… à¦… à¦… à¦† à¦† à¦† à¦‡ à¦‡ à¦‡ à¦ˆ à¦ˆ à¦ˆ à¦‰ à¦‰ à¦‰ à¦Š à¦Š à¦Š',
  'à¦• à¦• à¦• à¦– à¦– à¦– à¦— à¦— à¦— à¦˜ à¦˜ à¦˜ à¦™ à¦™ à¦™',
  'à¦š à¦š à¦š à¦› à¦› à¦› à¦œ à¦œ à¦œ à¦ à¦ à¦',
  'à¦ª à¦ª à¦ª à¦« à¦« à¦« à¦¬ à¦¬ à¦¬ à¦­ à¦­ à¦­ à¦® à¦® à¦®',
  'à¦¯ à¦¯ à¦¯ à¦° à¦° à¦° à¦² à¦² à¦² à¦¶ à¦¶ à¦¶ à¦¸ à¦¸ à¦¸ à¦¹ à¦¹ à¦¹',
];

const LETTER_DRILLS_BIJOY = [
  'à¦… à¦… à¦† à¦† à¦‡ à¦‡ à¦ˆ à¦ˆ à¦‰ à¦‰ à¦Š à¦Š à¦‹ à¦‹ à¦ à¦ à¦ à¦ à¦“ à¦“ à¦” à¦”',
  'à¦¬ à¦¬ à¦• à¦• à¦¤ à¦¤ à¦¦ à¦¦ à¦­ à¦­ à¦– à¦– à¦¥ à¦¥ à¦§ à¦§',
  'à¦™ à¦™ à¦¯ à¦¯ à¦¡ à¦¡ à¦ª à¦ª à¦Ÿ à¦Ÿ à¦š à¦š à¦œ à¦œ à¦¹ à¦¹ à¦— à¦— à¦¡à¦¼ à¦¡à¦¼',
  'à¦° à¦° à¦¨ à¦¨ à¦¸ à¦¸ à¦® à¦® à¦² à¦² à¦£ à¦£ à¦· à¦· à¦¶ à¦¶',
  'à¦‚ à¦‚ à¦¯à¦¼ à¦¯à¦¼ à¦¢ à¦¢ à¦« à¦« à¦  à¦  à¦› à¦› à¦ à¦ à¦ž à¦ž à¦˜ à¦˜ à¦¢à¦¼ à¦¢à¦¼',
  'à¦¾ à¦¾ à¦¿ à¦¿ à§€ à§€ à§ à§ à§‚ à§‚ à§ƒ à§ƒ à§‡ à§‡ à§ˆ à§ˆ à§‹ à§‹ à§Œ à§Œ',
];

const PRACTICE_TEXTS = {
  letter: LETTER_DRILLS_AVRO,
  word: ['à¦†à¦®à¦¿', 'à¦¤à§à¦®à¦¿', 'à¦¸à§‡', 'à¦†à¦®à¦°à¦¾', 'à¦¤à¦¾à¦°à¦¾', 'à¦¬à¦¾à¦‚à¦²à¦¾', 'à¦¢à¦¾à¦•à¦¾', 'à¦¬à¦¾à¦¡à¦¼à¦¿', 'à¦ªà¦¾à¦¨à¦¿', 'à¦­à¦¾à¦¤', 'à¦®à¦¾à¦›', 'à¦—à¦°à§', 'à¦®à¦¾à¦¨à§à¦·', 'à¦¸à§à¦•à§à¦²', 'à¦•à¦²à§‡à¦œ'],
  sentence: [
    'à¦†à¦®à¦¿ à¦¬à¦¾à¦‚à¦²à¦¾à¦¯à¦¼ à¦•à¦¥à¦¾ à¦¬à¦²à¦¿à¥¤',
    'à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶ à¦†à¦®à¦¾à¦° à¦¦à§‡à¦¶à¥¤',
    'à¦à¦‡ à¦¦à§‡à¦¶à§‡ à¦…à¦¨à§‡à¦• à¦¨à¦¦à§€ à¦†à¦›à§‡à¥¤',
    'à¦†à¦®à¦¿ à¦¸à§à¦•à§à¦²à§‡ à¦ªà¦¡à¦¼à¦¿à¥¤',
  ],
  paragraph: [
    'à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶ à¦¦à¦•à§à¦·à¦¿à¦£ à¦à¦¶à¦¿à¦¯à¦¼à¦¾à¦° à¦à¦•à¦Ÿà¦¿ à¦¦à§‡à¦¶à¥¤ à¦à¦‡ à¦¦à§‡à¦¶à§‡à¦° à¦°à¦¾à¦œà¦§à¦¾à¦¨à§€ à¦¢à¦¾à¦•à¦¾à¥¤ à¦¬à¦¾à¦‚à¦²à¦¾ à¦à¦‡ à¦¦à§‡à¦¶à§‡à¦° à¦ªà§à¦°à¦§à¦¾à¦¨ à¦­à¦¾à¦·à¦¾à¥¤',
    'à¦¶à¦¿à¦•à§à¦·à¦¾ à¦œà¦¾à¦¤à¦¿à¦° à¦®à§‡à¦°à§à¦¦à¦£à§à¦¡à¥¤ à¦à¦•à¦Ÿà¦¿ à¦¶à¦¿à¦•à§à¦·à¦¿à¦¤ à¦œà¦¾à¦¤à¦¿ à¦¸à¦¬ à¦¬à¦¾à¦§à¦¾ à¦…à¦¤à¦¿à¦•à§à¦°à¦® à¦•à¦°à¦¤à§‡ à¦ªà¦¾à¦°à§‡à¥¤ à¦¤à¦¾à¦‡ à¦¸à¦•à¦²à§‡à¦° à¦¶à¦¿à¦•à§à¦·à¦¾à¦° à¦¸à§à¦¯à§‹à¦— à¦¨à¦¿à¦¶à§à¦šà¦¿à¦¤ à¦•à¦°à¦¤à§‡ à¦¹à¦¬à§‡à¥¤',
  ],
};

const PRACTICE_TEXTS_EN = {
  letter: [
    'a s d f j k l ; a s d f j k l ;',
    'q w e r t y u i o p q w e r t y u i o p',
    'z x c v b n m , . / z x c v b n m , . /',
    'the quick brown fox jumps over the lazy dog',
  ],
  word: [
    'office', 'system', 'report', 'public', 'service', 'record', 'letter', 'budget',
    'notice', 'school', 'college', 'national', 'bangladesh', 'dhaka', 'minister',
  ],
  sentence: [
    'The quick brown fox jumps over the lazy dog.',
    'All government offices must submit the monthly report on time.',
    'Accurate typing and clear communication improve administrative efficiency.',
    'Education is the backbone of a prosperous and digital nation.',
  ],
  paragraph: [
    'Public administration relies on accurate documentation, timely correspondence, and disciplined record keeping. Developing fast and error-free English typing skills helps candidates excel in competitive government examinations.',
    'Digital governance in Bangladesh connects citizens with essential services faster than ever before. Consistent daily practice builds both muscle memory and lasting confidence at the keyboard.',
  ],
};

function PracticeContent() {
  const { token } = useAuthStore();
  const { track } = useTrackStore();
  const params = useSearchParams();
  const urlMode = params.get('mode') as 'AVRO' | 'BIJOY' | null;
  const customCharsParam = params.get('chars');

  const [mode, setMode] = useState<'AVRO' | 'BIJOY'>(urlMode ?? 'AVRO');
  const effectiveMode = track === 'EN' ? 'ENGLISH' : mode;
  const [type, setType] = useState<'letter' | 'word' | 'sentence' | 'paragraph' | 'notepad'>('letter');
  const [textIdx, setTextIdx] = useState(0);
  const [practiceKey, setPracticeKey] = useState(0);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [keyGuidance, setKeyGuidance] = useState<KeyGuidanceState>({});
  const [notepadPressedKey, setNotepadPressedKey] = useState<string | undefined>();
  const [virtualKeyInput, setVirtualKeyInput] = useState<VirtualKeyInput | null>(null);
  const [lastStats, setLastStats] = useState<TypingStats | null>(null);

  const currentTexts = type === 'notepad'
    ? ['']
    : track === 'EN'
      ? PRACTICE_TEXTS_EN[type]
      : type === 'letter'
        ? (mode === 'BIJOY' ? LETTER_DRILLS_BIJOY : LETTER_DRILLS_AVRO)
        : PRACTICE_TEXTS[type];
  const currentText = customCharsParam && type === 'letter'
    ? customCharsParam
    : type === 'word'
      ? currentTexts.slice(0, 10).join(' ')
      : currentTexts[textIdx % currentTexts.length];

  const next = () => {
    setTextIdx(i => i + 1);
    setPracticeKey(k => k + 1);
    setLastStats(null);
  };

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">
          {track === 'EN' ? 'English Typing Practice' : 'à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦…à¦¨à§à¦¶à§€à¦²à¦¨'}
        </h1>
        <p className="text-gray-500 text-sm font-bangla mt-1">
          {track === 'EN' ? 'Practice letters, words, sentences, or free-type in Notepad' : 'à¦¨à¦¿à¦œà§‡à¦° à¦—à¦¤à¦¿à¦¤à§‡ à¦…à¦¨à§à¦¶à§€à¦²à¦¨ à¦•à¦°à§à¦¨'}
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700">
        <div className="flex flex-wrap gap-4 items-center">
          {track === 'EN' ? (
            <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-sm font-semibold">
              English QWERTY
            </div>
          ) : (
            <div className="flex gap-2">
              {(['AVRO', 'BIJOY'] as const).map(m => (
                <button key={m} onClick={() => { setMode(m); setPracticeKey(k => k + 1); }}
                  className={clsx('px-4 py-2 rounded-xl text-sm font-medium', mode === m ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300')}>
                  {m === 'AVRO' ? 'Avro' : 'à¦¬à¦¿à¦œà¦¯à¦¼'}
                </button>
              ))}
            </div>
          )}

          <div className="h-5 w-px bg-gray-200 dark:bg-gray-600" />

          <div className="flex gap-2">
            {([
              { value: 'letter', label: track === 'EN' ? 'Letters' : 'à¦¬à¦°à§à¦£à¦®à¦¾à¦²à¦¾' },
              { value: 'word', label: track === 'EN' ? 'Words' : 'à¦¶à¦¬à§à¦¦' },
              { value: 'sentence', label: track === 'EN' ? 'Sentences' : 'à¦¬à¦¾à¦•à§à¦¯' },
              { value: 'paragraph', label: track === 'EN' ? 'Paragraphs' : 'à¦…à¦¨à§à¦šà§à¦›à§‡à¦¦' },
              { value: 'notepad', label: track === 'EN' ? 'Free Type (Notepad)' : 'à¦«à§à¦°à¦¿ à¦Ÿà¦¾à¦‡à¦ª (Notepad)' },
            ] as const).map(t => (
              <button key={t.value} onClick={() => { setType(t.value); setPracticeKey(k => k + 1); setTextIdx(0); }}
                className={clsx('px-3 py-1.5 rounded-lg text-sm font-bangla', type === t.value ? 'bg-purple-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300')}>
                {t.label}
              </button>
            ))}
          </div>

          <div className="ml-auto flex gap-2">
            <button onClick={() => setShowKeyboard(!showKeyboard)}
              className={clsx('btn-secondary text-sm py-2 px-3 flex items-center gap-1', showKeyboard && 'bg-indigo-50 border-indigo-200 text-indigo-600')}>
              <Keyboard size={15} />
              <span className="hidden sm:inline font-bangla">{track === 'EN' ? 'Keyboard' : 'à¦•à§€à¦¬à§‹à¦°à§à¦¡'}</span>
            </button>
            <button onClick={next} className="btn-secondary text-sm py-2 px-3 flex items-center gap-1">
              <RefreshCw size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
        {type === 'notepad' ? (
          <BanglaNotepad
            key={`notepad-${effectiveMode}`}
            mode={effectiveMode}
            virtualKeyInput={virtualKeyInput}
            onPressedKey={setNotepadPressedKey}
          />
        ) : (
          <TypingEngine
            key={`${practiceKey}-${effectiveMode}`}
            targetText={currentText}
            mode={effectiveMode}
            duration={0}
            onComplete={async (stats) => {
              setLastStats(stats);
              try {
                const deviceId = localStorage.getItem('bt_device_id') ?? '';
                const res = await fetch('/api/typing/session', {
                  method: 'POST',
                  headers: {
                    'Content-Type': 'application/json',
                    ...(token ? { Authorization: `Bearer ${token}` } : {}),
                    ...(deviceId ? { 'x-device-id': deviceId } : {}),
                  },
                  body: JSON.stringify({
                    mode: effectiveMode,
                    duration: 0,
                    timeSpent: stats.timeSpent,
                    wpm: stats.wpm,
                    cpm: stats.cpm,
                    accuracy: stats.accuracy,
                    correct: stats.correct,
                    incorrect: stats.incorrect,
                    backspaces: stats.backspaces,
                    isTest: false,
                  }),
                });
                const json = await res.json();
                if (json.success) {
                  window.dispatchEvent(new Event('bt-xp-updated'));
                  toast.success(track === 'EN' ? `Practice completed! +${json.data.xpEarned} XP` : `à¦…à¦¨à§à¦¶à§€à¦²à¦¨ à¦¸à¦®à§à¦ªà¦¨à§à¦¨! +${json.data.xpEarned} XP`);
                }
              } catch {
                // ignore
              }
            }}
            onKeyStateChange={setKeyGuidance}
            virtualKeyInput={virtualKeyInput}
            showTimer
            autoStart
          />
        )}
      </div>

      {showKeyboard && (
        <VirtualKeyboard
          mode={effectiveMode}
          pressedKey={type === 'notepad' ? notepadPressedKey : keyGuidance.pressedKey}
          nextKey={type === 'notepad' ? undefined : keyGuidance.nextKey}
          upcomingKeys={type === 'notepad' ? [] : keyGuidance.upcomingKeys}
          nextShift={type === 'notepad' ? false : keyGuidance.nextShift}
          nextChar={type === 'notepad' ? undefined : keyGuidance.nextChar}
          hint={type === 'notepad' ? undefined : keyGuidance.hint}
          onKeyClick={(code, shift) => setVirtualKeyInput(v => ({ code, shift, seq: (v?.seq ?? 0) + 1 }))}
          showFingers
        />
      )}

      {lastStats && (
        <div className="text-center">
          <button onClick={next} className="btn-primary px-8 py-3 font-bangla">
            {track === 'EN' ? 'Next Practice â†’' : 'à¦ªà¦°à¦¬à¦°à§à¦¤à§€ à¦…à¦¨à§à¦¶à§€à¦²à¦¨ â†’'}
          </button>
        </div>
      )}
    </div>
  );
}

export default function PracticePage() {
  return (
    <DashboardLayout>
      <UsernameGate>
        <Suspense fallback={<div className="p-6 text-center font-bangla">à¦²à§‹à¦¡ à¦¹à¦šà§à¦›à§‡...</div>}>
          <PracticeContent />
        </Suspense>
      </UsernameGate>
    </DashboardLayout>
  );
}

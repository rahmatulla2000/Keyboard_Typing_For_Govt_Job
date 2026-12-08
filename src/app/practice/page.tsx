'use client';
import { useState, Suspense } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TypingEngine, { type KeyGuidanceState, type VirtualKeyInput } from '@/components/typing/TypingEngine';
import VirtualKeyboard from '@/components/typing/VirtualKeyboard';
import { useSearchParams } from 'next/navigation';
import { type TypingStats } from '@/lib/typing-utils';
import { Keyboard, RefreshCw } from 'lucide-react';
import { clsx } from 'clsx';
import UsernameGate from '@/components/auth/UsernameGate';
import { useAuthStore } from '@/store/auth-store';
import toast from 'react-hot-toast';

const LETTER_DRILLS_AVRO = [
  'অ অ অ আ আ আ ই ই ই ঈ ঈ ঈ উ উ উ ঊ ঊ ঊ',
  'ক ক ক খ খ খ গ গ গ ঘ ঘ ঘ ঙ ঙ ঙ',
  'চ চ চ ছ ছ ছ জ জ জ ঝ ঝ ঝ',
  'প প প ফ ফ ফ ব ব ব ভ ভ ভ ম ম ম',
  'য য য র র র ল ল ল শ শ শ স স স হ হ হ',
];

const LETTER_DRILLS_BIJOY = [
  'অ অ আ আ ই ই ঈ ঈ উ উ ঊ ঊ ঋ ঋ এ এ ঐ ঐ ও ও ঔ ঔ',
  'ব ব ক ক ত ত দ দ ভ ভ খ খ থ থ ধ ধ',
  'ঙ ঙ য য ড ড প প ট ট চ চ জ জ হ হ গ গ ড় ড়',
  'র র ন ন স স ম ম ল ল ণ ণ ষ ষ শ শ',
  'ং ং য় য় ঢ ঢ ফ ফ ঠ ঠ ছ ছ ঝ ঝ ঞ ঞ ঘ ঘ ঢ় ঢ়',
  'া া ি ি ী ী ু ু ূ ূ ৃ ৃ ে ে ৈ ৈ ো ো ৌ ৌ',
];

const PRACTICE_TEXTS = {
  letter: LETTER_DRILLS_AVRO,
  word: ['আমি', 'তুমি', 'সে', 'আমরা', 'তারা', 'বাংলা', 'ঢাকা', 'বাড়ি', 'পানি', 'ভাত', 'মাছ', 'গরু', 'মানুষ', 'স্কুল', 'কলেজ'],
  sentence: [
    'আমি বাংলায় কথা বলি।',
    'বাংলাদেশ আমার দেশ।',
    'এই দেশে অনেক নদী আছে।',
    'আমি স্কুলে পড়ি।',
  ],
  paragraph: [
    'বাংলাদেশ দক্ষিণ এশিয়ার একটি দেশ। এই দেশের রাজধানী ঢাকা। বাংলা এই দেশের প্রধান ভাষা।',
    'শিক্ষা জাতির মেরুদণ্ড। একটি শিক্ষিত জাতি সব বাধা অতিক্রম করতে পারে। তাই সকলের শিক্ষার সুযোগ নিশ্চিত করতে হবে।',
  ],
};

function PracticeContent() {
  const { token } = useAuthStore();
  const params = useSearchParams();
  const urlMode = params.get('mode') as 'AVRO' | 'BIJOY' | null;

  const [mode, setMode] = useState<'AVRO' | 'BIJOY'>(urlMode ?? 'AVRO');
  const [type, setType] = useState<'letter' | 'word' | 'sentence' | 'paragraph'>('letter');
  const [textIdx, setTextIdx] = useState(0);
  const [practiceKey, setPracticeKey] = useState(0);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [keyGuidance, setKeyGuidance] = useState<KeyGuidanceState>({});
  const [virtualKeyInput, setVirtualKeyInput] = useState<VirtualKeyInput | null>(null);
  const [lastStats, setLastStats] = useState<TypingStats | null>(null);

  const currentTexts = type === 'letter'
    ? (mode === 'BIJOY' ? LETTER_DRILLS_BIJOY : LETTER_DRILLS_AVRO)
    : PRACTICE_TEXTS[type];
  const currentText = type === 'word'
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
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">টাইপিং অনুশীলন</h1>
        <p className="text-gray-500 text-sm font-bangla mt-1">নিজের গতিতে অনুশীলন করুন</p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700">
        <div className="flex flex-wrap gap-4 items-center">
          <div className="flex gap-2">
            {(['AVRO', 'BIJOY'] as const).map(m => (
              <button key={m} onClick={() => { setMode(m); setPracticeKey(k => k + 1); }}
                className={clsx('px-4 py-2 rounded-xl text-sm font-medium', mode === m ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300')}>
                {m === 'AVRO' ? 'Avro' : 'বিজয়'}
              </button>
            ))}
          </div>

          <div className="h-5 w-px bg-gray-200 dark:bg-gray-600" />

          <div className="flex gap-2">
            {([
              { value: 'letter', label: 'বর্ণমালা' },
              { value: 'word', label: 'শব্দ' },
              { value: 'sentence', label: 'বাক্য' },
              { value: 'paragraph', label: 'অনুচ্ছেদ' },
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
              <span className="hidden sm:inline font-bangla">কীবোর্ড</span>
            </button>
            <button onClick={next} className="btn-secondary text-sm py-2 px-3 flex items-center gap-1">
              <RefreshCw size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
        <TypingEngine
          key={practiceKey}
          targetText={currentText}
          mode={mode}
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
                  mode,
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
                toast.success(`অনুশীলন সম্পন্ন! +${json.data.xpEarned} XP`);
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
      </div>

      {showKeyboard && (
        <VirtualKeyboard
          mode={mode}
          pressedKey={keyGuidance.pressedKey}
          nextKey={keyGuidance.nextKey}
          upcomingKeys={keyGuidance.upcomingKeys}
          nextShift={keyGuidance.nextShift}
          nextChar={keyGuidance.nextChar}
          hint={keyGuidance.hint}
          onKeyClick={(code, shift) => setVirtualKeyInput(v => ({ code, shift, seq: (v?.seq ?? 0) + 1 }))}
          showFingers
        />
      )}

      {lastStats && (
        <div className="text-center">
          <button onClick={next} className="btn-primary px-8 py-3 font-bangla">
            পরবর্তী অনুশীলন →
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
        <Suspense fallback={<div className="p-6 text-center font-bangla">লোড হচ্ছে...</div>}>
          <PracticeContent />
        </Suspense>
      </UsernameGate>
    </DashboardLayout>
  );
}

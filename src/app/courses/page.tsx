'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TypingEngine, { type KeyGuidanceState, type VirtualKeyInput } from '@/components/typing/TypingEngine';
import VirtualKeyboard from '@/components/typing/VirtualKeyboard';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { formatTime, type TypingStats } from '@/lib/typing/typing-utils';
import { generateLessonScreens } from '@/lib/typing/lesson-screens';
import StreakCalendar from '@/components/dashboard/StreakCalendar';
import UsernameGate from '@/components/auth/UsernameGate';
import { Trophy, Play, RotateCcw, Keyboard, ArrowLeft, ArrowRight, Award, CheckCircle } from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface Lesson {
  id: string;
  title: string;
  titleBn: string | null;
  slug: string;
  instructions: string | null;
  content: string;
  screensJson?: string | null;
  typingMode: 'AVRO' | 'BIJOY' | 'ENGLISH';
  difficulty: string;
  xpReward: number;
  avgWpm?: number;
  avgAccuracy?: number;
  totalTime?: number;
  sessionCount?: number;
  completedScreens?: number[];
  progress?: Array<{
    completed: boolean;
    bestWpm: number | null;
    bestAccuracy: number | null;
    timeSpent: number;
  }>;
}

interface LocalLessonStat {
  wpms: number[];
  accuracies: number[];
  totalTime: number;
}

interface Course {
  id: string;
  title: string;
  titleBn: string | null;
  slug: string;
  description: string | null;
  difficulty: string;
  lessons: Lesson[];
}

const STORAGE_KEY = 'bt_completed_screens_v1';
const STATS_STORAGE_KEY = 'bt_lesson_stats_v1';
const DEVICE_ID_KEY = 'bt_device_id';

function getOrCreateDeviceId(): string {
  if (typeof window === 'undefined') return '';
  try {
    let id = localStorage.getItem(DEVICE_ID_KEY);
    if (!id) {
      id = 'dev-' + (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
      localStorage.setItem(DEVICE_ID_KEY, id);
    }
    document.cookie = `${DEVICE_ID_KEY}=${id}; path=/; max-age=31536000; SameSite=Lax`;
    return id;
  } catch {
    return '';
  }
}

export default function CoursesPage() {
  const { token } = useAuthStore();
  const { track } = useTrackStore();
  const [courses, setCourses] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedUnitIdx, setSelectedUnitIdx] = useState(0);
  const [selectedMode, setSelectedMode] = useState<'BIJOY' | 'AVRO'>('BIJOY');
  const effectiveMode = track === 'EN' ? 'ENGLISH' : selectedMode;
  const isEn = track === 'EN';

  // Active lesson & screen (capsule) state
  const [activeLesson, setActiveLesson] = useState<Lesson | null>(null);
  const [activeScreenIdx, setActiveScreenIdx] = useState(0);
  const [screenFinished, setScreenFinished] = useState(false);
  const [completedScreensMap, setCompletedScreensMap] = useState<Record<string, number[]>>({});
  const [localStatsMap, setLocalStatsMap] = useState<Record<string, LocalLessonStat>>({});

  const [showKeyboard, setShowKeyboard] = useState(true);
  const [keyGuidance, setKeyGuidance] = useState<KeyGuidanceState>({});
  const [virtualKeyInput, setVirtualKeyInput] = useState<VirtualKeyInput | null>(null);
  const [lessonKey, setLessonKey] = useState(0);
  const [streakRefresh, setStreakRefresh] = useState(0);

  // Load saved screen completions and local stats from localStorage
  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) setCompletedScreensMap(JSON.parse(raw));
      const rawStats = localStorage.getItem(STATS_STORAGE_KEY);
      if (rawStats) setLocalStatsMap(JSON.parse(rawStats));
    } catch {
      // ignore storage errors
    }
  }, []);

  const recordLocalStat = (lessonId: string, wpm: number, accuracy: number, timeSpent: number) => {
    setLocalStatsMap(prev => {
      const cur = prev[lessonId] ?? { wpms: [], accuracies: [], totalTime: 0 };
      const updated = {
        ...prev,
        [lessonId]: {
          wpms: [...cur.wpms, wpm],
          accuracies: [...cur.accuracies, accuracy],
          totalTime: cur.totalTime + Math.max(1, timeSpent),
        },
      };
      try {
        localStorage.setItem(STATS_STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const markScreenDone = (lessonId: string, screenIdx: number) => {
    setCompletedScreensMap(prev => {
      const existing = prev[lessonId] ?? [];
      if (existing.includes(screenIdx)) return prev;
      const updated = { ...prev, [lessonId]: [...existing, screenIdx] };
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      } catch {
        // ignore
      }
      return updated;
    });
  };

  const loadCourses = async () => {
    setLoading(true);
    try {
      const deviceId = getOrCreateDeviceId();
      const res = await fetch(`/api/courses?track=${track.toLowerCase()}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(deviceId ? { 'x-device-id': deviceId } : {}),
        },
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || (isEn ? 'Failed to load lessons' : 'à¦²à§‡à¦¸à¦¨ à¦²à§‹à¦¡ à¦•à¦°à¦¤à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡'));
      } else {
        setCourses(json.data);
        // Merge DB-saved completedScreens into local state
        const dbScreens: Record<string, number[]> = {};
        for (const c of json.data as Course[]) {
          for (const l of c.lessons) {
            if (l.completedScreens && l.completedScreens.length > 0) {
              dbScreens[l.id] = l.completedScreens;
            }
          }
        }
        if (Object.keys(dbScreens).length > 0) {
          setCompletedScreensMap(prev => {
            const merged = { ...prev };
            for (const [lid, arr] of Object.entries(dbScreens)) {
              merged[lid] = Array.from(new Set([...(merged[lid] ?? []), ...arr]));
            }
            return merged;
          });
        }
      }
    } catch {
      toast.error(isEn ? 'Failed to load lessons' : 'à¦²à§‡à¦¸à¦¨ à¦²à§‹à¦¡ à¦•à¦°à¦¤à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSelectedUnitIdx(0);
    setActiveLesson(null);
    loadCourses();
  }, [token, track]);

  // Press Enter after finishing a sub-module to open the next sub-module automatically
  useEffect(() => {
    if (!activeLesson || !screenFinished) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Enter') return;
      e.preventDefault();
      const screens = generateLessonScreens(activeLesson.content, activeLesson.slug, isEn, activeLesson.screensJson);
      if (activeScreenIdx < screens.length - 1) {
        openLessonScreen(activeLesson, activeScreenIdx + 1);
        return;
      }
      const activeCourse = courses[selectedUnitIdx];
      const curIdx = activeCourse?.lessons.findIndex(l => l.id === activeLesson.id) ?? -1;
      const nextL =
        curIdx >= 0 && activeCourse && curIdx < activeCourse.lessons.length - 1
          ? activeCourse.lessons[curIdx + 1]
          : null;
      if (nextL) openLessonScreen(nextL, 0);
      else setActiveLesson(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeLesson, screenFinished, activeScreenIdx, courses, selectedUnitIdx, isEn]);

  const openLessonScreen = (lesson: Lesson, screenIdx = 0) => {
    setActiveLesson(lesson);
    setActiveScreenIdx(screenIdx);
    setScreenFinished(false);
    setLessonKey(k => k + 1);
  };

  const handleLessonComplete = async (stats: TypingStats) => {
    if (!activeLesson) return;
    setScreenFinished(true);
    markScreenDone(activeLesson.id, activeScreenIdx);
    recordLocalStat(activeLesson.id, stats.wpm, stats.accuracy, stats.timeSpent);

    const screens = generateLessonScreens(activeLesson.content, activeLesson.slug, isEn, activeLesson.screensJson);
    const deviceId = getOrCreateDeviceId();

    try {
      const res = await fetch('/api/typing/session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(deviceId ? { 'x-device-id': deviceId } : {}),
        },
        body: JSON.stringify({
          lessonId: activeLesson.id,
          screenIndex: activeScreenIdx,
          totalScreens: screens.length,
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
        toast.success(
          isEn
            ? `Step completed! +${json.data.xpEarned} XP earned (Total: ${json.data.totalXp ?? ''} XP)`
            : `à¦§à¦¾à¦ª à¦¸à¦®à§à¦ªà¦¨à§à¦¨! +${json.data.xpEarned} XP à¦…à¦°à§à¦œà¦¿à¦¤ (à¦®à§‹à¦Ÿ: ${json.data.totalXp ?? ''} XP)`
        );
        setStreakRefresh(r => r + 1);
        window.dispatchEvent(new Event('bt-xp-updated'));
        loadCourses();
      } else {
        toast.error(json.error || (isEn ? 'Failed to save progress' : 'à¦…à¦—à§à¦°à¦—à¦¤à¦¿ à¦¸à§‡à¦­ à¦•à¦°à¦¤à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡'));
      }
    } catch {
      toast.success(
        isEn
          ? `Step completed! ${stats.wpm} WPM, ${stats.accuracy}% accuracy`
          : `à¦§à¦¾à¦ª à¦¸à¦®à§à¦ªà¦¨à§à¦¨! ${stats.wpm} WPM, ${stats.accuracy}% à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾`
      );
    }
  };

  // â”€â”€â”€ ACTIVE LESSON / SCREEN VIEW â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  if (activeLesson) {
    const screens = generateLessonScreens(activeLesson.content, activeLesson.slug, isEn, activeLesson.screensJson);
    const currentScreen = screens[activeScreenIdx] ?? screens[0];
    const hasNextScreen = activeScreenIdx < screens.length - 1;
    const doneForLesson = completedScreensMap[activeLesson.id] ?? [];

    const activeCourse = courses[selectedUnitIdx];
    const currentLessonIdx = activeCourse?.lessons.findIndex(l => l.id === activeLesson.id) ?? -1;
    const nextLesson =
      currentLessonIdx >= 0 && activeCourse && currentLessonIdx < activeCourse.lessons.length - 1
        ? activeCourse.lessons[currentLessonIdx + 1]
        : null;

    const handleRetry = () => {
      setScreenFinished(false);
      setLessonKey(k => k + 1);
    };

    const handleNext = () => {
      if (hasNextScreen) {
        openLessonScreen(activeLesson, activeScreenIdx + 1);
      } else if (nextLesson) {
        openLessonScreen(nextLesson, 0);
      } else {
        setActiveLesson(null);
      }
    };

    return (
      <DashboardLayout>
        <UsernameGate>
        <div className="p-6 max-w-5xl mx-auto space-y-5">
          {/* Top navigation & mode bar */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              onClick={() => setActiveLesson(null)}
              className="btn-secondary flex items-center gap-2 text-sm py-2 px-4 font-bangla"
            >
              <ArrowLeft size={16} /> {isEn ? 'Back to Lessons' : 'à¦²à§‡à¦¸à¦¨à§‡ à¦«à¦¿à¦°à§‡ à¦¯à¦¾à¦¨'}
            </button>

            <div className="text-sm font-bold text-gray-700 dark:text-gray-200 font-bangla">
              {isEn ? activeLesson.title : (activeLesson.titleBn ?? activeLesson.title)} â€” {isEn ? 'Step' : 'à¦§à¦¾à¦ª'} {activeScreenIdx + 1} / {screens.length}
            </div>

            <div className="flex items-center gap-2">
              {isEn ? (
                <span className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-700">
                  English QWERTY
                </span>
              ) : (
                (['BIJOY', 'AVRO'] as const).map(m => (
                  <button
                    key={m}
                    onClick={() => { setSelectedMode(m); setScreenFinished(false); setLessonKey(k => k + 1); }}
                    className={clsx(
                      'px-3 py-1.5 rounded-xl text-xs font-semibold font-bangla',
                      selectedMode === m ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600'
                    )}
                  >
                    {m === 'BIJOY' ? 'à¦¬à¦¿à¦œà¦¯à¦¼ (Bijoy)' : 'Avro'}
                  </button>
                ))
              )}
              <button
                onClick={() => setShowKeyboard(s => !s)}
                className={clsx('btn-secondary flex items-center gap-2 text-sm py-1.5 px-3', showKeyboard && 'bg-indigo-50 border-indigo-200 text-indigo-700')}
              >
                <Keyboard size={16} />
                <span className="font-bangla">{isEn ? 'Keyboard' : 'à¦•à§€à¦¬à§‹à¦°à§à¦¡'}</span>
              </button>
            </div>
          </div>

          {/* Clickable Screen Capsules inside Lesson */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 border border-gray-100 dark:border-gray-700 space-y-2">
            <div className="flex items-center justify-between text-xs text-gray-500 font-bangla">
              <span>{currentScreen.label}</span>
              <span>{doneForLesson.length}/{screens.length} {isEn ? 'steps completed' : 'à¦§à¦¾à¦ª à¦¸à¦®à§à¦ªà¦¨à§à¦¨'}</span>
            </div>
            <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${screens.length}, minmax(0, 1fr))` }}>
              {screens.map((scr, idx) => {
                const isCurrent = idx === activeScreenIdx;
                const isDone = doneForLesson.includes(idx);
                return (
                  <button
                    key={scr.index}
                    type="button"
                    title={scr.label}
                    onClick={() => openLessonScreen(activeLesson, idx)}
                    className={clsx(
                      'h-3 rounded-full transition-all cursor-pointer',
                      isCurrent
                        ? 'bg-sky-500 ring-2 ring-sky-300 scale-y-125'
                        : isDone
                          ? 'bg-emerald-500 hover:bg-emerald-600'
                          : 'bg-gray-200 dark:bg-gray-700 hover:bg-sky-300'
                    )}
                  />
                );
              })}
            </div>
          </div>

          {/* Typing Area */}
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
            <TypingEngine
              key={`${lessonKey}-${activeScreenIdx}`}
              targetText={currentScreen.text}
              mode={effectiveMode}
              duration={0}
              onComplete={handleLessonComplete}
              onKeyStateChange={setKeyGuidance}
              virtualKeyInput={virtualKeyInput}
              showTimer
              autoStart
            />

            {/* Retry / Next action bar */}
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <button
                type="button"
                onClick={handleRetry}
                className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-5 font-bangla"
              >
                <RotateCcw size={15} /> {isEn ? 'Retry' : 'à¦ªà§à¦¨à¦°à¦¾à¦¯à¦¼ à¦•à¦°à§à¦¨ (Retry)'}
              </button>

              {screenFinished ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-primary flex items-center gap-2 text-sm py-2.5 px-6 bg-emerald-600 hover:bg-emerald-700 font-bangla animate-pulse"
                >
                  <CheckCircle size={16} />
                  {hasNextScreen
                    ? (isEn ? `Next Step (${activeScreenIdx + 2}/${screens.length}) Â· Enter â†µ` : `à¦ªà¦°à¦¬à¦°à§à¦¤à§€ à¦§à¦¾à¦ª (${activeScreenIdx + 2}/${screens.length}) Â· Enter â†µ`)
                    : nextLesson
                      ? (isEn ? 'Next Lesson Â· Enter â†µ' : 'à¦ªà¦°à¦¬à¦°à§à¦¤à§€ à¦²à§‡à¦¸à¦¨ Â· Enter â†µ')
                      : (isEn ? 'Completed! Back to Lessons Â· Enter â†µ' : 'à¦¸à¦®à§à¦ªà¦¨à§à¦¨! à¦²à§‡à¦¸à¦¨ à¦¤à¦¾à¦²à¦¿à¦•à¦¾à¦¯à¦¼ à¦«à¦¿à¦°à§à¦¨ Â· Enter â†µ')}
                  <ArrowRight size={16} />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={handleNext}
                  className="btn-secondary flex items-center gap-2 text-sm py-2.5 px-4 font-bangla"
                >
                  {isEn ? 'Next Step' : 'à¦ªà¦°à¦¬à¦°à§à¦¤à§€ à¦§à¦¾à¦ª'} <ArrowRight size={15} />
                </button>
              )}
            </div>
          </div>

          {showKeyboard && (
            <VirtualKeyboard
              mode={effectiveMode}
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
        </div>
        </UsernameGate>
      </DashboardLayout>
    );
  }

  // â”€â”€â”€ UNIT & LESSON OVERVIEW â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const activeCourse = courses[selectedUnitIdx];
  const totalInUnit = activeCourse?.lessons.length ?? 0;
  const completedInUnit = activeCourse?.lessons.filter(l => l.progress?.[0]?.completed).length ?? 0;
  const unitPercent = totalInUnit > 0 ? Math.round((completedInUnit / totalInUnit) * 100) : 0;

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-5">
        {/* Top bar */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">
              {track === 'EN' ? 'English Typing Lessons' : 'à¦¬à¦¾à¦‚à¦²à¦¾ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦²à§‡à¦¸à¦¨à¦¸à¦®à§‚à¦¹'}
            </h1>
            <p className="text-gray-500 text-sm font-bangla mt-0.5">
              {track === 'EN'
                ? 'Select any capsule below a lesson to practice step by step'
                : 'à¦ªà§à¦°à¦¤à¦¿à¦Ÿà¦¿ à¦²à§‡à¦¸à¦¨à§‡à¦° à¦¨à¦¿à¦šà§‡à¦° à¦•à§à¦¯à¦¾à¦ªà¦¸à§à¦²à§‡ à¦•à§à¦²à¦¿à¦• à¦•à¦°à§‡ à¦†à¦²à¦¾à¦¦à¦¾ à¦§à¦¾à¦ª à¦…à¦¨à§à¦¶à§€à¦²à¦¨ à¦•à¦°à§à¦¨'}
            </p>
          </div>

          {/* Mode selector */}
          {track === 'EN' ? (
            <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-sm font-semibold">
              English QWERTY
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
              {([
                { value: 'BIJOY', label: 'à¦¬à¦¿à¦œà¦¯à¦¼ (Bijoy)' },
                { value: 'AVRO', label: 'Avro à¦«à§‹à¦¨à§‡à¦Ÿà¦¿à¦•' },
              ] as const).map(m => (
                <button
                  key={m.value}
                  onClick={() => setSelectedMode(m.value)}
                  className={clsx(
                    'px-4 py-2 rounded-lg text-sm font-semibold font-bangla transition-colors',
                    selectedMode === m.value
                      ? 'bg-sky-500 text-white shadow-sm'
                      : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                  )}
                >
                  {m.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <StreakCalendar refreshTrigger={streakRefresh} />

        {loading ? (
          <div className="stat-card text-center py-12 text-gray-500 font-bangla">{isEn ? 'Loading lessons...' : 'à¦²à§‡à¦¸à¦¨ à¦²à§‹à¦¡ à¦¹à¦šà§à¦›à§‡...'}</div>
        ) : courses.length === 0 ? (
          <div className="stat-card text-center py-12 text-gray-500 font-bangla">{isEn ? 'No lessons found' : 'à¦•à§‹à¦¨à§‹ à¦²à§‡à¦¸à¦¨ à¦ªà¦¾à¦“à¦¯à¦¼à¦¾ à¦¯à¦¾à¦¯à¦¼à¦¨à¦¿'}</div>
        ) : (
          <div className="flex flex-col lg:flex-row items-stretch">
            {/* Left Unit Sidebar */}
            <div className="lg:w-72 flex-shrink-0 space-y-2.5 lg:pr-0 pb-4 lg:pb-0">
              <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 px-2 pb-1 font-bangla">
                {isEn ? 'Typing Units' : 'à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦²à§‡à¦¸à¦¨'}
              </div>
              {courses.map((course, idx) => {
                const isSelected = idx === selectedUnitIdx;
                const doneCount = course.lessons.filter(l => l.progress?.[0]?.completed).length;
                const totalCount = course.lessons.length;
                const isUnitComplete = totalCount > 0 && doneCount === totalCount;

                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => setSelectedUnitIdx(idx)}
                    className={clsx(
                      'w-full text-left px-4 py-4 flex items-center justify-between gap-3 transition-all',
                      isSelected
                        ? 'bg-sky-500 text-white rounded-xl lg:rounded-r-none shadow-md'
                        : 'bg-white dark:bg-gray-800 text-gray-800 dark:text-gray-200 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-sky-300'
                    )}
                  >
                    <div className="min-w-0">
                      <div className="font-bold font-bangla text-base truncate">
                        {isEn ? course.title : (course.titleBn ?? course.title)}
                      </div>
                      <div className={clsx('text-xs font-bangla mt-0.5', isSelected ? 'text-sky-100' : 'text-gray-400')}>
                        {isUnitComplete
                          ? (isEn ? 'Unit Complete!' : 'à¦²à§‡à¦¸à¦¨ à¦¸à¦®à§à¦ªà¦¨à§à¦¨!')
                          : (isEn ? `${doneCount}/${totalCount} lessons done` : `${doneCount}/${totalCount} à¦²à§‡à¦¸à¦¨ à¦¸à¦®à§à¦ªà¦¨à§à¦¨`)}
                      </div>
                    </div>

                    {isUnitComplete ? (
                      <div className="w-8 h-8 rounded-lg bg-amber-400/20 flex items-center justify-center flex-shrink-0">
                        <Trophy size={18} className={isSelected ? 'text-amber-200' : 'text-amber-500'} />
                      </div>
                    ) : (
                      <div className={clsx(
                        'w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0',
                        isSelected ? 'bg-amber-400 text-white' : 'bg-amber-100 dark:bg-amber-900/30 text-amber-500'
                      )}>
                        <Play size={14} className="fill-current" />
                      </div>
                    )}
                  </button>
                );
              })}

              <div className="pt-4 space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-gray-400 px-2 font-bangla">
                  {isEn ? 'Extra Practice' : 'à¦…à¦¤à¦¿à¦°à¦¿à¦•à§à¦¤ à¦…à¦¨à§à¦¶à§€à¦²à¦¨'}
                </div>
                <Link
                  href={`/practice?mode=${effectiveMode}`}
                  className="block bg-white dark:bg-gray-800 rounded-xl p-3.5 border border-gray-200 dark:border-gray-700 hover:border-sky-300 transition-colors"
                >
                  <div className="font-semibold text-sm text-gray-800 dark:text-gray-200 font-bangla">
                    {isEn ? 'Free Practice & Notepad' : 'à¦«à§à¦°à¦¿ à¦ªà§à¦°à§à¦¯à¦¾à¦•à¦Ÿà¦¿à¦¸'}
                  </div>
                  <div className="text-xs text-gray-400 font-bangla">
                    {isEn ? 'Letters, words, sentences & paragraphs' : 'à¦¬à¦°à§à¦£, à¦¶à¦¬à§à¦¦, à¦¬à¦¾à¦•à§à¦¯ à¦“ à¦…à¦¨à§à¦šà§à¦›à§‡à¦¦'}
                  </div>
                </Link>
                {!isEn && (
                  <Link
                    href="/guide"
                    className="block bg-white dark:bg-gray-800 rounded-xl p-3.5 border border-gray-200 dark:border-gray-700 hover:border-sky-300 transition-colors"
                  >
                    <div className="font-semibold text-sm text-gray-800 dark:text-gray-200 font-bangla">à¦¬à¦¿à¦œà¦¯à¦¼ à¦•à§€à¦¬à§‹à¦°à§à¦¡ à¦¨à¦¿à¦°à§à¦¦à§‡à¦¶à¦¿à¦•à¦¾</div>
                    <div className="text-xs text-gray-400 font-bangla">à¦¯à§à¦•à§à¦¤à¦¾à¦•à§à¦·à¦° à¦“ à¦¸à¦®à§à¦ªà§‚à¦°à§à¦£ à¦•à§€ à¦¤à¦¾à¦²à¦¿à¦•à¦¾</div>
                  </Link>
                )}
              </div>
            </div>

            {/* Right Blue Panel (Active Unit Lessons) */}
            {activeCourse && (
              <div className="flex-1 bg-sky-500 rounded-2xl lg:rounded-tl-none p-5 sm:p-6 text-white shadow-xl space-y-5">
                {/* Unit Progress Header */}
                <div className="flex flex-wrap items-center gap-3">
                  <div className="flex-1 min-w-[200px] bg-sky-600/70 rounded-lg h-7 p-1 flex items-center relative overflow-hidden border border-sky-400/40">
                    <div
                      className="h-full bg-white rounded transition-all duration-500"
                      style={{ width: `${unitPercent}%` }}
                    />
                    <span className="absolute inset-0 flex items-center justify-center text-xs font-bold text-sky-950 drop-shadow-sm font-bangla">
                      {unitPercent}% {isEn ? 'Complete' : 'à¦¸à¦®à§à¦ªà¦¨à§à¦¨'} ({completedInUnit}/{totalInUnit})
                    </span>
                  </div>

                  <Link
                    href="/certificates"
                    className="inline-flex items-center gap-1.5 bg-sky-600/80 hover:bg-sky-700 border border-sky-300/40 px-3.5 py-1.5 rounded-lg text-xs font-semibold font-bangla transition-colors"
                  >
                    <Award size={14} /> {isEn ? 'View Certificates' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦¦à§‡à¦–à§à¦¨'}
                  </Link>
                </div>

                <div>
                  <h2 className="text-xl font-bold font-bangla">
                    {isEn ? activeCourse.title : (activeCourse.titleBn ?? activeCourse.title)}
                  </h2>
                  {activeCourse.description && (
                    <p className="text-sky-100 text-xs font-bangla mt-0.5">{activeCourse.description}</p>
                  )}
                </div>

                {/* Lesson Cards */}
                <div className="space-y-3.5">
                  {activeCourse.lessons.map((lesson, idx) => {
                    const prog = lesson.progress?.[0];
                    const completed = prog?.completed ?? false;
                    const screens = generateLessonScreens(lesson.content, lesson.slug, isEn, lesson.screensJson);
                    const doneScreens = completedScreensMap[lesson.id] ?? [];
                    const localStat = localStatsMap[lesson.id];

                    const hasCompletedAnySubmodule =
                      doneScreens.length > 0 || (lesson.sessionCount ?? 0) > 0 || completed;

                    const localAvgWpm = localStat?.wpms.length
                      ? Math.round(localStat.wpms.reduce((a, b) => a + b, 0) / localStat.wpms.length)
                      : 0;
                    const localAvgAcc = localStat?.accuracies.length
                      ? Math.round(localStat.accuracies.reduce((a, b) => a + b, 0) / localStat.accuracies.length)
                      : 0;

                    const avgWpm = lesson.avgWpm && lesson.avgWpm > 0 ? lesson.avgWpm : localAvgWpm;
                    const avgAcc = lesson.avgAccuracy && lesson.avgAccuracy > 0 ? lesson.avgAccuracy : localAvgAcc;
                    const totalTime =
                      lesson.totalTime && lesson.totalTime > 0
                        ? lesson.totalTime
                        : (localStat?.totalTime ?? prog?.timeSpent ?? 0);
                    const timeStr = formatTime(totalTime);

                    const resumeIdx = screens.findIndex((_, sIdx) => !doneScreens.includes(sIdx));
                    const nextStartIdx = resumeIdx === -1 ? 0 : resumeIdx;

                    return (
                      <div
                        key={lesson.id}
                        className={clsx(
                          'rounded-xl p-4 sm:p-5 transition-all shadow-sm overflow-hidden relative',
                          completed
                            ? 'bg-emerald-500/95 text-white border border-emerald-400/50'
                            : 'bg-white text-gray-800'
                        )}
                      >
                        <div className="flex flex-wrap items-center justify-between gap-4">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className={clsx(
                              'w-9 h-9 rounded-full border-2 flex items-center justify-center font-bold text-sm flex-shrink-0',
                              completed
                                ? 'border-white/70 text-white'
                                : 'border-gray-300 text-gray-500'
                            )}>
                              {idx + 1}
                            </div>

                            <div className="min-w-0">
                              <div className={clsx(
                                'font-bold text-base sm:text-lg font-bangla truncate',
                                completed ? 'text-white' : 'text-gray-800'
                              )}>
                                {isEn ? lesson.title : (lesson.titleBn ?? lesson.title)}
                              </div>
                              <div className={clsx(
                                'text-xs flex flex-wrap gap-3 mt-1 font-bangla',
                                completed ? 'text-emerald-50' : 'text-gray-500'
                              )}>
                                {hasCompletedAnySubmodule ? (
                                  <>
                                    <span>{isEn ? 'Avg Speed:' : 'à¦—à¦¡à¦¼ à¦—à¦¤à¦¿:'} {avgWpm} WPM</span>
                                    <span>{isEn ? 'Avg Accuracy:' : 'à¦—à¦¡à¦¼ à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾:'} {avgAcc}%</span>
                                    <span>{isEn ? 'Total Time:' : 'à¦®à§‹à¦Ÿ à¦¸à¦®à¦¯à¦¼:'} {timeStr}</span>
                                  </>
                                ) : (
                                  <span>{isEn ? `${screens.length} steps Â· Click to start` : `${screens.length}à¦Ÿà¦¿ à¦§à¦¾à¦ª Â· à¦¶à§à¦°à§ à¦•à¦°à¦¤à§‡ à¦•à§à¦²à¦¿à¦• à¦•à¦°à§à¦¨`}</span>
                                )}
                              </div>
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => openLessonScreen(lesson, nextStartIdx)}
                            className={clsx(
                              'px-4 py-2 rounded-lg text-sm font-bold flex items-center gap-1.5 font-bangla transition-transform active:scale-95 shadow-sm',
                              completed
                                ? 'bg-white text-emerald-700 hover:bg-emerald-50'
                                : 'bg-amber-400 hover:bg-amber-500 text-gray-900'
                            )}
                          >
                            {completed ? (
                              <><RotateCcw size={14} /> {isEn ? 'Restart' : 'à¦ªà§à¦¨à¦°à¦¾à¦¯à¦¼ à¦•à¦°à§à¦¨'}</>
                            ) : doneScreens.length > 0 ? (
                              <><Play size={14} className="fill-current" /> {isEn ? 'Resume' : 'à¦šà¦¾à¦²à¦¿à¦¯à¦¼à§‡ à¦¯à¦¾à¦¨'}</>
                            ) : (
                              <><Play size={14} className="fill-current" /> {isEn ? 'Start' : 'à¦¶à§à¦°à§ à¦•à¦°à§à¦¨'}</>
                            )}
                          </button>
                        </div>

                        {/* Clickable Capsule Tasks */}
                        <div
                          className="grid gap-1.5 mt-3.5 pt-1"
                          style={{ gridTemplateColumns: `repeat(${screens.length}, minmax(0, 1fr))` }}
                        >
                          {screens.map((scr, sIdx) => {
                            const isDone = completed || doneScreens.includes(sIdx);
                            return (
                              <button
                                key={scr.index}
                                type="button"
                                title={`${scr.label} â€” ${isEn ? 'Click to start' : 'à¦•à§à¦²à¦¿à¦• à¦•à¦°à§‡ à¦¶à§à¦°à§ à¦•à¦°à§à¦¨'}`}
                                onClick={() => openLessonScreen(lesson, sIdx)}
                                className={clsx(
                                  'h-2.5 rounded-full transition-all cursor-pointer hover:scale-y-150',
                                  isDone
                                    ? (completed ? 'bg-white/90 hover:bg-white' : 'bg-sky-500 hover:bg-sky-600')
                                    : (completed ? 'bg-emerald-700/40 hover:bg-white/60' : 'bg-gray-200 hover:bg-sky-300')
                                )}
                              />
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

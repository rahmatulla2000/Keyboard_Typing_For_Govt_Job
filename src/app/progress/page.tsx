'use client';
import { useEffect, useMemo, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import UsernameGate from '@/components/auth/UsernameGate';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { formatTime } from '@/lib/typing/typing-utils';
import { KEYBOARD_ROWS } from '@/lib/typing/bijoy-engine';
import {
  getProblemKeysMap,
  resetProblemKeys,
  getKeyDisplayLabel,
  getTopMissedChar,
  getBanglaCharStatsMap,
  resetBanglaCharStats,
  type KeyStat,
  type BanglaCharStat,
} from '@/lib/typing/problem-keys';
import {
  Star, Zap, Target, Clock, Flame, ChevronLeft, ChevronRight,
  RotateCcw, Keyboard, TrendingUp, BookOpen
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface ProgressData {
  performance: {
    xpPoints: number;
    level: number;
    streak: number;
    avgWpm: number;
    avgAccuracy: number;
    totalTimeSeconds: number;
    todaySeconds: number;
    dailyGoalSeconds: number;
  };
  dailyActivities: Array<{ date: string; practiceSeconds: number; sessionsCount: number }>;
  weeklyPerformance: Array<{ weekStart: string; avgWpm: number; avgAccuracy: number; wordsTyped: number; timeSpent: number }>;
  units: Array<{
    id: string;
    title: string;
    titleBn: string | null;
    language?: string;
    avgWpm: number;
    avgAccuracy: number;
    lessons: Array<{
      id: string;
      title: string;
      titleBn: string | null;
      completionPercent: number;
      avgWpm: number;
      avgAccuracy: number;
      totalTime: number;
    }>;
  }>;
}

function formatHMS(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function buildSmoothPath(pts: Array<{ x: number; y: number }>): string {
  if (pts.length === 0) return '';
  if (pts.length === 1) return `M ${pts[0].x} ${pts[0].y}`;
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[i];
    const p1 = pts[i + 1];
    const midX = (p0.x + p1.x) / 2;
    d += ` C ${midX} ${p0.y}, ${midX} ${p1.y}, ${p1.x} ${p1.y}`;
  }
  return d;
}

function formatWeekLabel(isoDate: string): string {
  const d = new Date(isoDate + 'T00:00:00');
  return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function formatWeekRange(isoDate: string): string {
  const start = new Date(isoDate + 'T00:00:00');
  const end = new Date(start);
  end.setDate(start.getDate() + 6);
  const s = start.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const e = end.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  return `Week of ${s} - ${e}`;
}

function formatLocalYMD(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export default function MyProgressPage() {
  const { token } = useAuthStore();
  const { track, setTrack } = useTrackStore();
  const isEn = track === 'EN';

  const [data, setData] = useState<ProgressData | null>(null);
  const [loading, setLoading] = useState(true);
  const [calMonth, setCalMonth] = useState<Date | null>(null);
  const [todayStr, setTodayStr] = useState<string>('');
  const [chartTab, setChartTab] = useState<'wpm' | 'accuracy' | 'words' | 'time'>('wpm');
  const [daysRange, setDaysRange] = useState<30 | 90 | 180>(180);
  const [hoverIdx, setHoverIdx] = useState<number | null>(null);
  const [problemKeysMap, setProblemKeysMap] = useState<Record<string, KeyStat>>({});
  const [banglaCharMap, setBanglaCharMap] = useState<Record<string, BanglaCharStat>>({});
  const [dailyGoalMinutes, setDailyGoalMinutes] = useState<number>(15);
  const [goalModalOpen, setGoalModalOpen] = useState<boolean>(false);
  const [customGoalInput, setCustomGoalInput] = useState<string>('15');

  useEffect(() => {
    const now = new Date();
    setCalMonth(new Date(now.getFullYear(), now.getMonth(), 1));
    setTodayStr(formatLocalYMD(now));
    setProblemKeysMap(getProblemKeysMap(track));
    setBanglaCharMap(getBanglaCharStatsMap());
    try {
      const saved = Number(localStorage.getItem('bt_daily_goal_minutes'));
      if (Number.isInteger(saved) && saved >= 1 && saved <= 180) {
        setDailyGoalMinutes(saved);
        setCustomGoalInput(String(saved));
      }
    } catch {
      // ignore
    }
  }, [track]);

  useEffect(() => {
    setLoading(true);
    let deviceId = '';
    try {
      deviceId = localStorage.getItem('bt_device_id') ?? '';
    } catch {
      deviceId = '';
    }

    fetch(`/api/user/progress?track=${track.toLowerCase()}&days=${daysRange}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(deviceId ? { 'x-device-id': deviceId } : {}),
      },
    })
      .then(r => r.json())
      .then(json => {
        if (json.success) setData(json.data);
      })
      .catch(() => toast.error(isEn ? 'Failed to load progress' : 'à¦…à¦—à§à¦°à¦—à¦¤à¦¿ à¦²à§‹à¦¡ à¦•à¦°à¦¤à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡'))
      .finally(() => setLoading(false));
  }, [token, track, daysRange, isEn]);

  // Activity map by YYYY-MM-DD
  const activityByDate = useMemo(() => {
    const map = new Map<string, { practiceSeconds: number; sessionsCount: number }>();
    for (const a of data?.dailyActivities ?? []) {
      map.set(a.date, a);
    }
    return map;
  }, [data]);

  // Build monthly calendar cells (Sun-Sat)
  const calendarDays = useMemo(() => {
    if (!calMonth) return [];
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstDayOfWeek = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: Array<{ dateStr: string; dayNum: number; inMonth: boolean }> = [];

    // Leading days from previous month
    const prevMonthLastDay = new Date(year, month, 0).getDate();
    for (let i = firstDayOfWeek - 1; i >= 0; i--) {
      const d = new Date(year, month - 1, prevMonthLastDay - i);
      cells.push({
        dateStr: formatLocalYMD(d),
        dayNum: d.getDate(),
        inMonth: false,
      });
    }

    // Current month days
    for (let dNum = 1; dNum <= daysInMonth; dNum++) {
      const d = new Date(year, month, dNum);
      cells.push({
        dateStr: formatLocalYMD(d),
        dayNum: dNum,
        inMonth: true,
      });
    }

    // Trailing days to complete last week
    let nextDay = 1;
    while (cells.length % 7 !== 0) {
      const d = new Date(year, month + 1, nextDay++);
      cells.push({
        dateStr: formatLocalYMD(d),
        dayNum: d.getDate(),
        inMonth: false,
      });
    }

    return cells;
  }, [calMonth]);

  // Problem keys sorted by miss percentage
  const topProblemKeys = useMemo(() => {
    return Object.entries(problemKeysMap)
      .filter(([, stat]) => stat.attempts >= 3 && stat.misses > 0)
      .map(([code, stat]) => ({
        code,
        label: getKeyDisplayLabel(code),
        missedChar: getTopMissedChar(stat),
        missPct: Math.round((stat.misses / stat.attempts) * 100),
        misses: stat.misses,
        attempts: stat.attempts,
      }))
      .sort((a, b) => b.missPct - a.missPct || b.misses - a.misses);
  }, [problemKeysMap]);

  const topBanglaChars = useMemo(() => {
    return Object.entries(banglaCharMap)
      .filter(([, stat]) => stat.misses > 0)
      .map(([char, stat]) => ({
        char,
        misses: stat.misses,
        attempts: stat.attempts,
        missPct: Math.round((stat.misses / Math.max(1, stat.attempts)) * 100),
        keyHint: stat.keyHint,
      }))
      .sort((a, b) => b.misses - a.misses || b.missPct - a.missPct);
  }, [banglaCharMap]);

  const missPctByCode = useMemo(() => {
    const map: Record<string, number> = {};
    for (const item of topProblemKeys) {
      map[item.code] = item.missPct;
    }
    return map;
  }, [topProblemKeys]);

  const handleResetProblemKeys = () => {
    resetProblemKeys(track);
    setProblemKeysMap({});
    if (track === 'BN') {
      resetBanglaCharStats();
      setBanglaCharMap({});
    }
    toast.success(isEn ? 'Problem keys reset!' : 'à¦ªà§à¦°à¦¬à¦²à§‡à¦® à¦•à§€ à¦°à¦¿à¦¸à§‡à¦Ÿ à¦•à¦°à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
  };

  const saveDailyGoal = (mins: number) => {
    if (!Number.isInteger(mins) || mins < 1 || mins > 180) {
      toast.error(isEn ? 'Daily goal must be between 1 and 180 minutes' : 'à¦¦à§ˆà¦¨à¦¿à¦• à¦²à¦•à§à¦·à§à¦¯ à§§ à¦¥à§‡à¦•à§‡ à§§à§®à§¦ à¦®à¦¿à¦¨à¦¿à¦Ÿà§‡à¦° à¦®à¦§à§à¦¯à§‡ à¦¹à¦¤à§‡ à¦¹à¦¬à§‡');
      return;
    }
    setDailyGoalMinutes(mins);
    setCustomGoalInput(String(mins));
    try {
      localStorage.setItem('bt_daily_goal_minutes', String(mins));
    } catch {
      // ignore
    }
    setGoalModalOpen(false);
    toast.success(isEn ? `Daily goal set to ${mins} min!` : `à¦¦à§ˆà¦¨à¦¿à¦• à¦²à¦•à§à¦·à§à¦¯ ${mins} à¦®à¦¿à¦¨à¦¿à¦Ÿ à¦¸à§‡à¦Ÿ à¦•à¦°à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡!`);
  };

  const perf = data?.performance;
  const dailyGoalSeconds = dailyGoalMinutes * 60;
  const goalPct = perf ? Math.min(100, Math.round((perf.todaySeconds / dailyGoalSeconds) * 100)) : 0;
  const xpLevelPct = perf ? (perf.xpPoints % 100) : 0;

  // Chart calculations
  const chartPoints = data?.weeklyPerformance ?? [];
  const chartValues = chartPoints.map(p =>
    chartTab === 'wpm'
      ? p.avgWpm
      : chartTab === 'accuracy'
        ? p.avgAccuracy
        : chartTab === 'words'
          ? (p.wordsTyped ?? 0)
          : Math.round(p.timeSpent / 60)
  );
  const rawMax = chartValues.length ? Math.max(...chartValues) : 10;
  const rawMin = chartValues.length ? Math.min(...chartValues) : 0;
  const pad = Math.max(2, Math.ceil((rawMax - rawMin) * 0.15));
  const maxVal = rawMax + pad;
  const minVal = Math.max(0, rawMin - pad);

  const chartCoords = chartPoints.map((_, i) => {
    const x = chartPoints.length === 1 ? 375 : 65 + (i / (chartPoints.length - 1)) * 615;
    const v = chartValues[i];
    const y = 185 - ((v - minVal) / Math.max(1, maxVal - minVal)) * 155;
    return { x, y };
  });

  // Linear regression trendline (dashed coral line)
  let trendStartY = 0;
  let trendEndY = 0;
  let trendGrowthPct = 0;
  if (chartValues.length >= 2) {
    const n = chartValues.length;
    const sumX = (n * (n - 1)) / 2;
    const sumX2 = ((n - 1) * n * (2 * n - 1)) / 6;
    const sumY = chartValues.reduce((a, b) => a + b, 0);
    const sumXY = chartValues.reduce((acc, y, idx) => acc + idx * y, 0);
    const denom = n * sumX2 - sumX * sumX;
    const slope = denom !== 0 ? (n * sumXY - sumX * sumY) / denom : 0;
    const intercept = (sumY - slope * sumX) / n;
    const y0Val = intercept;
    const y1Val = intercept + slope * (n - 1);
    trendStartY = 185 - ((y0Val - minVal) / Math.max(1, maxVal - minVal)) * 155;
    trendEndY = 185 - ((y1Val - minVal) / Math.max(1, maxVal - minVal)) * 155;
    const base = Math.max(1, chartValues[0]);
    trendGrowthPct = Math.round(((chartValues[n - 1] - chartValues[0]) / base) * 100);
  }

  const yAxisLabel = chartTab === 'wpm' ? 'WPM' : chartTab === 'accuracy' ? '%' : chartTab === 'words' ? 'Words' : 'Min';

  return (
    <DashboardLayout>
      <UsernameGate>
        <div className="bg-gray-50 dark:bg-gray-950 min-h-full">
          {/* Top Blue Progress Header */}
          <div className="bg-gradient-to-r from-sky-500 via-sky-600 to-indigo-600 text-white px-6 py-6 shadow">
            <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shadow-inner">
                  <TrendingUp size={32} className="text-amber-300" />
                </div>
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-3">
                    <h1 className="text-2xl sm:text-3xl font-bold font-bangla">
                      {isEn ? 'English Progress' : 'à¦¬à¦¾à¦‚à¦²à¦¾ à¦…à¦—à§à¦°à¦—à¦¤à¦¿ (My Progress)'}
                    </h1>
                    <div className="inline-flex bg-white/15 p-0.5 rounded-xl border border-white/25">
                      <button
                        type="button"
                        onClick={() => setTrack('BN')}
                        className={clsx(
                          'px-3 py-1 rounded-lg text-xs font-bold font-bangla transition-colors',
                          track === 'BN' ? 'bg-amber-400 text-gray-900' : 'text-white/80 hover:text-white'
                        )}
                      >
                        à¦¬à¦¾à¦‚à¦²à¦¾
                      </button>
                      <button
                        type="button"
                        onClick={() => setTrack('EN')}
                        className={clsx(
                          'px-3 py-1 rounded-lg text-xs font-bold transition-colors',
                          track === 'EN' ? 'bg-emerald-400 text-gray-900' : 'text-white/80 hover:text-white'
                        )}
                      >
                        English
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-52 bg-sky-900/50 rounded-full h-3 overflow-hidden border border-white/20">
                      <div className="h-full bg-amber-400 rounded-full transition-all" style={{ width: `${xpLevelPct}%` }} />
                    </div>
                    <span className="text-xs font-bold">
                      {isEn ? `Level ${perf?.level ?? 1}` : `à¦²à§‡à¦­à§‡à¦² ${perf?.level ?? 1}`} ({perf?.xpPoints ?? 0} XP)
                    </span>
                  </div>
                </div>
              </div>

              {/* Daily Goal Circular Ring (Clickable to set goal) */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setGoalModalOpen(o => !o)}
                  title={isEn ? 'Click to set your daily goal' : 'à¦¦à§ˆà¦¨à¦¿à¦• à¦²à¦•à§à¦·à§à¦¯ à¦ªà¦°à¦¿à¦¬à¦°à§à¦¤à¦¨ à¦•à¦°à¦¤à§‡ à¦•à§à¦²à¦¿à¦• à¦•à¦°à§à¦¨'}
                  className="flex items-center gap-3 bg-white text-gray-900 px-4 py-2.5 rounded-2xl shadow-lg hover:ring-2 hover:ring-amber-300 transition-all text-left"
                >
                  <div
                    className="w-14 h-14 rounded-full flex items-center justify-center relative"
                    style={{
                      background: `conic-gradient(${goalPct >= 100 ? '#10b981' : '#f59e0b'} ${goalPct * 3.6}deg, #e5e7eb 0deg)`,
                    }}
                  >
                    <div className="w-11 h-11 rounded-full bg-white flex flex-col items-center justify-center text-[10px] font-bold leading-tight">
                      <span className={goalPct >= 100 ? 'text-emerald-600 uppercase' : 'text-amber-500 uppercase'}>
                        {goalPct >= 100 ? 'âœ“' : (isEn ? 'Goal' : 'à¦²à¦•à§à¦·à§à¦¯')}
                      </span>
                      <span>{formatTime(perf?.todaySeconds ?? 0)}</span>
                    </div>
                  </div>
                  <div className="text-xs">
                    <div className="font-bold text-gray-800 font-bangla flex items-center gap-1.5">
                      <span>{isEn ? 'DAILY GOAL' : 'à¦¦à§ˆà¦¨à¦¿à¦• à¦²à¦•à§à¦·à§à¦¯'}</span>
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-sky-100 text-sky-700 font-semibold">
                        {isEn ? 'Edit' : 'à¦¸à§‡à¦Ÿ'}
                      </span>
                    </div>
                    <div className="text-gray-500 font-mono">
                      {formatTime(perf?.todaySeconds ?? 0)} / {formatTime(dailyGoalSeconds)}
                    </div>
                  </div>
                </button>

                {goalModalOpen && (
                  <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 w-80 bg-neutral-700 text-white rounded-xl p-5 shadow-2xl z-30 space-y-4">
                    <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 border-y-8 border-y-transparent border-l-8 border-l-neutral-700" />
                    <div className="flex items-center justify-between">
                      <h4 className="text-base font-bold font-bangla">
                        {isEn ? 'Set Your Daily Goal!' : 'à¦†à¦ªà¦¨à¦¾à¦° à¦¦à§ˆà¦¨à¦¿à¦• à¦²à¦•à§à¦·à§à¦¯ à¦¸à§‡à¦Ÿ à¦•à¦°à§à¦¨!'}
                      </h4>
                      <button
                        type="button"
                        onClick={() => setGoalModalOpen(false)}
                        className="text-neutral-300 hover:text-white text-lg leading-none"
                      >
                        Ã—
                      </button>
                    </div>
                    <div className="flex items-center gap-2 text-sm font-bangla flex-wrap">
                      <span>{isEn ? 'I will type for' : 'à¦†à¦œ à¦†à¦®à¦¿'}</span>
                      <select
                        value={customGoalInput}
                        onChange={e => setCustomGoalInput(e.target.value)}
                        className="bg-transparent border-b border-white/70 text-white font-semibold pb-0.5 pr-4 outline-none cursor-pointer"
                      >
                        {[5, 10, 15, 20, 30, 45, 60].map(m => (
                          <option key={m} value={m} className="text-gray-900">
                            {isEn ? `${m} minutes` : `${m} à¦®à¦¿à¦¨à¦¿à¦Ÿ`}
                          </option>
                        ))}
                      </select>
                      <span>{isEn ? 'today.' : 'à¦Ÿà¦¾à¦‡à¦ª à¦•à¦°à¦¬à¥¤'}</span>
                    </div>
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => saveDailyGoal(Number(customGoalInput))}
                        className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-gray-900 font-bold text-xs shadow font-bangla transition-colors"
                      >
                        {isEn ? 'Update Goal' : 'à¦²à¦•à§à¦·à§à¦¯ à¦†à¦ªà¦¡à§‡à¦Ÿ à¦•à¦°à§à¦¨'}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          <div className="p-4 sm:p-6 max-w-6xl mx-auto space-y-8">
            {loading ? (
              <div className="stat-card text-center py-12 text-gray-500 font-bangla">
                {isEn ? 'Loading progress...' : 'à¦…à¦—à§à¦°à¦—à¦¤à¦¿ à¦²à§‹à¦¡ à¦¹à¦šà§à¦›à§‡...'}
              </div>
            ) : (
              <>
                {/* 1. MY PERFORMANCE + ACTIVITY TRACKER */}
                <div className="grid lg:grid-cols-12 gap-6 items-stretch">
                  {/* Left: My Performance */}
                  <div className="lg:col-span-4 space-y-3">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white font-bangla">
                      {isEn ? 'My Performance' : 'à¦†à¦®à¦¾à¦° à¦ªà¦¾à¦°à¦«à¦°à¦®à§à¦¯à¦¾à¦¨à§à¦¸'}
                    </h2>
                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
                      {[
                        {
                          icon: <Star size={20} className="text-amber-500 fill-amber-400" />,
                          bg: 'bg-indigo-50 dark:bg-indigo-900/30',
                          label: isEn ? 'XP Points' : 'à¦…à¦°à§à¦œà¦¿à¦¤ XP',
                          val: `${perf?.xpPoints ?? 0} XP`,
                        },
                        {
                          icon: <Zap size={20} className="text-amber-500" />,
                          bg: 'bg-amber-50 dark:bg-amber-900/30',
                          label: isEn ? 'Average Speed' : 'à¦—à¦¡à¦¼ à¦—à¦¤à¦¿',
                          val: `${perf?.avgWpm ?? 0} WPM`,
                        },
                        {
                          icon: <Target size={20} className="text-rose-500" />,
                          bg: 'bg-rose-50 dark:bg-rose-900/30',
                          label: isEn ? 'Average Accuracy' : 'à¦—à¦¡à¦¼ à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾',
                          val: `${perf?.avgAccuracy ?? 0}%`,
                        },
                        {
                          icon: <Clock size={20} className="text-yellow-600" />,
                          bg: 'bg-yellow-50 dark:bg-yellow-900/30',
                          label: isEn ? 'Time Spent Typing' : 'à¦®à§‹à¦Ÿ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦¸à¦®à¦¯à¦¼',
                          val: formatHMS(perf?.totalTimeSeconds ?? 0),
                        },
                        {
                          icon: <Flame size={20} className="text-orange-500" />,
                          bg: 'bg-orange-50 dark:bg-orange-900/30',
                          label: isEn ? 'Active Streak' : 'à¦§à¦¾à¦°à¦¾à¦¬à¦¾à¦¹à¦¿à¦• à¦¸à§à¦Ÿà§à¦°à¦¿à¦•',
                          val: isEn ? `${perf?.streak ?? 0} Days` : `${perf?.streak ?? 0} à¦¦à¦¿à¦¨`,
                        },
                      ].map(row => (
                        <div key={row.label} className="flex items-center gap-3.5">
                          <div className={`w-10 h-10 rounded-full ${row.bg} flex items-center justify-center flex-shrink-0`}>
                            {row.icon}
                          </div>
                          <div>
                            <div className="text-xs text-gray-400 font-bangla">{row.label}</div>
                            <div className="text-lg font-extrabold text-gray-900 dark:text-white">{row.val}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Right: Activity Tracker Calendar */}
                  <div className="lg:col-span-8 space-y-3 flex flex-col">
                    <div className="flex items-center justify-between">
                      <h2 className="text-lg font-bold text-gray-900 dark:text-white font-bangla">
                        {isEn ? 'Activity Tracker' : 'à¦…à§à¦¯à¦¾à¦•à§à¦Ÿà¦¿à¦­à¦¿à¦Ÿà¦¿ à¦Ÿà§à¦°à§à¦¯à¦¾à¦•à¦¾à¦°'}
                      </h2>
                      <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200">
                        <button
                          type="button"
                          onClick={() => setCalMonth(m => m ? new Date(m.getFullYear(), m.getMonth() - 1, 1) : null)}
                          className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                        >
                          <ChevronLeft size={16} />
                        </button>
                        <span className="min-w-[130px] text-center">
                          {calMonth ? calMonth.toLocaleString(isEn ? 'en-US' : 'bn-BD', { month: 'long', year: 'numeric' }) : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => setCalMonth(m => m ? new Date(m.getFullYear(), m.getMonth() + 1, 1) : null)}
                          className="p-1 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-700"
                        >
                          <ChevronRight size={16} />
                        </button>
                      </div>
                    </div>

                    <div className="flex-1 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden flex">
                      <div className="flex-1 p-5 space-y-4">
                        {/* Weekday Header */}
                        <div className="grid grid-cols-7 text-center text-xs font-semibold text-gray-400">
                          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => (
                            <div key={d}>{d}</div>
                          ))}
                        </div>

                        {/* Days Grid */}
                        <div className="grid grid-cols-7 gap-y-3 text-center">
                          {calendarDays.map((cell, idx) => {
                            const act = activityByDate.get(cell.dateStr);
                            const active = (act?.practiceSeconds ?? 0) > 0;
                            const isToday = !!todayStr && cell.dateStr === todayStr;

                            return (
                              <div key={`${cell.dateStr}-${idx}`} className="flex items-center justify-center relative">
                                <div
                                  title={`${cell.dateStr}: ${formatTime(act?.practiceSeconds ?? 0)}`}
                                  className={clsx(
                                    'w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold relative transition-all',
                                    !cell.inMonth && 'opacity-30 text-gray-400',
                                    active && 'bg-sky-500 text-white shadow-md',
                                    !active && cell.inMonth && 'bg-gray-100 dark:bg-gray-700/60 text-gray-500 dark:text-gray-300',
                                    isToday && 'ring-2 ring-sky-400 ring-offset-2 dark:ring-offset-gray-800'
                                  )}
                                >
                                  {String(cell.dayNum).padStart(2, '0')}
                                  {active && (
                                    <span className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-amber-400 text-[9px] flex items-center justify-center text-gray-900 shadow">
                                      âš¡
                                    </span>
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        <div className="pt-2 border-t border-gray-100 dark:border-gray-700 flex flex-wrap gap-4 justify-center text-xs text-gray-600 dark:text-gray-300 font-bangla">
                          <span className="flex items-center gap-1.5">
                            <span className="w-3 h-3 rounded-full bg-sky-500 inline-block" />
                            <strong>{perf?.streak ?? 0} {isEn ? 'Days' : 'à¦¦à¦¿à¦¨'}</strong> {isEn ? 'Active Streak' : 'à¦…à§à¦¯à¦¾à¦•à§à¦Ÿà¦¿à¦­ à¦¸à§à¦Ÿà§à¦°à¦¿à¦•'}
                          </span>
                          <span className="flex items-center gap-1.5">
                            <Clock size={13} className="text-sky-500" />
                            {isEn ? 'Today:' : 'à¦†à¦œ:'} <strong>{formatTime(perf?.todaySeconds ?? 0)}</strong>
                          </span>
                        </div>
                      </div>

                      {/* Right Blue Streak Column */}
                      <div className="hidden sm:flex w-20 bg-sky-500 text-white flex-col items-center justify-center p-3 text-center space-y-2">
                        <div className="text-[11px] font-bold uppercase tracking-wide opacity-90">
                          {isEn ? 'Streak' : 'à¦¸à§à¦Ÿà§à¦°à¦¿à¦•'}
                        </div>
                        <div className="w-10 h-10 rounded-full bg-white text-orange-500 flex items-center justify-center shadow">
                          <Flame size={20} />
                        </div>
                        <div className="text-xl font-extrabold">{perf?.streak ?? 0}</div>
                        <div className="text-[11px] opacity-90 font-bangla">
                          {isEn ? 'Days' : 'à¦¦à¦¿à¦¨'}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. WEEKLY PERFORMANCE CHART */}
                <div className="space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <h2 className="text-lg font-bold text-gray-900 dark:text-white font-bangla">
                      {isEn ? 'Weekly Performance' : 'à¦¸à¦¾à¦ªà§à¦¤à¦¾à¦¹à¦¿à¦• à¦ªà¦¾à¦°à¦«à¦°à¦®à§à¦¯à¦¾à¦¨à§à¦¸'}
                    </h2>
                    <select
                      value={daysRange}
                      onChange={e => setDaysRange(Number(e.target.value) as 30 | 90 | 180)}
                      className="text-xs text-sky-600 dark:text-sky-400 font-semibold bg-transparent border border-sky-200 dark:border-sky-800 rounded-lg px-2.5 py-1 outline-none cursor-pointer font-bangla"
                    >
                      <option value={30}>{isEn ? 'Last 30 Days' : 'à¦—à¦¤ à§©à§¦ à¦¦à¦¿à¦¨'}</option>
                      <option value={90}>{isEn ? 'Last 90 Days' : 'à¦—à¦¤ à§¯à§¦ à¦¦à¦¿à¦¨'}</option>
                      <option value={180}>{isEn ? 'Last 180 Days' : 'à¦—à¦¤ à§§à§®à§¦ à¦¦à¦¿à¦¨'}</option>
                    </select>
                  </div>

                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm space-y-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="inline-flex bg-gray-100 dark:bg-gray-700 p-1 rounded-full gap-1 flex-wrap">
                        {[
                          { id: 'wpm', label: isEn ? 'Speed (WPM)' : 'à¦—à¦¤à¦¿ (WPM)' },
                          { id: 'accuracy', label: isEn ? 'Accuracy (%)' : 'à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾ (%)' },
                          { id: 'words', label: isEn ? 'Words Typed' : 'à¦Ÿà¦¾à¦‡à¦ªà¦•à§ƒà¦¤ à¦¶à¦¬à§à¦¦' },
                          { id: 'time', label: isEn ? 'Time Spent Typing' : 'à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦¸à¦®à¦¯à¦¼' },
                        ].map(t => (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => setChartTab(t.id as typeof chartTab)}
                            className={clsx(
                              'px-4 py-1.5 rounded-full text-xs font-bold transition-colors font-bangla',
                              chartTab === t.id
                                ? 'bg-sky-500 text-white shadow'
                                : 'text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white'
                            )}
                          >
                            {t.label}
                          </button>
                        ))}
                      </div>

                      {chartPoints.length >= 2 && (
                        <span
                          className={clsx(
                            'px-2.5 py-1 rounded-full text-xs font-bold inline-flex items-center gap-1',
                            trendGrowthPct >= 0
                              ? 'bg-emerald-50 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-300'
                              : 'bg-rose-50 dark:bg-rose-900/30 text-rose-700 dark:text-rose-300'
                          )}
                        >
                          {trendGrowthPct >= 0 ? 'â–²' : 'â–¼'} {Math.abs(trendGrowthPct)}%
                        </span>
                      )}
                    </div>

                    {chartPoints.length === 0 ? (
                      <div className="py-12 text-center text-sm text-gray-400 font-bangla">
                        {isEn
                          ? 'Complete lessons or typing tests to see your weekly chart!'
                          : 'à¦¸à¦¾à¦ªà§à¦¤à¦¾à¦¹à¦¿à¦• à¦—à§à¦°à¦¾à¦« à¦¦à§‡à¦–à¦¤à§‡ à¦²à§‡à¦¸à¦¨ à¦¬à¦¾ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿ à¦¸à¦®à§à¦ªà¦¨à§à¦¨ à¦•à¦°à§à¦¨!'}
                      </div>
                    ) : (
                      <div className="relative">
                        <svg viewBox="0 0 720 225" className="w-full h-60 overflow-visible">
                          {/* Rotated Y-Axis Title */}
                          <text
                            x={16}
                            y={108}
                            textAnchor="middle"
                            transform="rotate(-90 16 108)"
                            className="fill-gray-400 text-[10px] font-semibold"
                          >
                            {yAxisLabel}
                          </text>

                          {/* Horizontal Grid lines */}
                          {[0, 0.25, 0.5, 0.75, 1].map((ratio, idx) => {
                            const y = 185 - ratio * 155;
                            const val = Math.round(minVal + ratio * (maxVal - minVal));
                            return (
                              <g key={idx}>
                                <line x1={55} y1={y} x2={690} y2={y} stroke="currentColor" className="text-gray-200 dark:text-gray-700" strokeWidth={1} />
                                <text x={45} y={y + 4} textAnchor="end" className="fill-gray-400 text-[10px]">
                                  {val}
                                </text>
                              </g>
                            );
                          })}

                          {/* Dashed Coral Trendline */}
                          {chartCoords.length >= 2 && (
                            <line
                              x1={chartCoords[0].x}
                              y1={trendStartY}
                              x2={chartCoords[chartCoords.length - 1].x}
                              y2={trendEndY}
                              stroke="#fb7185"
                              strokeWidth={2}
                              strokeDasharray="6 5"
                            />
                          )}

                          {/* Smooth Blue Bezier Curve */}
                          {chartCoords.length > 1 && (
                            <path
                              d={buildSmoothPath(chartCoords)}
                              fill="none"
                              stroke="#2b95d6"
                              strokeWidth={2.5}
                              strokeLinecap="round"
                            />
                          )}

                          {/* Data points & X-axis labels */}
                          {chartPoints.map((pt, i) => {
                            const { x, y } = chartCoords[i];
                            const v = chartValues[i];
                            const unitStr = chartTab === 'wpm' ? ' WPM' : chartTab === 'accuracy' ? '%' : chartTab === 'words' ? ' words' : ' min';
                            return (
                              <g
                                key={pt.weekStart}
                                onMouseEnter={() => setHoverIdx(i)}
                                onMouseLeave={() => setHoverIdx(null)}
                                className="cursor-pointer"
                              >
                                <circle cx={x} cy={y} r={4.5} className="fill-white stroke-[#2b95d6]" strokeWidth={2.5} />
                                <text x={x} y={208} textAnchor="middle" className="fill-gray-400 text-[10px]">
                                  {formatWeekLabel(pt.weekStart)}
                                </text>
                                {hoverIdx === i && (
                                  <g>
                                    <rect x={Math.min(570, Math.max(50, x - 68))} y={Math.max(2, y - 48)} width={136} height={38} rx={7} className="fill-gray-700/95" />
                                    <text x={Math.min(638, Math.max(118, x))} y={Math.max(17, y - 31)} textAnchor="middle" className="fill-gray-200 text-[9.5px]">
                                      {formatWeekRange(pt.weekStart)}
                                    </text>
                                    <text x={Math.min(638, Math.max(118, x))} y={Math.max(31, y - 17)} textAnchor="middle" className="fill-white text-[11px] font-bold">
                                      {v}{unitStr}
                                    </text>
                                  </g>
                                )}
                              </g>
                            );
                          })}
                        </svg>
                      </div>
                    )}
                  </div>
                </div>

                {/* 3. TOP PROBLEM KEYS + KEYBOARD ACCURACY BREAKDOWN */}
                <div className="space-y-3">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white font-bangla">
                    {isEn ? 'Your Top Problem Keys' : 'à¦†à¦ªà¦¨à¦¾à¦° à¦¸à¦®à¦¸à§à¦¯à¦¾à¦¯à§à¦•à§à¦¤ à¦•à§€à¦¸à¦®à§‚à¦¹ (Problem Keys)'}
                  </h2>

                  <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700 shadow-sm space-y-6">
                    {!isEn ? (
                      topBanglaChars.length === 0 ? (
                        <p className="text-sm text-gray-500 font-bangla">
                          à¦à¦–à¦¨à§‹ à¦•à§‹à¦¨à§‹ à¦¸à¦®à¦¸à§à¦¯à¦¾à¦¯à§à¦•à§à¦¤ à¦¬à¦¾à¦‚à¦²à¦¾ à¦¬à¦°à§à¦£ à¦°à§‡à¦•à¦°à§à¦¡ à¦¹à¦¯à¦¼à¦¨à¦¿à¥¤ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦…à¦¨à§à¦¶à§€à¦²à¦¨ à¦•à¦°à¦²à§‡ à¦¯à§‡à¦¸à¦¬ à¦¬à¦°à§à¦£ (à¦¯à§‡à¦®à¦¨: à¦¸, à¦…, à¦•) à¦­à§à¦² à¦¹à¦šà§à¦›à§‡ à¦¤à¦¾à¦° à¦¸à¦‚à¦–à§à¦¯à¦¾ à¦“ à¦¶à¦¤à¦¾à¦‚à¦¶ à¦à¦–à¦¾à¦¨à§‡ à¦¦à§‡à¦–à¦¾à¦¬à§‡à¥¤
                        </p>
                      ) : (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                          {topBanglaChars.slice(0, 8).map(bc => (
                            <div key={bc.char} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700">
                              <div className="w-11 h-11 rounded-lg border-2 border-red-200 dark:border-red-800 bg-white dark:bg-gray-800 flex items-center justify-center font-bangla font-bold text-xl text-red-600 shadow-sm">
                                {bc.char}
                              </div>
                              <div className="text-xs min-w-0">
                                <div className="text-gray-700 dark:text-gray-300 font-bangla font-semibold truncate">
                                  &ldquo;{bc.char}&rdquo; ({bc.misses} à¦¬à¦¾à¦° à¦­à§à¦²)
                                </div>
                                <div className="font-bold text-red-600 text-sm">
                                  {bc.missPct}% {bc.keyHint ? <span className="text-[11px] font-mono text-gray-400 font-normal">Â· {bc.keyHint}</span> : null}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )
                    ) : topProblemKeys.length === 0 ? (
                      <p className="text-sm text-gray-500 font-bangla">
                        No problem keys detected yet! Keep typing lessons or tests and any missed keys will appear here.
                      </p>
                    ) : (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                        {topProblemKeys.slice(0, 4).map(pk => {
                          const displayChar = pk.label;
                          return (
                            <div key={pk.code} className="flex items-center gap-3 p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-100 dark:border-gray-700">
                              <div className="w-11 h-11 rounded-lg border-2 border-red-200 dark:border-red-800 bg-white dark:bg-gray-800 flex items-center justify-center font-mono font-bold text-lg text-red-600 shadow-sm">
                                {displayChar}
                              </div>
                              <div className="text-xs">
                                <div className="text-gray-500 dark:text-gray-400">
                                  Missed &ldquo;{displayChar}&rdquo; ({pk.misses}x)
                                </div>
                                <div className="font-bold text-red-600 text-sm">
                                  {pk.missPct}% of the time
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}

                    {/* Keyboard Accuracy Heatmap (English only) */}
                    <div className="pt-4 border-t border-gray-100 dark:border-gray-700 space-y-3">
                      {isEn && (
                        <>
                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <span className="font-bold text-gray-700 dark:text-gray-200">
                              Keyboard Accuracy Breakdown
                            </span>
                            <div className="flex items-center gap-4 text-gray-500">
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded bg-red-600 inline-block" /> Top Problem Keys
                              </span>
                              <span className="inline-flex items-center gap-1.5">
                                <span className="w-3 h-3 rounded bg-rose-300 inline-block" /> Needs Improvement
                              </span>
                            </div>
                          </div>

                          <div className="bg-white dark:bg-gray-900 rounded-2xl p-4 border border-gray-200 dark:border-gray-700 overflow-x-auto">
                            <div className="space-y-1.5 min-w-[640px] max-w-[760px] mx-auto">
                              {[
                                [...KEYBOARD_ROWS[0], 'Backspace'],
                                ['Tab', ...KEYBOARD_ROWS[1]],
                                ['CapsLock', ...KEYBOARD_ROWS[2], 'Enter'],
                                ['ShiftLeft', ...KEYBOARD_ROWS[3], 'ShiftRight'],
                                ['ControlLeft', 'AltLeft', 'Space', 'AltRight', 'ControlRight'],
                              ].map((row, rIdx) => {
                                const shiftedPairs: Record<string, [string, string]> = {
                                  Backquote: ['~', '`'], Digit1: ['!', '1'], Digit2: ['@', '2'], Digit3: ['#', '3'],
                                  Digit4: ['$', '4'], Digit5: ['%', '5'], Digit6: ['^', '6'], Digit7: ['&', '7'],
                                  Digit8: ['*', '8'], Digit9: ['(', '9'], Digit0: [')', '0'], Minus: ['_', '-'],
                                  Equal: ['+', '='], BracketLeft: ['{', '['], BracketRight: ['}', ']'], Backslash: ['|', '\\'],
                                  Semicolon: [':', ';'], Quote: ['"', "'"], Comma: ['<', ','], Period: ['>', '.'], Slash: ['?', '/'],
                                };
                                const modifiers = new Set(['Backspace', 'Tab', 'CapsLock', 'Enter', 'ShiftLeft', 'ShiftRight', 'ControlLeft', 'AltLeft', 'AltRight', 'ControlRight', 'Space']);

                                const modWidths: Record<string, number> = {
                                  Backspace: 1.85, Tab: 1.5, CapsLock: 1.75, Enter: 1.85,
                                  ShiftLeft: 2.35, ShiftRight: 2.35, ControlLeft: 1.4,
                                  AltLeft: 1.35, AltRight: 1.35, ControlRight: 1.4,
                                };

                                return (
                                  <div key={rIdx} className="flex items-center gap-1.5">
                                    {row.map(code => {
                                      const isMod = modifiers.has(code);
                                      const missPct = isMod ? 0 : (missPctByCode[code] ?? 0);
                                      const label = getKeyDisplayLabel(code).toLowerCase();
                                      const pair = shiftedPairs[code];
                                      const wMult = modWidths[code] ?? 1;

                                      return (
                                        <div
                                          key={code}
                                          style={{
                                            width: code === 'Space' ? undefined : `${wMult * 44}px`,
                                            flex: code === 'Space' ? '1' : undefined,
                                          }}
                                          title={!isMod && missPct > 0 ? `${label}: ${missPct}% missed` : undefined}
                                          className={clsx(
                                            'h-11 rounded-md flex flex-col items-center justify-center font-mono transition-colors select-none',
                                            isMod && 'bg-gray-100/90 dark:bg-gray-800/80 border border-gray-200/70 dark:border-gray-700',
                                            !isMod && missPct >= 8 && 'bg-[#d32f2f] text-white font-bold shadow-sm',
                                            !isMod && missPct > 0 && missPct < 8 && 'bg-[#e5989b] text-white font-bold',
                                            !isMod && missPct === 0 && 'bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400 border border-gray-200/70 dark:border-gray-700'
                                          )}
                                        >
                                          {!isMod && pair ? (
                                            <div className="flex flex-col items-center leading-tight text-[10px]">
                                              <span className="opacity-70">{pair[0]}</span>
                                              <span className="font-bold text-[11px]">{pair[1]}</span>
                                            </div>
                                          ) : !isMod ? (
                                            <span className="text-sm font-bold">{label}</span>
                                          ) : null}
                                        </div>
                                      );
                                    })}
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </>
                      )}

                      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                        <button
                          type="button"
                          onClick={handleResetProblemKeys}
                          className="text-xs font-semibold text-red-500 hover:text-red-600 flex items-center gap-1 font-bangla"
                        >
                          <RotateCcw size={13} /> {isEn ? 'Reset Problem Keys' : 'à¦ªà§à¦°à¦¬à¦²à§‡à¦® à¦•à§€ à¦°à¦¿à¦¸à§‡à¦Ÿ à¦•à¦°à§à¦¨'}
                        </button>

                        <Link
                          href={!isEn && topBanglaChars.length > 0
                            ? `/practice?chars=${encodeURIComponent(topBanglaChars.slice(0, 6).map(c => `${c.char} ${c.char} ${c.char}`).join(' '))}`
                            : '/practice'}
                          className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-500 text-gray-900 font-bold text-xs flex items-center gap-1.5 shadow font-bangla"
                        >
                          <Keyboard size={14} /> {isEn ? 'Practice Problem Keys' : 'à¦ªà§à¦°à¦¬à¦²à§‡à¦® à¦•à§€ à¦…à¦¨à§à¦¶à§€à¦²à¦¨ à¦•à¦°à§à¦¨'}
                        </Link>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 4. LESSON PROGRESS BREAKDOWN */}
                <div className="space-y-4">
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white font-bangla flex items-center gap-2">
                    <BookOpen size={20} className="text-sky-600" />
                    {isEn ? 'Lesson Progress' : 'à¦²à§‡à¦¸à¦¨ à¦…à¦—à§à¦°à¦—à¦¤à¦¿ (Lesson Progress)'}
                  </h2>

                  {(data?.units ?? []).map(unit => (
                    <div key={unit.id} className="bg-sky-500 rounded-2xl p-5 text-white shadow-lg space-y-4">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <span className="px-2.5 py-0.5 rounded-full bg-white/20 text-xs font-bold">
                            {unit.language === 'en' ? 'English' : 'à¦¬à¦¾à¦‚à¦²à¦¾'}
                          </span>
                          <h3 className="text-xl font-bold font-bangla">
                            {unit.language === 'en' ? unit.title : (unit.titleBn ?? unit.title)}
                          </h3>
                        </div>
                        <div className="text-xs sm:text-sm font-semibold bg-white/15 px-3.5 py-1 rounded-full">
                          {isEn
                            ? `Avg Speed: ${unit.avgWpm} WPM / Avg Accuracy: ${unit.avgAccuracy}%`
                            : `à¦—à¦¡à¦¼ à¦—à¦¤à¦¿: ${unit.avgWpm} WPM / à¦—à¦¡à¦¼ à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾: ${unit.avgAccuracy}%`}
                        </div>
                      </div>

                      <div className="bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 rounded-xl overflow-x-auto">
                        <table className="w-full text-sm text-left">
                          <thead className="border-b border-gray-100 dark:border-gray-800 text-xs text-gray-500 font-bangla">
                            <tr>
                              <th className="px-5 py-3">{isEn ? 'Lesson' : 'à¦²à§‡à¦¸à¦¨'}</th>
                              <th className="px-5 py-3">{isEn ? 'Completion' : 'à¦¸à¦®à§à¦ªà¦¨à§à¦¨'}</th>
                              <th className="px-5 py-3">{isEn ? 'Speed' : 'à¦—à¦¤à¦¿'}</th>
                              <th className="px-5 py-3">{isEn ? 'Accuracy' : 'à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾'}</th>
                              <th className="px-5 py-3">{isEn ? 'Time' : 'à¦¸à¦®à¦¯à¦¼'}</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                            {unit.lessons.map(lesson => (
                              <tr key={lesson.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/60">
                                <td className="px-5 py-3 font-medium font-bangla">
                                  {unit.language === 'en' ? lesson.title : (lesson.titleBn ?? lesson.title)}
                                </td>
                                <td className="px-5 py-3 w-44">
                                  <div className="relative h-5 bg-gray-200 dark:bg-gray-700 rounded overflow-hidden">
                                    <div
                                      className="h-full bg-sky-500 transition-all"
                                      style={{ width: `${lesson.completionPercent}%` }}
                                    />
                                    <span className="absolute inset-0 flex items-center px-2 text-[11px] font-bold text-white drop-shadow">
                                      {lesson.completionPercent}%
                                    </span>
                                  </div>
                                </td>
                                <td className="px-5 py-3 font-semibold text-gray-700 dark:text-gray-300">
                                  {lesson.avgWpm > 0 ? `${lesson.avgWpm} WPM` : '-'}
                                </td>
                                <td className="px-5 py-3 font-semibold text-emerald-600 dark:text-emerald-400">
                                  {lesson.avgAccuracy > 0 ? `${lesson.avgAccuracy}%` : '-'}
                                </td>
                                <td className="px-5 py-3 font-mono text-xs text-gray-500">
                                  {lesson.totalTime > 0 ? formatTime(lesson.totalTime) : '-'}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  ))}
                </div>
              </>
            )}
          </div>
        </div>
      </UsernameGate>
    </DashboardLayout>
  );
}

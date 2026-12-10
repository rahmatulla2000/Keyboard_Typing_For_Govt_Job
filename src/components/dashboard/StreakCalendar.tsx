'use client';
import { useEffect, useState } from 'react';
import { Flame, Clock, Zap, Target, Settings } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { formatTime } from '@/lib/typing/typing-utils';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

function formatHMS(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export default function StreakCalendar({ refreshTrigger = 0 }: { refreshTrigger?: number }) {
  const { token } = useAuthStore();
  const { track } = useTrackStore();
  const isEn = track === 'EN';

  const [avgWpm, setAvgWpm] = useState(0);
  const [avgAccuracy, setAvgAccuracy] = useState(0);
  const [todaySeconds, setTodaySeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [streak, setStreak] = useState(0);
  const [xpPoints, setXpPoints] = useState(0);
  const [level, setLevel] = useState(1);

  const [dailyGoalMinutes, setDailyGoalMinutes] = useState(15);
  const [goalOpen, setGoalOpen] = useState(false);
  const [customMin, setCustomMin] = useState('15');

  useEffect(() => {
    try {
      const saved = Number(localStorage.getItem('bt_daily_goal_minutes'));
      if (Number.isInteger(saved) && saved >= 1 && saved <= 180) {
        setDailyGoalMinutes(saved);
        setCustomMin(String(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    let deviceId = '';
    try {
      deviceId = localStorage.getItem('bt_device_id') ?? '';
    } catch {
      deviceId = '';
    }

    fetch(`/api/user/progress?track=${track.toLowerCase()}`, {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(deviceId ? { 'x-device-id': deviceId } : {}),
      },
    })
      .then(r => r.json())
      .then(json => {
        if (json.success && json.data?.performance) {
          const p = json.data.performance;
          setAvgWpm(p.avgWpm ?? 0);
          setAvgAccuracy(p.avgAccuracy ?? 0);
          setTodaySeconds(p.todaySeconds ?? 0);
          setTotalSeconds(p.totalTimeSeconds ?? 0);
          setStreak(p.streak ?? 0);
          setXpPoints(p.xpPoints ?? 0);
          setLevel(p.level ?? 1);
        }
      })
      .catch(() => {});
  }, [token, track, refreshTrigger]);

  const saveGoal = (mins: number) => {
    if (!Number.isInteger(mins) || mins < 1 || mins > 180) {
      toast.error(isEn ? 'Enter 1 to 180 minutes' : 'à§§ à¦¥à§‡à¦•à§‡ à§§à§®à§¦ à¦®à¦¿à¦¨à¦¿à¦Ÿà§‡à¦° à¦®à¦§à§à¦¯à§‡ à¦¦à¦¿à¦¨');
      return;
    }
    setDailyGoalMinutes(mins);
    setCustomMin(String(mins));
    try {
      localStorage.setItem('bt_daily_goal_minutes', String(mins));
    } catch {
      // ignore
    }
    setGoalOpen(false);
    toast.success(isEn ? `Daily goal set to ${mins} min` : `à¦¦à§ˆà¦¨à¦¿à¦• à¦²à¦•à§à¦·à§à¦¯ ${mins} à¦®à¦¿à¦¨à¦¿à¦Ÿ à¦¸à§‡à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡`);
  };

  const goalSeconds = dailyGoalMinutes * 60;
  const goalPct = Math.min(100, Math.round((todaySeconds / goalSeconds) * 100));
  const xpPct = xpPoints % 100;

  return (
    <div className="space-y-2">
      <div className="bg-white dark:bg-gray-800 rounded-2xl px-5 py-3.5 border border-gray-200 dark:border-gray-700 shadow-sm flex flex-wrap items-center justify-between gap-4">
        {/* Left: Level & XP Progress Bar */}
        <div className="min-w-[190px] flex-1 max-w-xs">
          <div className="relative h-7 bg-gray-100 dark:bg-gray-700 rounded-md overflow-hidden border border-gray-200 dark:border-gray-600">
            <div
              className="h-full bg-sky-500 transition-all duration-500"
              style={{ width: `${Math.max(12, xpPct)}%` }}
            />
            <span className="absolute inset-0 flex items-center px-3 text-xs font-bold text-white drop-shadow font-bangla">
              {isEn ? `Level ${level} (${xpPoints} XP)` : `à¦²à§‡à¦­à§‡à¦² ${level} (${xpPoints} XP)`}
            </span>
          </div>
        </div>

        {/* Center: Avg. Speed | Avg. Acc. | Typing Time */}
        <div className="flex flex-wrap items-center gap-6">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 flex items-center justify-center text-amber-500">
              <Zap size={18} className="fill-amber-400" />
            </div>
            <div>
              <div className="text-[11px] text-gray-400 font-bangla">
                {isEn ? 'Avg. Speed' : 'à¦—à¦¡à¦¼ à¦—à¦¤à¦¿'}
              </div>
              <div className="text-lg font-extrabold text-gray-800 dark:text-white leading-tight">
                {avgWpm} <span className="text-xs font-semibold text-gray-500">WPM</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-rose-50 dark:bg-rose-900/30 border border-rose-200 dark:border-rose-700 flex items-center justify-center text-rose-500">
              <Target size={18} />
            </div>
            <div>
              <div className="text-[11px] text-gray-400 font-bangla">
                {isEn ? 'Avg. Acc.' : 'à¦—à¦¡à¦¼ à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾'}
              </div>
              <div className="text-lg font-extrabold text-gray-800 dark:text-white leading-tight">
                {avgAccuracy}<span className="text-xs font-semibold text-gray-500">%</span>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 flex items-center justify-center text-emerald-600">
              <Clock size={18} />
            </div>
            <div>
              <div className="text-[11px] text-gray-400 font-bangla">
                {isEn ? 'Typing Time' : 'à¦®à§‹à¦Ÿ à¦¸à¦®à¦¯à¦¼'}
              </div>
              <div className="text-lg font-extrabold text-gray-800 dark:text-white leading-tight font-mono">
                {formatHMS(totalSeconds)}
              </div>
            </div>
          </div>
        </div>

        {/* Right: Daily Goal Circular Ring */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setGoalOpen(o => !o)}
            title={isEn ? 'Set Daily Goal' : 'à¦¦à§ˆà¦¨à¦¿à¦• à¦²à¦•à§à¦·à§à¦¯ à¦¸à§‡à¦Ÿ à¦•à¦°à§à¦¨'}
            className="flex items-center gap-3 px-2 py-1 rounded-2xl hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center shadow-sm"
              style={{
                background: `conic-gradient(${goalPct >= 100 ? '#10b981' : '#f59e0b'} ${goalPct * 3.6}deg, #e5e7eb 0deg)`,
              }}
            >
              <div className="w-[54px] h-[54px] rounded-full bg-white dark:bg-gray-800 flex flex-col items-center justify-center leading-tight">
                <span className="text-[8px] font-bold text-amber-600 uppercase tracking-tight">
                  âš¡ {isEn ? 'Goal' : 'à¦²à¦•à§à¦·à§à¦¯'}
                </span>
                <span className="text-xs font-extrabold text-gray-800 dark:text-white font-mono">
                  {formatTime(todaySeconds)}
                </span>
                <span className="text-[9px] text-gray-400 font-mono flex items-center gap-0.5">
                  /{formatTime(goalSeconds)} <Settings size={8} />
                </span>
              </div>
            </div>
          </button>

          {goalOpen && (
            <div className="absolute right-full mr-3 top-1/2 -translate-y-1/2 w-80 bg-neutral-700 text-white rounded-xl p-5 shadow-2xl z-30 space-y-4">
              {/* Right pointer arrow */}
              <div className="absolute -right-2 top-1/2 -translate-y-1/2 w-0 h-0 border-y-8 border-y-transparent border-l-8 border-l-neutral-700" />
              <div className="flex items-center justify-between">
                <h4 className="text-base font-bold font-bangla">
                  {isEn ? 'Set Your Daily Goal!' : 'à¦†à¦ªà¦¨à¦¾à¦° à¦¦à§ˆà¦¨à¦¿à¦• à¦²à¦•à§à¦·à§à¦¯ à¦¸à§‡à¦Ÿ à¦•à¦°à§à¦¨!'}
                </h4>
                <button
                  type="button"
                  onClick={() => setGoalOpen(false)}
                  className="text-neutral-300 hover:text-white text-lg leading-none"
                >
                  Ã—
                </button>
              </div>
              <div className="flex items-center gap-2 text-sm font-bangla flex-wrap">
                <span>{isEn ? 'I will type for' : 'à¦†à¦œ à¦†à¦®à¦¿'}</span>
                <select
                  value={customMin}
                  onChange={e => setCustomMin(e.target.value)}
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
                  onClick={() => saveGoal(Number(customMin))}
                  className="px-4 py-2 rounded-lg bg-amber-400 hover:bg-amber-300 text-gray-900 font-bold text-xs shadow font-bangla transition-colors"
                >
                  {isEn ? 'Update Goal' : 'à¦²à¦•à§à¦·à§à¦¯ à¦†à¦ªà¦¡à§‡à¦Ÿ à¦•à¦°à§à¦¨'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Active Streak Line */}
      <div className="flex justify-end px-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-sky-600 dark:text-sky-400 font-bangla">
          <span className="w-5 h-5 rounded-full bg-sky-500 text-white inline-flex items-center justify-center">
            <Flame size={12} />
          </span>
          {streak} {isEn ? 'Day Active Streak' : 'à¦¦à¦¿à¦¨ à¦…à§à¦¯à¦¾à¦•à§à¦Ÿà¦¿à¦­ à¦¸à§à¦Ÿà§à¦°à¦¿à¦•'}
        </span>
      </div>
    </div>
  );
}

'use client';
import { useEffect, useState } from 'react';
import { Flame, Clock, Calendar } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { formatTime } from '@/lib/typing-utils';
import { clsx } from 'clsx';

interface DayActivity {
  date: string;
  practiceSeconds: number;
  sessionsCount: number;
}

export default function StreakCalendar({ refreshTrigger = 0 }: { refreshTrigger?: number }) {
  const { token } = useAuthStore();
  const [todaySeconds, setTodaySeconds] = useState(0);
  const [totalSeconds, setTotalSeconds] = useState(0);
  const [streak, setStreak] = useState(0);
  const [calendar, setCalendar] = useState<DayActivity[]>([]);

  useEffect(() => {
    let deviceId = '';
    try {
      deviceId = localStorage.getItem('bt_device_id') ?? '';
    } catch {
      deviceId = '';
    }

    fetch('/api/user/streak', {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(deviceId ? { 'x-device-id': deviceId } : {}),
      },
    })
      .then(r => r.json())
      .then(json => {
        if (json.success && json.data) {
          setTodaySeconds(json.data.todaySeconds ?? 0);
          setTotalSeconds(json.data.totalSeconds ?? 0);
          setStreak(json.data.streak ?? 0);
          setCalendar(json.data.calendar ?? []);
        }
      })
      .catch(() => {});
  }, [token, refreshTrigger]);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 shadow-sm space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <Calendar size={18} className="text-indigo-600" />
          <h3 className="font-bold text-gray-900 dark:text-white font-bangla text-sm">
            দৈনিক অনুশীলন ও স্ট্রিক ক্যালেন্ডার
          </h3>
        </div>

        <div className="flex items-center gap-3 text-xs font-bangla">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-600 font-bold">
            <Flame size={13} /> {streak} দিন স্ট্রিক
          </span>
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/20 text-indigo-600 font-semibold">
            <Clock size={13} /> আজ: {formatTime(todaySeconds)}
          </span>
          <span className="text-gray-400 hidden sm:inline">
            মোট: {formatTime(totalSeconds)}
          </span>
        </div>
      </div>

      {/* 35-day heatmap grid (5 rows x 7 cols or 35 cols on desktop) */}
      <div className="grid grid-cols-7 sm:grid-cols-12 md:grid-cols-18 lg:grid-cols-35 gap-1.5" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(18px, 1fr))' }}>
        {calendar.map(day => {
          const mins = Math.round(day.practiceSeconds / 60);
          const level =
            day.practiceSeconds === 0
              ? 0
              : day.practiceSeconds < 120
                ? 1
                : day.practiceSeconds < 300
                  ? 2
                  : 3;

          return (
            <div
              key={day.date}
              title={`${day.date}: ${formatTime(day.practiceSeconds)} (${day.sessionsCount} সেশন)`}
              className={clsx(
                'h-5 rounded transition-colors cursor-default flex items-center justify-center text-[9px] font-mono',
                level === 0 && 'bg-gray-100 dark:bg-gray-700/60 text-gray-400',
                level === 1 && 'bg-emerald-200 dark:bg-emerald-900/60 text-emerald-900 dark:text-emerald-200',
                level === 2 && 'bg-emerald-400 dark:bg-emerald-700 text-white',
                level === 3 && 'bg-emerald-600 dark:bg-emerald-500 text-white font-bold'
              )}
            >
              {mins > 0 ? mins : ''}
            </div>
          );
        })}
      </div>

      <div className="flex items-center justify-between text-[11px] text-gray-400 font-bangla">
        <span>গত ৩৫ দিনের অনুশীলন</span>
        <div className="flex items-center gap-1.5">
          <span>কম</span>
          <span className="w-3 h-3 rounded bg-gray-100 dark:bg-gray-700 inline-block" />
          <span className="w-3 h-3 rounded bg-emerald-200 inline-block" />
          <span className="w-3 h-3 rounded bg-emerald-400 inline-block" />
          <span className="w-3 h-3 rounded bg-emerald-600 inline-block" />
          <span>বেশি</span>
        </div>
      </div>
    </div>
  );
}

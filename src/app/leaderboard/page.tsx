'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useTrackStore } from '@/store/track-store';
import { Trophy, Zap, Medal, Globe } from 'lucide-react';
import { clsx } from 'clsx';

interface XpEntry {
  id: string;
  name: string;
  username?: string | null;
  xpPoints: number;
  level: number;
  streak: number;
  _count: { lessonProgress: number; typingSessions: number };
}

interface WpmEntry {
  id: string;
  wpm: number;
  accuracy: number;
  user: { id: string; name: string; username?: string | null; level: number; xpPoints: number };
  session: { mode: string; duration: number };
}

export default function LeaderboardPage() {
  const { track } = useTrackStore();
  const isEn = track === 'EN';
  const [scope, setScope] = useState<'global' | 'bn' | 'en'>(isEn ? 'en' : 'global');
  const [tab, setTab] = useState<'wpm' | 'xp'>('wpm');
  const [xpList, setXpList] = useState<XpEntry[]>([]);
  const [wpmList, setWpmList] = useState<WpmEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?type=${tab}&scope=${scope}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          if (tab === 'xp') setXpList(json.data);
          else setWpmList(json.data);
        }
      })
      .finally(() => setLoading(false));
  }, [tab, scope]);

  return (
    <DashboardLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">
              {isEn ? 'Leaderboard' : 'লিডারবোর্ড'}
            </h1>
            <p className="text-gray-500 text-sm font-bangla mt-1">
              {scope === 'global'
                ? (isEn ? 'Global Ranking (Bangla + English)' : 'গ্লোবাল র‍্যাংকিং (বাংলা + English)')
                : scope === 'bn'
                  ? (isEn ? 'Bangla Typing Leaderboard (Avro & Bijoy)' : 'বাংলা টাইপিং লিডারবোর্ড (Avro ও বিজয়)')
                  : 'English Typing Leaderboard'}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setTab('wpm')}
              className={clsx('px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 font-bangla', tab === 'wpm' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300')}
            >
              <Zap size={16} /> {isEn ? 'WPM (Typing Test)' : 'WPM (টাইপিং টেস্ট)'}
            </button>
            <button
              onClick={() => setTab('xp')}
              className={clsx('px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 font-bangla', tab === 'xp' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300')}
            >
              <Trophy size={16} /> {isEn ? 'XP Ranking' : 'XP র‍্যাংকিং'}
            </button>
          </div>
        </div>

        {/* Scope Switcher: Global / Bangla / English */}
        <div className="flex flex-wrap gap-2">
          {[
            { id: 'global', label: isEn ? '🌐 Global' : '🌐 গ্লোবাল (Global)' },
            { id: 'bn', label: isEn ? '🇧🇩 Bangla Leaderboard' : '🇧🇩 বাংলা লিডারবোর্ড' },
            { id: 'en', label: '🇬🇧 English Leaderboard' },
          ].map(s => (
            <button
              key={s.id}
              onClick={() => setScope(s.id as typeof scope)}
              className={clsx(
                'px-4 py-2 rounded-xl text-xs font-bold font-bangla transition-colors flex items-center gap-1.5',
                scope === s.id
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:border-sky-300'
              )}
            >
              {s.id === 'global' && <Globe size={14} />}
              {s.label}
            </button>
          ))}
        </div>

        <div className="stat-card overflow-hidden p-0">
          {loading ? (
            <div className="p-8 text-center text-gray-500 font-bangla">{isEn ? 'Loading...' : 'লোড হচ্ছে...'}</div>
          ) : tab === 'xp' ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {xpList.length === 0 ? (
                <div className="p-8 text-center text-gray-500 font-bangla">{isEn ? 'No data available' : 'কোনো তথ্য নেই'}</div>
              ) : xpList.map((u, idx) => (
                <Link
                  key={u.id}
                  href={`/profile/${encodeURIComponent(u.username || u.id)}`}
                  className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className={clsx('w-8 text-center font-bold', idx < 3 ? 'text-amber-500 text-lg' : 'text-gray-400')}>
                    {idx === 0 ? <Medal className="inline text-amber-500" size={20} /> : idx + 1}
                  </div>
                  <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center font-bold text-indigo-600 font-bangla">
                    {(u.name?.[0] ?? u.username?.[0] ?? 'U').toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 dark:text-white hover:text-indigo-600 font-bangla">
                      {u.name} {u.username && <span className="text-xs text-indigo-500 font-mono">@{u.username}</span>}
                    </div>
                    <div className="text-xs text-gray-400 font-bangla">
                      {isEn ? `Level ${u.level} · ${u._count.lessonProgress} lessons completed` : `স্তর ${u.level} · ${u._count.lessonProgress} লেসন সম্পন্ন`}
                    </div>
                  </div>
                  <div className="xp-badge">⚡ {u.xpPoints} XP</div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {wpmList.length === 0 ? (
                <div className="p-8 text-center text-gray-500 font-bangla">{isEn ? 'No typing test results yet' : 'এখনো কোনো টেস্ট ফলাফল নেই'}</div>
              ) : wpmList.map((r, idx) => (
                <Link
                  key={r.id}
                  href={`/profile/${encodeURIComponent(r.user.username || r.user.id)}`}
                  className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <div className={clsx('w-8 text-center font-bold', idx < 3 ? 'text-amber-500 text-lg' : 'text-gray-400')}>
                    {idx === 0 ? <Medal className="inline text-amber-500" size={20} /> : idx + 1}
                  </div>
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center font-bold text-purple-600 font-bangla">
                    {(r.user.name?.[0] ?? r.user.username?.[0] ?? 'U').toUpperCase()}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 dark:text-white hover:text-indigo-600 font-bangla">
                      {r.user.name} {r.user.username && <span className="text-xs text-indigo-500 font-mono">@{r.user.username}</span>}
                    </div>
                    <div className="text-xs text-gray-400">{r.session.mode} · {r.accuracy}% accuracy</div>
                  </div>
                  <div className="text-lg font-bold text-indigo-600">{r.wpm} WPM</div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

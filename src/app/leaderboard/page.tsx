'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { Trophy, Zap, Medal } from 'lucide-react';
import { clsx } from 'clsx';

interface XpEntry {
  id: string;
  name: string;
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
  const [tab, setTab] = useState<'xp' | 'wpm'>('xp');
  const [xpList, setXpList] = useState<XpEntry[]>([]);
  const [wpmList, setWpmList] = useState<WpmEntry[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    fetch(`/api/leaderboard?type=${tab}`)
      .then(r => r.json())
      .then(json => {
        if (json.success) {
          if (tab === 'xp') setXpList(json.data);
          else setWpmList(json.data);
        }
      })
      .finally(() => setLoading(false));
  }, [tab]);

  return (
    <DashboardLayout>
      <div className="p-6 max-w-4xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">লিডারবোর্ড</h1>
            <p className="text-gray-500 text-sm font-bangla mt-1">
              {tab === 'wpm' ? 'শুধুমাত্র টাইপিং টেস্টের সেরা WPM র‍্যাংকিং' : 'সেরা বাংলা টাইপিস্টদের র‍্যাংকিং'}
            </p>
          </div>

          <div className="flex gap-2">
            <button
              onClick={() => setTab('xp')}
              className={clsx('px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 font-bangla', tab === 'xp' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300')}
            >
              <Trophy size={16} /> XP র‍্যাংকিং
            </button>
            <button
              onClick={() => setTab('wpm')}
              className={clsx('px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 font-bangla', tab === 'wpm' ? 'bg-indigo-600 text-white' : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300')}
            >
              <Zap size={16} /> WPM স্পিড
            </button>
          </div>
        </div>

        <div className="stat-card overflow-hidden p-0">
          {loading ? (
            <div className="p-8 text-center text-gray-500 font-bangla">লোড হচ্ছে...</div>
          ) : tab === 'xp' ? (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {xpList.length === 0 ? (
                <div className="p-8 text-center text-gray-500 font-bangla">কোনো তথ্য নেই</div>
              ) : xpList.map((u, idx) => (
                <div key={u.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className={clsx('w-8 text-center font-bold', idx < 3 ? 'text-amber-500 text-lg' : 'text-gray-400')}>
                    {idx === 0 ? <Medal className="inline text-amber-500" size={20} /> : idx + 1}
                  </div>
                  <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center font-bold text-indigo-600 font-bangla">
                    {u.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 dark:text-white font-bangla">{u.name}</div>
                    <div className="text-xs text-gray-400 font-bangla">স্তর {u.level} · {u._count.lessonProgress} লেসন সম্পন্ন</div>
                  </div>
                  <div className="xp-badge">⚡ {u.xpPoints} XP</div>
                </div>
              ))}
            </div>
          ) : (
            <div className="divide-y divide-gray-100 dark:divide-gray-700">
              {wpmList.length === 0 ? (
                <div className="p-8 text-center text-gray-500 font-bangla">এখনো কোনো টেস্ট ফলাফল নেই</div>
              ) : wpmList.map((r, idx) => (
                <div key={r.id} className="flex items-center gap-4 p-4 hover:bg-gray-50 dark:hover:bg-gray-800/50">
                  <div className={clsx('w-8 text-center font-bold', idx < 3 ? 'text-amber-500 text-lg' : 'text-gray-400')}>
                    {idx + 1}
                  </div>
                  <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900 rounded-full flex items-center justify-center font-bold text-purple-600 font-bangla">
                    {r.user.name[0]}
                  </div>
                  <div className="flex-1">
                    <div className="font-semibold text-gray-900 dark:text-white font-bangla">{r.user.name}</div>
                    <div className="text-xs text-gray-400">{r.session.mode} · {r.accuracy}% accuracy</div>
                  </div>
                  <div className="text-lg font-bold text-indigo-600">{r.wpm} WPM</div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}

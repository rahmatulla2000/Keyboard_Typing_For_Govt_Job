'use client';
import { Suspense, useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useTrackStore } from '@/store/track-store';
import { formatTime } from '@/lib/typing/typing-utils';
import {
  ArrowLeft, Globe, Award, Zap, Target, Flame, Clock, CheckCircle, History, User as UserIcon
} from 'lucide-react';
import { clsx } from 'clsx';

interface PublicUser {
  id: string;
  name: string;
  username: string | null;
  avatar: string | null;
  bio: string | null;
  country: string | null;
  countryCode: string | null;
  xpPoints: number;
  level: number;
  streak: number;
  createdAt: string;
}

interface PublicStats {
  totalSessions: number;
  testCount: number;
  avgWpm: number;
  bestWpm: number;
  avgAccuracy: number;
  bestAccuracy: number;
  totalTime: number;
  lessonsCompleted: number;
  certificatesCount: number;
}

interface RecentSession {
  id: string;
  mode: string;
  isTest: boolean;
  wpm: number;
  accuracy: number;
  timeSpent: number;
  createdAt: string;
}

function countryFlag(code?: string | null): string {
  if (!code || code.length !== 2) return '🌍';
  const upper = code.toUpperCase();
  return String.fromCodePoint(...[...upper].map(c => 127397 + c.charCodeAt(0)));
}

function PublicProfileContent() {
  const params = useParams<{ id: string }>();
  const { track } = useTrackStore();
  const isEn = track === 'EN';

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<PublicUser | null>(null);
  const [stats, setStats] = useState<PublicStats | null>(null);
  const [sessions, setSessions] = useState<RecentSession[]>([]);

  useEffect(() => {
    if (!params?.id) return;
    setLoading(true);
    fetch(`/api/user/profile/${encodeURIComponent(params.id)}`)
      .then(r => r.json())
      .then(json => {
        if (json.success && json.data) {
          setUser(json.data.user);
          setStats(json.data.stats);
          setSessions(json.data.recentSessions ?? []);
        }
      })
      .finally(() => setLoading(false));
  }, [params?.id]);

  const xpIntoLevel = (user?.xpPoints ?? 0) % 100;

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
        <Link
          href="/leaderboard"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-indigo-600 hover:text-indigo-700 font-bangla"
        >
          <ArrowLeft size={16} /> {isEn ? 'Back to Leaderboard' : 'লিডারবোর্ডে ফিরে যান'}
        </Link>

        {loading ? (
          <div className="stat-card text-center py-12 text-gray-500 font-bangla">
            {isEn ? 'Loading profile...' : 'প্রোফাইল লোড হচ্ছে...'}
          </div>
        ) : !user || !stats ? (
          <div className="stat-card text-center py-12 text-gray-500 font-bangla">
            {isEn ? 'Profile not found' : 'প্রোফাইল পাওয়া যায়নি'}
          </div>
        ) : (
          <>
            <div className="bg-gradient-to-r from-indigo-600 via-sky-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
              <div className="flex flex-wrap items-center gap-5">
                <div className="w-20 h-20 rounded-full bg-white/20 border-4 border-white/50 overflow-hidden flex items-center justify-center shadow-lg">
                  {user.avatar ? (
                    <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-3xl font-bold">
                      {(user.name?.[0] ?? user.username?.[0] ?? 'U').toUpperCase()}
                    </span>
                  )}
                </div>

                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <h1 className="text-2xl sm:text-3xl font-bold font-bangla">{user.name}</h1>
                    {user.username && (
                      <span className="px-2.5 py-0.5 rounded-full bg-white/15 font-mono text-xs">
                        @{user.username}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-sky-100">
                    <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full font-semibold">
                      <span>{countryFlag(user.countryCode)}</span>
                      <span>{user.country ?? 'Bangladesh'}</span>
                    </span>
                    <span className="opacity-85">
                      {isEn ? 'Joined' : 'যোগদান'}: {new Date(user.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  {user.bio && <p className="text-xs sm:text-sm text-indigo-100 pt-1 font-bangla">{user.bio}</p>}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase text-sky-700 dark:text-sky-400 font-bangla">
                    {isEn ? 'TOTAL SESSIONS' : 'মোট সেশন'}
                  </div>
                  <div className="text-3xl font-extrabold text-sky-700 dark:text-white mt-1">{stats.totalSessions}</div>
                  <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla">
                    {stats.testCount} {isEn ? 'Typing Tests' : 'টি টেস্ট'}
                  </div>
                </div>
                <CheckCircle size={30} className="text-sky-500 opacity-80" />
              </div>

              <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase text-sky-700 dark:text-sky-400 font-bangla">
                    {isEn ? 'SPEED (AVG.)' : 'গড় গতি (WPM)'}
                  </div>
                  <div className="text-3xl font-extrabold text-sky-700 dark:text-white mt-1">
                    {stats.avgWpm} <span className="text-lg font-bold">WPM</span>
                  </div>
                  <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla">
                    {isEn ? `Best ${stats.bestWpm} WPM` : `সর্বোচ্চ ${stats.bestWpm} WPM`}
                  </div>
                </div>
                <Zap size={30} className="text-indigo-500 opacity-80" />
              </div>

              <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase text-sky-700 dark:text-sky-400 font-bangla">
                    {isEn ? 'ACCURACY (AVG.)' : 'গড় নির্ভুলতা'}
                  </div>
                  <div className="text-3xl font-extrabold text-sky-700 dark:text-white mt-1">
                    {stats.avgAccuracy}%
                  </div>
                  <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla">
                    {isEn ? `Best ${stats.bestAccuracy}%` : `সর্বোচ্চ ${stats.bestAccuracy}%`}
                  </div>
                </div>
                <Target size={30} className="text-emerald-500 opacity-80" />
              </div>

              <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="text-xs font-bold uppercase text-sky-700 dark:text-sky-400 font-bangla">
                    {isEn ? 'XP LEVEL' : 'XP লেভেল'}
                  </div>
                  <UserIcon size={20} className="text-purple-500 opacity-80" />
                </div>
                <div className="text-3xl font-extrabold text-sky-700 dark:text-white">
                  {user.level} <span className="text-sm font-semibold text-gray-500">({user.xpPoints} XP)</span>
                </div>
                <div className="w-full h-2 bg-white dark:bg-gray-700 rounded-full overflow-hidden">
                  <div className="h-full bg-sky-600 rounded-full" style={{ width: `${xpIntoLevel}%` }} />
                </div>
              </div>

              <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase text-sky-700 dark:text-sky-400 font-bangla">
                    {isEn ? 'STREAK & TIME' : 'স্ট্রিক ও সময়'}
                  </div>
                  <div className="text-3xl font-extrabold text-sky-700 dark:text-white mt-1">
                    {user.streak} <span className="text-base font-bold font-bangla">{isEn ? 'days' : 'দিন'}</span>
                  </div>
                  <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 flex items-center gap-1">
                    <Clock size={12} /> {formatTime(stats.totalTime)}
                  </div>
                </div>
                <Flame size={30} className="text-orange-500 opacity-80" />
              </div>

              <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                <div>
                  <div className="text-xs font-bold uppercase text-sky-700 dark:text-sky-400 font-bangla">
                    {isEn ? 'COUNTRY & CERTS' : 'দেশ ও সার্টিফিকেট'}
                  </div>
                  <div className="text-xl font-extrabold text-sky-700 dark:text-white mt-1 flex items-center gap-1.5">
                    <span>{countryFlag(user.countryCode)}</span>
                    <span>{user.country ?? 'Bangladesh'}</span>
                  </div>
                  <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla flex items-center gap-1">
                    <Award size={12} /> {stats.certificatesCount} {isEn ? 'Certificates' : 'টি সার্টিফিকেট'}
                  </div>
                </div>
                <Globe size={30} className="text-sky-600 opacity-80" />
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
                <History size={18} className="text-sky-600" />
                <h2 className="font-bold text-gray-900 dark:text-white font-bangla">
                  {isEn ? 'Recent Typing History' : 'সাম্প্রতিক টাইপিং হিস্ট্রি'}
                </h2>
              </div>

              {sessions.length === 0 ? (
                <div className="p-8 text-center text-sm text-gray-500 font-bangla">
                  {isEn ? 'No typing sessions yet.' : 'এখনো কোনো টাইপিং সেশন নেই।'}
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-sky-600 text-white text-xs uppercase font-bangla">
                      <tr>
                        <th className="px-5 py-3">{isEn ? 'Date & Time' : 'তারিখ ও সময়'}</th>
                        <th className="px-5 py-3">{isEn ? 'Category' : 'ধরন'}</th>
                        <th className="px-5 py-3">{isEn ? 'Mode' : 'পদ্ধতি'}</th>
                        <th className="px-5 py-3">{isEn ? 'Speed' : 'গতি'}</th>
                        <th className="px-5 py-3">{isEn ? 'Accuracy' : 'নির্ভুলতা'}</th>
                        <th className="px-5 py-3">{isEn ? 'Time' : 'সময়'}</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {sessions.map((s, idx) => (
                        <tr key={s.id} className={clsx(idx % 2 === 1 && 'bg-gray-50/50 dark:bg-gray-800/40')}>
                          <td className="px-5 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">
                            {new Date(s.createdAt).toLocaleString()}
                          </td>
                          <td className="px-5 py-3 font-bangla">
                            <span className={clsx('px-2.5 py-0.5 rounded-full text-xs font-semibold', s.isTest ? 'bg-indigo-100 text-indigo-700' : 'bg-emerald-100 text-emerald-700')}>
                              {s.isTest ? (isEn ? 'Typing Test' : 'টাইপিং টেস্ট') : (isEn ? 'Lesson / Practice' : 'লেসন / অনুশীলন')}
                            </span>
                          </td>
                          <td className="px-5 py-3 font-mono text-xs">{s.mode}</td>
                          <td className="px-5 py-3 font-bold text-sky-700 dark:text-sky-400">{Math.round(s.wpm * 10) / 10} WPM</td>
                          <td className="px-5 py-3 text-emerald-600 font-semibold">{Math.round(s.accuracy * 10) / 10}%</td>
                          <td className="px-5 py-3 font-mono text-xs text-gray-500">{formatTime(s.timeSpent)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

export default function PublicProfilePage() {
  return (
    <Suspense
      fallback={
        <div className="p-12 text-center text-gray-500 font-bangla">Loading...</div>
      }
    >
      <PublicProfileContent />
    </Suspense>
  );
}

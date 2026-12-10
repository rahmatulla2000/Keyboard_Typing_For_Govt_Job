'use client';
import { useState } from 'react';
import { Keyboard, BookOpen, Zap, Trophy, Clock, Target, TrendingUp, Award, ChevronRight, Play, Calendar, Flame } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { getTypingLevel } from '@/lib/typing/typing-utils';
import DashboardLayout from '@/components/layout/DashboardLayout';
import StreakCalendar from '@/components/dashboard/StreakCalendar';

// ─── STAT CARDS ───────────────────────────────────────────────────────────────
function StatCard({ icon, title, value, subtitle, color }: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  subtitle?: string;
  color: string;
}) {
  return (
    <div className="stat-card">
      <div className={`w-12 h-12 ${color} rounded-2xl flex items-center justify-center mb-4`}>
        {icon}
      </div>
      <div className="text-2xl font-bold text-gray-900 dark:text-white mb-1 font-bangla">{value}</div>
      <div className="text-sm font-medium text-gray-700 dark:text-gray-300 font-bangla">{title}</div>
      {subtitle && <div className="text-xs text-gray-400 mt-1 font-bangla">{subtitle}</div>}
    </div>
  );
}

// ─── QUICK PRACTICE CARD ──────────────────────────────────────────────────────
function QuickPracticeCard({ isEn }: { isEn: boolean }) {
  return (
    <div className="bg-gradient-to-br from-indigo-600 to-indigo-800 rounded-2xl p-6 text-white">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="font-bold text-lg font-bangla">{isEn ? 'Quick Practice' : 'দ্রুত অনুশীলন'}</h3>
          <p className="text-indigo-200 text-sm font-bangla">{isEn ? 'Start typing right now' : 'এখনই টাইপিং শুরু করুন'}</p>
        </div>
        <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center">
          <Keyboard size={24} />
        </div>
      </div>
      {isEn ? (
        <div className="grid grid-cols-2 gap-3">
          <Link href="/practice" className="bg-white/20 hover:bg-white/30 rounded-xl px-4 py-3 text-sm font-medium text-center transition-colors">
            English Practice
          </Link>
          <Link href="/test" className="bg-white/20 hover:bg-white/30 rounded-xl px-4 py-3 text-sm font-medium text-center transition-colors">
            Speed Test
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Link href="/practice?mode=AVRO" className="bg-white/20 hover:bg-white/30 rounded-xl px-4 py-3 text-sm font-medium text-center transition-colors font-bangla">
            Avro প্র্যাকটিস
          </Link>
          <Link href="/practice?mode=BIJOY" className="bg-white/20 hover:bg-white/30 rounded-xl px-4 py-3 text-sm font-medium text-center transition-colors font-bangla">
            বিজয় প্র্যাকটিস
          </Link>
        </div>
      )}
    </div>
  );
}

// ─── PROGRESS SECTION ─────────────────────────────────────────────────────────
function ProgressSection({ lessonsCompleted = 3, totalLessons = 24, isEn }: { lessonsCompleted?: number; totalLessons?: number; isEn: boolean }) {
  const percent = Math.round((lessonsCompleted / totalLessons) * 100);
  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900 dark:text-white font-bangla">{isEn ? 'Lesson Progress' : 'লেসনের অগ্রগতি'}</h3>
        <span className="text-sm text-indigo-600 font-semibold">{percent}%</span>
      </div>
      <div className="progress-bar mb-4">
        <div className="progress-fill" style={{ width: `${percent}%` }} />
      </div>
      <div className="flex justify-between text-sm text-gray-500 font-bangla">
        <span>{lessonsCompleted} {isEn ? 'completed' : 'সম্পন্ন'}</span>
        <span>{totalLessons - lessonsCompleted} {isEn ? 'remaining' : 'বাকি'}</span>
      </div>
      <Link href="/courses" className="mt-4 btn-primary w-full text-center text-sm py-2 inline-block font-bangla">
        {isEn ? 'Continue Lessons' : 'পরবর্তী লেসন'} <ChevronRight size={16} className="inline" />
      </Link>
    </div>
  );
}

// ─── RECENT RESULTS TABLE ─────────────────────────────────────────────────────
function RecentResults({ isEn }: { isEn: boolean }) {
  const results = isEn
    ? [
        { date: 'Today', wpm: 42, accuracy: 96.5, mode: 'English QWERTY', duration: '1 min' },
        { date: 'Yesterday', wpm: 38, accuracy: 94.0, mode: 'English QWERTY', duration: '3 min' },
        { date: '2 days ago', wpm: 35, accuracy: 91.5, mode: 'English QWERTY', duration: '5 min' },
      ]
    : [
        { date: 'আজ', wpm: 32, accuracy: 94.5, mode: 'Avro', duration: '১ মিনিট' },
        { date: 'গতকাল', wpm: 28, accuracy: 91.0, mode: 'Avro', duration: '৩ মিনিট' },
        { date: '২ দিন আগে', wpm: 25, accuracy: 88.0, mode: 'বিজয়', duration: '৫ মিনিট' },
      ];

  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900 dark:text-white font-bangla">{isEn ? 'Recent Results' : 'সাম্প্রতিক ফলাফল'}</h3>
        <Link href="/test" className="text-xs text-indigo-600 hover:text-indigo-700 font-bangla">{isEn ? 'Take Test' : 'সব দেখুন'}</Link>
      </div>
      <div className="space-y-3">
        {results.map((r, i) => (
          <div key={i} className="flex items-center justify-between py-2 border-b border-gray-100 dark:border-gray-700 last:border-0">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
                <Keyboard size={16} className="text-indigo-600" />
              </div>
              <div>
                <div className="text-sm font-medium text-gray-900 dark:text-white font-bangla">{r.mode} · {r.duration}</div>
                <div className="text-xs text-gray-400 font-bangla">{r.date}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-bold text-indigo-600">{r.wpm} WPM</div>
              <div className="text-xs text-gray-400">{r.accuracy}%</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── ACHIEVEMENTS ─────────────────────────────────────────────────────────────
function AchievementsSection({ isEn }: { isEn: boolean }) {
  const badges = isEn
    ? [
        { icon: '🎯', name: 'First Step', desc: 'Complete 1 lesson', earned: true },
        { icon: '⚡', name: '30 WPM', desc: 'Reach 30 WPM', earned: true },
        { icon: '🔥', name: '7-Day Streak', desc: '7 consecutive days', earned: false },
        { icon: '🏆', name: 'Accuracy Pro', desc: '95%+ accuracy', earned: false },
      ]
    : [
        { icon: '🎯', name: 'প্রথম পদক্ষেপ', desc: 'প্রথম লেসন সম্পন্ন', earned: true },
        { icon: '⚡', name: '৩০ WPM', desc: '৩০ WPM অর্জন', earned: true },
        { icon: '🔥', name: '৭ দিনের ধারা', desc: '৭ দিন ধারাবাহিক', earned: false },
        { icon: '🏆', name: 'নির্ভুল টাইপার', desc: '৯৫%+ নির্ভুলতা', earned: false },
      ];

  return (
    <div className="stat-card">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-bold text-gray-900 dark:text-white font-bangla">{isEn ? 'Achievements' : 'পুরস্কার'}</h3>
        <Link href="/certificates" className="text-xs text-indigo-600 font-bangla">{isEn ? 'Certificates' : 'সব দেখুন'}</Link>
      </div>
      <div className="grid grid-cols-4 gap-3">
        {badges.map((b) => (
          <div key={b.name} className={`achievement-badge ${!b.earned ? 'opacity-40 grayscale' : ''}`}>
            <span className="text-2xl">{b.icon}</span>
            <span className="text-xs text-center text-gray-600 dark:text-gray-400 font-bangla leading-tight">{b.name}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── STUDENT DASHBOARD PAGE ───────────────────────────────────────────────────
export default function StudentDashboard() {
  const { user } = useAuthStore();
  const { track } = useTrackStore();
  const isEn = track === 'EN';
  const level = getTypingLevel(32); // Demo WPM

  return (
    <DashboardLayout>
      <div className="p-6 space-y-6 max-w-7xl mx-auto">
        {/* Welcome */}
        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">
              {isEn ? `Welcome, ${user?.name ?? 'Learner'} 👋` : `স্বাগতম, ${user?.name ?? 'শিক্ষার্থী'} 👋`}
            </h1>
            <p className="text-gray-500 dark:text-gray-400 mt-1 text-sm font-bangla">
              {isEn ? 'How much typing will you practice today?' : 'আজকে কতটুকু টাইপিং অনুশীলন করবেন?'}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <div className="xp-badge">
              ⚡ {user?.xpPoints ?? 0} XP
            </div>
            <div className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-orange-50 dark:bg-orange-900/20 text-orange-600 text-xs font-semibold">
              <Flame size={14} /> {isEn ? '3 days' : '3 দিন'}
            </div>
          </div>
        </div>

        {/* Level badge */}
        <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl" style={{ backgroundColor: level.color + '20' }}>
          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: level.color }} />
          <span className="text-sm font-semibold font-bangla" style={{ color: level.color }}>
            {isEn ? `Level: ${level.level}` : `স্তর: ${level.labelBn} (${level.level})`}
          </span>
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={<Zap size={22} className="text-white" />} color="bg-indigo-500" title={isEn ? 'Typing Speed' : 'টাইপিং স্পিড'} value={isEn ? '32 WPM' : '৩২ WPM'} subtitle={isEn ? 'Best: 38 WPM' : 'সর্বোচ্চ: ৩৮ WPM'} />
          <StatCard icon={<Target size={22} className="text-white" />} color="bg-green-500" title={isEn ? 'Accuracy' : 'নির্ভুলতা'} value={isEn ? '94.5%' : '৯৪.৫%'} subtitle={isEn ? 'Average' : 'গড়'} />
          <StatCard icon={<BookOpen size={22} className="text-white" />} color="bg-purple-500" title={isEn ? 'Lessons Done' : 'লেসন সম্পন্ন'} value={isEn ? '3' : '৩'} subtitle={isEn ? 'Total 10' : 'মোট ২৪টি'} />
          <StatCard icon={<Clock size={22} className="text-white" />} color="bg-amber-500" title={isEn ? 'Practice Time' : 'অনুশীলন সময়'} value={isEn ? '2 hrs' : '২ ঘণ্টা'} subtitle={isEn ? 'This week' : 'এই সপ্তাহে'} />
        </div>

        {/* Main content grid */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Left col - 2 wide */}
          <div className="lg:col-span-2 space-y-6">
            <QuickPracticeCard isEn={isEn} />

            {/* Continue learning */}
            <div className="stat-card">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-bold text-gray-900 dark:text-white font-bangla">{isEn ? 'Continue Learning' : 'চলুন শিখতে থাকি'}</h3>
                <Link href="/courses" className="text-xs text-indigo-600 font-bangla">{isEn ? 'All Lessons' : 'সব লেসন'}</Link>
              </div>
              <div className="space-y-3">
                {(isEn
                  ? [
                      { title: 'Home Row Keys (ASDF JKL;)', course: 'Beginner', progress: 100, locked: false },
                      { title: 'Top & Bottom Rows', course: 'Beginner', progress: 60, locked: false },
                      { title: 'Common English Words', course: 'Intermediate', progress: 0, locked: false },
                      { title: 'BD Govt Job Passages', course: 'Advanced', progress: 0, locked: true },
                    ]
                  : [
                      { title: 'বাংলা স্বরবর্ণ', course: 'শুরু করা যাক', progress: 100, locked: false },
                      { title: 'বাংলা ব্যঞ্জনবর্ণ', course: 'শুরু করা যাক', progress: 60, locked: false },
                      { title: 'কার ও ফলা', course: 'শুরু করা যাক', progress: 0, locked: false },
                      { title: 'যুক্তবর্ণ', course: 'মধ্যবর্তী', progress: 0, locked: true },
                    ]
                ).map((lesson, i) => (
                  <div key={i} className={`flex items-center gap-4 p-3 rounded-xl border ${lesson.locked ? 'opacity-50 border-gray-100 dark:border-gray-700' : 'border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer'}`}>
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-sm font-bold ${lesson.progress === 100 ? 'bg-green-100 dark:bg-green-900/30 text-green-600' : 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600'}`}>
                      {lesson.progress === 100 ? '✓' : i + 1}
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900 dark:text-white font-bangla">{lesson.title}</div>
                      <div className="text-xs text-gray-400 font-bangla">{lesson.course}</div>
                      {lesson.progress > 0 && (
                        <div className="progress-bar mt-1.5 h-1">
                          <div className="progress-fill h-full" style={{ width: `${lesson.progress}%` }} />
                        </div>
                      )}
                    </div>
                    {!lesson.locked && <Play size={16} className="text-indigo-400" />}
                    {lesson.locked && <span className="text-sm">🔒</span>}
                  </div>
                ))}
              </div>
            </div>

            <RecentResults isEn={isEn} />
            <StreakCalendar />
          </div>

          {/* Right col */}
          <div className="space-y-6">
            <ProgressSection lessonsCompleted={3} totalLessons={isEn ? 10 : 24} isEn={isEn} />

            {/* Daily goal */}
            <div className="stat-card">
              <div className="flex items-center gap-2 mb-4">
                <Calendar size={18} className="text-indigo-500" />
                <h3 className="font-bold text-gray-900 dark:text-white font-bangla">{isEn ? "Today's Goals" : 'আজকের লক্ষ্য'}</h3>
              </div>
              <div className="space-y-3">
                {(isEn
                  ? [
                      { label: '15 min practice', done: true },
                      { label: 'Complete 1 lesson', done: false },
                      { label: 'Take 1 speed test', done: false },
                    ]
                  : [
                      { label: '১৫ মিনিট অনুশীলন', done: true },
                      { label: '১ লেসন সম্পন্ন', done: false },
                      { label: '১টি স্পিড টেস্ট', done: false },
                    ]
                ).map((g, i) => (
                  <div key={i} className="flex items-center gap-3 text-sm font-bangla">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center ${g.done ? 'bg-green-500' : 'border-2 border-gray-300 dark:border-gray-600'}`}>
                      {g.done && <span className="text-white text-xs">✓</span>}
                    </div>
                    <span className={g.done ? 'line-through text-gray-400' : 'text-gray-700 dark:text-gray-300'}>{g.label}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Leaderboard preview */}
            <div className="stat-card">
              <div className="flex items-center gap-2 mb-4">
                <Trophy size={18} className="text-amber-500" />
                <h3 className="font-bold text-gray-900 dark:text-white font-bangla">{isEn ? 'Leaderboard' : 'লিডারবোর্ড'}</h3>
              </div>
              <div className="space-y-2">
                {(isEn
                  ? [
                      { rank: 1, name: 'Rahela Begum', wpm: 72, me: false },
                      { rank: 2, name: 'Sakib Hasan', wpm: 64, me: false },
                      { rank: 7, name: 'You', wpm: 42, me: true },
                    ]
                  : [
                      { rank: 1, name: 'রাহেলা বেগম', wpm: 65, me: false },
                      { rank: 2, name: 'সাকিব হাসান', wpm: 58, me: false },
                      { rank: 7, name: 'আপনি', wpm: 32, me: true },
                    ]
                ).map((entry) => (
                  <div key={entry.rank} className={`flex items-center gap-3 p-2 rounded-xl ${entry.me ? 'bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800' : ''}`}>
                    <span className={`text-sm font-bold w-6 text-center ${entry.rank <= 3 ? 'text-amber-500' : 'text-gray-400'}`}>
                      {entry.rank}
                    </span>
                    <div className="w-7 h-7 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center text-xs font-bold text-indigo-600 font-bangla">
                      {entry.name[0]}
                    </div>
                    <div className="flex-1 text-sm font-bangla text-gray-700 dark:text-gray-300">{entry.name}</div>
                    <div className="text-sm font-bold text-indigo-600">{entry.wpm} WPM</div>
                  </div>
                ))}
              </div>
              <Link href="/leaderboard" className="mt-3 text-xs text-center block text-indigo-600 hover:text-indigo-700 font-bangla">
                {isEn ? 'View Full Leaderboard →' : 'সম্পূর্ণ তালিকা দেখুন →'}
              </Link>
            </div>

            <AchievementsSection isEn={isEn} />
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}

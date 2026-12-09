'use client';
import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTrackStore } from '@/store/track-store';
import { Menu, X, Keyboard, ChevronRight, BookOpen, Zap, Trophy, Users, Star, ArrowRight, Play, CheckCircle, BarChart3, Shield, Globe, GraduationCap, Moon, Sun } from 'lucide-react';

// ─── HERO SECTION ─────────────────────────────────────────────────────────────
function HeroSection() {
  const router = useRouter();
  const { track, setTrack } = useTrackStore();

  const startTrack = (chosen: 'BN' | 'EN', dest: string) => {
    setTrack(chosen);
    router.push(dest);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slate-950 via-indigo-950 to-purple-950 text-white">
      {/* Decorative circles */}
      <div className="absolute top-16 right-10 w-96 h-96 bg-indigo-500/15 rounded-full blur-3xl" />
      <div className="absolute bottom-10 left-10 w-80 h-80 bg-emerald-500/15 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24 space-y-10">
        {/* Top Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-1.5 rounded-full text-xs sm:text-sm font-medium">
            <Zap size={15} className="text-amber-400" />
            <span>Typing Bangla and English — All-in-One Govt Job Typing Platform</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-bold leading-tight">
            Learn <span className="text-emerald-300">English</span> &amp;{' '}
            <span className="font-bangla text-transparent bg-clip-text bg-gradient-to-r from-amber-300 to-orange-400">
              বাংলা টাইপিং
            </span>{' '}
            Together
          </h1>
          <p className="text-indigo-200 text-sm sm:text-base font-bangla">
            একটি প্ল্যাটফর্মেই ইংরেজি ও বাংলা টাইপিং শিখুন — নিচের যেকোনো একটি সেকশন সিলেক্ট করে শুরু করুন
          </p>
        </div>

        {/* Two Equal Sections: Left = English, Right = Bangla */}
        <div className="grid md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* LEFT SECTION: ENGLISH TYPING */}
          <div
            onClick={() => startTrack('EN', '/courses')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') startTrack('EN', '/courses'); }}
            className={`group cursor-pointer rounded-3xl p-6 sm:p-8 border-2 transition-all flex flex-col justify-between bg-gradient-to-br from-emerald-950/90 via-teal-900/50 to-slate-900/80 backdrop-blur-xl shadow-2xl hover:-translate-y-1 ${
              track === 'EN'
                ? 'border-emerald-400 ring-4 ring-emerald-400/20'
                : 'border-white/20 hover:border-emerald-400/70'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                  🇬🇧 English Typing
                </span>
                <span className="text-xs text-emerald-300 font-semibold">QWERTY Standard</span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1.5">
                  Start English Typing
                </h2>
                <p className="text-emerald-100/80 text-sm leading-relaxed">
                  Complete English touch typing workflow — every page, lesson, test &amp; certificate in English.
                </p>
              </div>

              <ul className="space-y-1.5 text-xs sm:text-sm text-emerald-100/90">
                <li className="flex items-center gap-2"><CheckCircle size={15} className="text-emerald-400 flex-shrink-0" /> Structured QWERTY Lessons (Home Row to Govt Passages)</li>
                <li className="flex items-center gap-2"><CheckCircle size={15} className="text-emerald-400 flex-shrink-0" /> Free Practice Drills &amp; English Notepad</li>
                <li className="flex items-center gap-2"><CheckCircle size={15} className="text-emerald-400 flex-shrink-0" /> Govt Job English Speed Test + Verified PDF Certificate</li>
              </ul>

              {/* Mini English Preview */}
              <div className="bg-black/35 rounded-2xl p-3.5 border border-white/10 font-mono text-xs sm:text-sm">
                <span className="text-emerald-400">The quick brown fox</span>{' '}
                <span className="border-b-2 border-amber-400 text-white">jumps</span>{' '}
                <span className="text-slate-400">over the lazy dog.</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-3 gap-2" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => startTrack('EN', '/courses')}
                className="col-span-3 py-3 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors shadow-lg"
              >
                <Play size={17} /> Start English Lessons <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => startTrack('EN', '/practice')}
                className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <Keyboard size={14} /> Practice
              </button>
              <button
                type="button"
                onClick={() => startTrack('EN', '/test')}
                className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <Zap size={14} /> Speed Test
              </button>
              <button
                type="button"
                onClick={() => startTrack('EN', '/leaderboard')}
                className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors"
              >
                <Trophy size={14} /> Ranking
              </button>
            </div>
          </div>

          {/* RIGHT SECTION: BANGLA TYPING */}
          <div
            onClick={() => startTrack('BN', '/courses')}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') startTrack('BN', '/courses'); }}
            className={`group cursor-pointer rounded-3xl p-6 sm:p-8 border-2 transition-all flex flex-col justify-between bg-gradient-to-br from-indigo-950/90 via-purple-900/50 to-slate-900/80 backdrop-blur-xl shadow-2xl hover:-translate-y-1 ${
              track === 'BN'
                ? 'border-amber-400 ring-4 ring-amber-400/20'
                : 'border-white/20 hover:border-amber-400/70'
            }`}
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-xs font-bold font-bangla">
                  🇧🇩 বাংলা টাইপিং
                </span>
                <span className="text-xs text-indigo-200 font-bangla font-semibold">বিজয় ও Avro ফোনেটিক</span>
              </div>

              <div>
                <h2 className="text-2xl sm:text-3xl font-bold text-white mb-1.5 font-bangla">
                  বাংলা টাইপিং শুরু করুন
                </h2>
                <p className="text-indigo-100/80 text-sm leading-relaxed font-bangla">
                  সম্পূর্ণ বাংলা ইন্টারফেস — বিজয় ও Avro ফোনেটিক লেসন, নোটপ্যাড, টেস্ট এবং বাংলা সার্টিফিকেট।
                </p>
              </div>

              <ul className="space-y-1.5 text-xs sm:text-sm text-indigo-100/90 font-bangla">
                <li className="flex items-center gap-2"><CheckCircle size={15} className="text-amber-400 flex-shrink-0" /> স্বরবর্ণ, ব্যঞ্জনবর্ণ, কার-ফলা ও সম্পূর্ণ যুক্তবর্ণ লেসন</li>
                <li className="flex items-center gap-2"><CheckCircle size={15} className="text-amber-400 flex-shrink-0" /> ফ্রি বাংলা নোটপ্যাড, বিজয় ও যুক্তবর্ণ নির্দেশিকা</li>
                <li className="flex items-center gap-2"><CheckCircle size={15} className="text-amber-400 flex-shrink-0" /> সরকারি চাকরির বাংলা টাইপিং টেস্ট + PDF সার্টিফিকেট</li>
              </ul>

              {/* Mini Bangla Preview */}
              <div className="bg-black/35 rounded-2xl p-3.5 border border-white/10 font-bangla text-sm sm:text-base">
                <span className="text-green-400">আমার সোনার বাংলা</span>{' '}
                <span className="border-b-2 border-amber-400 text-white">আমি</span>{' '}
                <span className="text-indigo-300">তোমায় ভালোবাসি</span>
              </div>
            </div>

            <div className="mt-5 pt-4 border-t border-white/10 grid grid-cols-3 gap-2" onClick={(e) => e.stopPropagation()}>
              <button
                type="button"
                onClick={() => startTrack('BN', '/courses')}
                className="col-span-3 py-3 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 transition-colors font-bangla shadow-lg"
              >
                <Play size={17} /> বাংলা লেসন শুরু করুন <ArrowRight size={16} />
              </button>
              <button
                type="button"
                onClick={() => startTrack('BN', '/practice')}
                className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors font-bangla"
              >
                <Keyboard size={14} /> অনুশীলন
              </button>
              <button
                type="button"
                onClick={() => startTrack('BN', '/test')}
                className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors font-bangla"
              >
                <Zap size={14} /> টেস্ট
              </button>
              <button
                type="button"
                onClick={() => startTrack('BN', '/leaderboard')}
                className="py-2 px-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-xs flex items-center justify-center gap-1 transition-colors font-bangla"
              >
                <Trophy size={14} /> লিডারবোর্ড
              </button>
            </div>
          </div>
        </div>

        {/* Combined Global Leaderboard Banner */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white/10 backdrop-blur-md border border-white/15 rounded-2xl px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-sky-500/20 border border-sky-400/40 flex items-center justify-center text-sky-300">
              <Globe size={20} />
            </div>
            <div>
              <div className="font-bold text-sm sm:text-base text-white font-bangla">
                🌐 Global Leaderboard · বাংলা + English Combined Rankings
              </div>
              <div className="text-xs text-indigo-200 font-bangla">
                বাংলা লিডারবোর্ড, English Leaderboard এবং গ্লোবাল র‍্যাংকিং একসাথে দেখুন
              </div>
            </div>
          </div>
          <Link
            href="/leaderboard"
            className="px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs sm:text-sm inline-flex items-center gap-2 transition-colors"
          >
            <Trophy size={15} /> View Global Leaderboard
          </Link>
        </div>
      </div>
    </section>
  );
}

// ─── FEATURES SECTION ──────────────────────────────────────────────────────────
function FeaturesSection() {
  const features = [
    {
      icon: <Keyboard size={28} className="text-indigo-600" />,
      title: 'Avro ফোনেটিক',
      titleEn: 'Avro Phonetic',
      desc: 'ইংরেজি অক্ষর দিয়ে বাংলা টাইপ করুন। ami লিখলে আমি হয়ে যায়।',
      bg: 'bg-indigo-50 dark:bg-indigo-900/20',
    },
    {
      icon: <BookOpen size={28} className="text-purple-600" />,
      title: 'বিজয় কীবোর্ড',
      titleEn: 'Bijoy Keyboard',
      desc: 'বিজয় বায়ান্ন কীবোর্ড লেআউটে টাইপিং শিখুন ভার্চুয়াল কীবোর্ড দিয়ে।',
      bg: 'bg-purple-50 dark:bg-purple-900/20',
    },
    {
      icon: <Trophy size={28} className="text-amber-600" />,
      title: 'গেমস ও প্রতিযোগিতা',
      titleEn: 'Games & Competitions',
      desc: 'মজার গেমস খেলে টাইপিং স্পিড বাড়ান। লিডারবোর্ডে শীর্ষে উঠুন।',
      bg: 'bg-amber-50 dark:bg-amber-900/20',
    },
    {
      icon: <GraduationCap size={28} className="text-green-600" />,
      title: 'স্ট্রাকচার্ড কোর্স',
      titleEn: 'Structured Courses',
      desc: 'শিক্ষানবিশ থেকে বিশেষজ্ঞ পর্যন্ত ধাপে ধাপে শেখার সম্পূর্ণ কোর্স।',
      bg: 'bg-green-50 dark:bg-green-900/20',
    },
    {
      icon: <Users size={28} className="text-blue-600" />,
      title: 'প্রতিষ্ঠান ব্যবস্থাপনা',
      titleEn: 'Institution Management',
      desc: 'স্কুল, কলেজ ও বিশ্ববিদ্যালয়ের জন্য সম্পূর্ণ ক্লাস ম্যানেজমেন্ট সিস্টেম।',
      bg: 'bg-blue-50 dark:bg-blue-900/20',
    },
    {
      icon: <BarChart3 size={28} className="text-rose-600" />,
      title: 'বিস্তারিত বিশ্লেষণ',
      titleEn: 'Detailed Analytics',
      desc: 'WPM, নির্ভুলতা, অগ্রগতি ট্র্যাক করুন। সার্টিফিকেট ডাউনলোড করুন।',
      bg: 'bg-rose-50 dark:bg-rose-900/20',
    },
  ];

  return (
    <section className="py-20 bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4 font-bangla">
            কেন <span className="text-indigo-600">Typing Bangla and English</span>?
          </h2>
          <p className="text-lg text-gray-500 dark:text-gray-400 font-bangla max-w-2xl mx-auto">
            আমাদের প্ল্যাটফর্ম ব্যবহার করে হাজার হাজার শিক্ষার্থী দ্রুত বাংলা টাইপিং শিখেছেন
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((f) => (
            <div key={f.title} className={`stat-card ${f.bg}`}>
              <div className="mb-4">{f.icon}</div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 font-bangla">{f.title}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 font-bangla leading-relaxed">{f.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── TYPING MODES SECTION ─────────────────────────────────────────────────────
function TypingModesSection() {
  return (
    <section className="py-20 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 dark:text-white mb-4 font-bangla">
            দুটি জনপ্রিয় পদ্ধতি
          </h2>
        </div>

        <div className="grid lg:grid-cols-2 gap-8">
          {/* Avro */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-600 to-indigo-800 p-8 text-white">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="text-sm font-medium bg-white/20 inline-flex px-3 py-1 rounded-full mb-4">পদ্ধতি ১</div>
            <h3 className="text-2xl font-bold mb-3 font-bangla">Avro ফোনেটিক</h3>
            <p className="text-indigo-200 mb-6 font-bangla">ইংরেজি অক্ষর দিয়ে বাংলা লিখুন। সবচেয়ে সহজ এবং জনপ্রিয় পদ্ধতি।</p>
            <div className="bg-white/10 rounded-xl p-4 font-mono text-sm mb-6">
              <div className="text-indigo-300">ami &rarr; <span className="text-white font-bangla text-base">আমি</span></div>
              <div className="text-indigo-300 mt-1">bangla &rarr; <span className="text-white font-bangla text-base">বাংলা</span></div>
              <div className="text-indigo-300 mt-1">dhaka &rarr; <span className="text-white font-bangla text-base">ঢাকা</span></div>
            </div>
            <Link href="/practice?mode=AVRO" className="inline-flex items-center gap-2 bg-white text-indigo-700 px-6 py-2.5 rounded-xl font-medium text-sm hover:bg-indigo-50 transition-colors">
              Avro দিয়ে শুরু করুন <ArrowRight size={16} />
            </Link>
          </div>

          {/* Bijoy */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-purple-600 to-purple-800 p-8 text-white">
            <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -translate-y-1/2 translate-x-1/2" />
            <div className="text-sm font-medium bg-white/20 inline-flex px-3 py-1 rounded-full mb-4">পদ্ধতি ২</div>
            <h3 className="text-2xl font-bold mb-3 font-bangla">বিজয় কীবোর্ড</h3>
            <p className="text-purple-200 mb-6 font-bangla">বাংলাদেশের অফিসিয়াল কীবোর্ড লেআউট। সরকারি কাজে এই পদ্ধতি জানা আবশ্যক।</p>
            <div className="bg-white/10 rounded-xl p-4 text-sm mb-6 font-bangla">
              <div className="flex items-center gap-2 text-purple-200">
                <CheckCircle size={16} className="text-green-400" />
                স্ট্যান্ডার্ড বিজয় লেআউট
              </div>
              <div className="flex items-center gap-2 text-purple-200 mt-2">
                <CheckCircle size={16} className="text-green-400" />
                ভার্চুয়াল কীবোর্ড গাইড
              </div>
              <div className="flex items-center gap-2 text-purple-200 mt-2">
                <CheckCircle size={16} className="text-green-400" />
                আঙুলের অবস্থান নির্দেশনা
              </div>
            </div>
            <Link href="/practice?mode=BIJOY" className="inline-flex items-center gap-2 bg-white text-purple-700 px-6 py-2.5 rounded-xl font-medium text-sm hover:bg-purple-50 transition-colors">
              বিজয় দিয়ে শুরু করুন <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

// ─── TESTIMONIALS ──────────────────────────────────────────────────────────────
function TestimonialsSection() {
  const testimonials = [
    {
      name: 'রাহেলা বেগম',
      role: 'HSC শিক্ষার্থী, ঢাকা',
      text: 'মাত্র ২ সপ্তাহে আমার টাইপিং স্পিড ৫ WPM থেকে ৩০ WPM-এ পৌঁছেছে। গেমসগুলো এত মজার যে অনুশীলন করতে মন চায়!',
      rating: 5,
    },
    {
      name: 'মো. সাকিব হাসান',
      role: 'কম্পিউটার শিক্ষক, রাজশাহী',
      text: 'আমাদের স্কুলে এই প্ল্যাটফর্ম চালু করার পর শিক্ষার্থীদের টাইপিং দক্ষতা উল্লেখযোগ্যভাবে বেড়েছে। ক্লাস ম্যানেজমেন্ট সিস্টেম অসাধারণ।',
      rating: 5,
    },
    {
      name: 'নাফিসা আক্তার',
      role: 'অফিস সহকারী, চট্টগ্রাম',
      text: 'বিজয় কীবোর্ড শেখার জন্য এর চেয়ে ভালো প্ল্যাটফর্ম আর নেই। ভার্চুয়াল কীবোর্ড এবং আঙুলের গাইড অনেক সাহায্য করেছে।',
      rating: 5,
    },
  ];

  return (
    <section className="py-20 bg-indigo-50 dark:bg-indigo-950/20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-white mb-4 font-bangla">
            শিক্ষার্থীদের মতামত
          </h2>
        </div>
        <div className="grid md:grid-cols-3 gap-6">
          {testimonials.map((t) => (
            <div key={t.name} className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
              <div className="flex gap-1 mb-4">
                {Array.from({ length: t.rating }).map((_, i) => (
                  <Star key={i} size={16} className="text-amber-400 fill-amber-400" />
                ))}
              </div>
              <p className="text-gray-600 dark:text-gray-300 text-sm leading-relaxed mb-4 font-bangla">&ldquo;{t.text}&rdquo;</p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center text-indigo-600 font-bold font-bangla">
                  {t.name[0]}
                </div>
                <div>
                  <div className="font-semibold text-gray-900 dark:text-white text-sm font-bangla">{t.name}</div>
                  <div className="text-xs text-gray-400 font-bangla">{t.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

// ─── NAVBAR ───────────────────────────────────────────────────────────────────
function Navbar() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const { track, setTrack } = useTrackStore();
  const isEn = track === 'EN';

  useEffect(() => {
    try {
      const isDark = localStorage.getItem('bt_theme') === 'dark' || document.documentElement.classList.contains('dark');
      setDarkMode(isDark);
      document.documentElement.classList.toggle('dark', isDark);
    } catch {
      // ignore
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('bt_theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-gray-950/90 backdrop-blur border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-lg sm:text-xl">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Keyboard size={18} className="text-white" />
            </div>
            <span className="text-gray-900 dark:text-white">Typing Bangla and English</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            {[
              { href: '/courses', label: isEn ? 'Lessons' : 'লেসন' },
              { href: '/practice', label: isEn ? 'Practice' : 'প্র্যাকটিস' },
              { href: '/test', label: isEn ? 'Typing Test' : 'টাইপিং টেস্ট' },
              { href: '/leaderboard', label: isEn ? 'Leaderboard' : 'লিডারবোর্ড' },
            ].map((link) => (
              <Link key={link.href} href={link.href}
                className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-bangla transition-colors">
                {link.label}
              </Link>
            ))}
          </div>

          {/* Track Switcher + Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            <div className="flex items-center bg-gray-100 dark:bg-gray-800 p-0.5 rounded-xl border border-gray-200 dark:border-gray-700">
              <button
                type="button"
                onClick={() => setTrack('EN')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors ${track === 'EN' ? 'bg-emerald-600 text-white' : 'text-gray-600 dark:text-gray-300'}`}
              >
                🇬🇧 EN
              </button>
              <button
                type="button"
                onClick={() => setTrack('BN')}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold font-bangla transition-colors ${track === 'BN' ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'}`}
              >
                🇧🇩 বাংলা
              </button>
            </div>
            <button
              type="button"
              onClick={toggleDarkMode}
              title={darkMode ? 'Light Mode' : 'Dark Mode'}
              className="p-2 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
            >
              {darkMode ? <Sun size={16} /> : <Moon size={16} />}
            </button>
            <Link href="/auth/login" className="btn-secondary text-sm py-2 px-4">
              {isEn ? 'Login' : 'লগইন'}
            </Link>
            <Link href="/courses" className="btn-primary text-sm py-2 px-4">
              {isEn ? 'Start Free' : 'বিনামূল্যে শুরু করুন'}
            </Link>
          </div>

          {/* Mobile menu button */}
          <button onClick={() => setMenuOpen(!menuOpen)} className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100">
            {menuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        {/* Mobile menu */}
        {menuOpen && (
          <div className="md:hidden border-t border-gray-100 dark:border-gray-800 py-4 space-y-2">
            {[
              { href: '/courses', label: 'লেসন' },
              { href: '/practice', label: 'প্র্যাকটিস' },
              { href: '/test', label: 'টাইপিং টেস্ট' },
              { href: '/auth/login', label: 'লগইন' },
              { href: '/auth/register', label: 'নিবন্ধন' },
            ].map((link) => (
              <Link key={link.href} href={link.href}
                className="block px-4 py-2 text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-gray-800 rounded-lg font-bangla">
                {link.label}
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
}

// ─── FOOTER ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer className="bg-slate-950 text-gray-300 py-12 border-t border-white/10">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6 pb-8 border-b border-gray-800">
          <div>
            <div className="flex items-center gap-2 font-bold text-lg text-white mb-2">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Keyboard size={18} className="text-white" />
              </div>
              <span>Typing Bangla and English</span>
            </div>
            <p className="text-xs sm:text-sm text-gray-400 font-bangla">
              Avro, Bijoy &amp; English QWERTY — Govt Job Ready Typing Platform
            </p>
          </div>

          <div className="flex flex-wrap gap-5 text-xs sm:text-sm font-bangla">
            <Link href="/courses" className="hover:text-white transition-colors">লেসন / Lessons</Link>
            <Link href="/practice" className="hover:text-white transition-colors">প্র্যাকটিস / Practice</Link>
            <Link href="/test" className="hover:text-white transition-colors">টেস্ট / Test</Link>
            <Link href="/progress" className="hover:text-white transition-colors">অগ্রগতি / Progress</Link>
            <Link href="/leaderboard" className="hover:text-white transition-colors">লিডারবোর্ড / Leaderboard</Link>
            <Link href="/certificates" className="hover:text-white transition-colors">সার্টিফিকেট / Certificates</Link>
          </div>
        </div>

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs text-gray-500">
          <p className="font-bangla">© ২০২৬ Typing Bangla and English. All rights reserved.</p>
          <div className="flex items-center gap-1.5">
            <Globe size={13} /> <span>Bangladesh</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── HOMEPAGE ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col bg-white dark:bg-gray-950">
      <Navbar />
      <main className="flex-1">
        <HeroSection />
        <TypingModesSection />
      </main>
      <Footer />
    </div>
  );
}

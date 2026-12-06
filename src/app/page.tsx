'use client';
import Link from 'next/link';
import { useState } from 'react';
import { Menu, X, Keyboard, ChevronRight, BookOpen, Zap, Trophy, Users, Star, ArrowRight, Play, CheckCircle, BarChart3, Shield, Globe, GraduationCap } from 'lucide-react';

// ─── HERO SECTION ─────────────────────────────────────────────────────────────
function HeroSection() {
  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-indigo-950 via-indigo-900 to-purple-900 text-white">
      {/* Decorative circles */}
      <div className="absolute top-20 right-10 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl" />
      <div className="absolute bottom-10 left-10 w-72 h-72 bg-purple-500/10 rounded-full blur-3xl" />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 lg:py-32">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div>
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Zap size={16} className="text-amber-400" />
              <span>বাংলাদেশের #১ বাংলা টাইপিং প্ল্যাটফর্ম</span>
            </div>

            <h1 className="text-5xl lg:text-6xl font-bold leading-tight mb-6">
              <span className="font-bangla">বাংলা টাইপিং</span>
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-400">
                শিখুন সহজে
              </span>
            </h1>

            <p className="text-xl text-indigo-200 mb-8 leading-relaxed font-bangla">
              Avro ও Bijoy উভয় পদ্ধতিতে বাংলা টাইপিং শিখুন। ইন্টারেক্টিভ লেসন, গেমস এবং রিয়েল-টাইম প্র্যাকটিস দিয়ে দ্রুত দক্ষতা অর্জন করুন।
            </p>

            <div className="flex flex-col sm:flex-row gap-4">
              <Link href="/auth/register" className="btn-primary text-base px-8 py-3 inline-flex items-center gap-2 justify-center bg-amber-500 hover:bg-amber-600">
                <Play size={20} />
                বিনামূল্যে শুরু করুন
              </Link>
              <Link href="/practice" className="btn-secondary text-base px-8 py-3 inline-flex items-center gap-2 justify-center bg-white/10 border-white/20 text-white hover:bg-white/20">
                <Keyboard size={20} />
                টাইপিং টেস্ট দিন
              </Link>
            </div>

            <div className="flex gap-8 mt-10">
              {[
                { label: '৫০,০০০+', sublabel: 'শিক্ষার্থী' },
                { label: '১,২০০+', sublabel: 'প্রতিষ্ঠান' },
                { label: '৯৮%', sublabel: 'সন্তুষ্টি' },
              ].map((stat) => (
                <div key={stat.label}>
                  <div className="text-2xl font-bold font-bangla">{stat.label}</div>
                  <div className="text-indigo-300 text-sm font-bangla">{stat.sublabel}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Typing Demo Card */}
          <div className="relative">
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-3 h-3 rounded-full bg-red-400" />
                <div className="w-3 h-3 rounded-full bg-yellow-400" />
                <div className="w-3 h-3 rounded-full bg-green-400" />
                <span className="ml-2 text-indigo-300 text-sm">Avro Phonetic</span>
              </div>

              <div className="font-bangla text-2xl leading-relaxed mb-4">
                <span className="text-green-400">আমার সোনার বাংলা</span>
                <span className="border-b-2 border-amber-400 text-white"> আমি</span>
                <span className="text-indigo-300"> তোমায় ভালোবাসি</span>
              </div>

              <div className="font-mono text-indigo-300 text-sm mb-6">
                amar sonar bangla ami tomay bhalobashi
              </div>

              <div className="grid grid-cols-3 gap-4">
                {[
                  { label: 'WPM', value: '৩৫', color: 'text-green-400' },
                  { label: 'নির্ভুলতা', value: '৯৮%', color: 'text-amber-400' },
                  { label: 'সময়', value: '০১:৩০', color: 'text-blue-400' },
                ].map((m) => (
                  <div key={m.label} className="bg-white/10 rounded-xl p-3 text-center">
                    <div className={`text-xl font-bold font-bangla ${m.color}`}>{m.value}</div>
                    <div className="text-xs text-indigo-300 font-bangla">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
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
            কেন <span className="text-indigo-600">বাংলা টাইপিং</span>?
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

  return (
    <nav className="sticky top-0 z-50 bg-white/90 dark:bg-gray-950/90 backdrop-blur border-b border-gray-100 dark:border-gray-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 font-bold text-xl">
            <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
              <Keyboard size={18} className="text-white" />
            </div>
            <span className="text-gray-900 dark:text-white font-bangla">বাংলা টাইপিং</span>
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-6 text-sm font-medium">
            {[
              { href: '/courses', label: 'লেসন' },
              { href: '/practice', label: 'প্র্যাকটিস' },
              { href: '/test', label: 'টাইপিং টেস্ট' },
              { href: '/leaderboard', label: 'লিডারবোর্ড' },
            ].map((link) => (
              <Link key={link.href} href={link.href}
                className="text-gray-600 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 font-bangla transition-colors">
                {link.label}
              </Link>
            ))}
          </div>

          {/* Auth buttons */}
          <div className="hidden md:flex items-center gap-3">
            <Link href="/auth/login" className="btn-secondary text-sm py-2 px-4">
              লগইন
            </Link>
            <Link href="/auth/register" className="btn-primary text-sm py-2 px-4">
              বিনামূল্যে শুরু করুন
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
    <footer className="bg-gray-900 text-gray-300 py-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid md:grid-cols-4 gap-10 mb-10">
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 font-bold text-xl text-white mb-4">
              <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center">
                <Keyboard size={18} className="text-white" />
              </div>
              <span className="font-bangla">বাংলা টাইপিং</span>
            </div>
            <p className="text-sm leading-relaxed text-gray-400 font-bangla max-w-sm">
              বাংলাদেশের সেরা অনলাইন বাংলা টাইপিং শেখার প্ল্যাটফর্ম। Avro এবং Bijoy উভয় পদ্ধতিতে দক্ষ হয়ে উঠুন।
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 font-bangla">শেখা</h4>
            <ul className="space-y-2 text-sm font-bangla">
              {['কোর্সসমূহ', 'প্র্যাকটিস', 'টাইপিং টেস্ট', 'গেমস', 'লিডারবোর্ড'].map(l => (
                <li key={l}><a href="#" className="hover:text-white transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-semibold text-white mb-4 font-bangla">প্রতিষ্ঠান</h4>
            <ul className="space-y-2 text-sm font-bangla">
              {['প্রতিষ্ঠান নিবন্ধন', 'শিক্ষক পোর্টাল', 'ক্লাস ম্যানেজমেন্ট', 'রিপোর্ট', 'সার্টিফিকেট'].map(l => (
                <li key={l}><a href="#" className="hover:text-white transition-colors">{l}</a></li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-gray-800 pt-8 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p className="text-sm text-gray-500 font-bangla">
            © ২০২৫ বাংলা টাইপিং। সকল স্বত্ব সংরক্ষিত।
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-500">
            <Globe size={14} /> <span>বাংলাদেশ</span>
          </div>
        </div>
      </div>
    </footer>
  );
}

// ─── HOMEPAGE ─────────────────────────────────────────────────────────────────
export default function HomePage() {
  return (
    <div className="min-h-screen">
      <Navbar />
      <main>
        <HeroSection />
        <FeaturesSection />
        <TypingModesSection />
        <TestimonialsSection />

        {/* CTA */}
        <section className="py-20 bg-gradient-to-r from-indigo-600 to-purple-600 text-white">
          <div className="max-w-4xl mx-auto px-4 text-center">
            <h2 className="text-3xl font-bold mb-4 font-bangla">আজই শুরু করুন</h2>
            <p className="text-indigo-200 mb-8 text-lg font-bangla">
              সম্পূর্ণ বিনামূল্যে নিবন্ধন করুন এবং বাংলা টাইপিং শেখা শুরু করুন।
            </p>
            <Link href="/auth/register" className="inline-flex items-center gap-2 bg-white text-indigo-700 hover:bg-indigo-50 px-8 py-3 rounded-xl font-semibold text-base transition-colors font-bangla">
              <Play size={20} /> এখনই শুরু করুন <ChevronRight size={16} />
            </Link>
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}

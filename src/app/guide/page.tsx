'use client';
import { useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import BijoyGuide from '@/components/typing/BijoyGuide';
import JuktakkhorGuide from '@/components/typing/JuktakkhorGuide';
import VirtualKeyboard from '@/components/typing/VirtualKeyboard';
import Link from 'next/link';
import { Keyboard, ArrowRight, BookOpen, Layers } from 'lucide-react';
import { clsx } from 'clsx';

export default function GuidePage() {
  const [section, setSection] = useState<'bijoy' | 'juktakkhor'>('bijoy');

  return (
    <DashboardLayout>
      <div className="p-6 max-w-6xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">
              বাংলা টাইপিং নির্দেশিকা
            </h1>
            <p className="text-gray-500 text-sm font-bangla mt-1">
              বিজয় কীবোর্ড নির্দেশিকা এবং সম্পূর্ণ যুক্তবর্ণ নির্দেশিকা
            </p>
          </div>

          <Link href="/practice?mode=BIJOY" className="btn-primary flex items-center gap-2 font-bangla">
            <Keyboard size={16} /> বিজয় প্র্যাকটিস শুরু করুন <ArrowRight size={16} />
          </Link>
        </div>

        {/* 2 Sections Switcher */}
        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => setSection('bijoy')}
            className={clsx(
              'px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 font-bangla transition-all',
              section === 'bijoy'
                ? 'bg-purple-600 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
            )}
          >
            <BookOpen size={16} /> ১. বিজয় নির্দেশিকা
          </button>

          <button
            type="button"
            onClick={() => setSection('juktakkhor')}
            className={clsx(
              'px-5 py-2.5 rounded-xl font-bold text-sm flex items-center gap-2 font-bangla transition-all',
              section === 'juktakkhor'
                ? 'bg-indigo-600 text-white shadow-md'
                : 'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300'
            )}
          >
            <Layers size={16} /> ২. যুক্তবর্ণ নির্দেশিকা
          </button>
        </div>

        {section === 'bijoy' ? (
          <div className="space-y-6">
            <BijoyGuide />
            <div className="space-y-2">
              <h2 className="text-lg font-bold text-gray-900 dark:text-white font-bangla">
                বিজয় ভার্চুয়াল কীবোর্ড লেআউট (Shift অন/অফ করে দেখুন)
              </h2>
              <VirtualKeyboard mode="BIJOY" showFingers />
            </div>
          </div>
        ) : (
          <JuktakkhorGuide />
        )}
      </div>
    </DashboardLayout>
  );
}

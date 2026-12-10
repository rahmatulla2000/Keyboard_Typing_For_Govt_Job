'use client';
import { useState } from 'react';
import { findBijoyKeyForChar } from '@/lib/typing/bijoy-engine';
import { BookOpen, Search } from 'lucide-react';
import { clsx } from 'clsx';

interface JuktaItem {
  conjunct: string;
  parts: string[];
  example: string;
  note?: string;
}

interface JuktaGroup {
  id: string;
  label: string;
  items: JuktaItem[];
}

function keyCodeToLabel(code: string, shift: boolean): string {
  let k = code;
  if (code.startsWith('Key')) k = code.slice(3).toLowerCase();
  else if (code.startsWith('Digit')) k = code.slice(5);
  else if (code === 'Backslash') k = '\\';
  return shift ? `Shift+${k.toUpperCase()}` : k;
}

function getBijoyTypingHint(parts: string[]): string {
  return parts
    .map(p => {
      const found = findBijoyKeyForChar(p);
      if (!found) return p;
      return keyCodeToLabel(found.code, found.shift);
    })
    .join(' + g + ');
}

const JUKTA_GROUPS: JuktaGroup[] = [
  {
    id: 'ka-kha',
    label: 'ক ও খ',
    items: [
      { conjunct: 'ক্ক', parts: ['ক', 'ক'], example: 'আক্কেল, টেক্কা' },
      { conjunct: 'ক্ট', parts: ['ক', 'ট'], example: 'ডক্টর' },
      { conjunct: 'ক্ট্র', parts: ['ক', 'ট', 'র'], example: 'অক্ট্রয়' },
      { conjunct: 'ক্ত', parts: ['ক', 'ত'], example: 'রক্ত' },
      { conjunct: 'ক্ত্র', parts: ['ক', 'ত', 'র'], example: 'বক্ত্র' },
      { conjunct: 'ক্ব', parts: ['ক', 'ব'], example: 'পক্ব, ক্বণ' },
      { conjunct: 'ক্ম', parts: ['ক', 'ম'], example: 'রুক্মিণী' },
      { conjunct: 'ক্য', parts: ['ক', 'য'], example: 'বাক্য' },
      { conjunct: 'ক্র', parts: ['ক', 'র'], example: 'চক্র' },
      { conjunct: 'ক্ল', parts: ['ক', 'ল'], example: 'ক্লান্তি' },
      { conjunct: 'ক্ষ', parts: ['ক', 'ষ'], example: 'পক্ষ, অক্ষর' },
      { conjunct: 'ক্ষ্ণ', parts: ['ক', 'ষ', 'ণ'], example: 'তীক্ষ্ণ' },
      { conjunct: 'ক্ষ্ম', parts: ['ক', 'ষ', 'ম'], example: 'লক্ষ্মী' },
      { conjunct: 'ক্ষ্য', parts: ['ক', 'ষ', 'য'], example: 'লক্ষ্য' },
      { conjunct: 'ক্স', parts: ['ক', 'স'], example: 'বাক্স' },
      { conjunct: 'খ্য', parts: ['খ', 'য'], example: 'সখ্য' },
      { conjunct: 'খ্র', parts: ['খ', 'র'], example: 'খ্রিস্টান' },
    ],
  },
  {
    id: 'ga-gha',
    label: 'গ ও ঘ',
    items: [
      { conjunct: 'গ্ণ', parts: ['গ', 'ণ'], example: 'রুগ্ণ' },
      { conjunct: 'গ্ধ', parts: ['গ', 'ধ'], example: 'মুগ্ধ' },
      { conjunct: 'গ্ধ্য', parts: ['গ', 'ধ', 'য'], example: 'বৈদগ্ধ্য' },
      { conjunct: 'গ্ন', parts: ['গ', 'ন'], example: 'ভগ্ন' },
      { conjunct: 'গ্ন্য', parts: ['গ', 'ন', 'য'], example: 'অগ্ন্যাশয়' },
      { conjunct: 'গ্ব', parts: ['গ', 'ব'], example: 'দিগ্বিজয়ী' },
      { conjunct: 'গ্ম', parts: ['গ', 'ম'], example: 'যুগ্ম' },
      { conjunct: 'গ্য', parts: ['গ', 'য'], example: 'ভাগ্য' },
      { conjunct: 'গ্র', parts: ['গ', 'র'], example: 'গ্রাম' },
      { conjunct: 'গ্র্য', parts: ['গ', 'র', 'য'], example: 'গ্র্যাজুয়েট' },
      { conjunct: 'গ্ল', parts: ['গ', 'ল'], example: 'গ্লানি' },
      { conjunct: 'ঘ্ন', parts: ['ঘ', 'ন'], example: 'কৃতঘ্ন' },
      { conjunct: 'ঘ্য', parts: ['ঘ', 'য'], example: 'অশ্লাঘ্য' },
      { conjunct: 'ঘ্র', parts: ['ঘ', 'র'], example: 'ঘ্রাণ' },
    ],
  },
  {
    id: 'nga',
    label: 'ঙ',
    items: [
      { conjunct: 'ঙ্ক', parts: ['ঙ', 'ক'], example: 'অঙ্ক' },
      { conjunct: 'ঙ্ক্ত', parts: ['ঙ', 'ক', 'ত'], example: 'পঙ্ক্তি' },
      { conjunct: 'ঙ্ক্ষ', parts: ['ঙ', 'ক', 'ষ'], example: 'আকাঙ্ক্ষা' },
      { conjunct: 'ঙ্খ', parts: ['ঙ', 'খ'], example: 'শঙ্খ' },
      { conjunct: 'ঙ্গ', parts: ['ঙ', 'গ'], example: 'অঙ্গ' },
      { conjunct: 'ঙ্গ্য', parts: ['ঙ', 'গ', 'য'], example: 'ব্যঙ্গ্যার্থ' },
      { conjunct: 'ঙ্ঘ', parts: ['ঙ', 'ঘ'], example: 'সঙ্ঘ' },
      { conjunct: 'ঙ্ম', parts: ['ঙ', 'ম'], example: 'বাঙ্ময়' },
    ],
  },
  {
    id: 'cha-ja',
    label: 'চ ও জ',
    items: [
      { conjunct: 'চ্চ', parts: ['চ', 'চ'], example: 'বাচ্চা' },
      { conjunct: 'চ্ছ', parts: ['চ', 'ছ'], example: 'ইচ্ছা' },
      { conjunct: 'চ্ছ্ব', parts: ['চ', 'ছ', 'ব'], example: 'জলোচ্ছ্বাস' },
      { conjunct: 'চ্ঞ', parts: ['চ', 'ঞ'], example: 'যাচ্ঞা' },
      { conjunct: 'চ্য', parts: ['চ', 'য'], example: 'প্রাচ্য' },
      { conjunct: 'জ্জ', parts: ['জ', 'জ'], example: 'বিপজ্জনক' },
      { conjunct: 'জ্জ্ব', parts: ['জ', 'জ', 'ব'], example: 'উজ্জ্বল' },
      { conjunct: 'জ্ঝ', parts: ['জ', 'ঝ'], example: 'কুজ্ঝটিকা' },
      { conjunct: 'জ্ঞ', parts: ['জ', 'ঞ'], example: 'জ্ঞান, বিজ্ঞান' },
      { conjunct: 'জ্ব', parts: ['জ', 'ব'], example: 'জ্বর' },
      { conjunct: 'জ্য', parts: ['জ', 'য'], example: 'রাজ্য' },
      { conjunct: 'জ্র', parts: ['জ', 'র'], example: 'বজ্র' },
    ],
  },
  {
    id: 'nya-ta-da-nna',
    label: 'ঞ, ট, ড, ণ',
    items: [
      { conjunct: 'ঞ্চ', parts: ['ঞ', 'চ'], example: 'অঞ্চল' },
      { conjunct: 'ঞ্ছ', parts: ['ঞ', 'ছ'], example: 'লাঞ্ছনা' },
      { conjunct: 'ঞ্জ', parts: ['ঞ', 'জ'], example: 'কুঞ্জ, অঞ্জলি' },
      { conjunct: 'ঞ্ঝ', parts: ['ঞ', 'ঝ'], example: 'ঝঞ্ঝা' },
      { conjunct: 'ট্ট', parts: ['ট', 'ট'], example: 'চট্টগ্রাম' },
      { conjunct: 'ট্য', parts: ['ট', 'য'], example: 'নাট্য' },
      { conjunct: 'ট্র', parts: ['ট', 'র'], example: 'ট্রেন' },
      { conjunct: 'ড্ড', parts: ['ড', 'ড'], example: 'আড্ডা' },
      { conjunct: 'ড্র', parts: ['ড', 'র'], example: 'ড্রাম, ড্রাইভার' },
      { conjunct: 'ড়্গ', parts: ['ড়', 'গ'], example: 'খড়্গ' },
      { conjunct: 'ঢ্য', parts: ['ঢ', 'য'], example: 'ধনাঢ্য' },
      { conjunct: 'ণ্ট', parts: ['ণ', 'ট'], example: 'ঘণ্টা' },
      { conjunct: 'ণ্ঠ', parts: ['ণ', 'ঠ'], example: 'কণ্ঠ' },
      { conjunct: 'ণ্ড', parts: ['ণ', 'ড'], example: 'গণ্ডগোল' },
      { conjunct: 'ণ্ণ', parts: ['ণ', 'ণ'], example: 'বিষণ্ণ' },
      { conjunct: 'ণ্ম', parts: ['ণ', 'ম'], example: 'চিণ্ময়' },
      { conjunct: 'ণ্য', parts: ['ণ', 'য'], example: 'পূণ্য' },
    ],
  },
  {
    id: 'ta-tha-da-dha',
    label: 'ত, থ, দ, ধ',
    items: [
      { conjunct: 'ত্ত', parts: ['ত', 'ত'], example: 'উত্তর' },
      { conjunct: 'ত্ত্ব', parts: ['ত', 'ত', 'ব'], example: 'সত্ত্ব' },
      { conjunct: 'ত্থ', parts: ['ত', 'থ'], example: 'অশ্বত্থ' },
      { conjunct: 'ত্ন', parts: ['ত', 'ন'], example: 'যত্ন' },
      { conjunct: 'ত্ব', parts: ['ত', 'ব'], example: 'রাজত্ব' },
      { conjunct: 'ত্ম', parts: ['ত', 'ম'], example: 'আত্মা' },
      { conjunct: 'ত্য', parts: ['ত', 'য'], example: 'সত্য' },
      { conjunct: 'ত্র', parts: ['ত', 'র'], example: 'ত্রিশ, ত্রাণ' },
      { conjunct: 'ত্র্য', parts: ['ত', 'র', 'য'], example: 'বৈচিত্র্য' },
      { conjunct: 'থ্য', parts: ['থ', 'য'], example: 'পথ্য' },
      { conjunct: 'দ্গ', parts: ['দ', 'গ'], example: 'উদ্গম' },
      { conjunct: 'দ্ঘ', parts: ['দ', 'ঘ'], example: 'উদ্ঘাটন' },
      { conjunct: 'দ্দ', parts: ['দ', 'দ'], example: 'উদ্দেশ্য' },
      { conjunct: 'দ্ধ', parts: ['দ', 'ধ'], example: 'রুদ্ধ, শুদ্ধ' },
      { conjunct: 'দ্ব', parts: ['দ', 'ব'], example: 'বিদ্বান' },
      { conjunct: 'দ্ভ', parts: ['দ', 'ভ'], example: 'অদ্ভুত' },
      { conjunct: 'দ্ম', parts: ['দ', 'ম'], example: 'পদ্মা, ছদ্ম' },
      { conjunct: 'দ্য', parts: ['দ', 'য'], example: 'বাদ্য' },
      { conjunct: 'দ্র', parts: ['দ', 'র'], example: 'রুদ্র' },
      { conjunct: 'ধ্ব', parts: ['ধ', 'ব'], example: 'ধ্বনি' },
      { conjunct: 'ধ্য', parts: ['ধ', 'য'], example: 'আরাধ্য' },
      { conjunct: 'ধ্র', parts: ['ধ', 'র'], example: 'ধ্রুব' },
    ],
  },
  {
    id: 'na-pa-ba-ma',
    label: 'ন, প, ব, ভ, ম',
    items: [
      { conjunct: 'ন্ত', parts: ['ন', 'ত'], example: 'জীবন্ত' },
      { conjunct: 'ন্ত্ব', parts: ['ন', 'ত', 'ব'], example: 'সান্ত্বনা' },
      { conjunct: 'ন্ত্র', parts: ['ন', 'ত', 'র'], example: 'মন্ত্র' },
      { conjunct: 'ন্থ', parts: ['ন', 'থ'], example: 'গ্রন্থ' },
      { conjunct: 'ন্দ', parts: ['ন', 'দ'], example: 'ছন্দ' },
      { conjunct: 'ন্দ্ব', parts: ['ন', 'দ', 'ব'], example: 'দ্বন্দ্ব' },
      { conjunct: 'ন্দ্র', parts: ['ন', 'দ', 'র'], example: 'কেন্দ্র' },
      { conjunct: 'ন্ধ', parts: ['ন', 'ধ'], example: 'অন্ধ' },
      { conjunct: 'ন্ন', parts: ['ন', 'ন'], example: 'নবান্ন' },
      { conjunct: 'ন্ম', parts: ['ন', 'ম'], example: 'চিন্ময়' },
      { conjunct: 'ন্য', parts: ['ন', 'য'], example: 'ধন্য' },
      { conjunct: 'প্ত', parts: ['প', 'ত'], example: 'সুপ্ত' },
      { conjunct: 'প্ন', parts: ['প', 'ন'], example: 'স্বপ্ন' },
      { conjunct: 'প্র', parts: ['প', 'র'], example: 'ক্ষিপ্র' },
      { conjunct: 'প্ল', parts: ['প', 'ল'], example: 'আপ্লুত' },
      { conjunct: 'ব্দ', parts: ['ব', 'দ'], example: 'জব্দ' },
      { conjunct: 'ব্ধ', parts: ['ব', 'ধ'], example: 'লব্ধ' },
      { conjunct: 'ব্র', parts: ['ব', 'র'], example: 'ব্রাহ্মণ' },
      { conjunct: 'ভ্য', parts: ['ভ', 'য'], example: 'সভ্য' },
      { conjunct: 'ভ্র', parts: ['ভ', 'র'], example: 'শুভ্র' },
      { conjunct: 'ম্প', parts: ['ম', 'প'], example: 'কম্প' },
      { conjunct: 'ম্ব', parts: ['ম', 'ব'], example: 'প্রতিবিম্ব' },
      { conjunct: 'ম্ভ', parts: ['ম', 'ভ'], example: 'দম্ভ' },
      { conjunct: 'ম্ম', parts: ['ম', 'ম'], example: 'সম্মান' },
      { conjunct: 'ম্র', parts: ['ম', 'র'], example: 'নম্র' },
    ],
  },
  {
    id: 'ra-la-sa-ha',
    label: 'র, ল, শ, ষ, স, হ',
    items: [
      { conjunct: 'র্ক', parts: ['র', 'ক'], example: 'তর্ক' },
      { conjunct: 'র্গ', parts: ['র', 'গ'], example: 'দুর্গ' },
      { conjunct: 'র্ণ', parts: ['র', 'ণ'], example: 'বর্ণ' },
      { conjunct: 'র্ত', parts: ['র', 'ত'], example: 'ক্ষুধার্ত' },
      { conjunct: 'র্থ', parts: ['র', 'থ'], example: 'অর্থ' },
      { conjunct: 'র্ম', parts: ['র', 'ম'], example: 'ধর্ম' },
      { conjunct: 'র্শ', parts: ['র', 'শ'], example: 'স্পর্শ' },
      { conjunct: 'র্ষ', parts: ['র', 'ষ'], example: 'ঘর্ষণ' },
      { conjunct: 'ল্ক', parts: ['ল', 'ক'], example: 'শুল্ক' },
      { conjunct: 'ল্প', parts: ['ল', 'প'], example: 'বিকল্প' },
      { conjunct: 'ল্ল', parts: ['ল', 'ল'], example: 'উল্লাস' },
      { conjunct: 'শ্চ', parts: ['শ', 'চ'], example: 'পুনশ্চ' },
      { conjunct: 'শ্ন', parts: ['শ', 'ন'], example: 'প্রশ্ন' },
      { conjunct: 'শ্ব', parts: ['শ', 'ব'], example: 'বিশ্ব' },
      { conjunct: 'শ্র', parts: ['শ', 'র'], example: 'মিশ্র' },
      { conjunct: 'ষ্ক', parts: ['ষ', 'ক'], example: 'শুষ্ক' },
      { conjunct: 'ষ্ট', parts: ['ষ', 'ট'], example: 'কষ্ট' },
      { conjunct: 'ষ্ট্র', parts: ['ষ', 'ট', 'র'], example: 'রাষ্ট্র' },
      { conjunct: 'ষ্ঠ', parts: ['ষ', 'ঠ'], example: 'শ্রেষ্ঠ' },
      { conjunct: 'ষ্ণ', parts: ['ষ', 'ণ'], example: 'কৃষ্ণ' },
      { conjunct: 'স্ত', parts: ['স', 'ত'], example: 'ব্যস্ত' },
      { conjunct: 'স্ত্র', parts: ['স', 'ত', 'র'], example: 'স্ত্রী' },
      { conjunct: 'স্থ', parts: ['স', 'থ'], example: 'স্বাস্থ্য' },
      { conjunct: 'স্ন', parts: ['স', 'ন'], example: 'স্নান' },
      { conjunct: 'স্ব', parts: ['স', 'ব'], example: 'স্বর' },
      { conjunct: 'স্ম', parts: ['স', 'ম'], example: 'স্মরণ' },
      { conjunct: 'হ্ন', parts: ['হ', 'ন'], example: 'চিহ্ন' },
      { conjunct: 'হ্ম', parts: ['হ', 'ম'], example: 'ব্রাহ্মণ' },
      { conjunct: 'হ্ব', parts: ['হ', 'ব'], example: 'আহ্বান' },
      { conjunct: 'হ্ল', parts: ['হ', 'ল'], example: 'আহ্লাদ' },
    ],
  },
];

export default function JuktakkhorGuide() {
  const [activeGroup, setActiveGroup] = useState<string>('all');
  const [search, setSearch] = useState('');

  const filteredGroups = JUKTA_GROUPS.filter(g => activeGroup === 'all' || g.id === activeGroup)
    .map(g => ({
      ...g,
      items: g.items.filter(item => {
        if (!search.trim()) return true;
        const q = search.trim();
        return (
          item.conjunct.includes(q) ||
          item.parts.join('+').includes(q) ||
          item.example.includes(q)
        );
      }),
    }))
    .filter(g => g.items.length > 0);

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-indigo-200 dark:border-indigo-800/60 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-sky-600 px-5 py-4 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen size={18} />
          <h3 className="font-bold font-bangla text-base">যুক্তবর্ণ নির্দেশিকা (Juktakkhor Guide)</h3>
        </div>

        <div className="relative w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-200" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="যুক্তবর্ণ বা শব্দ খুঁজুন..."
            className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-white/15 text-white placeholder-indigo-200 text-xs outline-none border border-white/20 font-bangla"
          />
        </div>
      </div>

      {/* Group Tabs */}
      <div className="p-4 border-b border-gray-100 dark:border-gray-700 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => setActiveGroup('all')}
          className={clsx(
            'px-3 py-1.5 rounded-lg text-xs font-semibold font-bangla',
            activeGroup === 'all' ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
          )}
        >
          সবগুলো
        </button>
        {JUKTA_GROUPS.map(g => (
          <button
            key={g.id}
            type="button"
            onClick={() => setActiveGroup(g.id)}
            className={clsx(
              'px-3 py-1.5 rounded-lg text-xs font-semibold font-bangla',
              activeGroup === g.id ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
            )}
          >
            {g.label}
          </button>
        ))}
      </div>

      {/* Conjunct Cards */}
      <div className="p-5 space-y-6">
        <div className="p-3.5 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 text-xs font-bangla text-gray-700 dark:text-gray-300">
          <strong>নিয়ম:</strong> বিজয়ে যেকোনো যুক্তবর্ণ লিখতে <strong>প্রথম বর্ণ + <code className="font-mono font-bold">g</code> (হসন্ত) + দ্বিতীয় বর্ণ</strong> চাপুন। তিন বর্ণের যুক্তবর্ণে মাঝখানে আবার <code className="font-mono font-bold">g</code> চাপুন।
        </div>

        {filteredGroups.map(group => (
          <div key={group.id} className="space-y-3">
            <h4 className="font-bold text-sm text-indigo-700 dark:text-indigo-400 font-bangla">
              {group.label}-এর যুক্তবর্ণ
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {group.items.map(item => (
                <div
                  key={item.conjunct}
                  className="p-3.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-bangla font-bold text-xl flex items-center justify-center flex-shrink-0">
                      {item.conjunct}
                    </div>
                    <div className="min-w-0">
                      <div className="text-sm font-bold text-gray-900 dark:text-white font-bangla">
                        {item.parts.join(' + ')}
                      </div>
                      <div className="text-xs text-gray-500 font-bangla truncate">
                        যেমন: {item.example}
                      </div>
                    </div>
                  </div>

                  <div className="text-[11px] font-mono font-semibold bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 px-2 py-1 rounded-lg text-purple-700 dark:text-purple-300 flex-shrink-0">
                    {getBijoyTypingHint(item.parts)}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

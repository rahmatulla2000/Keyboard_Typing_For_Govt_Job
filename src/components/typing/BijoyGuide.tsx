'use client';
import { useState } from 'react';
import { BIJOY_LAYOUT } from '@/lib/typing/bijoy-engine';
import { BookOpen, Keyboard, Sparkles, Info } from 'lucide-react';
import { clsx } from 'clsx';

function getKeyCharLabel(code: string): string {
  if (code.startsWith('Key')) return code.slice(3);
  if (code.startsWith('Digit')) return code.slice(5);
  const map: Record<string, string> = {
    Backslash: '\\',
    BracketLeft: '[',
    BracketRight: ']',
    Semicolon: ';',
    Quote: "'",
    Comma: ',',
    Period: '.',
    Slash: '/',
  };
  return map[code] ?? code;
}

const CONSONANT_CODES = [
  'KeyQ', 'KeyW', 'KeyE', 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyO', 'KeyP',
  'KeyH', 'KeyJ', 'KeyK', 'KeyL',
  'KeyV', 'KeyB', 'KeyN', 'KeyM',
  'Backslash',
];

const VOWEL_KAR_CODES = [
  'KeyF', 'KeyD', 'KeyS', 'KeyA', 'KeyC', 'KeyX',
];

const SPECIAL_CODES = [
  'KeyG', 'KeyZ', 'Digit4', 'Digit7', 'Backslash', 'Semicolon',
];

export default function BijoyGuide({ compact = false }: { compact?: boolean }) {
  const [tab, setTab] = useState<'rules' | 'consonants' | 'vowels' | 'special'>('rules');

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-purple-200 dark:border-purple-800/60 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-purple-600 to-indigo-600 px-5 py-3.5 text-white flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <BookOpen size={18} />
          <h3 className="font-bold font-bangla text-base">বিজয় বাংলা কীবোর্ড নির্দেশিকা (Standard Bijoy)</h3>
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {[
            { id: 'rules', label: 'মূল নিয়ম' },
            { id: 'vowels', label: 'স্বরবর্ণ ও কার' },
            { id: 'consonants', label: 'ব্যঞ্জনবর্ণ' },
            { id: 'special', label: 'যুক্তবর্ণ ও চিহ্ন' },
          ].map(t => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id as typeof tab)}
              className={clsx(
                'px-3 py-1 rounded-lg text-xs font-medium font-bangla transition-colors',
                tab === t.id ? 'bg-white text-purple-700 font-bold' : 'bg-white/15 text-white hover:bg-white/25'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      <div className={clsx('p-5', compact && 'max-h-96 overflow-y-auto')}>
        {tab === 'rules' && (
          <div className="grid md:grid-cols-2 gap-4 text-sm font-bangla">
            <div className="p-4 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-100 dark:border-purple-800/40 space-y-2">
              <div className="font-bold text-purple-800 dark:text-purple-300 flex items-center gap-1.5">
                <Keyboard size={16} /> ১. হোম রো (আঙুলের অবস্থান)
              </div>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                বাম হাত রাখুন <span className="font-mono font-bold bg-white dark:bg-gray-800 px-1.5 py-0.5 rounded">A (ৃ) S (ু) D (ি) F (া)</span> কী-তে এবং ডান হাত রাখুন <span className="font-mono font-bold bg-white dark:bg-gray-800 px-1.5 py-0.5 rounded">J (ক) K (ত) L (দ) ;</span> কী-তে। <code className="font-mono font-bold">H</code>-এ আছে <strong>ব</strong> এবং <code className="font-mono font-bold">G</code> হলো <strong>লিংক (্)</strong> কী।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/40 space-y-2">
              <div className="font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
                <Sparkles size={16} /> ২. স্বাভাবিক ও Shift কী
              </div>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                প্রতিটি বোতামের নিচের অক্ষর সরাসরি চাপলে টাইপ হয় (যেমন: <code className="font-mono">J → ক</code>, <code className="font-mono">L → দ</code>) এবং <strong>Shift + কী</strong> চাপলে উপরের অক্ষর টাইপ হয় (যেমন: <code className="font-mono">Shift+J → খ</code>, <code className="font-mono">Shift+L → ধ</code>)।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/40 space-y-2">
              <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Info size={16} /> ৩. লিংক কী (G) দিয়ে যুক্তবর্ণ ও স্বরবর্ণ
              </div>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                <strong>G</strong> হলো বিজয়ের লিংক/হসন্ত (<strong className="text-base">্</strong>) কী। যুক্তবর্ণ লিখতে: <code className="font-mono">J (ক) + G (্) + Shift+N (ষ) = ক্ষ</code>। আর <strong>G + কার</strong> চাপলে পূর্ণ স্বরবর্ণ হয় (যেমন: <code className="font-mono">G + F = আ</code>, <code className="font-mono">G + D = ই</code>)।
              </p>
            </div>

            <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/40 space-y-2">
              <div className="font-bold text-green-800 dark:text-green-300 flex items-center gap-1.5">
                <Info size={16} /> ৪. দাঁড়ি (।), র-ফলা ও য-ফলা
              </div>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                দাঁড়ি (<strong className="text-base">।</strong>) দিতে <code className="font-mono font-bold">Shift + G</code> চাপুন। র-ফলা (<strong className="text-base">্র</strong>) এর জন্য <code className="font-mono font-bold">Z</code>, য-ফলা (<strong className="text-base">্য</strong>) এর জন্য <code className="font-mono font-bold">Shift + Z</code> এবং রেফ (<strong className="text-base">র্</strong>) এর জন্য <code className="font-mono font-bold">Shift + A</code> চাপুন।
              </p>
            </div>
          </div>
        )}

        {tab === 'vowels' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/40 text-xs font-bangla text-gray-700 dark:text-gray-300 space-y-1">
              <div className="font-bold text-purple-800 dark:text-purple-300">বিজয়ে পূর্ণ স্বরবর্ণ (অ–ঔ) লেখার নিয়ম (G = লিংক কী):</div>
              <div>
                <strong>অ</strong> = <code className="font-mono font-bold">Shift + F</code> · <strong>আ</strong> = <code className="font-mono font-bold">G + F</code> · <strong>ই</strong> = <code className="font-mono font-bold">G + D</code> · <strong>ঈ</strong> = <code className="font-mono font-bold">G + Shift+D</code> · <strong>উ</strong> = <code className="font-mono font-bold">G + S</code> · <strong>ঊ</strong> = <code className="font-mono font-bold">G + Shift+S</code>
              </div>
              <div>
                <strong>ঋ</strong> = <code className="font-mono font-bold">G + A</code> · <strong>এ</strong> = <code className="font-mono font-bold">G + C</code> · <strong>ঐ</strong> = <code className="font-mono font-bold">G + Shift+C</code> · <strong>ও</strong> = <code className="font-mono font-bold">X</code> · <strong>ঔ</strong> = <code className="font-mono font-bold">G + Shift+X</code> · <strong>ো-কার</strong> = <code className="font-mono font-bold">C + F</code> · <strong>ৌ-কার</strong> = <code className="font-mono font-bold">Shift+X</code>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {VOWEL_KAR_CODES.map(code => {
                const k = BIJOY_LAYOUT[code];
                if (!k) return null;
                return (
                  <div key={code} className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-center">
                    <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                      Key: {getKeyCharLabel(code)}
                    </div>
                    <div className="text-xl font-bangla font-bold text-gray-900 dark:text-white">{k.normal}</div>
                    <div className="text-xs text-gray-500 mt-1 font-bangla">
                      Shift: <span className="font-bold text-purple-600 dark:text-purple-400 text-sm">{k.shifted}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {tab === 'consonants' && (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-2.5">
            {CONSONANT_CODES.map(code => {
              const k = BIJOY_LAYOUT[code];
              if (!k) return null;
              return (
                <div key={code} className="flex items-center justify-between p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900">
                  <span className="w-7 h-7 rounded-lg bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300 font-mono font-bold text-xs flex items-center justify-center">
                    {getKeyCharLabel(code)}
                  </span>
                  <div className="text-right font-bangla">
                    <div className="text-base font-bold text-gray-900 dark:text-white">{k.normal}</div>
                    <div className="text-xs text-purple-600 dark:text-purple-400">⇧ {k.shifted}</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {tab === 'special' && (
          <div className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
              {SPECIAL_CODES.map(code => {
                const k = BIJOY_LAYOUT[code];
                if (!k) return null;
                return (
                  <div key={code} className="p-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-900 text-center">
                    <div className="text-xs font-mono font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                      Key: {getKeyCharLabel(code)}
                    </div>
                    <div className="text-xl font-bangla font-bold text-gray-900 dark:text-white">{k.normal}</div>
                    <div className="text-xs text-gray-500 mt-1 font-bangla">
                      Shift: <span className="font-bold text-purple-600 dark:text-purple-400 text-sm">{k.shifted}</span>
                    </div>
                  </div>
                );
              })}
            </div>
            <div className="p-3 rounded-xl bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 text-xs text-gray-600 dark:text-gray-300 font-bangla">
              <strong>বাংলা সংখ্যা (0–9):</strong> সরাসরি <code className="font-mono">0–9</code> চাপলে <strong>০–৯</strong> হবে। <code className="font-mono">Shift + 4</code> = <strong>৳</strong> (টাকা), <code className="font-mono">Shift + 7</code> = <strong>ঁ</strong> (চন্দ্রবিন্দু), <code className="font-mono">\</code> = <strong>ৎ</strong> এবং <code className="font-mono">Shift + \</code> = <strong>ঃ</strong>।
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 text-xs font-bangla space-y-2">
              <div className="font-bold text-amber-800 dark:text-amber-300 text-sm">
                যুক্তাক্ষর তৈরি করার নিয়ম ও উদাহরণ (G = হসন্ত / ্):
              </div>
              <p className="text-gray-600 dark:text-gray-300">
                দুটি বর্ণ যুক্ত করতে: <strong>প্রথম বর্ণ + <code className="font-mono font-bold">g</code> + দ্বিতীয় বর্ণ</strong>। তিনটি বর্ণ যুক্ত করতে মাঝখানে আবার <code className="font-mono font-bold">g</code> চাপুন (যেমন: <code className="font-mono">ত + g + ত + g + ব = ত্ত্ব</code>)।
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1 text-gray-700 dark:text-gray-200">
                <div><code className="font-mono">হ+g+ম</code> = <strong>হ্ম</strong> (ব্রাহ্ম)</div>
                <div><code className="font-mono">ক+g+ষ</code> = <strong>ক্ষ</strong> (অক্ষর)</div>
                <div><code className="font-mono">দ+g+ম</code> = <strong>দ্ম</strong> (পদ্মা)</div>
                <div><code className="font-mono">ত+g+ম</code> = <strong>ত্ম</strong> (আত্মা)</div>
                <div><code className="font-mono">ষ+g+ণ</code> = <strong>ষ্ণ</strong> (কৃষ্ণ)</div>
                <div><code className="font-mono">হ+g+ন</code> = <strong>হ্ন</strong> (চিহ্ন)</div>
                <div><code className="font-mono">দ+g+ধ</code> = <strong>দ্ধ</strong> (শুদ্ধ)</div>
                <div><code className="font-mono">জ+g+ঞ</code> = <strong>জ্ঞ</strong> (বিজ্ঞান)</div>
                <div><code className="font-mono">ঞ+g+জ</code> = <strong>ঞ্জ</strong> (অঞ্জলি)</div>
                <div><code className="font-mono">ঞ+g+চ</code> = <strong>ঞ্চ</strong> (অঞ্চল)</div>
                <div><code className="font-mono">ঞ+g+ছ</code> = <strong>ঞ্ছ</strong> (অবাঞ্ছিত)</div>
                <div><code className="font-mono">ঞ+g+ঝ</code> = <strong>ঞ্ঝ</strong> (ঝঞ্ঝা)</div>
                <div><code className="font-mono">ল+g+ক</code> = <strong>ল্ক</strong> (শুল্ক)</div>
                <div><code className="font-mono">ক + z</code> = <strong>ক্র</strong> (শুক্রবার)</div>
                <div><code className="font-mono">ব + Shift+z</code> = <strong>ব্য</strong> (ব্যর্থ)</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

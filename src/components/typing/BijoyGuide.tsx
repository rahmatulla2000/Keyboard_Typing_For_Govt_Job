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
          <h3 className="font-bold font-bangla text-base">à¦¬à¦¿à¦œà¦¯à¦¼ à¦¬à¦¾à¦‚à¦²à¦¾ à¦•à§€à¦¬à§‹à¦°à§à¦¡ à¦¨à¦¿à¦°à§à¦¦à§‡à¦¶à¦¿à¦•à¦¾ (Standard Bijoy)</h3>
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {[
            { id: 'rules', label: 'à¦®à§‚à¦² à¦¨à¦¿à¦¯à¦¼à¦®' },
            { id: 'vowels', label: 'à¦¸à§à¦¬à¦°à¦¬à¦°à§à¦£ à¦“ à¦•à¦¾à¦°' },
            { id: 'consonants', label: 'à¦¬à§à¦¯à¦žà§à¦œà¦¨à¦¬à¦°à§à¦£' },
            { id: 'special', label: 'à¦¯à§à¦•à§à¦¤à¦¬à¦°à§à¦£ à¦“ à¦šà¦¿à¦¹à§à¦¨' },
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
                <Keyboard size={16} /> à§§. à¦¹à§‹à¦® à¦°à§‹ (à¦†à¦™à§à¦²à§‡à¦° à¦…à¦¬à¦¸à§à¦¥à¦¾à¦¨)
              </div>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                à¦¬à¦¾à¦® à¦¹à¦¾à¦¤ à¦°à¦¾à¦–à§à¦¨ <span className="font-mono font-bold bg-white dark:bg-gray-800 px-1.5 py-0.5 rounded">A (à§ƒ) S (à§) D (à¦¿) F (à¦¾)</span> à¦•à§€-à¦¤à§‡ à¦à¦¬à¦‚ à¦¡à¦¾à¦¨ à¦¹à¦¾à¦¤ à¦°à¦¾à¦–à§à¦¨ <span className="font-mono font-bold bg-white dark:bg-gray-800 px-1.5 py-0.5 rounded">J (à¦•) K (à¦¤) L (à¦¦) ;</span> à¦•à§€-à¦¤à§‡à¥¤ <code className="font-mono font-bold">H</code>-à¦ à¦†à¦›à§‡ <strong>à¦¬</strong> à¦à¦¬à¦‚ <code className="font-mono font-bold">G</code> à¦¹à¦²à§‹ <strong>à¦²à¦¿à¦‚à¦• (à§)</strong> à¦•à§€à¥¤
              </p>
            </div>

            <div className="p-4 rounded-xl bg-indigo-50 dark:bg-indigo-900/20 border border-indigo-100 dark:border-indigo-800/40 space-y-2">
              <div className="font-bold text-indigo-800 dark:text-indigo-300 flex items-center gap-1.5">
                <Sparkles size={16} /> à§¨. à¦¸à§à¦¬à¦¾à¦­à¦¾à¦¬à¦¿à¦• à¦“ Shift à¦•à§€
              </div>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                à¦ªà§à¦°à¦¤à¦¿à¦Ÿà¦¿ à¦¬à§‹à¦¤à¦¾à¦®à§‡à¦° à¦¨à¦¿à¦šà§‡à¦° à¦…à¦•à§à¦·à¦° à¦¸à¦°à¦¾à¦¸à¦°à¦¿ à¦šà¦¾à¦ªà¦²à§‡ à¦Ÿà¦¾à¦‡à¦ª à¦¹à¦¯à¦¼ (à¦¯à§‡à¦®à¦¨: <code className="font-mono">J â†’ à¦•</code>, <code className="font-mono">L â†’ à¦¦</code>) à¦à¦¬à¦‚ <strong>Shift + à¦•à§€</strong> à¦šà¦¾à¦ªà¦²à§‡ à¦‰à¦ªà¦°à§‡à¦° à¦…à¦•à§à¦·à¦° à¦Ÿà¦¾à¦‡à¦ª à¦¹à¦¯à¦¼ (à¦¯à§‡à¦®à¦¨: <code className="font-mono">Shift+J â†’ à¦–</code>, <code className="font-mono">Shift+L â†’ à¦§</code>)à¥¤
              </p>
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-100 dark:border-amber-800/40 space-y-2">
              <div className="font-bold text-amber-800 dark:text-amber-300 flex items-center gap-1.5">
                <Info size={16} /> à§©. à¦²à¦¿à¦‚à¦• à¦•à§€ (G) à¦¦à¦¿à¦¯à¦¼à§‡ à¦¯à§à¦•à§à¦¤à¦¬à¦°à§à¦£ à¦“ à¦¸à§à¦¬à¦°à¦¬à¦°à§à¦£
              </div>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                <strong>G</strong> à¦¹à¦²à§‹ à¦¬à¦¿à¦œà¦¯à¦¼à§‡à¦° à¦²à¦¿à¦‚à¦•/à¦¹à¦¸à¦¨à§à¦¤ (<strong className="text-base">à§</strong>) à¦•à§€à¥¤ à¦¯à§à¦•à§à¦¤à¦¬à¦°à§à¦£ à¦²à¦¿à¦–à¦¤à§‡: <code className="font-mono">J (à¦•) + G (à§) + Shift+N (à¦·) = à¦•à§à¦·</code>à¥¤ à¦†à¦° <strong>G + à¦•à¦¾à¦°</strong> à¦šà¦¾à¦ªà¦²à§‡ à¦ªà§‚à¦°à§à¦£ à¦¸à§à¦¬à¦°à¦¬à¦°à§à¦£ à¦¹à¦¯à¦¼ (à¦¯à§‡à¦®à¦¨: <code className="font-mono">G + F = à¦†</code>, <code className="font-mono">G + D = à¦‡</code>)à¥¤
              </p>
            </div>

            <div className="p-4 rounded-xl bg-green-50 dark:bg-green-900/20 border border-green-100 dark:border-green-800/40 space-y-2">
              <div className="font-bold text-green-800 dark:text-green-300 flex items-center gap-1.5">
                <Info size={16} /> à§ª. à¦¦à¦¾à¦à¦¡à¦¼à¦¿ (à¥¤), à¦°-à¦«à¦²à¦¾ à¦“ à¦¯-à¦«à¦²à¦¾
              </div>
              <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
                à¦¦à¦¾à¦à¦¡à¦¼à¦¿ (<strong className="text-base">à¥¤</strong>) à¦¦à¦¿à¦¤à§‡ <code className="font-mono font-bold">Shift + G</code> à¦šà¦¾à¦ªà§à¦¨à¥¤ à¦°-à¦«à¦²à¦¾ (<strong className="text-base">à§à¦°</strong>) à¦à¦° à¦œà¦¨à§à¦¯ <code className="font-mono font-bold">Z</code>, à¦¯-à¦«à¦²à¦¾ (<strong className="text-base">à§à¦¯</strong>) à¦à¦° à¦œà¦¨à§à¦¯ <code className="font-mono font-bold">Shift + Z</code> à¦à¦¬à¦‚ à¦°à§‡à¦« (<strong className="text-base">à¦°à§</strong>) à¦à¦° à¦œà¦¨à§à¦¯ <code className="font-mono font-bold">Shift + A</code> à¦šà¦¾à¦ªà§à¦¨à¥¤
              </p>
            </div>
          </div>
        )}

        {tab === 'vowels' && (
          <div className="space-y-4">
            <div className="p-3.5 rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-purple-800/40 text-xs font-bangla text-gray-700 dark:text-gray-300 space-y-1">
              <div className="font-bold text-purple-800 dark:text-purple-300">à¦¬à¦¿à¦œà¦¯à¦¼à§‡ à¦ªà§‚à¦°à§à¦£ à¦¸à§à¦¬à¦°à¦¬à¦°à§à¦£ (à¦…â€“à¦”) à¦²à§‡à¦–à¦¾à¦° à¦¨à¦¿à¦¯à¦¼à¦® (G = à¦²à¦¿à¦‚à¦• à¦•à§€):</div>
              <div>
                <strong>à¦…</strong> = <code className="font-mono font-bold">Shift + F</code> Â· <strong>à¦†</strong> = <code className="font-mono font-bold">G + F</code> Â· <strong>à¦‡</strong> = <code className="font-mono font-bold">G + D</code> Â· <strong>à¦ˆ</strong> = <code className="font-mono font-bold">G + Shift+D</code> Â· <strong>à¦‰</strong> = <code className="font-mono font-bold">G + S</code> Â· <strong>à¦Š</strong> = <code className="font-mono font-bold">G + Shift+S</code>
              </div>
              <div>
                <strong>à¦‹</strong> = <code className="font-mono font-bold">G + A</code> Â· <strong>à¦</strong> = <code className="font-mono font-bold">G + C</code> Â· <strong>à¦</strong> = <code className="font-mono font-bold">G + Shift+C</code> Â· <strong>à¦“</strong> = <code className="font-mono font-bold">X</code> Â· <strong>à¦”</strong> = <code className="font-mono font-bold">G + Shift+X</code> Â· <strong>à§‹-à¦•à¦¾à¦°</strong> = <code className="font-mono font-bold">C + F</code> Â· <strong>à§Œ-à¦•à¦¾à¦°</strong> = <code className="font-mono font-bold">Shift+X</code>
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
                    <div className="text-xs text-purple-600 dark:text-purple-400">â‡§ {k.shifted}</div>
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
              <strong>à¦¬à¦¾à¦‚à¦²à¦¾ à¦¸à¦‚à¦–à§à¦¯à¦¾ (0â€“9):</strong> à¦¸à¦°à¦¾à¦¸à¦°à¦¿ <code className="font-mono">0â€“9</code> à¦šà¦¾à¦ªà¦²à§‡ <strong>à§¦â€“à§¯</strong> à¦¹à¦¬à§‡à¥¤ <code className="font-mono">Shift + 4</code> = <strong>à§³</strong> (à¦Ÿà¦¾à¦•à¦¾), <code className="font-mono">Shift + 7</code> = <strong>à¦</strong> (à¦šà¦¨à§à¦¦à§à¦°à¦¬à¦¿à¦¨à§à¦¦à§), <code className="font-mono">\</code> = <strong>à§Ž</strong> à¦à¦¬à¦‚ <code className="font-mono">Shift + \</code> = <strong>à¦ƒ</strong>à¥¤
            </div>

            <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800/40 text-xs font-bangla space-y-2">
              <div className="font-bold text-amber-800 dark:text-amber-300 text-sm">
                à¦¯à§à¦•à§à¦¤à¦¾à¦•à§à¦·à¦° à¦¤à§ˆà¦°à¦¿ à¦•à¦°à¦¾à¦° à¦¨à¦¿à¦¯à¦¼à¦® à¦“ à¦‰à¦¦à¦¾à¦¹à¦°à¦£ (G = à¦¹à¦¸à¦¨à§à¦¤ / à§):
              </div>
              <p className="text-gray-600 dark:text-gray-300">
                à¦¦à§à¦Ÿà¦¿ à¦¬à¦°à§à¦£ à¦¯à§à¦•à§à¦¤ à¦•à¦°à¦¤à§‡: <strong>à¦ªà§à¦°à¦¥à¦® à¦¬à¦°à§à¦£ + <code className="font-mono font-bold">g</code> + à¦¦à§à¦¬à¦¿à¦¤à§€à¦¯à¦¼ à¦¬à¦°à§à¦£</strong>à¥¤ à¦¤à¦¿à¦¨à¦Ÿà¦¿ à¦¬à¦°à§à¦£ à¦¯à§à¦•à§à¦¤ à¦•à¦°à¦¤à§‡ à¦®à¦¾à¦à¦–à¦¾à¦¨à§‡ à¦†à¦¬à¦¾à¦° <code className="font-mono font-bold">g</code> à¦šà¦¾à¦ªà§à¦¨ (à¦¯à§‡à¦®à¦¨: <code className="font-mono">à¦¤ + g + à¦¤ + g + à¦¬ = à¦¤à§à¦¤à§à¦¬</code>)à¥¤
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-2 pt-1 text-gray-700 dark:text-gray-200">
                <div><code className="font-mono">à¦¹+g+à¦®</code> = <strong>à¦¹à§à¦®</strong> (à¦¬à§à¦°à¦¾à¦¹à§à¦®)</div>
                <div><code className="font-mono">à¦•+g+à¦·</code> = <strong>à¦•à§à¦·</strong> (à¦…à¦•à§à¦·à¦°)</div>
                <div><code className="font-mono">à¦¦+g+à¦®</code> = <strong>à¦¦à§à¦®</strong> (à¦ªà¦¦à§à¦®à¦¾)</div>
                <div><code className="font-mono">à¦¤+g+à¦®</code> = <strong>à¦¤à§à¦®</strong> (à¦†à¦¤à§à¦®à¦¾)</div>
                <div><code className="font-mono">à¦·+g+à¦£</code> = <strong>à¦·à§à¦£</strong> (à¦•à§ƒà¦·à§à¦£)</div>
                <div><code className="font-mono">à¦¹+g+à¦¨</code> = <strong>à¦¹à§à¦¨</strong> (à¦šà¦¿à¦¹à§à¦¨)</div>
                <div><code className="font-mono">à¦¦+g+à¦§</code> = <strong>à¦¦à§à¦§</strong> (à¦¶à§à¦¦à§à¦§)</div>
                <div><code className="font-mono">à¦œ+g+à¦ž</code> = <strong>à¦œà§à¦ž</strong> (à¦¬à¦¿à¦œà§à¦žà¦¾à¦¨)</div>
                <div><code className="font-mono">à¦ž+g+à¦œ</code> = <strong>à¦žà§à¦œ</strong> (à¦…à¦žà§à¦œà¦²à¦¿)</div>
                <div><code className="font-mono">à¦ž+g+à¦š</code> = <strong>à¦žà§à¦š</strong> (à¦…à¦žà§à¦šà¦²)</div>
                <div><code className="font-mono">à¦ž+g+à¦›</code> = <strong>à¦žà§à¦›</strong> (à¦…à¦¬à¦¾à¦žà§à¦›à¦¿à¦¤)</div>
                <div><code className="font-mono">à¦ž+g+à¦</code> = <strong>à¦žà§à¦</strong> (à¦à¦žà§à¦à¦¾)</div>
                <div><code className="font-mono">à¦²+g+à¦•</code> = <strong>à¦²à§à¦•</strong> (à¦¶à§à¦²à§à¦•)</div>
                <div><code className="font-mono">à¦• + z</code> = <strong>à¦•à§à¦°</strong> (à¦¶à§à¦•à§à¦°à¦¬à¦¾à¦°)</div>
                <div><code className="font-mono">à¦¬ + Shift+z</code> = <strong>à¦¬à§à¦¯</strong> (à¦¬à§à¦¯à¦°à§à¦¥)</div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

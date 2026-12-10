'use client';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { convertAvroToUnicode } from '@/lib/typing/avro-engine';
import { getBijoyChar, composeBijoyInput } from '@/lib/typing/bijoy-engine';
import { getEnglishCharFromCode, formatTime } from '@/lib/typing/typing-utils';
import { type VirtualKeyInput } from './TypingEngine';
import { Copy, Download, Trash2, FileText, Zap, Clock } from 'lucide-react';
import toast from 'react-hot-toast';

interface BanglaNotepadProps {
  mode: 'AVRO' | 'BIJOY' | 'ENGLISH';
  virtualKeyInput?: VirtualKeyInput | null;
  onPressedKey?: (code?: string) => void;
}

export default function BanglaNotepad({ mode, virtualKeyInput, onPressedKey }: BanglaNotepadProps) {
  const [text, setText] = useState('');
  const [avroBuffer, setAvroBuffer] = useState('');
  const [startTime, setStartTime] = useState<number | null>(null);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const boxRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    boxRef.current?.focus();
    setStartTime(null);
    setElapsedSeconds(0);
  }, [mode]);

  useEffect(() => {
    if (!startTime) return;
    const timer = setInterval(() => {
      setElapsedSeconds(Math.max(1, Math.floor((Date.now() - startTime) / 1000)));
    }, 500);
    return () => clearInterval(timer);
  }, [startTime]);

  const handleInputKey = useCallback(
    (code: string, keyChar: string, shiftKey: boolean) => {
      onPressedKey?.(code);
      setTimeout(() => onPressedKey?.(undefined), 150);

      if (code === 'Backspace' || keyChar === 'Backspace') {
        if (mode === 'ENGLISH') {
          setText(prev => prev.slice(0, -1));
        } else if (mode === 'AVRO') {
          setAvroBuffer(prev => {
            const nextBuf = prev.slice(0, -1);
            setText(convertAvroToUnicode(nextBuf));
            return nextBuf;
          });
        } else {
          setText(prev => {
            const chars = [...prev];
            chars.pop();
            return chars.join('');
          });
        }
        return;
      }

      if (code === 'Enter' || keyChar === '\n') {
        if (mode === 'ENGLISH') {
          setText(prev => prev + '\n');
        } else if (mode === 'AVRO') {
          setAvroBuffer(prev => {
            const nextBuf = prev + '\n';
            setText(convertAvroToUnicode(nextBuf));
            return nextBuf;
          });
        } else {
          setText(prev => prev + '\n');
        }
        return;
      }

      if (mode === 'ENGLISH') {
        setStartTime(prev => prev ?? Date.now());
        setText(prev => prev + keyChar);
      } else if (mode === 'AVRO') {
        setStartTime(prev => prev ?? Date.now());
        setAvroBuffer(prev => {
          const nextBuf = prev + keyChar;
          setText(convertAvroToUnicode(nextBuf));
          return nextBuf;
        });
      } else {
        const bn = getBijoyChar(code, shiftKey);
        if (bn) {
          setStartTime(prev => prev ?? Date.now());
          setText(prev => composeBijoyInput(prev, bn));
        }
      }
    },
    [mode, onPressedKey]
  );

  useEffect(() => {
    if (!virtualKeyInput) return;
    const { code, shift } = virtualKeyInput;
    const keyChar = getEnglishCharFromCode(code, shift);
    if (keyChar || mode === 'BIJOY' || code === 'Backspace' || code === 'Enter') {
      handleInputKey(code, keyChar, shift);
    }
    boxRef.current?.focus();
  }, [virtualKeyInput]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Allow Ctrl+A, Ctrl+C, Ctrl+X, arrow keys
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End', 'Tab'].includes(e.key)) return;
    if (e.key !== 'Backspace' && e.key !== 'Enter' && e.key.length > 1) return;

    e.preventDefault();
    const keyChar = e.key === 'Enter' ? '\n' : e.key;
    handleInputKey(e.code, keyChar, e.shiftKey);
  };

  const isEn = mode === 'ENGLISH';

  const handleCopy = () => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    toast.success(isEn ? 'Text copied!' : 'লেখা কপি হয়েছে!');
  };

  const handleDownload = () => {
    if (!text) return;
    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${isEn ? 'english-note' : 'bangla-note'}-${Date.now()}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(isEn ? 'Note downloaded!' : 'নোট ডাউনলোড হয়েছে!');
  };

  const handleClear = () => {
    setText('');
    setAvroBuffer('');
    setStartTime(null);
    setElapsedSeconds(0);
    boxRef.current?.focus();
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = [...text].length;
  const liveWpm =
    startTime && elapsedSeconds > 0 && charCount > 0
      ? Math.round((charCount / 5) / (elapsedSeconds / 60))
      : 0;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 font-bangla">
          <FileText size={17} className="text-indigo-600" />
          <span>{mode === 'ENGLISH' ? 'Free English Notepad' : `ফ্রি বাংলা নোটপ্যাড (${mode === 'AVRO' ? 'Avro ফোনেটিক' : 'বিজয় কীবোর্ড'})`}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300 px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700">
            <Zap size={13} className="text-amber-500" /> {liveWpm} WPM
          </span>
          <span className="inline-flex items-center gap-1 text-xs font-mono text-indigo-700 dark:text-indigo-300 px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-700">
            <Clock size={13} /> {formatTime(elapsedSeconds)}
          </span>
          <span className="text-xs text-gray-500 font-bangla px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-700">
            {isEn ? `Words: ${wordCount} · Chars: ${charCount}` : `শব্দ: ${wordCount} · অক্ষর: ${charCount}`}
          </span>
          <button type="button" onClick={handleCopy} disabled={!text} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 font-bangla">
            <Copy size={13} /> {isEn ? 'Copy' : 'কপি'}
          </button>
          <button type="button" onClick={handleDownload} disabled={!text} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 font-bangla">
            <Download size={13} /> {isEn ? 'Save (.txt)' : 'সেভ (.txt)'}
          </button>
          <button type="button" onClick={handleClear} disabled={!text} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 text-red-500 hover:text-red-600 font-bangla">
            <Trash2 size={13} /> {isEn ? 'Clear' : 'মুছুন'}
          </button>
        </div>
      </div>

      <textarea
        ref={boxRef}
        value={text}
        onChange={() => {}}
        onKeyDown={handleKeyDown}
        rows={8}
        placeholder={
          mode === 'ENGLISH'
            ? 'Type anything freely in English...'
            : mode === 'AVRO'
              ? 'এখানে যা খুশি বাংলায় টাইপ করুন... (যেমন: ami banglay likhchi.)'
              : 'এখানে বিজয় কীবোর্ডে যা খুশি বাংলায় টাইপ করুন...'
        }
        className="w-full p-5 rounded-2xl border-2 border-gray-200 dark:border-gray-700 focus:border-indigo-500 bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100 font-bangla text-xl leading-relaxed outline-none resize-y"
      />

      {mode === 'AVRO' && avroBuffer && (
        <div className="text-xs text-gray-400 font-mono truncate">
          Phonetic buffer: <span className="text-indigo-500">{avroBuffer}</span>
        </div>
      )}
    </div>
  );
}

'use client';
import React, { useState, useRef, useEffect, useCallback } from 'react';
import { convertAvroToUnicode } from '@/lib/typing/avro-engine';
import { getBijoyChar, composeBijoyInput } from '@/lib/typing/bijoy-engine';
import { getEnglishCharFromCode } from '@/lib/typing/typing-utils';
import { type VirtualKeyInput } from './TypingEngine';
import { Copy, Download, Trash2, FileText } from 'lucide-react';
import toast from 'react-hot-toast';

interface BanglaNotepadProps {
  mode: 'AVRO' | 'BIJOY' | 'ENGLISH';
  virtualKeyInput?: VirtualKeyInput | null;
  onPressedKey?: (code?: string) => void;
}

export default function BanglaNotepad({ mode, virtualKeyInput, onPressedKey }: BanglaNotepadProps) {
  const [text, setText] = useState('');
  const [avroBuffer, setAvroBuffer] = useState('');
  const boxRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    boxRef.current?.focus();
  }, [mode]);

  const handleInputKey = useCallback(
    (code: string, keyChar: string, shiftKey: boolean) => {
      onPressedKey?.(code);
      setTimeout(() => onPressedKey?.(undefined), 150);

      if (code === 'Backspace' || keyChar === 'Backspace') {
        if (mode === 'ENGLISH') {
        setText(prev => prev + keyChar);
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
        setText(prev => prev + keyChar);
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
        setText(prev => prev + keyChar);
      } else if (mode === 'AVRO') {
        setAvroBuffer(prev => {
          const nextBuf = prev + keyChar;
          setText(convertAvroToUnicode(nextBuf));
          return nextBuf;
        });
      } else {
        const bn = getBijoyChar(code, shiftKey);
        if (bn) {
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
    if (keyChar || mode === 'BIJOY') {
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
    toast.success(isEn ? 'Text copied!' : 'à¦²à§‡à¦–à¦¾ à¦•à¦ªà¦¿ à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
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
    toast.success(isEn ? 'Note downloaded!' : 'à¦¨à§‹à¦Ÿ à¦¡à¦¾à¦‰à¦¨à¦²à§‹à¦¡ à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
  };

  const handleClear = () => {
    setText('');
    setAvroBuffer('');
    boxRef.current?.focus();
  };

  const wordCount = text.trim() ? text.trim().split(/\s+/).length : 0;
  const charCount = [...text].length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-sm font-semibold text-gray-700 dark:text-gray-200 font-bangla">
          <FileText size={17} className="text-indigo-600" />
          <span>{mode === 'ENGLISH' ? 'Free English Notepad' : `à¦«à§à¦°à¦¿ à¦¬à¦¾à¦‚à¦²à¦¾ à¦¨à§‹à¦Ÿà¦ªà§à¦¯à¦¾à¦¡ (${mode === 'AVRO' ? 'Avro à¦«à§‹à¦¨à§‡à¦Ÿà¦¿à¦•' : 'à¦¬à¦¿à¦œà¦¯à¦¼ à¦•à§€à¦¬à§‹à¦°à§à¦¡'})`}</span>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-xs text-gray-500 font-bangla px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-700">
            {isEn ? `Words: ${wordCount} Â· Chars: ${charCount}` : `à¦¶à¦¬à§à¦¦: ${wordCount} Â· à¦…à¦•à§à¦·à¦°: ${charCount}`}
          </span>
          <button type="button" onClick={handleCopy} disabled={!text} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 font-bangla">
            <Copy size={13} /> {isEn ? 'Copy' : 'à¦•à¦ªà¦¿'}
          </button>
          <button type="button" onClick={handleDownload} disabled={!text} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 font-bangla">
            <Download size={13} /> {isEn ? 'Save (.txt)' : 'à¦¸à§‡à¦­ (.txt)'}
          </button>
          <button type="button" onClick={handleClear} disabled={!text} className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1 text-red-500 hover:text-red-600 font-bangla">
            <Trash2 size={13} /> {isEn ? 'Clear' : 'à¦®à§à¦›à§à¦¨'}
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
              ? 'à¦à¦–à¦¾à¦¨à§‡ à¦¯à¦¾ à¦–à§à¦¶à¦¿ à¦¬à¦¾à¦‚à¦²à¦¾à¦¯à¦¼ à¦Ÿà¦¾à¦‡à¦ª à¦•à¦°à§à¦¨... (à¦¯à§‡à¦®à¦¨: ami banglay likhchi.)'
              : 'à¦à¦–à¦¾à¦¨à§‡ à¦¬à¦¿à¦œà¦¯à¦¼ à¦•à§€à¦¬à§‹à¦°à§à¦¡à§‡ à¦¯à¦¾ à¦–à§à¦¶à¦¿ à¦¬à¦¾à¦‚à¦²à¦¾à¦¯à¦¼ à¦Ÿà¦¾à¦‡à¦ª à¦•à¦°à§à¦¨...'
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

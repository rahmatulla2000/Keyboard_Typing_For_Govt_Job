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
    label: 'à¦• à¦“ à¦–',
    items: [
      { conjunct: 'à¦•à§à¦•', parts: ['à¦•', 'à¦•'], example: 'à¦†à¦•à§à¦•à§‡à¦², à¦Ÿà§‡à¦•à§à¦•à¦¾' },
      { conjunct: 'à¦•à§à¦Ÿ', parts: ['à¦•', 'à¦Ÿ'], example: 'à¦¡à¦•à§à¦Ÿà¦°' },
      { conjunct: 'à¦•à§à¦Ÿà§à¦°', parts: ['à¦•', 'à¦Ÿ', 'à¦°'], example: 'à¦…à¦•à§à¦Ÿà§à¦°à¦¯à¦¼' },
      { conjunct: 'à¦•à§à¦¤', parts: ['à¦•', 'à¦¤'], example: 'à¦°à¦•à§à¦¤' },
      { conjunct: 'à¦•à§à¦¤à§à¦°', parts: ['à¦•', 'à¦¤', 'à¦°'], example: 'à¦¬à¦•à§à¦¤à§à¦°' },
      { conjunct: 'à¦•à§à¦¬', parts: ['à¦•', 'à¦¬'], example: 'à¦ªà¦•à§à¦¬, à¦•à§à¦¬à¦£' },
      { conjunct: 'à¦•à§à¦®', parts: ['à¦•', 'à¦®'], example: 'à¦°à§à¦•à§à¦®à¦¿à¦£à§€' },
      { conjunct: 'à¦•à§à¦¯', parts: ['à¦•', 'à¦¯'], example: 'à¦¬à¦¾à¦•à§à¦¯' },
      { conjunct: 'à¦•à§à¦°', parts: ['à¦•', 'à¦°'], example: 'à¦šà¦•à§à¦°' },
      { conjunct: 'à¦•à§à¦²', parts: ['à¦•', 'à¦²'], example: 'à¦•à§à¦²à¦¾à¦¨à§à¦¤à¦¿' },
      { conjunct: 'à¦•à§à¦·', parts: ['à¦•', 'à¦·'], example: 'à¦ªà¦•à§à¦·, à¦…à¦•à§à¦·à¦°' },
      { conjunct: 'à¦•à§à¦·à§à¦£', parts: ['à¦•', 'à¦·', 'à¦£'], example: 'à¦¤à§€à¦•à§à¦·à§à¦£' },
      { conjunct: 'à¦•à§à¦·à§à¦®', parts: ['à¦•', 'à¦·', 'à¦®'], example: 'à¦²à¦•à§à¦·à§à¦®à§€' },
      { conjunct: 'à¦•à§à¦·à§à¦¯', parts: ['à¦•', 'à¦·', 'à¦¯'], example: 'à¦²à¦•à§à¦·à§à¦¯' },
      { conjunct: 'à¦•à§à¦¸', parts: ['à¦•', 'à¦¸'], example: 'à¦¬à¦¾à¦•à§à¦¸' },
      { conjunct: 'à¦–à§à¦¯', parts: ['à¦–', 'à¦¯'], example: 'à¦¸à¦–à§à¦¯' },
      { conjunct: 'à¦–à§à¦°', parts: ['à¦–', 'à¦°'], example: 'à¦–à§à¦°à¦¿à¦¸à§à¦Ÿà¦¾à¦¨' },
    ],
  },
  {
    id: 'ga-gha',
    label: 'à¦— à¦“ à¦˜',
    items: [
      { conjunct: 'à¦—à§à¦£', parts: ['à¦—', 'à¦£'], example: 'à¦°à§à¦—à§à¦£' },
      { conjunct: 'à¦—à§à¦§', parts: ['à¦—', 'à¦§'], example: 'à¦®à§à¦—à§à¦§' },
      { conjunct: 'à¦—à§à¦§à§à¦¯', parts: ['à¦—', 'à¦§', 'à¦¯'], example: 'à¦¬à§ˆà¦¦à¦—à§à¦§à§à¦¯' },
      { conjunct: 'à¦—à§à¦¨', parts: ['à¦—', 'à¦¨'], example: 'à¦­à¦—à§à¦¨' },
      { conjunct: 'à¦—à§à¦¨à§à¦¯', parts: ['à¦—', 'à¦¨', 'à¦¯'], example: 'à¦…à¦—à§à¦¨à§à¦¯à¦¾à¦¶à¦¯à¦¼' },
      { conjunct: 'à¦—à§à¦¬', parts: ['à¦—', 'à¦¬'], example: 'à¦¦à¦¿à¦—à§à¦¬à¦¿à¦œà¦¯à¦¼à§€' },
      { conjunct: 'à¦—à§à¦®', parts: ['à¦—', 'à¦®'], example: 'à¦¯à§à¦—à§à¦®' },
      { conjunct: 'à¦—à§à¦¯', parts: ['à¦—', 'à¦¯'], example: 'à¦­à¦¾à¦—à§à¦¯' },
      { conjunct: 'à¦—à§à¦°', parts: ['à¦—', 'à¦°'], example: 'à¦—à§à¦°à¦¾à¦®' },
      { conjunct: 'à¦—à§à¦°à§à¦¯', parts: ['à¦—', 'à¦°', 'à¦¯'], example: 'à¦—à§à¦°à§à¦¯à¦¾à¦œà§à¦¯à¦¼à§‡à¦Ÿ' },
      { conjunct: 'à¦—à§à¦²', parts: ['à¦—', 'à¦²'], example: 'à¦—à§à¦²à¦¾à¦¨à¦¿' },
      { conjunct: 'à¦˜à§à¦¨', parts: ['à¦˜', 'à¦¨'], example: 'à¦•à§ƒà¦¤à¦˜à§à¦¨' },
      { conjunct: 'à¦˜à§à¦¯', parts: ['à¦˜', 'à¦¯'], example: 'à¦…à¦¶à§à¦²à¦¾à¦˜à§à¦¯' },
      { conjunct: 'à¦˜à§à¦°', parts: ['à¦˜', 'à¦°'], example: 'à¦˜à§à¦°à¦¾à¦£' },
    ],
  },
  {
    id: 'nga',
    label: 'à¦™',
    items: [
      { conjunct: 'à¦™à§à¦•', parts: ['à¦™', 'à¦•'], example: 'à¦…à¦™à§à¦•' },
      { conjunct: 'à¦™à§à¦•à§à¦¤', parts: ['à¦™', 'à¦•', 'à¦¤'], example: 'à¦ªà¦™à§à¦•à§à¦¤à¦¿' },
      { conjunct: 'à¦™à§à¦•à§à¦·', parts: ['à¦™', 'à¦•', 'à¦·'], example: 'à¦†à¦•à¦¾à¦™à§à¦•à§à¦·à¦¾' },
      { conjunct: 'à¦™à§à¦–', parts: ['à¦™', 'à¦–'], example: 'à¦¶à¦™à§à¦–' },
      { conjunct: 'à¦™à§à¦—', parts: ['à¦™', 'à¦—'], example: 'à¦…à¦™à§à¦—' },
      { conjunct: 'à¦™à§à¦—à§à¦¯', parts: ['à¦™', 'à¦—', 'à¦¯'], example: 'à¦¬à§à¦¯à¦™à§à¦—à§à¦¯à¦¾à¦°à§à¦¥' },
      { conjunct: 'à¦™à§à¦˜', parts: ['à¦™', 'à¦˜'], example: 'à¦¸à¦™à§à¦˜' },
      { conjunct: 'à¦™à§à¦®', parts: ['à¦™', 'à¦®'], example: 'à¦¬à¦¾à¦™à§à¦®à¦¯à¦¼' },
    ],
  },
  {
    id: 'cha-ja',
    label: 'à¦š à¦“ à¦œ',
    items: [
      { conjunct: 'à¦šà§à¦š', parts: ['à¦š', 'à¦š'], example: 'à¦¬à¦¾à¦šà§à¦šà¦¾' },
      { conjunct: 'à¦šà§à¦›', parts: ['à¦š', 'à¦›'], example: 'à¦‡à¦šà§à¦›à¦¾' },
      { conjunct: 'à¦šà§à¦›à§à¦¬', parts: ['à¦š', 'à¦›', 'à¦¬'], example: 'à¦œà¦²à§‹à¦šà§à¦›à§à¦¬à¦¾à¦¸' },
      { conjunct: 'à¦šà§à¦ž', parts: ['à¦š', 'à¦ž'], example: 'à¦¯à¦¾à¦šà§à¦žà¦¾' },
      { conjunct: 'à¦šà§à¦¯', parts: ['à¦š', 'à¦¯'], example: 'à¦ªà§à¦°à¦¾à¦šà§à¦¯' },
      { conjunct: 'à¦œà§à¦œ', parts: ['à¦œ', 'à¦œ'], example: 'à¦¬à¦¿à¦ªà¦œà§à¦œà¦¨à¦•' },
      { conjunct: 'à¦œà§à¦œà§à¦¬', parts: ['à¦œ', 'à¦œ', 'à¦¬'], example: 'à¦‰à¦œà§à¦œà§à¦¬à¦²' },
      { conjunct: 'à¦œà§à¦', parts: ['à¦œ', 'à¦'], example: 'à¦•à§à¦œà§à¦à¦Ÿà¦¿à¦•à¦¾' },
      { conjunct: 'à¦œà§à¦ž', parts: ['à¦œ', 'à¦ž'], example: 'à¦œà§à¦žà¦¾à¦¨, à¦¬à¦¿à¦œà§à¦žà¦¾à¦¨' },
      { conjunct: 'à¦œà§à¦¬', parts: ['à¦œ', 'à¦¬'], example: 'à¦œà§à¦¬à¦°' },
      { conjunct: 'à¦œà§à¦¯', parts: ['à¦œ', 'à¦¯'], example: 'à¦°à¦¾à¦œà§à¦¯' },
      { conjunct: 'à¦œà§à¦°', parts: ['à¦œ', 'à¦°'], example: 'à¦¬à¦œà§à¦°' },
    ],
  },
  {
    id: 'nya-ta-da-nna',
    label: 'à¦ž, à¦Ÿ, à¦¡, à¦£',
    items: [
      { conjunct: 'à¦žà§à¦š', parts: ['à¦ž', 'à¦š'], example: 'à¦…à¦žà§à¦šà¦²' },
      { conjunct: 'à¦žà§à¦›', parts: ['à¦ž', 'à¦›'], example: 'à¦²à¦¾à¦žà§à¦›à¦¨à¦¾' },
      { conjunct: 'à¦žà§à¦œ', parts: ['à¦ž', 'à¦œ'], example: 'à¦•à§à¦žà§à¦œ, à¦…à¦žà§à¦œà¦²à¦¿' },
      { conjunct: 'à¦žà§à¦', parts: ['à¦ž', 'à¦'], example: 'à¦à¦žà§à¦à¦¾' },
      { conjunct: 'à¦Ÿà§à¦Ÿ', parts: ['à¦Ÿ', 'à¦Ÿ'], example: 'à¦šà¦Ÿà§à¦Ÿà¦—à§à¦°à¦¾à¦®' },
      { conjunct: 'à¦Ÿà§à¦¯', parts: ['à¦Ÿ', 'à¦¯'], example: 'à¦¨à¦¾à¦Ÿà§à¦¯' },
      { conjunct: 'à¦Ÿà§à¦°', parts: ['à¦Ÿ', 'à¦°'], example: 'à¦Ÿà§à¦°à§‡à¦¨' },
      { conjunct: 'à¦¡à§à¦¡', parts: ['à¦¡', 'à¦¡'], example: 'à¦†à¦¡à§à¦¡à¦¾' },
      { conjunct: 'à¦¡à§à¦°', parts: ['à¦¡', 'à¦°'], example: 'à¦¡à§à¦°à¦¾à¦®, à¦¡à§à¦°à¦¾à¦‡à¦­à¦¾à¦°' },
      { conjunct: 'à¦¡à¦¼à§à¦—', parts: ['à¦¡à¦¼', 'à¦—'], example: 'à¦–à¦¡à¦¼à§à¦—' },
      { conjunct: 'à¦¢à§à¦¯', parts: ['à¦¢', 'à¦¯'], example: 'à¦§à¦¨à¦¾à¦¢à§à¦¯' },
      { conjunct: 'à¦£à§à¦Ÿ', parts: ['à¦£', 'à¦Ÿ'], example: 'à¦˜à¦£à§à¦Ÿà¦¾' },
      { conjunct: 'à¦£à§à¦ ', parts: ['à¦£', 'à¦ '], example: 'à¦•à¦£à§à¦ ' },
      { conjunct: 'à¦£à§à¦¡', parts: ['à¦£', 'à¦¡'], example: 'à¦—à¦£à§à¦¡à¦—à§‹à¦²' },
      { conjunct: 'à¦£à§à¦£', parts: ['à¦£', 'à¦£'], example: 'à¦¬à¦¿à¦·à¦£à§à¦£' },
      { conjunct: 'à¦£à§à¦®', parts: ['à¦£', 'à¦®'], example: 'à¦šà¦¿à¦£à§à¦®à¦¯à¦¼' },
      { conjunct: 'à¦£à§à¦¯', parts: ['à¦£', 'à¦¯'], example: 'à¦ªà§‚à¦£à§à¦¯' },
    ],
  },
  {
    id: 'ta-tha-da-dha',
    label: 'à¦¤, à¦¥, à¦¦, à¦§',
    items: [
      { conjunct: 'à¦¤à§à¦¤', parts: ['à¦¤', 'à¦¤'], example: 'à¦‰à¦¤à§à¦¤à¦°' },
      { conjunct: 'à¦¤à§à¦¤à§à¦¬', parts: ['à¦¤', 'à¦¤', 'à¦¬'], example: 'à¦¸à¦¤à§à¦¤à§à¦¬' },
      { conjunct: 'à¦¤à§à¦¥', parts: ['à¦¤', 'à¦¥'], example: 'à¦…à¦¶à§à¦¬à¦¤à§à¦¥' },
      { conjunct: 'à¦¤à§à¦¨', parts: ['à¦¤', 'à¦¨'], example: 'à¦¯à¦¤à§à¦¨' },
      { conjunct: 'à¦¤à§à¦¬', parts: ['à¦¤', 'à¦¬'], example: 'à¦°à¦¾à¦œà¦¤à§à¦¬' },
      { conjunct: 'à¦¤à§à¦®', parts: ['à¦¤', 'à¦®'], example: 'à¦†à¦¤à§à¦®à¦¾' },
      { conjunct: 'à¦¤à§à¦¯', parts: ['à¦¤', 'à¦¯'], example: 'à¦¸à¦¤à§à¦¯' },
      { conjunct: 'à¦¤à§à¦°', parts: ['à¦¤', 'à¦°'], example: 'à¦¤à§à¦°à¦¿à¦¶, à¦¤à§à¦°à¦¾à¦£' },
      { conjunct: 'à¦¤à§à¦°à§à¦¯', parts: ['à¦¤', 'à¦°', 'à¦¯'], example: 'à¦¬à§ˆà¦šà¦¿à¦¤à§à¦°à§à¦¯' },
      { conjunct: 'à¦¥à§à¦¯', parts: ['à¦¥', 'à¦¯'], example: 'à¦ªà¦¥à§à¦¯' },
      { conjunct: 'à¦¦à§à¦—', parts: ['à¦¦', 'à¦—'], example: 'à¦‰à¦¦à§à¦—à¦®' },
      { conjunct: 'à¦¦à§à¦˜', parts: ['à¦¦', 'à¦˜'], example: 'à¦‰à¦¦à§à¦˜à¦¾à¦Ÿà¦¨' },
      { conjunct: 'à¦¦à§à¦¦', parts: ['à¦¦', 'à¦¦'], example: 'à¦‰à¦¦à§à¦¦à§‡à¦¶à§à¦¯' },
      { conjunct: 'à¦¦à§à¦§', parts: ['à¦¦', 'à¦§'], example: 'à¦°à§à¦¦à§à¦§, à¦¶à§à¦¦à§à¦§' },
      { conjunct: 'à¦¦à§à¦¬', parts: ['à¦¦', 'à¦¬'], example: 'à¦¬à¦¿à¦¦à§à¦¬à¦¾à¦¨' },
      { conjunct: 'à¦¦à§à¦­', parts: ['à¦¦', 'à¦­'], example: 'à¦…à¦¦à§à¦­à§à¦¤' },
      { conjunct: 'à¦¦à§à¦®', parts: ['à¦¦', 'à¦®'], example: 'à¦ªà¦¦à§à¦®à¦¾, à¦›à¦¦à§à¦®' },
      { conjunct: 'à¦¦à§à¦¯', parts: ['à¦¦', 'à¦¯'], example: 'à¦¬à¦¾à¦¦à§à¦¯' },
      { conjunct: 'à¦¦à§à¦°', parts: ['à¦¦', 'à¦°'], example: 'à¦°à§à¦¦à§à¦°' },
      { conjunct: 'à¦§à§à¦¬', parts: ['à¦§', 'à¦¬'], example: 'à¦§à§à¦¬à¦¨à¦¿' },
      { conjunct: 'à¦§à§à¦¯', parts: ['à¦§', 'à¦¯'], example: 'à¦†à¦°à¦¾à¦§à§à¦¯' },
      { conjunct: 'à¦§à§à¦°', parts: ['à¦§', 'à¦°'], example: 'à¦§à§à¦°à§à¦¬' },
    ],
  },
  {
    id: 'na-pa-ba-ma',
    label: 'à¦¨, à¦ª, à¦¬, à¦­, à¦®',
    items: [
      { conjunct: 'à¦¨à§à¦¤', parts: ['à¦¨', 'à¦¤'], example: 'à¦œà§€à¦¬à¦¨à§à¦¤' },
      { conjunct: 'à¦¨à§à¦¤à§à¦¬', parts: ['à¦¨', 'à¦¤', 'à¦¬'], example: 'à¦¸à¦¾à¦¨à§à¦¤à§à¦¬à¦¨à¦¾' },
      { conjunct: 'à¦¨à§à¦¤à§à¦°', parts: ['à¦¨', 'à¦¤', 'à¦°'], example: 'à¦®à¦¨à§à¦¤à§à¦°' },
      { conjunct: 'à¦¨à§à¦¥', parts: ['à¦¨', 'à¦¥'], example: 'à¦—à§à¦°à¦¨à§à¦¥' },
      { conjunct: 'à¦¨à§à¦¦', parts: ['à¦¨', 'à¦¦'], example: 'à¦›à¦¨à§à¦¦' },
      { conjunct: 'à¦¨à§à¦¦à§à¦¬', parts: ['à¦¨', 'à¦¦', 'à¦¬'], example: 'à¦¦à§à¦¬à¦¨à§à¦¦à§à¦¬' },
      { conjunct: 'à¦¨à§à¦¦à§à¦°', parts: ['à¦¨', 'à¦¦', 'à¦°'], example: 'à¦•à§‡à¦¨à§à¦¦à§à¦°' },
      { conjunct: 'à¦¨à§à¦§', parts: ['à¦¨', 'à¦§'], example: 'à¦…à¦¨à§à¦§' },
      { conjunct: 'à¦¨à§à¦¨', parts: ['à¦¨', 'à¦¨'], example: 'à¦¨à¦¬à¦¾à¦¨à§à¦¨' },
      { conjunct: 'à¦¨à§à¦®', parts: ['à¦¨', 'à¦®'], example: 'à¦šà¦¿à¦¨à§à¦®à¦¯à¦¼' },
      { conjunct: 'à¦¨à§à¦¯', parts: ['à¦¨', 'à¦¯'], example: 'à¦§à¦¨à§à¦¯' },
      { conjunct: 'à¦ªà§à¦¤', parts: ['à¦ª', 'à¦¤'], example: 'à¦¸à§à¦ªà§à¦¤' },
      { conjunct: 'à¦ªà§à¦¨', parts: ['à¦ª', 'à¦¨'], example: 'à¦¸à§à¦¬à¦ªà§à¦¨' },
      { conjunct: 'à¦ªà§à¦°', parts: ['à¦ª', 'à¦°'], example: 'à¦•à§à¦·à¦¿à¦ªà§à¦°' },
      { conjunct: 'à¦ªà§à¦²', parts: ['à¦ª', 'à¦²'], example: 'à¦†à¦ªà§à¦²à§à¦¤' },
      { conjunct: 'à¦¬à§à¦¦', parts: ['à¦¬', 'à¦¦'], example: 'à¦œà¦¬à§à¦¦' },
      { conjunct: 'à¦¬à§à¦§', parts: ['à¦¬', 'à¦§'], example: 'à¦²à¦¬à§à¦§' },
      { conjunct: 'à¦¬à§à¦°', parts: ['à¦¬', 'à¦°'], example: 'à¦¬à§à¦°à¦¾à¦¹à§à¦®à¦£' },
      { conjunct: 'à¦­à§à¦¯', parts: ['à¦­', 'à¦¯'], example: 'à¦¸à¦­à§à¦¯' },
      { conjunct: 'à¦­à§à¦°', parts: ['à¦­', 'à¦°'], example: 'à¦¶à§à¦­à§à¦°' },
      { conjunct: 'à¦®à§à¦ª', parts: ['à¦®', 'à¦ª'], example: 'à¦•à¦®à§à¦ª' },
      { conjunct: 'à¦®à§à¦¬', parts: ['à¦®', 'à¦¬'], example: 'à¦ªà§à¦°à¦¤à¦¿à¦¬à¦¿à¦®à§à¦¬' },
      { conjunct: 'à¦®à§à¦­', parts: ['à¦®', 'à¦­'], example: 'à¦¦à¦®à§à¦­' },
      { conjunct: 'à¦®à§à¦®', parts: ['à¦®', 'à¦®'], example: 'à¦¸à¦®à§à¦®à¦¾à¦¨' },
      { conjunct: 'à¦®à§à¦°', parts: ['à¦®', 'à¦°'], example: 'à¦¨à¦®à§à¦°' },
    ],
  },
  {
    id: 'ra-la-sa-ha',
    label: 'à¦°, à¦², à¦¶, à¦·, à¦¸, à¦¹',
    items: [
      { conjunct: 'à¦°à§à¦•', parts: ['à¦°', 'à¦•'], example: 'à¦¤à¦°à§à¦•' },
      { conjunct: 'à¦°à§à¦—', parts: ['à¦°', 'à¦—'], example: 'à¦¦à§à¦°à§à¦—' },
      { conjunct: 'à¦°à§à¦£', parts: ['à¦°', 'à¦£'], example: 'à¦¬à¦°à§à¦£' },
      { conjunct: 'à¦°à§à¦¤', parts: ['à¦°', 'à¦¤'], example: 'à¦•à§à¦·à§à¦§à¦¾à¦°à§à¦¤' },
      { conjunct: 'à¦°à§à¦¥', parts: ['à¦°', 'à¦¥'], example: 'à¦…à¦°à§à¦¥' },
      { conjunct: 'à¦°à§à¦®', parts: ['à¦°', 'à¦®'], example: 'à¦§à¦°à§à¦®' },
      { conjunct: 'à¦°à§à¦¶', parts: ['à¦°', 'à¦¶'], example: 'à¦¸à§à¦ªà¦°à§à¦¶' },
      { conjunct: 'à¦°à§à¦·', parts: ['à¦°', 'à¦·'], example: 'à¦˜à¦°à§à¦·à¦£' },
      { conjunct: 'à¦²à§à¦•', parts: ['à¦²', 'à¦•'], example: 'à¦¶à§à¦²à§à¦•' },
      { conjunct: 'à¦²à§à¦ª', parts: ['à¦²', 'à¦ª'], example: 'à¦¬à¦¿à¦•à¦²à§à¦ª' },
      { conjunct: 'à¦²à§à¦²', parts: ['à¦²', 'à¦²'], example: 'à¦‰à¦²à§à¦²à¦¾à¦¸' },
      { conjunct: 'à¦¶à§à¦š', parts: ['à¦¶', 'à¦š'], example: 'à¦ªà§à¦¨à¦¶à§à¦š' },
      { conjunct: 'à¦¶à§à¦¨', parts: ['à¦¶', 'à¦¨'], example: 'à¦ªà§à¦°à¦¶à§à¦¨' },
      { conjunct: 'à¦¶à§à¦¬', parts: ['à¦¶', 'à¦¬'], example: 'à¦¬à¦¿à¦¶à§à¦¬' },
      { conjunct: 'à¦¶à§à¦°', parts: ['à¦¶', 'à¦°'], example: 'à¦®à¦¿à¦¶à§à¦°' },
      { conjunct: 'à¦·à§à¦•', parts: ['à¦·', 'à¦•'], example: 'à¦¶à§à¦·à§à¦•' },
      { conjunct: 'à¦·à§à¦Ÿ', parts: ['à¦·', 'à¦Ÿ'], example: 'à¦•à¦·à§à¦Ÿ' },
      { conjunct: 'à¦·à§à¦Ÿà§à¦°', parts: ['à¦·', 'à¦Ÿ', 'à¦°'], example: 'à¦°à¦¾à¦·à§à¦Ÿà§à¦°' },
      { conjunct: 'à¦·à§à¦ ', parts: ['à¦·', 'à¦ '], example: 'à¦¶à§à¦°à§‡à¦·à§à¦ ' },
      { conjunct: 'à¦·à§à¦£', parts: ['à¦·', 'à¦£'], example: 'à¦•à§ƒà¦·à§à¦£' },
      { conjunct: 'à¦¸à§à¦¤', parts: ['à¦¸', 'à¦¤'], example: 'à¦¬à§à¦¯à¦¸à§à¦¤' },
      { conjunct: 'à¦¸à§à¦¤à§à¦°', parts: ['à¦¸', 'à¦¤', 'à¦°'], example: 'à¦¸à§à¦¤à§à¦°à§€' },
      { conjunct: 'à¦¸à§à¦¥', parts: ['à¦¸', 'à¦¥'], example: 'à¦¸à§à¦¬à¦¾à¦¸à§à¦¥à§à¦¯' },
      { conjunct: 'à¦¸à§à¦¨', parts: ['à¦¸', 'à¦¨'], example: 'à¦¸à§à¦¨à¦¾à¦¨' },
      { conjunct: 'à¦¸à§à¦¬', parts: ['à¦¸', 'à¦¬'], example: 'à¦¸à§à¦¬à¦°' },
      { conjunct: 'à¦¸à§à¦®', parts: ['à¦¸', 'à¦®'], example: 'à¦¸à§à¦®à¦°à¦£' },
      { conjunct: 'à¦¹à§à¦¨', parts: ['à¦¹', 'à¦¨'], example: 'à¦šà¦¿à¦¹à§à¦¨' },
      { conjunct: 'à¦¹à§à¦®', parts: ['à¦¹', 'à¦®'], example: 'à¦¬à§à¦°à¦¾à¦¹à§à¦®à¦£' },
      { conjunct: 'à¦¹à§à¦¬', parts: ['à¦¹', 'à¦¬'], example: 'à¦†à¦¹à§à¦¬à¦¾à¦¨' },
      { conjunct: 'à¦¹à§à¦²', parts: ['à¦¹', 'à¦²'], example: 'à¦†à¦¹à§à¦²à¦¾à¦¦' },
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
          <h3 className="font-bold font-bangla text-base">à¦¯à§à¦•à§à¦¤à¦¬à¦°à§à¦£ à¦¨à¦¿à¦°à§à¦¦à§‡à¦¶à¦¿à¦•à¦¾ (Juktakkhor Guide)</h3>
        </div>

        <div className="relative w-64">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-indigo-200" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="à¦¯à§à¦•à§à¦¤à¦¬à¦°à§à¦£ à¦¬à¦¾ à¦¶à¦¬à§à¦¦ à¦–à§à¦à¦œà§à¦¨..."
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
          à¦¸à¦¬à¦—à§à¦²à§‹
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
          <strong>à¦¨à¦¿à¦¯à¦¼à¦®:</strong> à¦¬à¦¿à¦œà¦¯à¦¼à§‡ à¦¯à§‡à¦•à§‹à¦¨à§‹ à¦¯à§à¦•à§à¦¤à¦¬à¦°à§à¦£ à¦²à¦¿à¦–à¦¤à§‡ <strong>à¦ªà§à¦°à¦¥à¦® à¦¬à¦°à§à¦£ + <code className="font-mono font-bold">g</code> (à¦¹à¦¸à¦¨à§à¦¤) + à¦¦à§à¦¬à¦¿à¦¤à§€à¦¯à¦¼ à¦¬à¦°à§à¦£</strong> à¦šà¦¾à¦ªà§à¦¨à¥¤ à¦¤à¦¿à¦¨ à¦¬à¦°à§à¦£à§‡à¦° à¦¯à§à¦•à§à¦¤à¦¬à¦°à§à¦£à§‡ à¦®à¦¾à¦à¦–à¦¾à¦¨à§‡ à¦†à¦¬à¦¾à¦° <code className="font-mono font-bold">g</code> à¦šà¦¾à¦ªà§à¦¨à¥¤
        </div>

        {filteredGroups.map(group => (
          <div key={group.id} className="space-y-3">
            <h4 className="font-bold text-sm text-indigo-700 dark:text-indigo-400 font-bangla">
              {group.label}-à¦à¦° à¦¯à§à¦•à§à¦¤à¦¬à¦°à§à¦£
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
                        à¦¯à§‡à¦®à¦¨: {item.example}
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

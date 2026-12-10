'use client';
import { useState, useCallback, useEffect } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import TypingEngine, { type KeyGuidanceState, type VirtualKeyInput } from '@/components/typing/TypingEngine';
import VirtualKeyboard from '@/components/typing/VirtualKeyboard';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { type TypingStats } from '@/lib/typing/typing-utils';
import { generateCertificatePdf } from '@/lib/certificates/certificate-pdf';
import UsernameGate from '@/components/auth/UsernameGate';
import { RotateCcw, Download, Keyboard, Shuffle, Clock, Award, Briefcase } from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

// â”€â”€â”€ 7 BD GOVT JOB EXAM TYPING TOPICS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
interface GovtTopic {
  id: string;
  titleBn: string;
  titleEn: string;
  category: string;
  content: string;
}

const GOVT_JOB_TOPICS: GovtTopic[] = [
  {
    id: 'liberation',
    titleBn: 'à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶ à¦“ à¦®à¦¹à¦¾à¦¨ à¦®à§à¦•à§à¦¤à¦¿à¦¯à§à¦¦à§à¦§',
    titleEn: 'Bangladesh & Liberation War',
    category: 'à¦¸à¦¾à¦§à¦¾à¦°à¦£ à¦œà§à¦žà¦¾à¦¨',
    content:
      'à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶ à§§à§¯à§­à§§ à¦¸à¦¾à¦²à§‡ à¦®à¦¹à¦¾à¦¨ à¦®à§à¦•à§à¦¤à¦¿à¦¯à§à¦¦à§à¦§à§‡à¦° à¦®à¦¾à¦§à§à¦¯à¦®à§‡ à¦¸à§à¦¬à¦¾à¦§à§€à¦¨à¦¤à¦¾ à¦…à¦°à§à¦œà¦¨ à¦•à¦°à§‡à¥¤ à¦¤à§à¦°à¦¿à¦¶ à¦²à¦•à§à¦· à¦¶à¦¹à§€à¦¦à§‡à¦° à¦°à¦•à§à¦¤à§‡à¦° à¦¬à¦¿à¦¨à¦¿à¦®à¦¯à¦¼à§‡ à¦†à¦®à¦¾à¦¦à§‡à¦° à¦à¦‡ à¦ªà§à¦°à¦¿à¦¯à¦¼ à¦®à¦¾à¦¤à§ƒà¦­à§‚à¦®à¦¿ à¦…à¦°à§à¦œà¦¿à¦¤ à¦¹à¦¯à¦¼à§‡à¦›à§‡à¥¤ à§§à§¯à§«à§¨ à¦¸à¦¾à¦²à§‡à¦° à¦­à¦¾à¦·à¦¾ à¦†à¦¨à§à¦¦à§‹à¦²à¦¨ à¦›à¦¿à¦² à¦¬à¦¾à¦™à¦¾à¦²à¦¿ à¦œà¦¾à¦¤à¦¿à¦° à¦†à¦¤à§à¦®à¦ªà¦°à¦¿à¦šà¦¯à¦¼ à¦“ à¦…à¦§à¦¿à¦•à¦¾à¦° à¦†à¦¦à¦¾à¦¯à¦¼à§‡à¦° à¦ªà§à¦°à¦¥à¦® à¦¸à§‹à¦ªà¦¾à¦¨à¥¤',
  },
  {
    id: 'egov',
    titleBn: 'à¦¡à¦¿à¦œà¦¿à¦Ÿà¦¾à¦² à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶ à¦“ à¦‡-à¦—à¦­à¦°à§à¦¨à§à¦¯à¦¾à¦¨à§à¦¸',
    titleEn: 'Digital Bangladesh & e-Governance',
    category: 'à¦ªà§à¦°à¦¶à¦¾à¦¸à¦¨',
    content:
      'à¦¤à¦¥à§à¦¯à¦ªà§à¦°à¦¯à§à¦•à§à¦¤à¦¿à¦° à¦ªà§à¦°à¦¸à¦¾à¦°à§‡ à¦¸à¦°à¦•à¦¾à¦°à¦¿ à¦¦à¦ªà§à¦¤à¦°à§‡à¦° à¦¸à¦•à¦² à¦•à¦¾à¦°à§à¦¯à¦•à§à¦°à¦® à¦à¦–à¦¨ à¦¦à§à¦°à§à¦¤ à¦“ à¦¸à§à¦¬à¦šà§à¦› à¦¹à¦šà§à¦›à§‡à¥¤ à¦‡-à¦¨à¦¥à¦¿ à¦“ à¦…à¦¨à¦²à¦¾à¦‡à¦¨ à¦¸à§‡à¦¬à¦¾à¦° à¦®à¦¾à¦§à§à¦¯à¦®à§‡ à¦¸à¦¾à¦§à¦¾à¦°à¦£ à¦®à¦¾à¦¨à§à¦· à¦˜à¦°à§‡ à¦¬à¦¸à§‡à¦‡ à¦¬à¦¿à¦­à¦¿à¦¨à§à¦¨ à¦¨à¦¾à¦—à¦°à¦¿à¦• à¦¸à§à¦¬à¦¿à¦§à¦¾ à¦ªà¦¾à¦šà§à¦›à§‡à¦¨à¥¤ à¦¸à¦°à¦•à¦¾à¦°à¦¿ à¦…à¦«à¦¿à¦¸à§‡ à¦¬à¦¾à¦‚à¦²à¦¾ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦¦à¦•à§à¦·à¦¤à¦¾ à¦•à¦°à§à¦®à§€à¦¦à§‡à¦° à¦—à¦¤à¦¿à¦¶à§€à¦²à¦¤à¦¾ à¦¬à§ƒà¦¦à§à¦§à¦¿ à¦•à¦°à§‡à¥¤',
  },
  {
    id: 'office',
    titleBn: 'à¦…à¦«à¦¿à¦¸ à¦¬à§à¦¯à¦¬à¦¸à§à¦¥à¦¾à¦ªà¦¨à¦¾ à¦“ à¦¦à¦¾à¦ªà§à¦¤à¦°à¦¿à¦• à¦•à¦¾à¦œ',
    titleEn: 'Office Management & Administration',
    category: 'à¦¦à¦¾à¦ªà§à¦¤à¦°à¦¿à¦•',
    content:
      'à¦¸à¦°à¦•à¦¾à¦°à¦¿ à¦“ à¦¸à§à¦¬à¦¾à¦¯à¦¼à¦¤à§à¦¤à¦¶à¦¾à¦¸à¦¿à¦¤ à¦ªà§à¦°à¦¤à¦¿à¦·à§à¦ à¦¾à¦¨à§‡ à¦¦à¦¾à¦ªà§à¦¤à¦°à¦¿à¦• à¦¨à¦¥à¦¿à¦ªà¦¤à§à¦°, à¦šà¦¿à¦ à¦¿à¦ªà¦¤à§à¦° à¦“ à¦ªà§à¦°à¦¤à¦¿à¦¬à§‡à¦¦à¦¨ à¦¨à¦¿à¦°à§à¦­à§à¦²à¦­à¦¾à¦¬à§‡ à¦¬à¦¾à¦‚à¦²à¦¾à¦¯à¦¼ à¦ªà§à¦°à¦¸à§à¦¤à§à¦¤ à¦•à¦°à¦¾ à¦…à¦¤à§à¦¯à¦¨à§à¦¤ à¦œà¦°à§à¦°à¦¿à¥¤ à¦•à¦®à§à¦ªà¦¿à¦‰à¦Ÿà¦¾à¦° à¦…à¦ªà¦¾à¦°à§‡à¦Ÿà¦° à¦“ à¦…à¦«à¦¿à¦¸ à¦¸à¦¹à¦•à¦¾à¦°à§€ à¦ªà¦¦à§‡ à¦¨à¦¿à¦¯à¦¼à§‹à¦—à§‡à¦° à¦•à§à¦·à§‡à¦¤à§à¦°à§‡ à¦¨à¦¿à¦°à§à¦¦à¦¿à¦·à§à¦Ÿ à¦—à¦¤à¦¿ à¦“ à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾ à¦¬à¦œà¦¾à¦¯à¦¼ à¦°à¦¾à¦–à¦¾ à¦†à¦¬à¦¶à§à¦¯à¦•à¥¤',
  },
  {
    id: 'education',
    titleBn: 'à¦¶à¦¿à¦•à§à¦·à¦¾, à¦¦à¦•à§à¦·à¦¤à¦¾ à¦“ à¦®à¦¾à¦¨à¦¬à¦¸à¦®à§à¦ªà¦¦ à¦‰à¦¨à§à¦¨à¦¯à¦¼à¦¨',
    titleEn: 'Education & Human Resource Development',
    category: 'à¦¶à¦¿à¦•à§à¦·à¦¾',
    content:
      'à¦¶à¦¿à¦•à§à¦·à¦¾ à¦œà¦¾à¦¤à¦¿à¦° à¦®à§‡à¦°à§à¦¦à¦£à§à¦¡ à¦à¦¬à¦‚ à¦¦à¦•à§à¦· à¦®à¦¾à¦¨à¦¬à¦¸à¦®à§à¦ªà¦¦ à¦‰à¦¨à§à¦¨à¦¯à¦¼à¦¨à§‡à¦° à¦ªà§à¦°à¦§à¦¾à¦¨ à¦®à¦¾à¦§à§à¦¯à¦®à¥¤ à¦•à¦¾à¦°à¦¿à¦—à¦°à¦¿ à¦“ à¦¤à¦¥à§à¦¯à¦ªà§à¦°à¦¯à§à¦•à§à¦¤à¦¿ à¦¶à¦¿à¦•à§à¦·à¦¾à¦° à¦¬à¦¿à¦¸à§à¦¤à¦¾à¦° à¦˜à¦Ÿà¦¿à¦¯à¦¼à§‡ à¦¤à¦°à§à¦£ à¦ªà§à¦°à¦œà¦¨à§à¦®à¦•à§‡ à¦•à¦°à§à¦®à¦¸à¦‚à¦¸à§à¦¥à¦¾à¦¨à§‡à¦° à¦‰à¦ªà¦¯à§‹à¦—à§€ à¦•à¦°à§‡ à¦—à¦¡à¦¼à§‡ à¦¤à§‹à¦²à¦¾ à¦¹à¦šà§à¦›à§‡à¥¤ à¦¨à¦¿à¦¯à¦¼à¦®à¦¿à¦¤ à¦…à¦¨à§à¦¶à§€à¦²à¦¨ à¦¯à§‡à¦•à§‹à¦¨à§‹ à¦•à¦¾à¦œà§‡ à¦¸à¦¾à¦«à¦²à§à¦¯ à¦à¦¨à§‡ à¦¦à§‡à¦¯à¦¼à¥¤',
  },
  {
    id: 'agriculture',
    titleBn: 'à¦•à§ƒà¦·à¦¿, à¦ªà¦°à¦¿à¦¬à§‡à¦¶ à¦“ à¦œà¦²à¦¬à¦¾à¦¯à¦¼à§ à¦ªà¦°à¦¿à¦¬à¦°à§à¦¤à¦¨',
    titleEn: 'Agriculture, Environment & Climate',
    category: 'à¦ªà¦°à¦¿à¦¬à§‡à¦¶',
    content:
      'à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶ à¦à¦•à¦Ÿà¦¿ à¦•à§ƒà¦·à¦¿à¦ªà§à¦°à¦§à¦¾à¦¨ à¦¦à§‡à¦¶à¥¤ à¦†à¦§à§à¦¨à¦¿à¦• à¦•à§ƒà¦·à¦¿ à¦ªà§à¦°à¦¯à§à¦•à§à¦¤à¦¿ à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦° à¦•à¦°à§‡ à¦–à¦¾à¦¦à§à¦¯ à¦‰à§Žà¦ªà¦¾à¦¦à¦¨à§‡ à¦¦à§‡à¦¶ à¦¸à§à¦¬à¦¯à¦¼à¦‚à¦¸à¦®à§à¦ªà§‚à¦°à§à¦£à¦¤à¦¾ à¦…à¦°à§à¦œà¦¨ à¦•à¦°à§‡à¦›à§‡à¥¤ à¦œà¦²à¦¬à¦¾à¦¯à¦¼à§ à¦ªà¦°à¦¿à¦¬à¦°à§à¦¤à¦¨à§‡à¦° à¦à§à¦à¦•à¦¿ à¦®à§‹à¦•à¦¾à¦¬à¦¿à¦²à¦¾à¦¯à¦¼ à¦¬à§ƒà¦•à§à¦·à¦°à§‹à¦ªà¦£ à¦“ à¦¨à¦¦à§€ à¦°à¦•à§à¦·à¦¾ à¦•à¦°à¦¾ à¦†à¦®à¦¾à¦¦à§‡à¦° à¦¸à¦•à¦²à§‡à¦° à¦¨à§ˆà¦¤à¦¿à¦• à¦¦à¦¾à¦¯à¦¼à¦¿à¦¤à§à¦¬à¥¤',
  },
  {
    id: 'economy',
    titleBn: 'à¦…à¦°à§à¦¥à¦¨à§€à¦¤à¦¿ à¦“ à¦®à§‡à¦—à¦¾ à¦‰à¦¨à§à¦¨à¦¯à¦¼à¦¨ à¦ªà§à¦°à¦•à¦²à§à¦ª',
    titleEn: 'Economy & Mega Development Projects',
    category: 'à¦…à¦°à§à¦¥à¦¨à§€à¦¤à¦¿',
    content:
      'à¦ªà¦¦à§à¦®à¦¾ à¦¸à§‡à¦¤à§ à¦“ à¦®à§‡à¦Ÿà§à¦°à§‹à¦°à§‡à¦²à§‡à¦° à¦®à¦¤à§‹ à¦¬à§ƒà¦¹à§Ž à¦…à¦¬à¦•à¦¾à¦ à¦¾à¦®à§‹ à¦ªà§à¦°à¦•à¦²à§à¦ª à¦¦à§‡à¦¶à§‡à¦° à¦¯à§‹à¦—à¦¾à¦¯à§‹à¦— à¦¬à§à¦¯à¦¬à¦¸à§à¦¥à¦¾à¦¯à¦¼ à¦¨à¦¤à§à¦¨ à¦¦à¦¿à¦—à¦¨à§à¦¤ à¦‰à¦¨à§à¦®à§‹à¦šà¦¨ à¦•à¦°à§‡à¦›à§‡à¥¤ à¦°à¦ªà§à¦¤à¦¾à¦¨à¦¿ à¦†à¦¯à¦¼, à¦ªà§à¦°à¦¬à¦¾à¦¸à§€ à¦†à¦¯à¦¼ à¦“ à¦…à¦­à§à¦¯à¦¨à§à¦¤à¦°à§€à¦£ à¦‰à§Žà¦ªà¦¾à¦¦à¦¨à§‡à¦° à¦«à¦²à§‡ à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶à§‡à¦° à¦…à¦°à§à¦¥à¦¨à§€à¦¤à¦¿ à¦•à§à¦°à¦®à¦¾à¦¨à§à¦¬à¦¯à¦¼à§‡ à¦¶à¦•à§à¦¤à¦¿à¦¶à¦¾à¦²à§€ à¦¹à¦šà§à¦›à§‡à¥¤',
  },
  {
    id: 'constitution',
    titleBn: 'à¦¸à¦‚à¦¬à¦¿à¦§à¦¾à¦¨, à¦¨à¦¾à¦—à¦°à¦¿à¦• à¦…à¦§à¦¿à¦•à¦¾à¦° à¦“ à¦¸à§à¦¶à¦¾à¦¸à¦¨',
    titleEn: 'Constitution, Civic Rights & Governance',
    category: 'à¦†à¦‡à¦¨ à¦“ à¦¸à¦‚à¦¬à¦¿à¦§à¦¾à¦¨',
    content:
      'à¦—à¦£à¦ªà§à¦°à¦œà¦¾à¦¤à¦¨à§à¦¤à§à¦°à§€ à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶à§‡à¦° à¦¸à¦‚à¦¬à¦¿à¦§à¦¾à¦¨ à¦¦à§‡à¦¶à§‡à¦° à¦¸à¦°à§à¦¬à§‹à¦šà§à¦š à¦†à¦‡à¦¨à¥¤ à¦¸à¦‚à¦¬à¦¿à¦§à¦¾à¦¨à§‡ à¦¸à¦•à¦² à¦¨à¦¾à¦—à¦°à¦¿à¦•à§‡à¦° à¦®à§Œà¦²à¦¿à¦• à¦…à¦§à¦¿à¦•à¦¾à¦° à¦“ à¦†à¦‡à¦¨à§‡à¦° à¦¦à§ƒà¦·à§à¦Ÿà¦¿à¦¤à§‡ à¦¸à¦®à¦¤à¦¾à¦° à¦¨à¦¿à¦¶à§à¦šà¦¯à¦¼à¦¤à¦¾ à¦¦à§‡à¦“à¦¯à¦¼à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡à¥¤ à¦¸à§à¦¶à¦¾à¦¸à¦¨ à¦“ à¦œà¦¬à¦¾à¦¬à¦¦à¦¿à¦¹à¦¿à¦¤à¦¾ à¦ªà§à¦°à¦¤à¦¿à¦·à§à¦ à¦¾à¦° à¦®à¦¾à¦§à§à¦¯à¦®à§‡ à¦à¦•à¦Ÿà¦¿ à¦¸à¦®à§ƒà¦¦à§à¦§ à¦°à¦¾à¦·à§à¦Ÿà§à¦° à¦—à¦¡à¦¼à§‡ à¦“à¦ à§‡à¥¤',
  },
];

const GOVT_JOB_EN_TOPICS: GovtTopic[] = [
  {
    id: 'en-administration',
    titleBn: 'à¦ªà¦¾à¦¬à¦²à¦¿à¦• à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¨à¦¿à¦¸à§à¦Ÿà§à¦°à§‡à¦¶à¦¨ à¦“ à¦…à¦«à¦¿à¦¸ à¦®à§à¦¯à¦¾à¦¨à§‡à¦œà¦®à§‡à¦¨à§à¦Ÿ',
    titleEn: 'Public Administration & Office Management',
    category: 'Govt Office',
    content:
      'Effective public administration requires transparent record keeping, timely correspondence, and strict adherence to official procedures. Every office assistant must prepare clean drafts, verify file references, and maintain accurate dispatch registers for smooth administrative workflow.',
  },
  {
    id: 'en-digital-bd',
    titleBn: 'à¦¡à¦¿à¦œà¦¿à¦Ÿà¦¾à¦² à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶ à¦“ à¦‡-à¦—à¦­à¦°à§à¦¨à§à¦¯à¦¾à¦¨à§à¦¸',
    titleEn: 'Digital Bangladesh & E-Governance',
    category: 'ICT & Governance',
    content:
      'Information and communication technology has transformed government service delivery across Bangladesh. Citizens can now access land records, birth registration, and online utility portals from union digital centers without unnecessary delay.',
  },
  {
    id: 'en-economy',
    titleBn: 'à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶à§‡à¦° à¦…à¦°à§à¦¥à¦¨à§€à¦¤à¦¿ à¦“ à¦‰à¦¨à§à¦¨à¦¯à¦¼à¦¨',
    titleEn: 'Bangladesh Economy & Development',
    category: 'Economy',
    content:
      'Steady industrial growth, agricultural modernization, and infrastructure expansion continue to strengthen the national economy of Bangladesh. Skilled human resources and disciplined financial management play a vital role in achieving sustainable development goals.',
  },
  {
    id: 'en-constitution',
    titleBn: 'à¦¸à¦¾à¦‚à¦¬à¦¿à¦§à¦¾à¦¨à¦¿à¦• à¦¦à¦¾à¦¯à¦¼à¦¿à¦¤à§à¦¬ à¦“ à¦¨à¦¾à¦—à¦°à¦¿à¦• à¦¸à§‡à¦¬à¦¾',
    titleEn: 'Constitutional Duties & Citizen Service',
    category: 'Administration',
    content:
      'The Constitution of the People Republic of Bangladesh guarantees fundamental rights and equal opportunity for every citizen. Public servants are expected to uphold integrity, accountability, and courtesy while serving people at every level of government.',
  },
  {
    id: 'en-education',
    titleBn: 'à¦¶à¦¿à¦•à§à¦·à¦¾ à¦“ à¦¦à¦•à§à¦·à¦¤à¦¾ à¦‰à¦¨à§à¦¨à¦¯à¦¼à¦¨',
    titleEn: 'Education & Skill Development',
    category: 'Education',
    content:
      'Quality education and technical training empower young graduates to meet modern workplace demands. Proficiency in both Bangla and English computer typing remains an essential qualification for recruitment in ministries, directorates, and public institutions.',
  },
];

const PRESET_MINUTES = [1, 3, 5, 10];

export default function TypingTestPage() {
  const { user, token } = useAuthStore();
  const { track } = useTrackStore();
  const topicsList = track === 'EN' ? GOVT_JOB_EN_TOPICS : GOVT_JOB_TOPICS;
  const [mode, setMode] = useState<'AVRO' | 'BIJOY'>('BIJOY');
  const effectiveMode = track === 'EN' ? 'ENGLISH' : mode;
  const isEn = track === 'EN';
  const [minutes, setMinutes] = useState<number>(5);
  const [customMinInput, setCustomMinInput] = useState<string>('2');
  const [selectedTopicId, setSelectedTopicId] = useState<string>('random');
  const [activeTopic, setActiveTopic] = useState<GovtTopic>(topicsList[0]);

  const loadProfileName = useCallback(() => {
    let deviceId = '';
    try {
      deviceId = localStorage.getItem('bt_device_id') ?? '';
    } catch {
      deviceId = '';
    }
    fetch('/api/user/username', {
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(deviceId ? { 'x-device-id': deviceId } : {}),
      },
    })
      .then(r => r.json())
      .then(json => {
        if (json.success && json.data) {
          const profileName = json.data.name || json.data.username;
          if (profileName) setCandidateName(profileName);
        }
      })
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    const list = track === 'EN' ? GOVT_JOB_EN_TOPICS : GOVT_JOB_TOPICS;
    const idx = Math.floor(Math.random() * list.length);
    setSelectedTopicId('random');
    setActiveTopic(list[idx]);
    setResult(null);
    setIssuedCode(null);
    setTestKey(k => k + 1);
    loadProfileName();
  }, [token, track, loadProfileName]);

  useEffect(() => {
    window.addEventListener('bt-xp-updated', loadProfileName);
    return () => window.removeEventListener('bt-xp-updated', loadProfileName);
  }, [loadProfileName]);
  const [testKey, setTestKey] = useState(0);
  const [result, setResult] = useState<TypingStats | null>(null);
  const [showKeyboard, setShowKeyboard] = useState(false);
  const [keyGuidance, setKeyGuidance] = useState<KeyGuidanceState>({});
  const [virtualKeyInput, setVirtualKeyInput] = useState<VirtualKeyInput | null>(null);
  const [candidateName, setCandidateName] = useState<string>(user?.name ?? '');
  const [issuedCode, setIssuedCode] = useState<string | null>(null);

  const durationSeconds = minutes * 60;

  // Build enough passage text for longer tests (e.g., 5, 10+ minutes) so user never runs out early
  const buildPassageText = (topic: GovtTopic, mins: number): string => {
    const minChars = Math.max(180, mins * 420);
    const otherTopics = topicsList.filter(t => t.id !== topic.id);
    const pool = [topic, ...otherTopics];
    const parts: string[] = [];
    let totalLen = 0;
    let idx = 0;
    while (totalLen < minChars) {
      const item = pool[idx % pool.length];
      parts.push(item.content);
      totalLen += item.content.length + 1;
      idx++;
    }
    return parts.join(' ');
  };

  const passageText = buildPassageText(activeTopic, minutes);

  const pickRandomTopic = () => {
    const candidates = topicsList.filter(t => t.id !== activeTopic.id);
    const next = candidates[Math.floor(Math.random() * candidates.length)] ?? topicsList[0];
    setSelectedTopicId('random');
    setActiveTopic(next);
    setResult(null);
    setIssuedCode(null);
    setTestKey(k => k + 1);
  };

  const selectTopic = (topicId: string) => {
    setSelectedTopicId(topicId);
    if (topicId === 'random') {
      pickRandomTopic();
      return;
    }
    const found = topicsList.find(t => t.id === topicId);
    if (found) {
      setActiveTopic(found);
      setResult(null);
      setIssuedCode(null);
      setTestKey(k => k + 1);
    }
  };

  const applyCustomMinutes = () => {
    const trimmed = customMinInput.trim();
    const num = Number(trimmed);
    if (!trimmed || !Number.isInteger(num) || num < 1 || num > 60) {
      toast.error(isEn ? 'Custom duration must be an integer between 1 and 60' : 'à¦•à¦¾à¦¸à§à¦Ÿà¦® à¦¸à¦®à¦¯à¦¼ à§§ à¦¥à§‡à¦•à§‡ à§¬à§¦-à¦à¦° à¦®à¦§à§à¦¯à§‡ à¦à¦•à¦Ÿà¦¿ à¦ªà§‚à¦°à§à¦£ à¦¸à¦‚à¦–à§à¦¯à¦¾ à¦¹à¦¤à§‡ à¦¹à¦¬à§‡');
      return;
    }
    setMinutes(num);
    setResult(null);
    setIssuedCode(null);
    setTestKey(k => k + 1);
    toast.success(isEn ? `Test duration set to ${num} minute(s)` : `à¦Ÿà§‡à¦¸à§à¦Ÿà§‡à¦° à¦¸à¦®à¦¯à¦¼ ${num} à¦®à¦¿à¦¨à¦¿à¦Ÿ à¦¨à¦¿à¦°à§à¦§à¦¾à¦°à¦£ à¦•à¦°à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡`);
  };

  const restartTest = () => {
    if (selectedTopicId === 'random') {
      pickRandomTopic();
      return;
    }
    setResult(null);
    setIssuedCode(null);
    setTestKey(k => k + 1);
  };

  const handleComplete = useCallback(async (stats: TypingStats) => {
    setResult(stats);

    try {
      let deviceId = '';
      try {
        deviceId = localStorage.getItem('bt_device_id') ?? '';
        if (!deviceId) {
          deviceId = 'dev-' + (crypto.randomUUID ? crypto.randomUUID() : Math.random().toString(36).slice(2) + Date.now().toString(36));
          localStorage.setItem('bt_device_id', deviceId);
        }
      } catch {
        deviceId = '';
      }

      if (token || deviceId) {
        await fetch('/api/typing/session', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(deviceId ? { 'x-device-id': deviceId } : {}),
          },
          body: JSON.stringify({
            mode: effectiveMode,
            duration: durationSeconds,
            timeSpent: stats.timeSpent,
            wpm: stats.wpm,
            cpm: stats.cpm,
            accuracy: stats.accuracy,
            correct: stats.correct,
            incorrect: stats.incorrect,
            backspaces: stats.backspaces,
            isTest: true,
          }),
        });
        window.dispatchEvent(new Event('bt-xp-updated'));
      }

      // Only issue & persist certificate for Typing Test when duration >= 5 min, timeSpent >= 295s, and WPM >= 20
      const metFiveMin = minutes >= 5 && stats.timeSpent >= 295;
      if (stats.wpm >= 20 && metFiveMin) {
        const certRes = await fetch('/api/certificates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(deviceId ? { 'x-device-id': deviceId } : {}),
          },
          body: JSON.stringify({
            title: track === 'EN'
              ? `BD Govt Job English Typing Test - ${activeTopic.titleEn}`
              : `BD Govt Job Typing Test - ${activeTopic.titleEn}`,
            type: track === 'EN' ? 'speed_test_en' : 'speed_test',
            recipientName: (candidateName || user?.name || (track === 'EN' ? 'English Typing Candidate' : 'Bangla Typing Candidate')).trim(),
            mode: effectiveMode,
            durationMinutes: minutes,
            wpm: stats.wpm,
            accuracy: stats.accuracy,
          }),
        });
        const certJson = await certRes.json();
        if (certJson.success && certJson.data?.uniqueCode) {
          setIssuedCode(certJson.data.uniqueCode);
          const status = certJson.data.status;
          if (status === 'updated_best') {
            toast.success(
              isEn
                ? `New personal best! Certificate updated (${certJson.data.wpm} WPM Â· ${certJson.data.uniqueCode})`
                : `à¦¨à¦¤à§à¦¨ à¦¸à§‡à¦°à¦¾ à¦—à¦¤à¦¿! à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦†à¦ªà¦¡à§‡à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡ (${certJson.data.wpm} WPM Â· ${certJson.data.uniqueCode})`
            );
          } else if (status === 'kept_best') {
            toast.success(
              isEn
                ? `Best certificate kept (${certJson.data.wpm} WPM Â· ${certJson.data.uniqueCode})`
                : `à¦†à¦ªà¦¨à¦¾à¦° à¦¸à§‡à¦°à¦¾ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦¸à¦‚à¦°à¦•à§à¦·à¦¿à¦¤ à¦†à¦›à§‡ (${certJson.data.wpm} WPM Â· ${certJson.data.uniqueCode})`
            );
          } else {
            toast.success(
              isEn
                ? `Certificate saved in database (${certJson.data.uniqueCode})`
                : `à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦¡à¦¾à¦Ÿà¦¾à¦¬à§‡à¦¸à§‡ à¦¸à¦‚à¦°à¦•à§à¦·à¦¿à¦¤ à¦¹à¦¯à¦¼à§‡à¦›à§‡ (${certJson.data.uniqueCode})`
            );
          }
        }
      } else if (!metFiveMin) {
        toast(
          isEn
            ? 'At least 5 minutes of typing is required to earn a certificate!'
            : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà§‡à¦¤à§‡ à¦•à¦®à¦ªà¦•à§à¦·à§‡ à§« à¦®à¦¿à¦¨à¦¿à¦Ÿ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦•à¦°à¦¤à§‡ à¦¹à¦¬à§‡!',
          { icon: 'â±ï¸' }
        );
      } else {
        toast(isEn ? 'At least 20 WPM is required to earn a certificate!' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà§‡à¦¤à§‡ à¦•à¦®à¦ªà¦•à§à¦·à§‡ à§¨à§¦ WPM à¦—à¦¤à¦¿ à¦ªà§à¦°à¦¯à¦¼à§‹à¦œà¦¨!', { icon: 'â„¹ï¸' });
      }
    } catch {
      toast.error(isEn ? 'Failed to save result' : 'à¦«à¦²à¦¾à¦«à¦² à¦¸à¦‚à¦°à¦•à§à¦·à¦£à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
    }
  }, [effectiveMode, track, durationSeconds, minutes, user, token, candidateName, activeTopic.titleEn]);

  const handleDownloadCertificate = async () => {
    if (!result || minutes < 5 || result.timeSpent < 295) {
      toast.error(isEn ? 'At least 5 minutes of typing is required for a certificate!' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà§‡à¦¤à§‡ à¦•à¦®à¦ªà¦•à§à¦·à§‡ à§« à¦®à¦¿à¦¨à¦¿à¦Ÿ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦•à¦°à¦¤à§‡ à¦¹à¦¬à§‡!');
      return;
    }
    if (result.wpm < 20) {
      toast.error(isEn ? 'At least 20 WPM is required to download a certificate!' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦¡à¦¾à¦‰à¦¨à¦²à§‹à¦¡ à¦•à¦°à¦¤à§‡ à¦•à¦®à¦ªà¦•à§à¦·à§‡ à§¨à§¦ WPM à¦…à¦°à§à¦œà¦¨ à¦•à¦°à¦¤à§‡ à¦¹à¦¬à§‡!');
      return;
    }
    let code = issuedCode;
    const finalName = (candidateName || user?.name || (track === 'EN' ? 'English Typing Candidate' : 'Bangla Typing Candidate')).trim();

    if (!code) {
      try {
        let deviceId = '';
        try {
          deviceId = localStorage.getItem('bt_device_id') ?? '';
        } catch {
          deviceId = '';
        }
        const res = await fetch('/api/certificates', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
            ...(deviceId ? { 'x-device-id': deviceId } : {}),
          },
          body: JSON.stringify({
            title: track === 'EN'
              ? `BD Govt Job English Typing Test - ${activeTopic.titleEn}`
              : `BD Govt Job Typing Test - ${activeTopic.titleEn}`,
            type: track === 'EN' ? 'speed_test_en' : 'speed_test',
            recipientName: finalName,
            mode: effectiveMode,
            durationMinutes: minutes,
            wpm: result.wpm,
            accuracy: result.accuracy,
          }),
        });
        const json = await res.json();
        if (json.success && json.data?.uniqueCode) {
          code = json.data.uniqueCode;
          setIssuedCode(code);
        }
      } catch {
        // fallback below
      }
    }

    const finalCode = code ?? ('BT-' + Date.now().toString(36).toUpperCase());
    generateCertificatePdf({
      recipientName: finalName,
      testTitle: activeTopic.titleEn,
      mode: effectiveMode,
      wpm: result.wpm,
      accuracy: result.accuracy,
      durationMinutes: minutes,
      certificateCode: finalCode,
    });
    toast.success(isEn ? 'Certificate PDF downloaded!' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ PDF à¦¡à¦¾à¦‰à¦¨à¦²à§‹à¦¡ à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
  };

  return (
    <DashboardLayout>
      <UsernameGate>
      <div className="p-6 max-w-5xl mx-auto space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla flex items-center gap-2">
              <Briefcase size={24} className="text-indigo-600" />
              {track === 'EN'
                ? 'English Govt Job & Standard Typing Test'
                : 'à¦¸à¦°à¦•à¦¾à¦°à¦¿ à¦šà¦¾à¦•à¦°à¦¿ à¦“ à¦¸à§à¦Ÿà§à¦¯à¦¾à¦¨à§à¦¡à¦¾à¦°à§à¦¡ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿ'}
            </h1>
            <p className="text-gray-500 text-sm font-bangla mt-1">
              {track === 'EN'
                ? 'Random English exam passages with custom duration & verified English Certificate'
                : 'à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶ à¦¸à¦°à¦•à¦¾à¦°à¦¿ à¦šà¦¾à¦•à¦°à¦¿à¦° à¦ªà¦°à§€à¦•à§à¦·à¦¾à¦° à¦‰à¦ªà¦¯à§‹à¦—à§€ à§­à¦Ÿà¦¿ à¦Ÿà¦ªà¦¿à¦• à¦¥à§‡à¦•à§‡ à¦°â€à§à¦¯à¦¾à¦¨à§à¦¡à¦® à¦Ÿà§‡à¦¸à§à¦Ÿ à¦“ à¦•à¦¾à¦¸à§à¦Ÿà¦® à¦¸à¦®à¦¯à¦¼'}
            </p>
          </div>

          <button
            onClick={() => setShowKeyboard(!showKeyboard)}
            className={clsx('btn-secondary flex items-center gap-2 text-sm', showKeyboard && 'bg-indigo-50 border-indigo-200 text-indigo-700')}
          >
            <Keyboard size={16} />
            <span className="font-bangla">{isEn ? 'Virtual Keyboard' : 'à¦­à¦¾à¦°à§à¦šà§à¦¯à¦¼à¦¾à¦² à¦•à§€à¦¬à§‹à¦°à§à¦¡'}</span>
          </button>
        </div>

        {/* Test Configuration Module */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-5 border border-gray-100 dark:border-gray-700 space-y-4">
          {/* Mode */}
          <div className="flex items-center gap-4 flex-wrap">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400 font-bangla">{isEn ? 'Mode:' : 'à¦ªà¦¦à§à¦§à¦¤à¦¿:'}</span>
            {track === 'EN' ? (
              <div className="px-4 py-2 rounded-xl bg-emerald-50 dark:bg-emerald-900/30 border border-emerald-200 dark:border-emerald-700 text-emerald-700 dark:text-emerald-300 text-sm font-semibold">
                English QWERTY
              </div>
            ) : (
              <div className="flex gap-2">
                {(['BIJOY', 'AVRO'] as const).map(m => (
                  <button key={m} onClick={() => { setMode(m); restartTest(); }}
                    className={clsx('px-4 py-2 rounded-xl text-sm font-medium transition-colors', mode === m ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600')}>
                    {m === 'AVRO' ? 'Avro à¦«à§‹à¦¨à§‡à¦Ÿà¦¿à¦•' : 'à¦¬à¦¿à¦œà¦¯à¦¼ à¦•à§€à¦¬à§‹à¦°à§à¦¡'}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Duration + Custom Minutes (min >= 1 integer) */}
          <div className="flex items-center gap-3 flex-wrap">
            <span className="text-sm font-medium text-gray-600 dark:text-gray-400 font-bangla flex items-center gap-1">
              <Clock size={15} /> {isEn ? 'Duration:' : 'à¦¸à¦®à¦¯à¦¼:'}
            </span>
            <div className="flex gap-2 flex-wrap">
              {PRESET_MINUTES.map(m => (
                <button key={m} onClick={() => { setMinutes(m); restartTest(); }}
                  className={clsx('px-3.5 py-2 rounded-xl text-sm font-medium transition-colors font-bangla', minutes === m ? 'bg-indigo-600 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600')}>
                  {m} {isEn ? 'min' : 'à¦®à¦¿à¦¨à¦¿à¦Ÿ'}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <input
                type="number"
                min={1}
                max={60}
                step={1}
                value={customMinInput}
                onChange={e => setCustomMinInput(e.target.value)}
                className="input-field w-24 py-1.5 text-center"
                placeholder={isEn ? 'Min' : 'à¦®à¦¿à¦¨à¦¿à¦Ÿ'}
                aria-label={isEn ? 'Custom minutes' : 'à¦•à¦¾à¦¸à§à¦Ÿà¦® à¦®à¦¿à¦¨à¦¿à¦Ÿ'}
              />
              <button
                type="button"
                onClick={applyCustomMinutes}
                className="btn-secondary text-xs py-2 px-3 font-bangla"
              >
                {isEn ? 'Set Custom' : 'à¦•à¦¾à¦¸à§à¦Ÿà¦® à¦®à¦¿à¦¨à¦¿à¦Ÿ à¦¸à§‡à¦Ÿ'}
              </button>
            </div>
          </div>

          {/* Govt Job Topics + Random Button */}
          <div className="space-y-2">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400 font-bangla">
                {isEn ? 'Topic' : 'à¦Ÿà¦ªà¦¿à¦•'} ({activeTopic.category}): <strong className="text-indigo-600 dark:text-indigo-400">{isEn ? activeTopic.titleEn : activeTopic.titleBn}</strong>
              </span>
              <button
                type="button"
                onClick={pickRandomTopic}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-amber-100 dark:bg-amber-900/30 text-amber-800 dark:text-amber-300 hover:bg-amber-200 font-bangla"
              >
                <Shuffle size={14} /> {isEn ? 'New Random Topic' : 'à¦¨à¦¤à§à¦¨ à¦°â€à§à¦¯à¦¾à¦¨à§à¦¡à¦® à¦Ÿà¦ªà¦¿à¦•'}
              </button>
            </div>

            <div className="flex gap-2 flex-wrap">
              <button
                type="button"
                onClick={() => selectTopic('random')}
                className={clsx(
                  'px-3 py-1.5 rounded-lg text-xs font-medium font-bangla transition-colors',
                  selectedTopicId === 'random'
                    ? 'bg-sky-500 text-white'
                    : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                )}
              >
                {isEn ? 'ðŸŽ² Random (All Topics)' : 'ðŸŽ² à¦°â€à§à¦¯à¦¾à¦¨à§à¦¡à¦® (à¦¸à¦¬ à¦Ÿà¦ªà¦¿à¦•)'}
              </button>
              {topicsList.map(t => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => selectTopic(t.id)}
                  className={clsx(
                    'px-3 py-1.5 rounded-lg text-xs font-medium font-bangla transition-colors',
                    selectedTopicId === t.id
                      ? 'bg-indigo-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
                  )}
                >
                  {track === 'EN' ? t.titleEn : t.titleBn}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Typing Engine */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-100 dark:border-gray-700">
          <TypingEngine
            key={`${testKey}-${effectiveMode}`}
            targetText={passageText}
            mode={effectiveMode}
            duration={durationSeconds}
            onComplete={handleComplete}
            onKeyStateChange={setKeyGuidance}
            virtualKeyInput={virtualKeyInput}
            showTimer
            autoStart
          />
        </div>

        {/* Virtual keyboard */}
        {showKeyboard && (
          <VirtualKeyboard
            mode={effectiveMode}
            pressedKey={keyGuidance.pressedKey}
            nextKey={keyGuidance.nextKey}
            upcomingKeys={keyGuidance.upcomingKeys}
            nextShift={keyGuidance.nextShift}
            nextChar={keyGuidance.nextChar}
            hint={keyGuidance.hint}
            onKeyClick={(code, shift) => setVirtualKeyInput(v => ({ code, shift, seq: (v?.seq ?? 0) + 1 }))}
            showFingers
          />
        )}

        {/* Result & Custom Certificate Download Card */}
        {result && (
          <div className="bg-gradient-to-br from-indigo-700 via-indigo-800 to-purple-800 rounded-2xl p-8 text-white shadow-xl space-y-6">
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-white/15 px-4 py-1.5 rounded-full text-xs font-semibold mb-3">
                <Award size={15} className="text-amber-300" />
                {isEn ? `${minutes}-Minute Typing Test Completed` : `${minutes} à¦®à¦¿à¦¨à¦¿à¦Ÿà§‡à¦° à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿ à¦¸à¦®à§à¦ªà¦¨à§à¦¨`}
              </div>
              <h2 className="text-2xl font-bold font-bangla">
                {isEn ? 'ðŸŽ‰ Congratulations! Your Result is Ready' : 'ðŸŽ‰ à¦…à¦­à¦¿à¦¨à¦¨à§à¦¦à¦¨! à¦†à¦ªà¦¨à¦¾à¦° à¦«à¦²à¦¾à¦«à¦² à¦ªà§à¦°à¦¸à§à¦¤à§à¦¤'}
              </h2>
              {issuedCode && (
                <div className="text-xs text-indigo-200 font-mono mt-1">Certificate ID: {issuedCode}</div>
              )}
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: isEn ? 'Speed (WPM)' : 'à¦—à¦¤à¦¿ (WPM)', value: result.wpm, icon: 'âš¡' },
                { label: isEn ? 'Accuracy' : 'à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾', value: `${result.accuracy}%`, icon: 'ðŸŽ¯' },
                { label: isEn ? 'Correct' : 'à¦¸à¦ à¦¿à¦• à¦…à¦•à§à¦·à¦°', value: result.correct, icon: 'âœ“' },
                { label: isEn ? 'Errors' : 'à¦­à§à¦² à¦…à¦•à§à¦·à¦°', value: result.incorrect, icon: 'âœ—' },
              ].map(s => (
                <div key={s.label} className="bg-white/10 rounded-2xl p-4 text-center">
                  <div className="text-2xl mb-1">{s.icon}</div>
                  <div className="text-3xl font-bold">{s.value}</div>
                  <div className="text-indigo-200 text-sm mt-1 font-bangla">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Candidate Name Input + Download PDF Certificate (Only if >= 5 min & WPM >= 20) */}
            {result.wpm >= 20 && minutes >= 5 && result.timeSpent >= 295 ? (
              <div className="bg-white/10 rounded-2xl p-4 flex flex-wrap items-center justify-center gap-3">
                <input
                  type="text"
                  value={candidateName}
                  onChange={e => setCandidateName(e.target.value)}
                  placeholder={isEn ? 'Full Name for Certificate' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿà§‡à¦° à¦œà¦¨à§à¦¯ à¦ªà§‚à¦°à§à¦£ à¦¨à¦¾à¦® (Full Name)'}
                  className="px-4 py-2.5 rounded-xl bg-white text-gray-900 text-sm w-72 outline-none"
                />
                <button
                  type="button"
                  onClick={handleDownloadCertificate}
                  className="flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-gray-900 px-6 py-2.5 rounded-xl font-bold text-sm transition-colors font-bangla shadow"
                >
                  <Download size={16} /> {isEn ? 'Download Certificate PDF' : 'à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ PDF à¦¡à¦¾à¦‰à¦¨à¦²à§‹à¦¡'}
                </button>
                <button
                  type="button"
                  onClick={restartTest}
                  className="flex items-center gap-2 bg-white/20 hover:bg-white/30 px-5 py-2.5 rounded-xl font-medium text-sm transition-colors font-bangla"
                >
                  <RotateCcw size={16} /> {isEn ? 'Take Test Again' : 'à¦†à¦¬à¦¾à¦° à¦Ÿà§‡à¦¸à§à¦Ÿ à¦¦à¦¿à¦¨'}
                </button>
              </div>
            ) : (
              <div className="bg-white/10 rounded-2xl p-5 text-center space-y-3">
                <p className="text-amber-200 text-sm font-bangla font-semibold">
                  {minutes < 5 || result.timeSpent < 295
                    ? (isEn
                        ? 'âš ï¸ At least a 5-minute typing test is required to earn a certificate.'
                        : 'âš ï¸ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà§‡à¦¤à§‡ à¦•à¦®à¦ªà¦•à§à¦·à§‡ à§« à¦®à¦¿à¦¨à¦¿à¦Ÿ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿ à¦¸à¦®à§à¦ªà¦¨à§à¦¨ à¦•à¦°à¦¤à§‡ à¦¹à¦¬à§‡à¥¤')
                    : (isEn
                        ? `âš ï¸ At least 20 WPM is required to earn a certificate (Your speed: ${result.wpm} WPM).`
                        : `âš ï¸ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦ªà§‡à¦¤à§‡ à¦•à¦®à¦ªà¦•à§à¦·à§‡ à§¨à§¦ WPM à¦—à¦¤à¦¿ à¦ªà§à¦°à¦¯à¦¼à§‹à¦œà¦¨ (à¦†à¦ªà¦¨à¦¾à¦° à¦—à¦¤à¦¿: ${result.wpm} WPM)à¥¤`)}
                </p>
                <button
                  type="button"
                  onClick={restartTest}
                  className="inline-flex items-center gap-2 bg-amber-400 hover:bg-amber-500 text-gray-900 px-6 py-2.5 rounded-xl font-bold text-sm transition-colors font-bangla"
                >
                  <RotateCcw size={16} /> {isEn ? 'Try Again' : 'à¦†à¦¬à¦¾à¦° à¦šà§‡à¦·à§à¦Ÿà¦¾ à¦•à¦°à§à¦¨'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
      </UsernameGate>
    </DashboardLayout>
  );
}

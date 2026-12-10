'use client';
import { useEffect, useState, useCallback } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthStore } from '@/store/auth-store';
import { generateLessonScreens } from '@/lib/typing/lesson-screens';
import {
  Shield, Users, Building, BookOpen, Activity, Plus, Edit3, Trash2,
  Layers, ChevronRight, Lock, Check, X, MessageSquare, Search, Award
} from 'lucide-react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface AdminLesson {
  id: string;
  courseId: string;
  title: string;
  titleBn: string | null;
  slug: string;
  instructions: string | null;
  content: string;
  screensJson: string | null;
  typingMode: string;
  difficulty: string;
  order: number;
  xpReward: number;
  isPublished: boolean;
}

interface AdminModule {
  id: string;
  title: string;
  titleBn: string | null;
  slug: string;
  description: string | null;
  language: string;
  difficulty: string;
  order: number;
  isPublished: boolean;
  lessons: AdminLesson[];
}

interface OverviewData {
  stats: {
    totalUsers: number;
    totalInstitutions: number;
    totalCourses: number;
    totalLessons: number;
    totalSessions: number;
  };
  recentUsers: Array<{
    id: string;
    name: string;
    email: string;
    role: string;
    xpPoints: number;
    isActive: boolean;
  }>;
  institutions: Array<{
    id: string;
    name: string;
    nameBn: string | null;
    city: string | null;
    _count: { members: number; classes: number };
  }>;
}

interface AdminUserRow {
  id: string;
  name: string;
  username: string | null;
  email: string;
  role: string;
  country: string | null;
  xpPoints: number;
  level: number;
  streak: number;
  isActive: boolean;
  createdAt: string;
  _count: { typingSessions: number; certificates: number };
}

interface SupportTicket {
  id: string;
  senderName: string;
  senderEmail: string | null;
  subject: string;
  message: string;
  status: string;
  adminReply: string | null;
  createdAt: string;
  user?: { id: string; name: string; username: string | null; email: string } | null;
}

interface AdminCertificate {
  id: string;
  uniqueCode: string;
  recipientName: string | null;
  title: string;
  type: string;
  mode: string | null;
  wpm: number | null;
  accuracy: number | null;
  issuedAt: string;
  user?: { id: string; name: string; username: string | null; email: string } | null;
}

export default function SuperAdminDashboard() {
  const { user, token } = useAuthStore();
  const [activeTab, setActiveTab] = useState<'curriculum' | 'users' | 'certificates' | 'support' | 'overview'>('curriculum');
  const [data, setData] = useState<OverviewData | null>(null);
  const [modules, setModules] = useState<AdminModule[]>([]);
  const [adminUsers, setAdminUsers] = useState<AdminUserRow[]>([]);
  const [adminCerts, setAdminCerts] = useState<AdminCertificate[]>([]);
  const [userSearch, setUserSearch] = useState('');
  const [supportTickets, setSupportTickets] = useState<SupportTicket[]>([]);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);

  const [langFilter, setLangFilter] = useState<'all' | 'bn' | 'en'>('all');
  const [selectedModuleId, setSelectedModuleId] = useState<string | null>(null);
  const [selectedLessonId, setSelectedLessonId] = useState<string | null>(null);

  // Module form state
  const [modModalOpen, setModModalOpen] = useState(false);
  const [editingModule, setEditingModule] = useState<AdminModule | null>(null);
  const [modTitle, setModTitle] = useState('');
  const [modTitleBn, setModTitleBn] = useState('');
  const [modDesc, setModDesc] = useState('');
  const [modLang, setModLang] = useState<'bn' | 'en'>('bn');
  const [modDiff, setModDiff] = useState('BEGINNER');
  const [modOrder, setModOrder] = useState(0);
  const [modPublished, setModPublished] = useState(true);

  // Lesson form state
  const [lessonModalOpen, setLessonModalOpen] = useState(false);
  const [editingLesson, setEditingLesson] = useState<AdminLesson | null>(null);
  const [lesTitle, setLesTitle] = useState('');
  const [lesTitleBn, setLesTitleBn] = useState('');
  const [lesContent, setLesContent] = useState('');
  const [lesInstructions, setLesInstructions] = useState('');
  const [lesMode, setLesMode] = useState<'BIJOY' | 'AVRO' | 'ENGLISH'>('BIJOY');
  const [lesDiff, setLesDiff] = useState('BEGINNER');
  const [lesOrder, setLesOrder] = useState(0);
  const [lesXp, setLesXp] = useState(20);
  const [lesPublished, setLesPublished] = useState(true);

  // Sub-module form state
  const [subModalOpen, setSubModalOpen] = useState(false);
  const [editingSubIdx, setEditingSubIdx] = useState<number | null>(null);
  const [subLabel, setSubLabel] = useState('');
  const [subText, setSubText] = useState('');

  const loadAll = useCallback(async () => {
    if (!token) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [ovRes, curRes, usrRes, certRes, supRes] = await Promise.all([
        fetch('/api/admin/overview', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/curriculum', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/users', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/admin/certificates', { headers: { Authorization: `Bearer ${token}` } }),
        fetch('/api/support', { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const [ovJson, curJson, usrJson, certJson, supJson] = await Promise.all([
        ovRes.json(),
        curRes.json(),
        usrRes.json(),
        certRes.json(),
        supRes.json(),
      ]);
      if (ovJson.success) setData(ovJson.data);
      if (usrJson.success) setAdminUsers(usrJson.data);
      if (certJson.success) setAdminCerts(certJson.data);
      if (supJson.success) setSupportTickets(supJson.data);
      if (curJson.success) {
        const list = curJson.data as AdminModule[];
        setModules(list);
        if (!selectedModuleId && list.length > 0) {
          setSelectedModuleId(list[0].id);
          if (list[0].lessons.length > 0) {
            setSelectedLessonId(list[0].lessons[0].id);
          }
        }
      }
    } catch {
      toast.error('à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¨ à¦¤à¦¥à§à¦¯ à¦²à§‹à¦¡ à¦•à¦°à¦¤à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
    } finally {
      setLoading(false);
    }
  }, [token, selectedModuleId]);

  useEffect(() => {
    loadAll();
  }, [token]);

  const filteredModules = modules.filter(m => (langFilter === 'all' ? true : m.language === langFilter));
  const selectedModule = modules.find(m => m.id === selectedModuleId) ?? filteredModules[0] ?? null;
  const selectedLesson = selectedModule?.lessons.find(l => l.id === selectedLessonId) ?? selectedModule?.lessons[0] ?? null;
  const subModules = selectedLesson
    ? generateLessonScreens(selectedLesson.content, selectedLesson.slug, selectedModule?.language === 'en', selectedLesson.screensJson)
    : [];

  // â”€â”€â”€ MODULE CRUD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const openAddModule = () => {
    setEditingModule(null);
    setModTitle('');
    setModTitleBn('');
    setModDesc('');
    setModLang(langFilter === 'en' ? 'en' : 'bn');
    setModDiff('BEGINNER');
    setModOrder(modules.length + 1);
    setModPublished(true);
    setModModalOpen(true);
  };

  const openEditModule = (mod: AdminModule) => {
    setEditingModule(mod);
    setModTitle(mod.title);
    setModTitleBn(mod.titleBn ?? '');
    setModDesc(mod.description ?? '');
    setModLang(mod.language === 'en' ? 'en' : 'bn');
    setModDiff(mod.difficulty);
    setModOrder(mod.order);
    setModPublished(mod.isPublished);
    setModModalOpen(true);
  };

  const saveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token) return;
    const method = editingModule ? 'PATCH' : 'POST';
    const res = await fetch('/api/admin/curriculum', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        entity: 'module',
        ...(editingModule ? { id: editingModule.id } : {}),
        title: modTitle,
        titleBn: modTitleBn,
        description: modDesc,
        language: modLang,
        difficulty: modDiff,
        order: modOrder,
        isPublished: modPublished,
      }),
    });
    const json = await res.json();
    if (!json.success) {
      toast.error(json.error || 'à¦®à¦¡à¦¿à¦‰à¦² à¦¸à§‡à¦­ à¦¬à§à¦¯à¦°à§à¦¥ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      return;
    }
    toast.success(editingModule ? 'à¦®à¦¡à¦¿à¦‰à¦² à¦†à¦ªà¦¡à§‡à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡!' : 'à¦¨à¦¤à§à¦¨ à¦®à¦¡à¦¿à¦‰à¦² à¦¯à§‹à¦— à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
    setModModalOpen(false);
    await loadAll();
  };

  const deleteModule = async (mod: AdminModule) => {
    if (!token) return;
    if (!confirm(`"${mod.titleBn ?? mod.title}" à¦®à¦¡à¦¿à¦‰à¦² à¦à¦¬à¦‚ à¦à¦° à¦¸à¦¬ à¦²à§‡à¦¸à¦¨ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦•à¦°à¦¤à§‡ à¦šà¦¾à¦¨?`)) return;
    const res = await fetch('/api/admin/curriculum', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ entity: 'module', id: mod.id }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success('à¦®à¦¡à¦¿à¦‰à¦² à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      if (selectedModuleId === mod.id) {
        setSelectedModuleId(null);
        setSelectedLessonId(null);
      }
      await loadAll();
    } else {
      toast.error(json.error || 'à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¬à§à¦¯à¦°à§à¦¥');
    }
  };

  // â”€â”€â”€ LESSON CRUD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const openAddLesson = () => {
    if (!selectedModule) return;
    setEditingLesson(null);
    setLesTitle('');
    setLesTitleBn('');
    setLesContent('');
    setLesInstructions('');
    setLesMode(selectedModule.language === 'en' ? 'ENGLISH' : 'BIJOY');
    setLesDiff(selectedModule.difficulty || 'BEGINNER');
    setLesOrder(selectedModule.lessons.length + 1);
    setLesXp(20);
    setLesPublished(true);
    setLessonModalOpen(true);
  };

  const openEditLesson = (les: AdminLesson) => {
    setEditingLesson(les);
    setLesTitle(les.title);
    setLesTitleBn(les.titleBn ?? '');
    setLesContent(les.content);
    setLesInstructions(les.instructions ?? '');
    setLesMode((les.typingMode as 'BIJOY' | 'AVRO' | 'ENGLISH') || 'BIJOY');
    setLesDiff(les.difficulty);
    setLesOrder(les.order);
    setLesXp(les.xpReward);
    setLesPublished(les.isPublished);
    setLessonModalOpen(true);
  };

  const saveLesson = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedModule) return;
    const method = editingLesson ? 'PATCH' : 'POST';
    const res = await fetch('/api/admin/curriculum', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        entity: 'lesson',
        ...(editingLesson ? { id: editingLesson.id } : { courseId: selectedModule.id }),
        title: lesTitle,
        titleBn: lesTitleBn,
        instructions: lesInstructions,
        content: lesContent,
        typingMode: lesMode,
        difficulty: lesDiff,
        order: lesOrder,
        xpReward: lesXp,
        isPublished: lesPublished,
      }),
    });
    const json = await res.json();
    if (!json.success) {
      toast.error(json.error || 'à¦²à§‡à¦¸à¦¨ à¦¸à§‡à¦­ à¦¬à§à¦¯à¦°à§à¦¥ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      return;
    }
    toast.success(editingLesson ? 'à¦²à§‡à¦¸à¦¨ à¦†à¦ªà¦¡à§‡à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡!' : 'à¦¨à¦¤à§à¦¨ à¦²à§‡à¦¸à¦¨ à¦¯à§‹à¦— à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
    setLessonModalOpen(false);
    await loadAll();
  };

  const deleteLesson = async (les: AdminLesson) => {
    if (!token) return;
    if (!confirm(`"${les.titleBn ?? les.title}" à¦²à§‡à¦¸à¦¨à¦Ÿà¦¿ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦•à¦°à¦¤à§‡ à¦šà¦¾à¦¨?`)) return;
    const res = await fetch('/api/admin/curriculum', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ entity: 'lesson', id: les.id }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success('à¦²à§‡à¦¸à¦¨ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      if (selectedLessonId === les.id) setSelectedLessonId(null);
      await loadAll();
    } else {
      toast.error(json.error || 'à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¬à§à¦¯à¦°à§à¦¥');
    }
  };

  // â”€â”€â”€ SUB-MODULE CRUD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const openAddSubModule = () => {
    if (!selectedLesson) return;
    setEditingSubIdx(null);
    setSubLabel(`à¦§à¦¾à¦ª ${subModules.length + 1}: à¦¨à¦¤à§à¦¨ à¦…à¦¨à§à¦¶à§€à¦²à¦¨`);
    setSubText('');
    setSubModalOpen(true);
  };

  const openEditSubModule = (idx: number) => {
    const item = subModules[idx];
    if (!item) return;
    setEditingSubIdx(idx);
    setSubLabel(item.label);
    setSubText(item.text);
    setSubModalOpen(true);
  };

  const saveSubModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!token || !selectedLesson) return;
    const method = editingSubIdx !== null ? 'PATCH' : 'POST';
    const res = await fetch('/api/admin/curriculum', {
      method,
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        entity: 'submodule',
        lessonId: selectedLesson.id,
        ...(editingSubIdx !== null ? { index: editingSubIdx } : {}),
        label: subLabel,
        text: subText,
        existingScreens: subModules.map(s => ({ label: s.label, text: s.text })),
      }),
    });
    const json = await res.json();
    if (!json.success) {
      toast.error(json.error || 'à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² à¦¸à§‡à¦­ à¦¬à§à¦¯à¦°à§à¦¥ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      return;
    }
    toast.success(editingSubIdx !== null ? 'à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² à¦†à¦ªà¦¡à§‡à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡!' : 'à¦¨à¦¤à§à¦¨ à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² à¦¯à§‹à¦— à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
    setSubModalOpen(false);
    await loadAll();
  };

  const deleteSubModule = async (idx: number) => {
    if (!token || !selectedLesson) return;
    if (!confirm(`"${subModules[idx]?.label}" à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦²à¦Ÿà¦¿ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦•à¦°à¦¤à§‡ à¦šà¦¾à¦¨?`)) return;
    const res = await fetch('/api/admin/curriculum', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({
        entity: 'submodule',
        lessonId: selectedLesson.id,
        index: idx,
        existingScreens: subModules.map(s => ({ label: s.label, text: s.text })),
      }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success('à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      await loadAll();
    } else {
      toast.error(json.error || 'à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¬à§à¦¯à¦°à§à¦¥');
    }
  };

  // â”€â”€â”€ USER & CERTIFICATE DELETE HANDLERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const deleteUserAccount = async (row: AdminUserRow) => {
    if (!token) return;
    if (!confirm(`"${row.name}" (${row.email}) à¦…à§à¦¯à¦¾à¦•à¦¾à¦‰à¦¨à§à¦Ÿà¦Ÿà¦¿ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦•à¦°à¦¤à§‡ à¦šà¦¾à¦¨?`)) return;
    const res = await fetch('/api/admin/users', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: row.id }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success('à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦°à¦•à¦¾à¦°à§€ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      setAdminUsers(prev => prev.filter(u => u.id !== row.id));
    } else {
      toast.error(json.error || 'à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¬à§à¦¯à¦°à§à¦¥');
    }
  };

  const deleteCertificate = async (cert: AdminCertificate) => {
    if (!token) return;
    if (!confirm(`"${cert.uniqueCode}" à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿà¦Ÿà¦¿ à¦°à¦¿à¦®à§à¦­ à¦•à¦°à¦¤à§‡ à¦šà¦¾à¦¨?`)) return;
    const res = await fetch('/api/admin/certificates', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id: cert.id }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success('à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦°à¦¿à¦®à§à¦­ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      setAdminCerts(prev => prev.filter(c => c.id !== cert.id));
    } else {
      toast.error(json.error || 'à¦°à¦¿à¦®à§à¦­ à¦¬à§à¦¯à¦°à§à¦¥');
    }
  };

  // â”€â”€â”€ SUPPORT HANDLERS â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  const sendSupportReply = async (id: string) => {
    if (!token) return;
    const reply = (replyDrafts[id] ?? '').trim();
    if (!reply) return;
    const res = await fetch('/api/support', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id, adminReply: reply, status: 'REPLIED' }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success('à¦‰à¦¤à§à¦¤à¦° à¦ªà¦¾à¦ à¦¾à¦¨à§‹ à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
      setSupportTickets(prev => prev.map(t => (t.id === id ? { ...t, adminReply: reply, status: 'REPLIED' } : t)));
    } else {
      toast.error(json.error || 'à¦‰à¦¤à§à¦¤à¦° à¦ªà¦¾à¦ à¦¾à¦¨à§‹ à¦¯à¦¾à¦¯à¦¼à¦¨à¦¿');
    }
  };

  const deleteSupportTicket = async (id: string) => {
    if (!token) return;
    const res = await fetch('/api/support', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ id }),
    });
    const json = await res.json();
    if (json.success) {
      toast.success('à¦¸à¦¾à¦ªà§‹à¦°à§à¦Ÿ à¦¬à¦¾à¦°à§à¦¤à¦¾ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      setSupportTickets(prev => prev.filter(t => t.id !== id));
    }
  };

  const filteredUsers = adminUsers.filter(u => {
    const q = userSearch.trim().toLowerCase();
    return (
      !q ||
      u.name.toLowerCase().includes(q) ||
      (u.username ?? '').toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q)
    );
  });

  if (!token || user?.role !== 'SUPER_ADMIN') {
    return (
      <DashboardLayout>
        <div className="p-8 max-w-lg mx-auto my-12 stat-card text-center space-y-4">
          <div className="w-14 h-14 rounded-2xl bg-indigo-100 dark:bg-indigo-900/40 text-indigo-600 flex items-center justify-center mx-auto">
            <Lock size={28} />
          </div>
          <h1 className="text-xl font-bold font-bangla">à¦¸à§à¦ªà¦¾à¦° à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¨ à¦²à¦—à¦‡à¦¨ à¦ªà§à¦°à¦¯à¦¼à§‹à¦œà¦¨</h1>
          <p className="text-sm text-gray-500 font-bangla">
            à¦®à¦¡à¦¿à¦‰à¦², à¦²à§‡à¦¸à¦¨ à¦à¦¬à¦‚ à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² à¦¯à§‹à¦—, à¦à¦¡à¦¿à¦Ÿ à¦¬à¦¾ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦•à¦°à¦¤à§‡ Super Admin à¦…à§à¦¯à¦¾à¦•à¦¾à¦‰à¦¨à§à¦Ÿ à¦¦à¦¿à¦¯à¦¼à§‡ à¦²à¦—à¦‡à¦¨ à¦•à¦°à§à¦¨à¥¤
          </p>
          <Link href="/admin/login" className="btn-primary inline-block px-6 py-2.5 text-sm font-bangla">
            à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¨ à¦²à¦—à¦‡à¦¨ à¦ªà§‡à¦œà§‡ à¦¯à¦¾à¦¨
          </Link>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-4 sm:p-6 max-w-7xl mx-auto space-y-6">
        {/* Header + Tab Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
              <Shield size={24} />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">à¦¸à§à¦ªà¦¾à¦° à¦…à§à¦¯à¦¾à¦¡à¦®à¦¿à¦¨ à¦ªà§à¦¯à¦¾à¦¨à§‡à¦²</h1>
              <p className="text-sm text-gray-500 font-bangla">à¦®à¦¡à¦¿à¦‰à¦², à¦²à§‡à¦¸à¦¨ à¦“ à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² à¦¯à§‹à¦—, à¦à¦¡à¦¿à¦Ÿ à¦à¦¬à¦‚ à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦•à¦°à§à¦¨</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-1.5 bg-white dark:bg-gray-800 p-1 rounded-xl border border-gray-200 dark:border-gray-700">
            <button
              type="button"
              onClick={() => setActiveTab('curriculum')}
              className={clsx(
                'px-3.5 py-2 rounded-lg text-xs font-bold font-bangla transition-colors',
                activeTab === 'curriculum' ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'
              )}
            >
              ðŸ“š à¦®à¦¡à¦¿à¦‰à¦² / à¦²à§‡à¦¸à¦¨
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('users')}
              className={clsx(
                'px-3.5 py-2 rounded-lg text-xs font-bold font-bangla transition-colors',
                activeTab === 'users' ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'
              )}
            >
              ðŸ‘¥ à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦°à¦•à¦¾à¦°à§€ ({adminUsers.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('certificates')}
              className={clsx(
                'px-3.5 py-2 rounded-lg text-xs font-bold font-bangla transition-colors',
                activeTab === 'certificates' ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'
              )}
            >
              ðŸ† à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ ({adminCerts.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('support')}
              className={clsx(
                'px-3.5 py-2 rounded-lg text-xs font-bold font-bangla transition-colors',
                activeTab === 'support' ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'
              )}
            >
              ðŸ’¬ à¦¸à¦¾à¦ªà§‹à¦°à§à¦Ÿ ({supportTickets.filter(t => t.status === 'OPEN').length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('overview')}
              className={clsx(
                'px-3.5 py-2 rounded-lg text-xs font-bold font-bangla transition-colors',
                activeTab === 'overview' ? 'bg-indigo-600 text-white' : 'text-gray-600 dark:text-gray-300'
              )}
            >
              ðŸ“Š à¦“à¦­à¦¾à¦°à¦­à¦¿à¦‰
            </button>
          </div>
        </div>

        {loading ? (
          <div className="stat-card text-center py-12 text-gray-500 font-bangla">à¦²à§‹à¦¡ à¦¹à¦šà§à¦›à§‡...</div>
        ) : activeTab === 'users' ? (
          /* â”€â”€â”€ USER LIST + DELETE TAB â”€â”€â”€ */
          <div className="stat-card space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-bold text-lg text-gray-900 dark:text-white font-bangla flex items-center gap-2">
                <Users size={20} className="text-indigo-600" /> à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦°à¦•à¦¾à¦°à§€ à¦¤à¦¾à¦²à¦¿à¦•à¦¾ ({filteredUsers.length})
              </h2>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={userSearch}
                  onChange={e => setUserSearch(e.target.value)}
                  placeholder="à¦¨à¦¾à¦®, @username à¦¬à¦¾ à¦‡à¦®à§‡à¦‡à¦²..."
                  className="input-field pl-8 py-1.5 text-xs w-64 font-bangla"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 dark:bg-gray-800 text-xs text-gray-500 uppercase font-bangla">
                  <tr>
                    <th className="px-4 py-3">à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦°à¦•à¦¾à¦°à§€</th>
                    <th className="px-4 py-3">à¦¦à§‡à¦¶</th>
                    <th className="px-4 py-3">XP / à¦¸à§‡à¦¶à¦¨ / à¦¸à¦¾à¦°à§à¦Ÿà¦¿.</th>
                    <th className="px-4 py-3 text-right">à¦¡à¦¿à¦²à¦¿à¦Ÿ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {filteredUsers.map(u => (
                    <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <td className="px-4 py-3">
                        <div className="font-semibold text-gray-900 dark:text-white font-bangla">
                          {u.name} {u.username && <span className="text-xs text-indigo-500 font-mono">@{u.username}</span>}
                        </div>
                        <div className="text-xs text-gray-400">{u.email}</div>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300">
                        {u.country ?? '-'}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-600 dark:text-gray-300 font-mono">
                        âš¡{u.xpPoints} Â· {u._count.typingSessions}s Â· {u._count.certificates}c
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          type="button"
                          disabled={u.id === user?.id}
                          onClick={() => deleteUserAccount(u)}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 disabled:opacity-30 font-bangla"
                          title="à¦‡à¦‰à¦œà¦¾à¦° à¦¡à¦¿à¦²à¦¿à¦Ÿ à¦•à¦°à§à¦¨"
                        >
                          <Trash2 size={14} /> à¦¡à¦¿à¦²à¦¿à¦Ÿ
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ) : activeTab === 'certificates' ? (
          /* â”€â”€â”€ CERTIFICATES MANAGEMENT TAB â”€â”€â”€ */
          <div className="stat-card space-y-4">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white font-bangla flex items-center gap-2">
              <Award size={20} className="text-amber-500" /> à¦‡à¦¸à§à¦¯à§à¦•à§ƒà¦¤ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ ({adminCerts.length})
            </h2>

            {adminCerts.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400 font-bangla">
                à¦à¦–à¦¨à§‹ à¦•à§‹à¦¨à§‹ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ à¦‡à¦¸à§à¦¯à§ à¦¹à¦¯à¦¼à¦¨à¦¿à¥¤
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm text-left">
                  <thead className="bg-gray-50 dark:bg-gray-800 text-xs text-gray-500 uppercase font-bangla">
                    <tr>
                      <th className="px-4 py-3">à¦•à§‹à¦¡ (ID)</th>
                      <th className="px-4 py-3">à¦¨à¦¾à¦®</th>
                      <th className="px-4 py-3">à¦®à§‹à¦¡ à¦“ à¦«à¦²à¦¾à¦«à¦²</th>
                      <th className="px-4 py-3">à¦¤à¦¾à¦°à¦¿à¦–</th>
                      <th className="px-4 py-3 text-right">à¦°à¦¿à¦®à§à¦­</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                    {adminCerts.map(c => (
                      <tr key={c.id} className="hover:bg-gray-50 dark:hover:bg-gray-800/50">
                        <td className="px-4 py-3 font-mono text-xs font-bold text-indigo-600">
                          {c.uniqueCode}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-gray-900 dark:text-white font-bangla">
                            {c.recipientName || c.user?.name || '-'}
                          </div>
                          {c.user?.username && (
                            <div className="text-xs text-gray-400 font-mono">@{c.user.username}</div>
                          )}
                        </td>
                        <td className="px-4 py-3 text-xs">
                          <span className="font-mono font-bold mr-2">{c.mode ?? c.type}</span>
                          {c.wpm != null && <span className="text-emerald-600 font-bold">{c.wpm} WPM Â· {c.accuracy}%</span>}
                        </td>
                        <td className="px-4 py-3 text-xs text-gray-500">
                          {new Date(c.issuedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => deleteCertificate(c)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 font-bangla"
                          >
                            <Trash2 size={14} /> à¦°à¦¿à¦®à§à¦­
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        ) : activeTab === 'support' ? (
          /* â”€â”€â”€ SUPPORT INBOX TAB â”€â”€â”€ */
          <div className="stat-card space-y-4">
            <h2 className="font-bold text-lg text-gray-900 dark:text-white font-bangla flex items-center gap-2">
              <MessageSquare size={20} className="text-indigo-600" /> à¦‡à¦‰à¦œà¦¾à¦° à¦¸à¦¾à¦ªà§‹à¦°à§à¦Ÿ à¦¬à¦¾à¦°à§à¦¤à¦¾ ({supportTickets.length})
            </h2>

            {supportTickets.length === 0 ? (
              <div className="py-12 text-center text-sm text-gray-400 font-bangla">
                à¦à¦–à¦¨à§‹ à¦•à§‹à¦¨à§‹ à¦¸à¦¾à¦ªà§‹à¦°à§à¦Ÿ à¦¬à¦¾à¦°à§à¦¤à¦¾ à¦†à¦¸à§‡à¦¨à¦¿à¥¤
              </div>
            ) : (
              <div className="space-y-4">
                {supportTickets.map(t => (
                  <div key={t.id} className="p-4 rounded-2xl bg-gray-50 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="font-bold text-sm text-gray-900 dark:text-white font-bangla">
                          {t.subject}
                        </div>
                        <div className="text-xs text-gray-500 font-bangla">
                          à¦ªà§à¦°à§‡à¦°à¦•: <strong>{t.senderName}</strong>
                          {t.user?.username && <span className="font-mono text-indigo-500 ml-1">@{t.user.username}</span>}
                          {t.senderEmail && <span className="ml-2">({t.senderEmail})</span>}
                          <span className="ml-2 text-gray-400">Â· {new Date(t.createdAt).toLocaleString()}</span>
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <span
                          className={clsx(
                            'px-2.5 py-0.5 rounded-full text-xs font-bold',
                            t.status === 'REPLIED'
                              ? 'bg-emerald-100 text-emerald-700'
                              : t.status === 'CLOSED'
                                ? 'bg-gray-200 text-gray-700'
                                : 'bg-amber-100 text-amber-700'
                          )}
                        >
                          {t.status}
                        </span>
                        <button
                          type="button"
                          onClick={() => deleteSupportTicket(t.id)}
                          className="p-1.5 rounded-lg text-gray-400 hover:text-red-600"
                          title="à¦¡à¦¿à¦²à¦¿à¦Ÿ"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    <p className="text-sm text-gray-700 dark:text-gray-200 font-bangla bg-white dark:bg-gray-900 p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                      {t.message}
                    </p>

                    {t.adminReply && (
                      <div className="text-xs bg-indigo-50 dark:bg-indigo-900/30 border border-indigo-200 dark:border-indigo-800 p-3 rounded-xl font-bangla">
                        <strong className="text-indigo-700 dark:text-indigo-300">à¦†à¦ªà¦¨à¦¾à¦° à¦‰à¦¤à§à¦¤à¦°:</strong> {t.adminReply}
                      </div>
                    )}

                    <div className="flex gap-2">
                      <input
                        value={replyDrafts[t.id] ?? ''}
                        onChange={e => setReplyDrafts(prev => ({ ...prev, [t.id]: e.target.value }))}
                        placeholder="à¦‡à¦‰à¦œà¦¾à¦°à§‡à¦° à¦œà¦¨à§à¦¯ à¦‰à¦¤à§à¦¤à¦° à¦²à¦¿à¦–à§à¦¨..."
                        className="input-field py-2 text-xs flex-1 font-bangla"
                      />
                      <button
                        type="button"
                        onClick={() => sendSupportReply(t.id)}
                        className="btn-primary py-2 px-4 text-xs font-bangla"
                      >
                        à¦‰à¦¤à§à¦¤à¦° à¦ªà¦¾à¦ à¦¾à¦¨
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : activeTab === 'overview' && data ? (
          <>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: 'à¦®à§‹à¦Ÿ à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦°à¦•à¦¾à¦°à§€', value: data.stats.totalUsers, icon: <Users size={20} />, color: 'bg-indigo-500' },
                { label: 'à¦ªà§à¦°à¦¤à¦¿à¦·à§à¦ à¦¾à¦¨', value: data.stats.totalInstitutions, icon: <Building size={20} />, color: 'bg-purple-500' },
                { label: 'à¦®à¦¡à¦¿à¦‰à¦² (à¦•à§‹à¦°à§à¦¸)', value: data.stats.totalCourses, icon: <BookOpen size={20} />, color: 'bg-green-500' },
                { label: 'à¦²à§‡à¦¸à¦¨', value: data.stats.totalLessons, icon: <Layers size={20} />, color: 'bg-amber-500' },
                { label: 'à¦¸à§‡à¦¶à¦¨', value: data.stats.totalSessions, icon: <Activity size={20} />, color: 'bg-rose-500' },
              ].map(card => (
                <div key={card.label} className="stat-card">
                  <div className={`w-10 h-10 ${card.color} rounded-xl flex items-center justify-center text-white mb-3`}>
                    {card.icon}
                  </div>
                  <div className="text-2xl font-bold">{card.value}</div>
                  <div className="text-xs text-gray-500 font-bangla mt-1">{card.label}</div>
                </div>
              ))}
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="stat-card">
                <h2 className="font-bold text-gray-900 dark:text-white font-bangla mb-4">à¦¨à¦¿à¦¬à¦¨à§à¦§à¦¿à¦¤ à¦ªà§à¦°à¦¤à¦¿à¦·à§à¦ à¦¾à¦¨</h2>
                <div className="space-y-3">
                  {data.institutions.map(inst => (
                    <div key={inst.id} className="flex items-center justify-between p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50">
                      <div>
                        <div className="font-semibold text-sm font-bangla">{inst.nameBn ?? inst.name}</div>
                        <div className="text-xs text-gray-400 font-bangla">{inst.city ?? 'à¦¬à¦¾à¦‚à¦²à¦¾à¦¦à§‡à¦¶'}</div>
                      </div>
                      <div className="text-xs text-indigo-600 font-semibold font-bangla">
                        {inst._count.members} à¦¸à¦¦à¦¸à§à¦¯ Â· {inst._count.classes} à¦•à§à¦²à¦¾à¦¸
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="stat-card">
                <h2 className="font-bold text-gray-900 dark:text-white font-bangla mb-4">à¦¸à¦¾à¦®à§à¦ªà§à¦°à¦¤à¦¿à¦• à¦¬à§à¦¯à¦¬à¦¹à¦¾à¦°à¦•à¦¾à¦°à§€</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {data.recentUsers.map(u => (
                    <div key={u.id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/50">
                      <div>
                        <div className="text-sm font-semibold font-bangla">{u.name}</div>
                        <div className="text-xs text-gray-400">{u.email}</div>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600 font-medium">{u.role}</span>
                        <span className="text-xs font-bold text-amber-600">{u.xpPoints} XP</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        ) : (
          /* â”€â”€â”€ CURRICULUM MANAGER (MODULES -> LESSONS -> SUB-MODULES) â”€â”€â”€ */
          <div className="grid lg:grid-cols-12 gap-5 items-start">
            {/* 1. MODULES COLUMN */}
            <div className="lg:col-span-4 stat-card space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-gray-900 dark:text-white font-bangla text-base">
                  à§§. à¦®à¦¡à¦¿à¦‰à¦² (Modules)
                </h2>
                <button
                  type="button"
                  onClick={openAddModule}
                  className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1 font-bangla"
                >
                  <Plus size={14} /> à¦¨à¦¤à§à¦¨ à¦®à¦¡à¦¿à¦‰à¦²
                </button>
              </div>

              {/* Track Filter */}
              <div className="flex gap-1.5">
                {[
                  { id: 'all', label: 'à¦¸à¦¬' },
                  { id: 'bn', label: 'à¦¬à¦¾à¦‚à¦²à¦¾' },
                  { id: 'en', label: 'English' },
                ].map(f => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setLangFilter(f.id as 'all' | 'bn' | 'en')}
                    className={clsx(
                      'px-3 py-1 rounded-lg text-xs font-semibold font-bangla',
                      langFilter === f.id ? 'bg-sky-500 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                    )}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="space-y-2 max-h-[540px] overflow-y-auto pr-1">
                {filteredModules.map(mod => {
                  const isSel = selectedModule?.id === mod.id;
                  return (
                    <div
                      key={mod.id}
                      onClick={() => {
                        setSelectedModuleId(mod.id);
                        setSelectedLessonId(mod.lessons[0]?.id ?? null);
                      }}
                      className={clsx(
                        'p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2',
                        isSel
                          ? 'bg-indigo-50 dark:bg-indigo-900/30 border-indigo-400'
                          : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-indigo-300'
                      )}
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-white dark:bg-gray-700 font-bold">
                            {mod.language === 'en' ? 'EN' : 'BN'}
                          </span>
                          <span className="font-bold text-sm text-gray-900 dark:text-white truncate font-bangla">
                            {mod.titleBn ?? mod.title}
                          </span>
                        </div>
                        <div className="text-[11px] text-gray-400 mt-0.5 font-bangla">
                          {mod.lessons.length} à¦²à§‡à¦¸à¦¨ Â· Order {mod.order} {!mod.isPublished && 'Â· Draft'}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                        <button
                          type="button"
                          onClick={() => openEditModule(mod)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-gray-700"
                          title="à¦à¦¡à¦¿à¦Ÿ"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteModule(mod)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-white dark:hover:bg-gray-700"
                          title="à¦¡à¦¿à¦²à¦¿à¦Ÿ"
                        >
                          <Trash2 size={14} />
                        </button>
                        <ChevronRight size={14} className="text-gray-400" />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* 2. LESSONS COLUMN */}
            <div className="lg:col-span-4 stat-card space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-gray-900 dark:text-white font-bangla text-base truncate">
                  à§¨. à¦²à§‡à¦¸à¦¨ (Lessons)
                </h2>
                <button
                  type="button"
                  disabled={!selectedModule}
                  onClick={openAddLesson}
                  className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1 font-bangla disabled:opacity-50"
                >
                  <Plus size={14} /> à¦¨à¦¤à§à¦¨ à¦²à§‡à¦¸à¦¨
                </button>
              </div>

              {selectedModule ? (
                <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                  {selectedModule.lessons.length === 0 ? (
                    <div className="text-xs text-gray-400 py-8 text-center font-bangla">
                      à¦à¦‡ à¦®à¦¡à¦¿à¦‰à¦²à§‡ à¦à¦–à¦¨à§‹ à¦•à§‹à¦¨à§‹ à¦²à§‡à¦¸à¦¨ à¦¨à§‡à¦‡à¥¤
                    </div>
                  ) : (
                    selectedModule.lessons.map(les => {
                      const isSel = selectedLesson?.id === les.id;
                      return (
                        <div
                          key={les.id}
                          onClick={() => setSelectedLessonId(les.id)}
                          className={clsx(
                            'p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between gap-2',
                            isSel
                              ? 'bg-sky-50 dark:bg-sky-900/30 border-sky-400'
                              : 'bg-gray-50 dark:bg-gray-800/50 border-gray-200 dark:border-gray-700 hover:border-sky-300'
                          )}
                        >
                          <div className="min-w-0">
                            <div className="font-bold text-sm text-gray-900 dark:text-white truncate font-bangla">
                              {les.titleBn ?? les.title}
                            </div>
                            <div className="text-[11px] text-gray-400 mt-0.5 font-mono">
                              {les.typingMode} Â· +{les.xpReward} XP Â· #{les.order}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0" onClick={e => e.stopPropagation()}>
                            <button
                              type="button"
                              onClick={() => openEditLesson(les)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-sky-600 hover:bg-white dark:hover:bg-gray-700"
                              title="à¦à¦¡à¦¿à¦Ÿ"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={() => deleteLesson(les)}
                              className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-white dark:hover:bg-gray-700"
                              title="à¦¡à¦¿à¦²à¦¿à¦Ÿ"
                            >
                              <Trash2 size={14} />
                            </button>
                            <ChevronRight size={14} className="text-gray-400" />
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                <div className="text-xs text-gray-400 py-8 text-center font-bangla">à¦à¦•à¦Ÿà¦¿ à¦®à¦¡à¦¿à¦‰à¦² à¦¸à¦¿à¦²à§‡à¦•à§à¦Ÿ à¦•à¦°à§à¦¨</div>
              )}
            </div>

            {/* 3. SUB-MODULES COLUMN */}
            <div className="lg:col-span-4 stat-card space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-bold text-gray-900 dark:text-white font-bangla text-base truncate">
                  à§©. à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² (Sub-modules)
                </h2>
                <button
                  type="button"
                  disabled={!selectedLesson}
                  onClick={openAddSubModule}
                  className="btn-primary py-1.5 px-3 text-xs flex items-center gap-1 font-bangla disabled:opacity-50"
                >
                  <Plus size={14} /> à¦¨à¦¤à§à¦¨ à¦§à¦¾à¦ª
                </button>
              </div>

              {selectedLesson ? (
                <div className="space-y-2 max-h-[580px] overflow-y-auto pr-1">
                  {subModules.map((sub, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-gray-50 dark:bg-gray-800/50 border border-gray-200 dark:border-gray-700 flex items-start justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="font-semibold text-xs text-indigo-600 dark:text-indigo-400 font-bangla">
                          {sub.label}
                        </div>
                        <div className="text-sm text-gray-800 dark:text-gray-200 font-bangla mt-1 break-words line-clamp-2">
                          {sub.text}
                        </div>
                      </div>

                      <div className="flex items-center gap-1 flex-shrink-0">
                        <button
                          type="button"
                          onClick={() => openEditSubModule(idx)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-indigo-600 hover:bg-white dark:hover:bg-gray-700"
                          title="à¦à¦¡à¦¿à¦Ÿ"
                        >
                          <Edit3 size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteSubModule(idx)}
                          className="p-1.5 rounded-lg text-gray-500 hover:text-red-600 hover:bg-white dark:hover:bg-gray-700"
                          title="à¦¡à¦¿à¦²à¦¿à¦Ÿ"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-xs text-gray-400 py-8 text-center font-bangla">à¦à¦•à¦Ÿà¦¿ à¦²à§‡à¦¸à¦¨ à¦¸à¦¿à¦²à§‡à¦•à§à¦Ÿ à¦•à¦°à§à¦¨</div>
              )}
            </div>
          </div>
        )}

        {/* â”€â”€â”€ MODULE MODAL â”€â”€â”€ */}
        {modModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <form onSubmit={saveModule} className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg font-bangla">
                  {editingModule ? 'à¦®à¦¡à¦¿à¦‰à¦² à¦à¦¡à¦¿à¦Ÿ à¦•à¦°à§à¦¨' : 'à¦¨à¦¤à§à¦¨ à¦®à¦¡à¦¿à¦‰à¦² à¦¯à§‹à¦— à¦•à¦°à§à¦¨'}
                </h3>
                <button type="button" onClick={() => setModModalOpen(false)}><X size={18} /></button>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium block mb-1">Language</label>
                  <select value={modLang} onChange={e => setModLang(e.target.value as 'bn' | 'en')} className="input-field text-sm">
                    <option value="bn">à¦¬à¦¾à¦‚à¦²à¦¾ (BN)</option>
                    <option value="en">English (EN)</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Order</label>
                  <input type="number" value={modOrder} onChange={e => setModOrder(Number(e.target.value))} className="input-field text-sm" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Title (English)</label>
                <input value={modTitle} onChange={e => setModTitle(e.target.value)} className="input-field text-sm" required />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1 font-bangla">Title (à¦¬à¦¾à¦‚à¦²à¦¾)</label>
                <input value={modTitleBn} onChange={e => setModTitleBn(e.target.value)} className="input-field text-sm font-bangla" />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Description</label>
                <input value={modDesc} onChange={e => setModDesc(e.target.value)} className="input-field text-sm font-bangla" />
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={modPublished} onChange={e => setModPublished(e.target.checked)} />
                <span>Published (à¦¶à¦¿à¦•à§à¦·à¦¾à¦°à§à¦¥à§€à¦°à¦¾ à¦¦à§‡à¦–à¦¤à§‡ à¦ªà¦¾à¦¬à§‡)</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModModalOpen(false)} className="btn-secondary text-xs py-2 px-4">à¦¬à¦¾à¦¤à¦¿à¦²</button>
                <button type="submit" className="btn-primary text-xs py-2 px-5 flex items-center gap-1"><Check size={14} /> à¦¸à§‡à¦­ à¦•à¦°à§à¦¨</button>
              </div>
            </form>
          </div>
        )}

        {/* â”€â”€â”€ LESSON MODAL â”€â”€â”€ */}
        {lessonModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <form onSubmit={saveLesson} className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-lg space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg font-bangla">
                  {editingLesson ? 'à¦²à§‡à¦¸à¦¨ à¦à¦¡à¦¿à¦Ÿ à¦•à¦°à§à¦¨' : 'à¦¨à¦¤à§à¦¨ à¦²à§‡à¦¸à¦¨ à¦¯à§‹à¦— à¦•à¦°à§à¦¨'}
                </h3>
                <button type="button" onClick={() => setLessonModalOpen(false)}><X size={18} /></button>
              </div>
              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="text-xs font-medium block mb-1">Mode</label>
                  <select value={lesMode} onChange={e => setLesMode(e.target.value as 'BIJOY' | 'AVRO' | 'ENGLISH')} className="input-field text-sm">
                    <option value="BIJOY">BIJOY</option>
                    <option value="AVRO">AVRO</option>
                    <option value="ENGLISH">ENGLISH</option>
                  </select>
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">XP Reward</label>
                  <input type="number" value={lesXp} onChange={e => setLesXp(Number(e.target.value))} className="input-field text-sm" />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1">Order</label>
                  <input type="number" value={lesOrder} onChange={e => setLesOrder(Number(e.target.value))} className="input-field text-sm" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-xs font-medium block mb-1">Title (English)</label>
                  <input value={lesTitle} onChange={e => setLesTitle(e.target.value)} className="input-field text-sm" required />
                </div>
                <div>
                  <label className="text-xs font-medium block mb-1 font-bangla">Title (à¦¬à¦¾à¦‚à¦²à¦¾)</label>
                  <input value={lesTitleBn} onChange={e => setLesTitleBn(e.target.value)} className="input-field text-sm font-bangla" />
                </div>
              </div>
              <div>
                <label className="text-xs font-medium block mb-1">Practice Text (Content) *</label>
                <textarea value={lesContent} onChange={e => setLesContent(e.target.value)} rows={3} className="input-field text-sm font-bangla" required />
              </div>
              <label className="flex items-center gap-2 text-xs">
                <input type="checkbox" checked={lesPublished} onChange={e => setLesPublished(e.target.checked)} />
                <span>Published</span>
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setLessonModalOpen(false)} className="btn-secondary text-xs py-2 px-4">à¦¬à¦¾à¦¤à¦¿à¦²</button>
                <button type="submit" className="btn-primary text-xs py-2 px-5 flex items-center gap-1"><Check size={14} /> à¦¸à§‡à¦­ à¦•à¦°à§à¦¨</button>
              </div>
            </form>
          </div>
        )}

        {/* â”€â”€â”€ SUB-MODULE MODAL â”€â”€â”€ */}
        {subModalOpen && (
          <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
            <form onSubmit={saveSubModule} className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md space-y-4 shadow-2xl">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-lg font-bangla">
                  {editingSubIdx !== null ? 'à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² à¦à¦¡à¦¿à¦Ÿ à¦•à¦°à§à¦¨' : 'à¦¨à¦¤à§à¦¨ à¦¸à¦¾à¦¬-à¦®à¦¡à¦¿à¦‰à¦² à¦¯à§‹à¦— à¦•à¦°à§à¦¨'}
                </h3>
                <button type="button" onClick={() => setSubModalOpen(false)}><X size={18} /></button>
              </div>
              <div>
                <label className="text-xs font-medium block mb-1 font-bangla">à¦§à¦¾à¦ªà§‡à¦° à¦¨à¦¾à¦® (Label) *</label>
                <input value={subLabel} onChange={e => setSubLabel(e.target.value)} className="input-field text-sm font-bangla" required />
              </div>
              <div>
                <label className="text-xs font-medium block mb-1 font-bangla">à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦•à§à¦¸à¦Ÿ (Practice Text) *</label>
                <textarea value={subText} onChange={e => setSubText(e.target.value)} rows={3} className="input-field text-sm font-bangla" required />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setSubModalOpen(false)} className="btn-secondary text-xs py-2 px-4">à¦¬à¦¾à¦¤à¦¿à¦²</button>
                <button type="submit" className="btn-primary text-xs py-2 px-5 flex items-center gap-1"><Check size={14} /> à¦¸à§‡à¦­ à¦•à¦°à§à¦¨</button>
              </div>
            </form>
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}

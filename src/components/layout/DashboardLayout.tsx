'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Keyboard, Home, BookOpen, Zap, Trophy, Users, Settings,
  BarChart3, Award, LogOut, Menu, X, Bell, Moon, Sun,
  GraduationCap, FileText, ChevronDown, User, TrendingUp, Shield, MessageSquare
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import SupportBox from '@/components/support/SupportBox';

interface NavItem {
  href: string;
  label: string;
  labelBn: string;
  icon: React.ReactNode;
  roles?: string[];
  children?: NavItem[];
}

const NAV_ITEMS: NavItem[] = [
  { href: '/dashboard/student', label: 'Dashboard', labelBn: 'ড্যাশবোর্ড', icon: <Home size={18} /> },
  { href: '/progress', label: 'My Progress', labelBn: 'আমার অগ্রগতি', icon: <TrendingUp size={18} /> },
  { href: '/courses', label: 'Lessons', labelBn: 'লেসনসমূহ', icon: <BookOpen size={18} /> },
  { href: '/practice', label: 'Practice', labelBn: 'অনুশীলন', icon: <Keyboard size={18} /> },
  { href: '/guide', label: 'Guide', labelBn: 'নির্দেশিকা', icon: <BookOpen size={18} /> },
  { href: '/test', label: 'Typing Test', labelBn: 'টাইপিং টেস্ট', icon: <Zap size={18} /> },
  { href: '/leaderboard', label: 'Leaderboard', labelBn: 'লিডারবোর্ড', icon: <BarChart3 size={18} /> },
  { href: '/certificates', label: 'Certificates', labelBn: 'সার্টিফিকেট', icon: <FileText size={18} /> },
  { href: '/profile', label: 'Profile', labelBn: 'প্রোফাইল', icon: <User size={18} /> },
];

const TEACHER_NAV: NavItem[] = [
  { href: '/dashboard/teacher', label: 'Dashboard', labelBn: 'ড্যাশবোর্ড', icon: <Home size={18} /> },
  { href: '/dashboard/teacher/classes', label: 'My Classes', labelBn: 'আমার ক্লাস', icon: <Users size={18} /> },
  { href: '/dashboard/teacher/assignments', label: 'Assignments', labelBn: 'অ্যাসাইনমেন্ট', icon: <FileText size={18} /> },
  { href: '/dashboard/teacher/students', label: 'Students', labelBn: 'শিক্ষার্থীরা', icon: <GraduationCap size={18} /> },
  { href: '/dashboard/teacher/reports', label: 'Reports', labelBn: 'রিপোর্ট', icon: <BarChart3 size={18} /> },
];

function Sidebar({ collapsed, onToggle }: { collapsed: boolean; onToggle: () => void }) {
  const { user, logout } = useAuthStore();
  const { track, setTrack } = useTrackStore();
  const pathname = usePathname();
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem('bt_theme');
      const isDark = saved === 'dark' || document.documentElement.classList.contains('dark');
      setDarkMode(isDark);
      document.documentElement.classList.toggle('dark', isDark);
    } catch {
      // ignore
    }
  }, []);

  const toggleDarkMode = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.documentElement.classList.toggle('dark', next);
    try {
      localStorage.setItem('bt_theme', next ? 'dark' : 'light');
    } catch {
      // ignore
    }
  };

  const navItems =
    user?.role === 'SUPER_ADMIN'
      ? [{ href: '/dashboard/admin', label: 'Admin Panel', labelBn: 'অ্যাডমিন প্যানেল', icon: <Shield size={18} /> }]
      : user?.role === 'TEACHER'
        ? TEACHER_NAV
        : NAV_ITEMS;

  const handleLogout = () => {
    logout();
    router.push('/');
  };

  return (
    <aside className={clsx(
      'flex flex-col h-full bg-white dark:bg-gray-900 border-r border-gray-100 dark:border-gray-800 transition-all duration-300',
      collapsed ? 'w-16' : 'w-64'
    )}>
      {/* Logo */}
      <div className={clsx('flex items-center gap-3 p-4 border-b border-gray-100 dark:border-gray-800', collapsed && 'justify-center')}>
        <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Keyboard size={18} className="text-white" />
        </div>
        {!collapsed && (
          <span className="font-bold text-gray-900 dark:text-white text-xs leading-tight">
            Typing Bangla and English
          </span>
        )}
        <button onClick={onToggle} className="ml-auto p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 md:block hidden">
          {collapsed ? <ChevronDown size={16} className="rotate-[-90deg]" /> : <ChevronDown size={16} className="rotate-90" />}
        </button>
      </div>

      {/* Track Switcher: বাংলা | English (Hidden for Super Admin) */}
      {!collapsed && user?.role !== 'SUPER_ADMIN' && (
        <div className="px-3 pt-3">
          <div className="grid grid-cols-2 gap-1 bg-gray-100 dark:bg-gray-800 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => setTrack('BN')}
              className={clsx(
                'py-1.5 rounded-lg text-xs font-bold font-bangla transition-colors',
                track === 'BN' ? 'bg-indigo-600 text-white shadow-sm' : 'text-gray-600 dark:text-gray-400'
              )}
            >
              🇧🇩 বাংলা
            </button>
            <button
              type="button"
              onClick={() => setTrack('EN')}
              className={clsx(
                'py-1.5 rounded-lg text-xs font-bold transition-colors',
                track === 'EN' ? 'bg-emerald-600 text-white shadow-sm' : 'text-gray-600 dark:text-gray-400'
              )}
            >
              🇬🇧 English
            </button>
          </div>
        </div>
      )}

      {/* Nav items */}
      <nav className="flex-1 py-4 px-2 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link key={item.href} href={item.href}
              className={clsx(
                'nav-link',
                isActive && 'nav-link-active',
                collapsed && 'justify-center px-2'
              )}
              title={collapsed ? (track === 'EN' ? item.label : item.labelBn) : undefined}
            >
              {item.icon}
              {!collapsed && <span className="font-bangla">{track === 'EN' ? item.label : item.labelBn}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-2 border-t border-gray-100 dark:border-gray-800 space-y-1">
        {/* Dark mode toggle */}
        <button
          type="button"
          onClick={toggleDarkMode}
          className={clsx('nav-link w-full', collapsed && 'justify-center px-2')}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          {!collapsed && (
            <span className="font-bangla">
              {track === 'EN' ? (darkMode ? 'Light Mode' : 'Dark Mode') : (darkMode ? 'লাইট মোড' : 'ডার্ক মোড')}
            </span>
          )}
        </button>

        {/* Contact Admin / Support Box Button (User mode) */}
        {user?.role !== 'SUPER_ADMIN' && (
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event('bt-open-support-box'))}
            className={clsx('nav-link w-full text-indigo-600 dark:text-indigo-400', collapsed && 'justify-center px-2')}
          >
            <MessageSquare size={18} />
            {!collapsed && <span className="font-bangla">{track === 'EN' ? 'Contact Admin' : 'অ্যাডমিন সাপোর্ট'}</span>}
          </button>
        )}

        {/* User profile */}
        {!collapsed && user && (
          <div className="flex items-center gap-3 px-4 py-3 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
            <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm flex-shrink-0">
              {user.name?.[0] ?? 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="text-sm font-medium text-gray-900 dark:text-white truncate font-bangla">{user.name}</div>
              <div className="text-xs text-gray-400 truncate font-bangla capitalize">{user.role?.toLowerCase().replace('_', ' ')}</div>
            </div>
          </div>
        )}

        {/* Logout */}
        <button onClick={handleLogout} className={clsx('nav-link w-full text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 hover:text-red-600', collapsed && 'justify-center px-2')}>
          <LogOut size={18} />
          {!collapsed && <span className="font-bangla">{track === 'EN' ? 'Logout' : 'লগআউট'}</span>}
        </button>
      </div>
    </aside>
  );
}

function TopBar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { user, token } = useAuthStore();
  const { track } = useTrackStore();
  const router = useRouter();
  const isEn = track === 'EN';
  const [liveXp, setLiveXp] = useState<number>(user?.xpPoints ?? 0);
  const [liveUsername, setLiveUsername] = useState<string>('');
  const [liveFullName, setLiveFullName] = useState<string>(user?.name ?? '');
  const [liveAvatar, setLiveAvatar] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editUsername, setEditUsername] = useState('');
  const [editFullName, setEditFullName] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchProfile = () => {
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
          if (typeof json.data.xpPoints === 'number') setLiveXp(json.data.xpPoints);
          if (json.data.username) {
            setLiveUsername(json.data.username);
            setEditUsername(json.data.username);
          }
          if (json.data.name) {
            setLiveFullName(json.data.name);
            setEditFullName(json.data.name);
          }
          setLiveAvatar(json.data.avatar ?? null);
        }
      })
      .catch(() => {});
  };

  useEffect(() => {
    fetchProfile();
    const openModal = () => setModalOpen(true);
    window.addEventListener('bt-xp-updated', fetchProfile);
    window.addEventListener('bt-open-profile-modal', openModal);
    return () => {
      window.removeEventListener('bt-xp-updated', fetchProfile);
      window.removeEventListener('bt-open-profile-modal', openModal);
    };
  }, [token]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = editUsername.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,24}$/.test(clean)) {
      toast.error(isEn ? 'Username must be 3–24 chars (a-z, 0-9, _)' : 'ইউজারনেম ৩–২৪ অক্ষরের হতে হবে (a-z, 0-9, _)');
      return;
    }
    setSaving(true);
    try {
      let deviceId = '';
      try {
        deviceId = localStorage.getItem('bt_device_id') ?? '';
      } catch {
        deviceId = '';
      }
      const res = await fetch('/api/user/username', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
          ...(deviceId ? { 'x-device-id': deviceId } : {}),
        },
        body: JSON.stringify({
          username: clean,
          name: editFullName.trim() || clean,
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || (isEn ? 'Update failed' : 'আপডেট ব্যর্থ হয়েছে'));
        return;
      }
      try {
        localStorage.setItem('bt_username', json.data.username);
      } catch {
        // ignore
      }
      setModalOpen(false);
      window.dispatchEvent(new Event('bt-xp-updated'));
      toast.success(isEn ? 'Username & full name updated!' : 'ইউজারনেম ও পূর্ণ নাম আপডেট হয়েছে!');
    } catch {
      toast.error(isEn ? 'Server error occurred' : 'সার্ভারে সমস্যা হয়েছে');
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <header className="h-16 bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 flex items-center justify-between px-4 md:px-6">
        <button onClick={onMenuToggle} className="md:hidden p-2 rounded-lg text-gray-500 hover:bg-gray-100">
          <Menu size={20} />
        </button>

        <div className="flex items-center gap-3 ml-auto">
          {user?.role !== 'SUPER_ADMIN' && (
            <>
              <Link
                href="/progress"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-sky-50 dark:bg-sky-900/30 text-sky-700 dark:text-sky-300 hover:bg-sky-100 text-xs font-semibold font-bangla transition-colors"
              >
                <TrendingUp size={14} />
                {isEn ? 'My Progress' : 'আমার অগ্রগতি'}
              </Link>

              {/* Clickable User Profile -> opens /profile */}
              <button
                type="button"
                onClick={() => router.push('/profile')}
                title={isEn ? 'View your profile, stats & upload photo' : 'প্রোফাইল তথ্য, পরিসংখ্যান ও ছবি দেখুন'}
                className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-full overflow-hidden flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                  {liveAvatar ? (
                    <img src={liveAvatar} alt={liveFullName || 'Profile'} className="w-full h-full object-cover" />
                  ) : (
                    (liveFullName?.[0] ?? liveUsername?.[0])?.toUpperCase() ?? <User size={16} />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {(liveFullName || liveUsername) && (
                    <div className="hidden md:block text-left">
                      <div className="text-xs font-semibold text-gray-900 dark:text-white font-bangla leading-tight">
                        {liveFullName || liveUsername}
                      </div>
                      {liveUsername && (
                        <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono leading-tight">
                          @{liveUsername} · {isEn ? 'Profile' : 'প্রোফাইল'}
                        </div>
                      )}
                    </div>
                  )}
                  <div className="xp-badge text-xs">⚡ {liveXp} XP</div>
                </div>
              </button>
            </>
          )}
        </div>
      </header>

      {/* Edit Username & Full Name Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md border border-gray-100 dark:border-gray-700 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white font-bangla">
                {isEn ? 'Edit Profile & Certificate Name' : 'প্রোফাইল ও সার্টিফিকেটের নাম এডিট করুন'}
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 font-bangla">
                  {isEn ? 'Unique Username' : 'ইউনিক ইউজারনেম'}
                </label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 font-mono text-sm">@</span>
                  <input
                    value={editUsername}
                    onChange={e => setEditUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, ''))}
                    className="input-field pl-8 font-mono"
                    minLength={3}
                    maxLength={24}
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 font-bangla">
                  {isEn ? 'Full Name for Certificate' : 'সার্টিফিকেটের জন্য পূর্ণ নাম (Full Name in English)'}
                </label>
                <input
                  value={editFullName}
                  onChange={e => setEditFullName(e.target.value)}
                  placeholder="e.g. Md. Rahmatulla"
                  className="input-field"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button type="button" onClick={() => setModalOpen(false)} className="btn-secondary text-sm py-2 px-4 font-bangla">
                  {isEn ? 'Cancel' : 'বাতিল'}
                </button>
                <button type="submit" disabled={saving} className="btn-primary text-sm py-2 px-5 font-bangla">
                  {saving ? (isEn ? 'Saving...' : 'সেভ হচ্ছে...') : (isEn ? 'Save' : 'সেভ করুন')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  return (
    <div className="flex h-screen overflow-hidden bg-gray-50 dark:bg-gray-950">
      {/* Mobile sidebar overlay */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-40 md:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setMobileSidebarOpen(false)} />
          <div className="relative z-50 h-full w-64">
            <Sidebar collapsed={false} onToggle={() => setMobileSidebarOpen(false)} />
          </div>
        </div>
      )}

      {/* Desktop sidebar */}
      <div className="hidden md:flex flex-col flex-shrink-0">
        <Sidebar collapsed={sidebarCollapsed} onToggle={() => setSidebarCollapsed(c => !c)} />
      </div>

      {/* Main content */}
      <div className="flex flex-col flex-1 overflow-hidden">
        <TopBar onMenuToggle={() => setMobileSidebarOpen(true)} />
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
        <SupportBox />
      </div>
    </div>
  );
}

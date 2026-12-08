'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  Keyboard, Home, BookOpen, Zap, Trophy, Users, Settings,
  BarChart3, Award, LogOut, Menu, X, Bell, Moon, Sun,
  GraduationCap, FileText, ChevronDown, User
} from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { clsx } from 'clsx';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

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
  { href: '/courses', label: 'Lessons', labelBn: 'লেসনসমূহ', icon: <BookOpen size={18} /> },
  { href: '/practice', label: 'Practice', labelBn: 'অনুশীলন', icon: <Keyboard size={18} /> },
  { href: '/guide', label: 'Guide', labelBn: 'নির্দেশিকা', icon: <BookOpen size={18} /> },
  { href: '/test', label: 'Typing Test', labelBn: 'টাইপিং টেস্ট', icon: <Zap size={18} /> },
  { href: '/leaderboard', label: 'Leaderboard', labelBn: 'লিডারবোর্ড', icon: <BarChart3 size={18} /> },
  { href: '/certificates', label: 'Certificates', labelBn: 'সার্টিফিকেট', icon: <FileText size={18} /> },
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
  const pathname = usePathname();
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);

  const navItems = user?.role === 'TEACHER' ? TEACHER_NAV : NAV_ITEMS;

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
        {!collapsed && <span className="font-bold text-gray-900 dark:text-white font-bangla text-sm">বাংলা টাইপিং</span>}
        <button onClick={onToggle} className="ml-auto p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 md:block hidden">
          {collapsed ? <ChevronDown size={16} className="rotate-[-90deg]" /> : <ChevronDown size={16} className="rotate-90" />}
        </button>
      </div>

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
              title={collapsed ? item.labelBn : undefined}
            >
              {item.icon}
              {!collapsed && <span className="font-bangla">{item.labelBn}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Bottom section */}
      <div className="p-2 border-t border-gray-100 dark:border-gray-800 space-y-1">
        {/* Dark mode toggle */}
        <button
          onClick={() => setDarkMode(!darkMode)}
          className={clsx('nav-link w-full', collapsed && 'justify-center px-2')}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
          {!collapsed && <span className="font-bangla">{darkMode ? 'লাইট মোড' : 'ডার্ক মোড'}</span>}
        </button>

        {/* Profile Edit Button */}
        <button
          type="button"
          onClick={() => window.dispatchEvent(new Event('bt-open-profile-modal'))}
          className={clsx('nav-link w-full', collapsed && 'justify-center px-2')}
        >
          <Settings size={18} />
          {!collapsed && <span className="font-bangla">প্রোফাইল ও নাম</span>}
        </button>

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
          {!collapsed && <span className="font-bangla">লগআউট</span>}
        </button>
      </div>
    </aside>
  );
}

function TopBar({ onMenuToggle }: { onMenuToggle: () => void }) {
  const { user, token } = useAuthStore();
  const [liveXp, setLiveXp] = useState<number>(user?.xpPoints ?? 0);
  const [liveUsername, setLiveUsername] = useState<string>('');
  const [liveFullName, setLiveFullName] = useState<string>(user?.name ?? '');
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
      toast.error('ইউজারনেম ৩–২৪ অক্ষরের হতে হবে (a-z, 0-9, _)');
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
        toast.error(json.error || 'আপডেট ব্যর্থ হয়েছে');
        return;
      }
      try {
        localStorage.setItem('bt_username', json.data.username);
      } catch {
        // ignore
      }
      setModalOpen(false);
      window.dispatchEvent(new Event('bt-xp-updated'));
      toast.success('ইউজারনেম ও পূর্ণ নাম আপডেট হয়েছে!');
    } catch {
      toast.error('সার্ভারে সমস্যা হয়েছে');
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
          {/* Notifications */}
          <button className="relative p-2 rounded-xl text-gray-500 hover:bg-gray-100 dark:hover:bg-gray-800">
            <Bell size={18} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
          </button>

          {/* Clickable User menu to edit Username & Full Name */}
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            title="ইউজারনেম ও সার্টিফিকেটের পূর্ণ নাম পরিবর্তন করুন"
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          >
            <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
              {(liveFullName?.[0] ?? liveUsername?.[0])?.toUpperCase() ?? <User size={16} />}
            </div>
            <div className="flex items-center gap-2">
              {(liveFullName || liveUsername) && (
                <div className="hidden md:block text-left">
                  <div className="text-xs font-semibold text-gray-900 dark:text-white font-bangla leading-tight">
                    {liveFullName || liveUsername}
                  </div>
                  {liveUsername && (
                    <div className="text-[11px] text-indigo-600 dark:text-indigo-400 font-mono leading-tight">
                      @{liveUsername} · এডিট
                    </div>
                  )}
                </div>
              )}
              <div className="xp-badge text-xs">⚡ {liveXp} XP</div>
            </div>
          </button>
        </div>
      </header>

      {/* Edit Username & Full Name Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 w-full max-w-md border border-gray-100 dark:border-gray-700 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white font-bangla">
                প্রোফাইল ও সার্টিফিকেটের নাম এডিট করুন
              </h3>
              <button type="button" onClick={() => setModalOpen(false)} className="p-1 text-gray-400 hover:text-gray-600">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1 font-bangla">
                  ইউনিক ইউজারনেম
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
                  সার্টিফিকেটের জন্য পূর্ণ নাম (Full Name in English)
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
                  বাতিল
                </button>
                <button type="submit" disabled={saving} className="btn-primary text-sm py-2 px-5 font-bangla">
                  {saving ? 'সেভ হচ্ছে...' : 'সেভ করুন'}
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
      </div>
    </div>
  );
}

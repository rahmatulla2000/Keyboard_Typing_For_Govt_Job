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

        {/* Settings */}
        <Link href="/settings" className={clsx('nav-link', collapsed && 'justify-center px-2')}>
          <Settings size={18} />
          {!collapsed && <span className="font-bangla">সেটিংস</span>}
        </Link>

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

  useEffect(() => {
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
            if (json.data.username) setLiveUsername(json.data.username);
          }
        })
        .catch(() => {});
    };

    fetchProfile();
    window.addEventListener('bt-xp-updated', fetchProfile);
    return () => window.removeEventListener('bt-xp-updated', fetchProfile);
  }, [token]);

  return (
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

        {/* User menu */}
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
            {(user?.name?.[0] ?? liveUsername?.[0])?.toUpperCase() ?? <User size={16} />}
          </div>
          <div className="flex items-center gap-2">
            {(user?.name || liveUsername) && (
              <div className="hidden md:block text-sm font-medium text-gray-900 dark:text-white font-bangla">
                {liveUsername ? `@${liveUsername}` : user?.name}
              </div>
            )}
            <div className="xp-badge text-xs">⚡ {liveXp} XP</div>
          </div>
        </div>
      </div>
    </header>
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

'use client';
import { useEffect, useRef, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import UsernameGate from '@/components/auth/UsernameGate';
import { useAuthStore } from '@/store/auth-store';
import { useTrackStore } from '@/store/track-store';
import { formatTime } from '@/lib/typing/typing-utils';
import {
  Camera, Edit3, Globe, Award, Zap, Target, Flame, Clock,
  CheckCircle, Trash2, RefreshCw, History, User as UserIcon
} from 'lucide-react';
import toast from 'react-hot-toast';
import { clsx } from 'clsx';

interface ProfileUser {
  id: string;
  name: string;
  username: string | null;
  avatar: string | null;
  bio: string | null;
  country: string | null;
  countryCode: string | null;
  xpPoints: number;
  level: number;
  streak: number;
  createdAt: string;
}

interface ProfileStats {
  totalSessions: number;
  testCount: number;
  avgWpm: number;
  bestWpm: number;
  avgAccuracy: number;
  bestAccuracy: number;
  totalTime: number;
  lessonsCompleted: number;
  certificatesCount: number;
}

interface RecentSession {
  id: string;
  mode: string;
  isTest: boolean;
  wpm: number;
  accuracy: number;
  duration: number;
  timeSpent: number;
  createdAt: string;
}

function countryFlag(code?: string | null): string {
  if (!code || code.length !== 2) return 'ðŸŒ';
  const upper = code.toUpperCase();
  return String.fromCodePoint(...[...upper].map(c => 127397 + c.charCodeAt(0)));
}

function resizeImageToDataUrl(file: File, maxSize = 256): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image'));
      img.onload = () => {
        const scale = Math.min(1, maxSize / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return reject(new Error('Canvas unavailable'));
        ctx.drawImage(img, 0, 0, w, h);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export default function ProfilePage() {
  const { token } = useAuthStore();
  const { track } = useTrackStore();
  const isEn = track === 'EN';

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<ProfileUser | null>(null);
  const [stats, setStats] = useState<ProfileStats | null>(null);
  const [sessions, setSessions] = useState<RecentSession[]>([]);

  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState('');
  const [editUsername, setEditUsername] = useState('');
  const [editBio, setEditBio] = useState('');
  const [saving, setSaving] = useState(false);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const getHeaders = () => {
    let deviceId = '';
    try {
      deviceId = localStorage.getItem('bt_device_id') ?? '';
    } catch {
      deviceId = '';
    }
    return {
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...(deviceId ? { 'x-device-id': deviceId } : {}),
    };
  };

  const loadProfile = async (refreshGeo = false) => {
    setLoading(true);
    try {
      const url = refreshGeo ? '/api/user/profile?refreshGeo=1' : '/api/user/profile';
      const res = await fetch(url, { headers: getHeaders() });
      const json = await res.json();
      if (json.success && json.data) {
        setUser(json.data.user);
        setStats(json.data.stats);
        setSessions(json.data.recentSessions ?? []);
        setEditName(json.data.user.name ?? '');
        setEditUsername(json.data.user.username ?? '');
        setEditBio(json.data.user.bio ?? '');
      }
    } catch {
      toast.error(isEn ? 'Failed to load profile' : 'à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦²à§‹à¦¡ à¦•à¦°à¦¤à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProfile(false);
  }, [token]);

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      toast.error(isEn ? 'Please select an image file' : 'à¦…à¦¨à§à¦—à§à¦°à¦¹ à¦•à¦°à§‡ à¦à¦•à¦Ÿà¦¿ à¦›à¦¬à¦¿ à¦¸à¦¿à¦²à§‡à¦•à§à¦Ÿ à¦•à¦°à§à¦¨');
      return;
    }
    setUploadingAvatar(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file, 256);
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ avatar: dataUrl }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || (isEn ? 'Failed to upload picture' : 'à¦›à¦¬à¦¿ à¦†à¦ªà¦²à§‹à¦¡ à¦¬à§à¦¯à¦°à§à¦¥ à¦¹à¦¯à¦¼à§‡à¦›à§‡'));
        return;
      }
      setUser(prev => (prev ? { ...prev, avatar: json.data.avatar } : prev));
      window.dispatchEvent(new Event('bt-xp-updated'));
      toast.success(isEn ? 'Profile picture updated!' : 'à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦›à¦¬à¦¿ à¦†à¦ªà¦¡à§‡à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
    } catch {
      toast.error(isEn ? 'Failed to process image' : 'à¦›à¦¬à¦¿ à¦ªà§à¦°à¦¸à§‡à¦¸ à¦•à¦°à¦¤à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleRemoveAvatar = async () => {
    setUploadingAvatar(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({ avatar: null }),
      });
      const json = await res.json();
      if (json.success) {
        setUser(prev => (prev ? { ...prev, avatar: null } : prev));
        window.dispatchEvent(new Event('bt-xp-updated'));
        toast.success(isEn ? 'Profile picture removed' : 'à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦›à¦¬à¦¿ à¦¸à¦°à¦¾à¦¨à§‹ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
      }
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSaveInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/user/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', ...getHeaders() },
        body: JSON.stringify({
          name: editName.trim(),
          username: editUsername.trim().toLowerCase(),
          bio: editBio.trim(),
        }),
      });
      const json = await res.json();
      if (!json.success) {
        toast.error(json.error || (isEn ? 'Update failed' : 'à¦†à¦ªà¦¡à§‡à¦Ÿ à¦¬à§à¦¯à¦°à§à¦¥ à¦¹à¦¯à¦¼à§‡à¦›à§‡'));
        return;
      }
      setUser(prev => (prev ? { ...prev, ...json.data } : prev));
      setEditing(false);
      window.dispatchEvent(new Event('bt-xp-updated'));
      toast.success(isEn ? 'Profile updated!' : 'à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦¤à¦¥à§à¦¯ à¦†à¦ªà¦¡à§‡à¦Ÿ à¦¹à¦¯à¦¼à§‡à¦›à§‡!');
    } catch {
      toast.error(isEn ? 'Server error' : 'à¦¸à¦¾à¦°à§à¦­à¦¾à¦°à§‡ à¦¸à¦®à¦¸à§à¦¯à¦¾ à¦¹à¦¯à¦¼à§‡à¦›à§‡');
    } finally {
      setSaving(false);
    }
  };

  const xpIntoLevel = (user?.xpPoints ?? 0) % 100;

  return (
    <DashboardLayout>
      <UsernameGate>
        <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-6">
          {loading ? (
            <div className="stat-card text-center py-12 text-gray-500 font-bangla">
              {isEn ? 'Loading profile...' : 'à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦²à§‹à¦¡ à¦¹à¦šà§à¦›à§‡...'}
            </div>
          ) : !user || !stats ? (
            <div className="stat-card text-center py-12 text-gray-500 font-bangla">
              {isEn ? 'Profile not found' : 'à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦ªà¦¾à¦“à¦¯à¦¼à¦¾ à¦¯à¦¾à¦¯à¦¼à¦¨à¦¿'}
            </div>
          ) : (
            <>
              {/* Profile Header Card */}
              <div className="bg-gradient-to-r from-indigo-600 via-sky-600 to-indigo-700 rounded-3xl p-6 sm:p-8 text-white shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-6">
                  <div className="flex items-center gap-5">
                    {/* Avatar + Upload Button */}
                    <div className="relative group">
                      <div className="w-24 h-24 rounded-full bg-white/20 border-4 border-white/50 overflow-hidden flex items-center justify-center shadow-lg">
                        {user.avatar ? (
                          <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                        ) : (
                          <span className="text-3xl font-bold">
                            {(user.name?.[0] ?? user.username?.[0] ?? 'U').toUpperCase()}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        disabled={uploadingAvatar}
                        onClick={() => fileInputRef.current?.click()}
                        title={isEn ? 'Upload Profile Picture' : 'à¦ªà§à¦°à§‹à¦«à¦¾à¦‡à¦² à¦›à¦¬à¦¿ à¦¯à§‹à¦—/à¦ªà¦°à¦¿à¦¬à¦°à§à¦¤à¦¨ à¦•à¦°à§à¦¨'}
                        className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-amber-400 hover:bg-amber-300 text-gray-900 flex items-center justify-center shadow-md transition-transform hover:scale-105"
                      >
                        <Camera size={15} />
                      </button>

                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        onChange={handleAvatarChange}
                        className="hidden"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <h1 className="text-2xl sm:text-3xl font-bold font-bangla">{user.name}</h1>
                        {user.username && (
                          <span className="px-2.5 py-0.5 rounded-full bg-white/15 font-mono text-xs">
                            @{user.username}
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm text-sky-100">
                        <span className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full font-semibold">
                          <span>{countryFlag(user.countryCode)}</span>
                          <span>
                            {user.country
                              ? (isEn ? `Country: ${user.country}` : `à¦¦à§‡à¦¶: ${user.country}`)
                              : (isEn ? 'Detecting country...' : 'à¦¦à§‡à¦¶ à¦¶à¦¨à¦¾à¦•à§à¦¤ à¦¹à¦šà§à¦›à§‡...')}
                          </span>
                          <button
                            type="button"
                            onClick={() => loadProfile(true)}
                            title={isEn ? 'Refresh country from IP' : 'IP à¦¥à§‡à¦•à§‡ à¦¦à§‡à¦¶ à¦†à¦ªà¦¡à§‡à¦Ÿ à¦•à¦°à§à¦¨'}
                            className="ml-1 opacity-75 hover:opacity-100"
                          >
                            <RefreshCw size={12} />
                          </button>
                        </span>

                        <span className="opacity-85">
                          {isEn ? 'Joined' : 'à¦¯à§‹à¦—à¦¦à¦¾à¦¨'}: {new Date(user.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      {user.bio && (
                        <p className="text-xs sm:text-sm text-indigo-100 pt-1 max-w-xl font-bangla">
                          {user.bio}
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      disabled={uploadingAvatar}
                      className="px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-gray-900 font-bold text-xs sm:text-sm flex items-center gap-1.5 shadow font-bangla"
                    >
                      <Camera size={15} />
                      {uploadingAvatar
                        ? (isEn ? 'Uploading...' : 'à¦†à¦ªà¦²à§‹à¦¡ à¦¹à¦šà§à¦›à§‡...')
                        : (isEn ? 'Add / Change Photo' : 'à¦›à¦¬à¦¿ à¦¯à§‹à¦— à¦•à¦°à§à¦¨')}
                    </button>

                    {user.avatar && (
                      <button
                        type="button"
                        onClick={handleRemoveAvatar}
                        disabled={uploadingAvatar}
                        className="px-3 py-2 rounded-xl bg-white/15 hover:bg-red-500/80 text-white text-xs sm:text-sm flex items-center gap-1 font-bangla transition-colors"
                      >
                        <Trash2 size={14} /> {isEn ? 'Remove' : 'à¦®à§à¦›à§à¦¨'}
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => setEditing(e => !e)}
                      className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold text-xs sm:text-sm flex items-center gap-1.5 font-bangla"
                    >
                      <Edit3 size={15} /> {isEn ? 'Edit Profile' : 'à¦¤à¦¥à§à¦¯ à¦à¦¡à¦¿à¦Ÿ'}
                    </button>
                  </div>
                </div>

                {/* Inline Edit Form */}
                {editing && (
                  <form onSubmit={handleSaveInfo} className="mt-6 pt-5 border-t border-white/20 grid sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-xs text-sky-100 mb-1 font-bangla">
                        {isEn ? 'Full Name (for Certificate)' : 'à¦ªà§‚à¦°à§à¦£ à¦¨à¦¾à¦® (à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿà§‡à¦° à¦œà¦¨à§à¦¯)'}
                      </label>
                      <input
                        value={editName}
                        onChange={e => setEditName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl bg-white text-gray-900 text-sm outline-none"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-sky-100 mb-1 font-bangla">
                        {isEn ? 'Username' : 'à¦‡à¦‰à¦œà¦¾à¦°à¦¨à§‡à¦®'}
                      </label>
                      <input
                        value={editUsername}
                        onChange={e => setEditUsername(e.target.value.toLowerCase().replace(/[^a-z0-9]/g, ''))}
                        className="w-full px-3 py-2 rounded-xl bg-white text-gray-900 font-mono text-sm outline-none"
                        minLength={3}
                        maxLength={24}
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs text-sky-100 mb-1 font-bangla">
                        {isEn ? 'Short Bio (Optional)' : 'à¦¸à¦‚à¦•à§à¦·à¦¿à¦ªà§à¦¤ à¦ªà¦°à¦¿à¦šà¦¿à¦¤à¦¿ (à¦à¦šà§à¦›à¦¿à¦•)'}
                      </label>
                      <input
                        value={editBio}
                        onChange={e => setEditBio(e.target.value)}
                        placeholder={isEn ? 'e.g. Govt Job Aspirant' : 'à¦¯à§‡à¦®à¦¨: à¦¸à¦°à¦•à¦¾à¦°à¦¿ à¦šà¦¾à¦•à¦°à¦¿ à¦ªà¦°à§€à¦•à§à¦·à¦¾à¦°à§à¦¥à§€'}
                        className="w-full px-3 py-2 rounded-xl bg-white text-gray-900 text-sm outline-none font-bangla"
                      />
                    </div>
                    <div className="sm:col-span-3 flex justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setEditing(false)}
                        className="px-4 py-2 rounded-xl bg-white/15 hover:bg-white/25 text-white text-xs font-semibold font-bangla"
                      >
                        {isEn ? 'Cancel' : 'à¦¬à¦¾à¦¤à¦¿à¦²'}
                      </button>
                      <button
                        type="submit"
                        disabled={saving}
                        className="px-5 py-2 rounded-xl bg-emerald-400 hover:bg-emerald-300 text-gray-900 text-xs font-bold font-bangla"
                      >
                        {saving ? (isEn ? 'Saving...' : 'à¦¸à§‡à¦­ à¦¹à¦šà§à¦›à§‡...') : (isEn ? 'Save Changes' : 'à¦¸à§‡à¦­ à¦•à¦°à§à¦¨')}
                      </button>
                    </div>
                  </form>
                )}
              </div>

              {/* 6 Necessary Stat Cards (inspired by clean stats grid) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 font-bangla">
                      {isEn ? 'TOTAL SESSIONS' : 'à¦®à§‹à¦Ÿ à¦¸à§‡à¦¶à¦¨'}
                    </div>
                    <div className="text-3xl font-extrabold text-sky-700 dark:text-white mt-1">{stats.totalSessions}</div>
                    <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla">
                      {isEn ? `${stats.testCount} Typing Tests Â· ${stats.lessonsCompleted} Lessons` : `${stats.testCount} à¦Ÿà§‡à¦¸à§à¦Ÿ Â· ${stats.lessonsCompleted} à¦²à§‡à¦¸à¦¨ à¦¸à¦®à§à¦ªà¦¨à§à¦¨`}
                    </div>
                  </div>
                  <CheckCircle size={32} className="text-sky-500 opacity-80" />
                </div>

                <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 font-bangla">
                      {isEn ? 'SPEED (AVG.)' : 'à¦—à¦¡à¦¼ à¦—à¦¤à¦¿ (WPM)'}
                    </div>
                    <div className="text-3xl font-extrabold text-sky-700 dark:text-white mt-1">
                      {stats.avgWpm} <span className="text-lg font-bold">WPM</span>
                    </div>
                    <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla">
                      {isEn ? `Best ${stats.bestWpm} WPM` : `à¦¸à¦°à§à¦¬à§‹à¦šà§à¦š ${stats.bestWpm} WPM`}
                    </div>
                  </div>
                  <Zap size={32} className="text-indigo-500 opacity-80" />
                </div>

                <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 font-bangla">
                      {isEn ? 'ACCURACY (AVG.)' : 'à¦—à¦¡à¦¼ à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾'}
                    </div>
                    <div className="text-3xl font-extrabold text-sky-700 dark:text-white mt-1">
                      {stats.avgAccuracy}%
                    </div>
                    <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla">
                      {isEn ? `Best ${stats.bestAccuracy}%` : `à¦¸à¦°à§à¦¬à§‹à¦šà§à¦š ${stats.bestAccuracy}%`}
                    </div>
                  </div>
                  <Target size={32} className="text-emerald-500 opacity-80" />
                </div>

                <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 font-bangla">
                      {isEn ? 'XP LEVEL' : 'XP à¦²à§‡à¦­à§‡à¦²'}
                    </div>
                    <UserIcon size={22} className="text-purple-500 opacity-80" />
                  </div>
                  <div className="text-3xl font-extrabold text-sky-700 dark:text-white">
                    {user.level} <span className="text-sm font-semibold text-gray-500 dark:text-gray-400">({user.xpPoints} XP)</span>
                  </div>
                  <div className="w-full h-2 bg-white dark:bg-gray-700 rounded-full overflow-hidden">
                    <div className="h-full bg-sky-600 rounded-full" style={{ width: `${xpIntoLevel}%` }} />
                  </div>
                </div>

                <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 font-bangla">
                      {isEn ? 'STREAK & TIME' : 'à¦¸à§à¦Ÿà§à¦°à¦¿à¦• à¦“ à¦¸à¦®à¦¯à¦¼'}
                    </div>
                    <div className="text-3xl font-extrabold text-sky-700 dark:text-white mt-1">
                      {user.streak} <span className="text-base font-bold font-bangla">{isEn ? 'days' : 'à¦¦à¦¿à¦¨'}</span>
                    </div>
                    <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla flex items-center gap-1">
                      <Clock size={12} /> {isEn ? 'Total:' : 'à¦®à§‹à¦Ÿ:'} {formatTime(stats.totalTime)}
                    </div>
                  </div>
                  <Flame size={32} className="text-orange-500 opacity-80" />
                </div>

                <div className="bg-sky-50 dark:bg-gray-800 border border-sky-100 dark:border-gray-700 rounded-2xl p-5 flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold uppercase tracking-wider text-sky-700 dark:text-sky-400 font-bangla">
                      {isEn ? 'COUNTRY & CERTS' : 'à¦¦à§‡à¦¶ à¦“ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ'}
                    </div>
                    <div className="text-xl font-extrabold text-sky-700 dark:text-white mt-1 flex items-center gap-1.5">
                      <span>{countryFlag(user.countryCode)}</span>
                      <span>{user.country ?? (isEn ? 'Unknown' : 'à¦…à¦œà¦¾à¦¨à¦¾')}</span>
                    </div>
                    <div className="text-xs text-sky-600 dark:text-gray-400 mt-1 font-bangla flex items-center gap-1">
                      <Award size={12} /> {stats.certificatesCount} {isEn ? 'Certificates Earned' : 'à¦Ÿà¦¿ à¦¸à¦¾à¦°à§à¦Ÿà¦¿à¦«à¦¿à¦•à§‡à¦Ÿ'}
                    </div>
                  </div>
                  <Globe size={32} className="text-sky-600 opacity-80" />
                </div>
              </div>

              {/* Typing History Table */}
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 dark:border-gray-700 flex items-center gap-2">
                  <History size={18} className="text-sky-600" />
                  <h2 className="font-bold text-gray-900 dark:text-white font-bangla">
                    {isEn ? 'Recent Typing History' : 'à¦¸à¦¾à¦®à§à¦ªà§à¦°à¦¤à¦¿à¦• à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦¹à¦¿à¦¸à§à¦Ÿà§à¦°à¦¿'}
                  </h2>
                </div>

                {sessions.length === 0 ? (
                  <div className="p-8 text-center text-sm text-gray-500 font-bangla">
                    {isEn ? 'No typing sessions recorded yet.' : 'à¦à¦–à¦¨à§‹ à¦•à§‹à¦¨à§‹ à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦¸à§‡à¦¶à¦¨ à¦°à§‡à¦•à¦°à§à¦¡ à¦¹à¦¯à¦¼à¦¨à¦¿à¥¤'}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                      <thead className="bg-sky-600 text-white text-xs uppercase font-bangla">
                        <tr>
                          <th className="px-5 py-3">{isEn ? 'Date & Time' : 'à¦¤à¦¾à¦°à¦¿à¦– à¦“ à¦¸à¦®à¦¯à¦¼'}</th>
                          <th className="px-5 py-3">{isEn ? 'Category' : 'à¦§à¦°à¦¨'}</th>
                          <th className="px-5 py-3">{isEn ? 'Mode' : 'à¦ªà¦¦à§à¦§à¦¤à¦¿'}</th>
                          <th className="px-5 py-3">{isEn ? 'Speed' : 'à¦—à¦¤à¦¿'}</th>
                          <th className="px-5 py-3">{isEn ? 'Accuracy' : 'à¦¨à¦¿à¦°à§à¦­à§à¦²à¦¤à¦¾'}</th>
                          <th className="px-5 py-3">{isEn ? 'Time' : 'à¦¸à¦®à¦¯à¦¼'}</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {sessions.map((s, idx) => (
                          <tr
                            key={s.id}
                            className={clsx(
                              'hover:bg-sky-50/70 dark:hover:bg-gray-700/40 transition-colors',
                              idx % 2 === 1 && 'bg-gray-50/50 dark:bg-gray-800/40'
                            )}
                          >
                            <td className="px-5 py-3 text-gray-700 dark:text-gray-300 whitespace-nowrap">
                              {new Date(s.createdAt).toLocaleString()}
                            </td>
                            <td className="px-5 py-3 font-bangla">
                              <span
                                className={clsx(
                                  'px-2.5 py-0.5 rounded-full text-xs font-semibold',
                                  s.isTest
                                    ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300'
                                    : 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/40 dark:text-emerald-300'
                                )}
                              >
                                {s.isTest
                                  ? (isEn ? 'Typing Test' : 'à¦Ÿà¦¾à¦‡à¦ªà¦¿à¦‚ à¦Ÿà§‡à¦¸à§à¦Ÿ')
                                  : (isEn ? 'Lesson / Practice' : 'à¦²à§‡à¦¸à¦¨ / à¦…à¦¨à§à¦¶à§€à¦²à¦¨')}
                              </span>
                            </td>
                            <td className="px-5 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">
                              {s.mode}
                            </td>
                            <td className="px-5 py-3 font-bold text-sky-700 dark:text-sky-400">
                              {Math.round(s.wpm * 10) / 10} WPM
                            </td>
                            <td className="px-5 py-3 text-emerald-600 dark:text-emerald-400 font-semibold">
                              {Math.round(s.accuracy * 10) / 10}%
                            </td>
                            <td className="px-5 py-3 font-mono text-xs text-gray-600 dark:text-gray-400">
                              {formatTime(s.timeSpent)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </>
          )}
        </div>
      </UsernameGate>
    </DashboardLayout>
  );
}

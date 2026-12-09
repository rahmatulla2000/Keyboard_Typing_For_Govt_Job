'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Keyboard, Eye, EyeOff, User, Mail, Lock, Building } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

type Role = 'STUDENT' | 'TEACHER' | 'INSTITUTION_ADMIN';

export default function RegisterPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<Role>('STUDENT');
  const [form, setForm] = useState({
    name: '', username: '', email: '', password: '',
    institutionName: '', institutionNameBn: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.username || !form.email || !form.password) {
      toast.error('সকল তথ্য পূরণ করুন');
      return;
    }
    const cleanUser = form.username.trim().toLowerCase();
    if (!/^[a-z0-9]{3,24}$/.test(cleanUser) || !/[a-z]/.test(cleanUser)) {
      toast.error('ইউজারনেম ৩-২৪ অক্ষরের হতে হবে (শুধু ইংরেজি অক্ষর ও সংখ্যা)');
      return;
    }
    const cleanEmail = form.email.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(cleanEmail)) {
      toast.error('সঠিক ইমেইল ঠিকানা দিন');
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, role }),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setUser(data.data.user);
      setToken(data.data.token);
      toast.success('নিবন্ধন সম্পন্ন হয়েছে!');

      // Redirect based on role
      const redirects: Record<Role, string> = {
        STUDENT: '/dashboard/student',
        TEACHER: '/dashboard/teacher',
        INSTITUTION_ADMIN: '/dashboard/institution',
      };
      router.push(redirects[role]);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'নিবন্ধন ব্যর্থ হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-950 dark:to-indigo-950 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo */}
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-xl">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Keyboard size={22} className="text-white" />
            </div>
            <span className="font-bangla text-gray-900 dark:text-white">বাংলা টাইপিং</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-4 mb-1 font-bangla">নতুন অ্যাকাউন্ট তৈরি করুন</h1>
          <p className="text-gray-500 dark:text-gray-400 text-sm font-bangla">সম্পূর্ণ বিনামূল্যে শুরু করুন</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
          {/* Role selector */}
          <div className="grid grid-cols-3 gap-2 mb-6">
            {([
              { value: 'STUDENT', label: 'শিক্ষার্থী', icon: <User size={16} /> },
              { value: 'TEACHER', label: 'শিক্ষক', icon: <User size={16} /> },
              { value: 'INSTITUTION_ADMIN', label: 'প্রতিষ্ঠান', icon: <Building size={16} /> },
            ] as const).map((r) => (
              <button
                key={r.value}
                type="button"
                onClick={() => setRole(r.value)}
                className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-xs font-medium transition-all font-bangla ${
                  role === r.value
                    ? 'border-indigo-500 bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400'
                    : 'border-gray-200 dark:border-gray-600 text-gray-500 hover:border-gray-300'
                }`}
              >
                {r.icon}
                {r.label}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">
                পূর্ণ নাম
              </label>
              <div className="relative">
                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="আপনার নাম"
                  required
                />
              </div>
            </div>

            {/* Unique Username */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">
                ইউনিক ইউজারনেম (Unique Username)
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-mono">@</span>
                <input
                  name="username"
                  value={form.username}
                  onChange={e => setForm(p => ({ ...p, username: e.target.value.toLowerCase().replace(/[^a-z0-9_]/g, '') }))}
                  className="input-field pl-8 font-mono"
                  placeholder="rahim_2026"
                  minLength={3}
                  maxLength={24}
                  required
                />
              </div>
            </div>

            {/* Institution fields */}
            {role === 'INSTITUTION_ADMIN' && (
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">
                  প্রতিষ্ঠানের নাম (English)
                </label>
                <div className="relative">
                  <Building size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                  <input
                    name="institutionName"
                    value={form.institutionName}
                    onChange={handleChange}
                    className="input-field pl-10"
                    placeholder="e.g. Dhaka Government School"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">
                ইমেইল
              </label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={handleChange}
                  className="input-field pl-10"
                  placeholder="আপনার ইমেইল"
                  required
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">
                পাসওয়ার্ড
              </label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  name="password"
                  value={form.password}
                  onChange={handleChange}
                  className="input-field pl-10 pr-10"
                  placeholder="কমপক্ষে ৬ অক্ষর"
                  required
                  minLength={6}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base font-bangla">
              {loading ? 'অপেক্ষা করুন...' : 'নিবন্ধন করুন'}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-6 font-bangla">
            আগে থেকে অ্যাকাউন্ট আছে?{' '}
            <Link href="/auth/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
              লগইন করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

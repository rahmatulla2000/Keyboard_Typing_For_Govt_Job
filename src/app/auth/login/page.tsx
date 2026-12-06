'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Keyboard, Eye, EyeOff, Mail, Lock } from 'lucide-react';
import { useAuthStore } from '@/store/auth-store';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';

export default function LoginPage() {
  const router = useRouter();
  const { setUser, setToken } = useAuthStore();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({ email: '', password: '' });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (!data.success) throw new Error(data.error);

      setUser(data.data.user);
      setToken(data.data.token);
      toast.success('স্বাগতম!');

      const redirects: Record<string, string> = {
        SUPER_ADMIN: '/dashboard/admin',
        INSTITUTION_ADMIN: '/dashboard/institution',
        TEACHER: '/dashboard/teacher',
        STUDENT: '/dashboard/student',
      };
      router.push(redirects[data.data.user.role] ?? '/dashboard/student');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'লগইন ব্যর্থ হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-gray-950 dark:to-indigo-950 flex items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="text-center mb-8">
          <Link href="/" className="inline-flex items-center gap-2 font-bold text-xl">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center">
              <Keyboard size={22} className="text-white" />
            </div>
            <span className="font-bangla text-gray-900 dark:text-white">বাংলা টাইপিং</span>
          </Link>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white mt-4 mb-1 font-bangla">লগইন করুন</h1>
          <p className="text-gray-500 text-sm font-bangla">আপনার অ্যাকাউন্টে প্রবেশ করুন</p>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 border border-gray-100 dark:border-gray-700">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">ইমেইল</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type="email"
                  value={form.email}
                  onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                  className="input-field pl-10"
                  placeholder="আপনার ইমেইল"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5 font-bangla">পাসওয়ার্ড</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={e => setForm(p => ({ ...p, password: e.target.value }))}
                  className="input-field pl-10 pr-10"
                  placeholder="আপনার পাসওয়ার্ড"
                  required
                />
                <button type="button" onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600">
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="flex justify-end">
              <Link href="/auth/forgot-password" className="text-sm text-indigo-600 hover:text-indigo-700 font-bangla">
                পাসওয়ার্ড ভুলে গেছেন?
              </Link>
            </div>

            <button type="submit" disabled={loading} className="btn-primary w-full py-3 text-base font-bangla">
              {loading ? 'অপেক্ষা করুন...' : 'লগইন করুন'}
            </button>
          </form>

          {/* Demo accounts */}
          <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-xl">
            <p className="text-xs font-semibold text-indigo-700 dark:text-indigo-400 mb-2">ডেমো অ্যাকাউন্ট:</p>
            {[
              { role: 'Admin', email: 'admin@banglatyping.com', pass: 'admin123' },
              { role: 'Teacher', email: 'teacher@banglatyping.com', pass: 'teacher123' },
              { role: 'Student', email: 'student@banglatyping.com', pass: 'student123' },
            ].map(d => (
              <button key={d.role}
                type="button"
                onClick={() => setForm({ email: d.email, password: d.pass })}
                className="block w-full text-left text-xs text-gray-600 dark:text-gray-300 hover:text-indigo-600 py-0.5">
                <span className="font-medium">{d.role}:</span> {d.email}
              </button>
            ))}
          </div>

          <p className="text-center text-sm text-gray-500 mt-6 font-bangla">
            অ্যাকাউন্ট নেই?{' '}
            <Link href="/auth/register" className="text-indigo-600 hover:text-indigo-700 font-medium">
              নিবন্ধন করুন
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

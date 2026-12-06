'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthStore } from '@/store/auth-store';
import { Building, Users, GraduationCap, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

interface InstitutionData {
  id: string;
  name: string;
  nameBn: string | null;
  city: string | null;
  email: string | null;
  members: Array<{
    id: string;
    role: string;
    user: { id: string; name: string; email: string; xpPoints: number; level: number; isActive: boolean };
  }>;
  classes: Array<{
    id: string;
    name: string;
    enrollCode: string;
    teacher: { name: string; email: string };
    _count: { students: number; assignments: number };
  }>;
}

export default function InstitutionDashboard() {
  const { token } = useAuthStore();
  const [institution, setInstitution] = useState<InstitutionData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/institution', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(json => {
        if (json.success) setInstitution(json.data);
      })
      .catch(() => toast.error('প্রতিষ্ঠানের তথ্য লোড করতে সমস্যা হয়েছে'))
      .finally(() => setLoading(false));
  }, [token]);

  const teachers = institution?.members.filter(m => m.role === 'TEACHER') ?? [];
  const students = institution?.members.filter(m => m.role === 'STUDENT') ?? [];

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
            <Building size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">
              {institution?.nameBn ?? institution?.name ?? 'প্রতিষ্ঠান ড্যাশবোর্ড'}
            </h1>
            <p className="text-sm text-gray-500">
              {institution?.city ?? ''} {institution?.email ? `· ${institution.email}` : ''}
            </p>
          </div>
        </div>

        {loading ? (
          <div className="stat-card text-center py-12 font-bangla text-gray-500">লোড হচ্ছে...</div>
        ) : !institution ? (
          <div className="stat-card text-center py-12 font-bangla text-gray-500">প্রতিষ্ঠানের তথ্য পাওয়া যায়নি</div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="stat-card flex items-center gap-4">
                <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white"><Users size={22} /></div>
                <div>
                  <div className="text-2xl font-bold">{teachers.length}</div>
                  <div className="text-sm text-gray-500 font-bangla">শিক্ষক</div>
                </div>
              </div>
              <div className="stat-card flex items-center gap-4">
                <div className="w-12 h-12 bg-green-500 rounded-2xl flex items-center justify-center text-white"><GraduationCap size={22} /></div>
                <div>
                  <div className="text-2xl font-bold">{students.length}</div>
                  <div className="text-sm text-gray-500 font-bangla">শিক্ষার্থী</div>
                </div>
              </div>
              <div className="stat-card flex items-center gap-4">
                <div className="w-12 h-12 bg-purple-500 rounded-2xl flex items-center justify-center text-white"><BookOpen size={22} /></div>
                <div>
                  <div className="text-2xl font-bold">{institution.classes.length}</div>
                  <div className="text-sm text-gray-500 font-bangla">সক্রিয় ক্লাস</div>
                </div>
              </div>
            </div>

            <div className="grid lg:grid-cols-2 gap-6">
              <div className="stat-card">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4 font-bangla">ক্লাসসমূহ</h2>
                <div className="space-y-3">
                  {institution.classes.map(c => (
                    <div key={c.id} className="p-3 rounded-xl border border-gray-100 dark:border-gray-700 flex items-center justify-between">
                      <div>
                        <div className="font-semibold font-bangla">{c.name}</div>
                        <div className="text-xs text-gray-400 font-bangla">শিক্ষক: {c.teacher.name} · {c._count.students} শিক্ষার্থী</div>
                      </div>
                      <span className="font-mono text-xs bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 px-2.5 py-1 rounded-lg">
                        {c.enrollCode}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="stat-card">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4 font-bangla">সদস্যবৃন্দ</h2>
                <div className="space-y-2 max-h-80 overflow-y-auto">
                  {institution.members.map(m => (
                    <div key={m.id} className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800">
                      <div>
                        <div className="font-medium text-sm font-bangla">{m.user.name}</div>
                        <div className="text-xs text-gray-400">{m.user.email}</div>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-gray-100 dark:bg-gray-700 font-medium">
                        {m.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}

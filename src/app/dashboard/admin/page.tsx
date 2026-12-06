'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthStore } from '@/store/auth-store';
import { Shield, Users, Building, BookOpen, Activity } from 'lucide-react';
import toast from 'react-hot-toast';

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

export default function SuperAdminDashboard() {
  const { token } = useAuthStore();
  const [data, setData] = useState<OverviewData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    fetch('/api/admin/overview', {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(json => {
        if (json.success) setData(json.data);
      })
      .catch(() => toast.error('অ্যাডমিন তথ্য লোড করতে সমস্যা হয়েছে'))
      .finally(() => setLoading(false));
  }, [token]);

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white">
            <Shield size={24} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">সুপার অ্যাডমিন প্যানেল</h1>
            <p className="text-sm text-gray-500 font-bangla">প্ল্যাটফর্মের সামগ্রিক পরিসংখ্যান ও ব্যবস্থাপনা</p>
          </div>
        </div>

        {loading || !data ? (
          <div className="stat-card text-center py-12 text-gray-500 font-bangla">লোড হচ্ছে...</div>
        ) : (
          <>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              {[
                { label: 'মোট ব্যবহারকারী', value: data.stats.totalUsers, icon: <Users size={20} />, color: 'bg-indigo-500' },
                { label: 'প্রতিষ্ঠান', value: data.stats.totalInstitutions, icon: <Building size={20} />, color: 'bg-purple-500' },
                { label: 'কোর্স', value: data.stats.totalCourses, icon: <BookOpen size={20} />, color: 'bg-green-500' },
                { label: 'লেসন', value: data.stats.totalLessons, icon: <BookOpen size={20} />, color: 'bg-amber-500' },
                { label: 'সেশন', value: data.stats.totalSessions, icon: <Activity size={20} />, color: 'bg-rose-500' },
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
                <h2 className="font-bold text-gray-900 dark:text-white mb-4 font-bangla">সাম্প্রতিক ব্যবহারকারী</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {data.recentUsers.map(u => (
                    <div key={u.id} className="flex items-center justify-between p-2.5 rounded-xl border border-gray-100 dark:border-gray-700">
                      <div>
                        <div className="font-medium text-sm font-bangla">{u.name}</div>
                        <div className="text-xs text-gray-400">{u.email}</div>
                      </div>
                      <span className="text-xs px-2.5 py-1 rounded-full bg-indigo-50 dark:bg-indigo-900/30 text-indigo-600 font-medium">
                        {u.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="stat-card">
                <h2 className="font-bold text-gray-900 dark:text-white mb-4 font-bangla">নিবন্ধিত প্রতিষ্ঠানসমূহ</h2>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {data.institutions.map(inst => (
                    <div key={inst.id} className="flex items-center justify-between p-3 rounded-xl border border-gray-100 dark:border-gray-700">
                      <div>
                        <div className="font-semibold text-sm font-bangla">{inst.nameBn ?? inst.name}</div>
                        <div className="text-xs text-gray-400">{inst.city ?? 'Bangladesh'}</div>
                      </div>
                      <div className="text-right text-xs text-gray-500 font-bangla">
                        <div>{inst._count.members} সদস্য</div>
                        <div>{inst._count.classes} ক্লাস</div>
                      </div>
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

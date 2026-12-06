'use client';
import { useEffect, useState } from 'react';
import DashboardLayout from '@/components/layout/DashboardLayout';
import { useAuthStore } from '@/store/auth-store';
import { Users, Plus, Copy, FileText, GraduationCap } from 'lucide-react';
import toast from 'react-hot-toast';

interface ClassItem {
  id: string;
  name: string;
  description: string | null;
  enrollCode: string;
  students: Array<{
    student: {
      id: string;
      name: string;
      email: string;
      xpPoints: number;
      level: number;
      typingResults: Array<{ wpm: number; accuracy: number }>;
    };
  }>;
  assignments: Array<{
    id: string;
    title: string;
    targetWpm: number | null;
    dueDate: string | null;
    _count: { submissions: number };
  }>;
}

export default function TeacherDashboard() {
  const { user, token } = useAuthStore();
  const [classes, setClasses] = useState<ClassItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [newClassName, setNewClassName] = useState('');
  const [newClassDesc, setNewClassDesc] = useState('');
  const [assignClassId, setAssignClassId] = useState('');
  const [assignTitle, setAssignTitle] = useState('');
  const [assignWpm, setAssignWpm] = useState('25');

  const fetchClasses = async () => {
    if (!token) return;
    try {
      const res = await fetch('/api/teacher/classes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      if (json.success) {
        setClasses(json.data);
        if (json.data.length > 0 && !assignClassId) {
          setAssignClassId(json.data[0].id);
        }
      }
    } catch {
      toast.error('ক্লাস লোড করতে সমস্যা হয়েছে');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, [token]);

  const handleCreateClass = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newClassName.trim() || !token) return;
    try {
      const res = await fetch('/api/teacher/classes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name: newClassName, description: newClassDesc }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      toast.success('নতুন ক্লাস তৈরি হয়েছে!');
      setNewClassName('');
      setNewClassDesc('');
      fetchClasses();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'ক্লাস তৈরি ব্যর্থ');
    }
  };

  const handleCreateAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignClassId || !assignTitle.trim() || !token) return;
    try {
      const res = await fetch('/api/teacher/assignments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          classId: assignClassId,
          title: assignTitle,
          targetWpm: Number(assignWpm) || null,
        }),
      });
      const json = await res.json();
      if (!json.success) throw new Error(json.error);
      toast.success('অ্যাসাইনমেন্ট তৈরি হয়েছে!');
      setAssignTitle('');
      fetchClasses();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'অ্যাসাইনমেন্ট তৈরি ব্যর্থ');
    }
  };

  const totalStudents = classes.reduce((sum, c) => sum + c.students.length, 0);
  const totalAssignments = classes.reduce((sum, c) => sum + c.assignments.length, 0);

  return (
    <DashboardLayout>
      <div className="p-6 max-w-7xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white font-bangla">
            শিক্ষক ড্যাশবোর্ড — {user?.name ?? 'শিক্ষক'}
          </h1>
          <p className="text-gray-500 text-sm font-bangla mt-1">ক্লাস, শিক্ষার্থী এবং অ্যাসাইনমেন্ট পরিচালনা করুন</p>
        </div>

        {/* Summary cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="stat-card flex items-center gap-4">
            <div className="w-12 h-12 bg-indigo-500 rounded-2xl flex items-center justify-center text-white"><Users size={22} /></div>
            <div>
              <div className="text-2xl font-bold">{classes.length}</div>
              <div className="text-sm text-gray-500 font-bangla">মোট ক্লাস</div>
            </div>
          </div>
          <div className="stat-card flex items-center gap-4">
            <div className="w-12 h-12 bg-green-500 rounded-2xl flex items-center justify-center text-white"><GraduationCap size={22} /></div>
            <div>
              <div className="text-2xl font-bold">{totalStudents}</div>
              <div className="text-sm text-gray-500 font-bangla">মোট শিক্ষার্থী</div>
            </div>
          </div>
          <div className="stat-card flex items-center gap-4">
            <div className="w-12 h-12 bg-purple-500 rounded-2xl flex items-center justify-center text-white"><FileText size={22} /></div>
            <div>
              <div className="text-2xl font-bold">{totalAssignments}</div>
              <div className="text-sm text-gray-500 font-bangla">অ্যাসাইনমেন্ট</div>
            </div>
          </div>
        </div>

        {/* Create class & assignment forms */}
        <div className="grid lg:grid-cols-2 gap-6">
          <form onSubmit={handleCreateClass} className="stat-card space-y-4">
            <h2 className="font-bold text-gray-900 dark:text-white font-bangla flex items-center gap-2">
              <Plus size={18} className="text-indigo-600" /> নতুন ক্লাস তৈরি করুন
            </h2>
            <input
              value={newClassName}
              onChange={e => setNewClassName(e.target.value)}
              placeholder="ক্লাসের নাম (যেমন: ৭ম শ্রেণি - ক)"
              className="input-field font-bangla"
              required
            />
            <input
              value={newClassDesc}
              onChange={e => setNewClassDesc(e.target.value)}
              placeholder="বিবরণ (ঐচ্ছিক)"
              className="input-field font-bangla"
            />
            <button type="submit" className="btn-primary font-bangla">ক্লাস তৈরি করুন</button>
          </form>

          <form onSubmit={handleCreateAssignment} className="stat-card space-y-4">
            <h2 className="font-bold text-gray-900 dark:text-white font-bangla flex items-center gap-2">
              <FileText size={18} className="text-purple-600" /> নতুন অ্যাসাইনমেন্ট দিন
            </h2>
            <select
              value={assignClassId}
              onChange={e => setAssignClassId(e.target.value)}
              className="input-field font-bangla"
            >
              {classes.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-3 gap-3">
              <input
                value={assignTitle}
                onChange={e => setAssignTitle(e.target.value)}
                placeholder="অ্যাসাইনমেন্ট শিরোনাম"
                className="input-field col-span-2 font-bangla"
                required
              />
              <input
                type="number"
                value={assignWpm}
                onChange={e => setAssignWpm(e.target.value)}
                placeholder="টার্গেট WPM"
                className="input-field"
              />
            </div>
            <button type="submit" disabled={!classes.length} className="btn-primary font-bangla">অ্যাসাইনমেন্ট তৈরি করুন</button>
          </form>
        </div>

        {/* Classes list */}
        <div className="space-y-4">
          {loading ? (
            <div className="stat-card text-center text-gray-500 font-bangla">লোড হচ্ছে...</div>
          ) : classes.map(cls => (
            <div key={cls.id} className="stat-card space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white font-bangla">{cls.name}</h3>
                  {cls.description && <p className="text-sm text-gray-500 font-bangla">{cls.description}</p>}
                </div>
                <button
                  onClick={() => { navigator.clipboard.writeText(cls.enrollCode); toast.success('কোড কপি হয়েছে'); }}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-400 text-sm font-mono font-semibold"
                >
                  কোড: {cls.enrollCode} <Copy size={14} />
                </button>
              </div>

              {cls.students.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-gray-400 border-b border-gray-100 dark:border-gray-700">
                        <th className="py-2 font-bangla">শিক্ষার্থী</th>
                        <th className="py-2 font-bangla">ইমেইল</th>
                        <th className="py-2">XP</th>
                        <th className="py-2 font-bangla">সেরা WPM</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                      {cls.students.map(({ student }) => (
                        <tr key={student.id}>
                          <td className="py-2.5 font-medium font-bangla">{student.name}</td>
                          <td className="py-2.5 text-gray-500">{student.email}</td>
                          <td className="py-2.5">{student.xpPoints}</td>
                          <td className="py-2.5 font-bold text-indigo-600">
                            {student.typingResults[0]?.wpm ?? 0} WPM
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </DashboardLayout>
  );
}

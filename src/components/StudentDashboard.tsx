'use client';
import { useEffect, useState } from 'react';
import { BookOpen, Clock, FileText, Activity, Bell, User } from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/auth';

export function StudentDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<{
    className: string;
    attendanceRate: number;
    pendingAssignments: number;
    completedAssignments: number;
  } | null>(null);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStudentData = async () => {
      try {
        const res = await api.get('/dashboard/student-summary');
        setStats(res.data);
      } catch (err) {
        console.error('Failed to fetch student stats', err);
      } finally {
        setLoading(false);
      }
    };
    
    const fetchAnnouncements = async () => {
       try {
          const { data } = await api.get('/announcements');
          setAnnouncements(data);
       } catch (err) { console.error(err); }
    };

    fetchStudentData();
    fetchAnnouncements();
    const interval = setInterval(() => { fetchStudentData(); fetchAnnouncements(); }, 10000);
    return () => clearInterval(interval);
  }, []);

  const statCards = [
    { label: 'My Class', value: stats?.className || 'Unassigned', icon: BookOpen, color: 'text-indigo-600', bg: 'bg-indigo-50' },
    { label: 'Attendance Rate', value: `${stats?.attendanceRate || 0}%`, icon: Activity, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pending Assignments', value: stats?.pendingAssignments || 0, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Completed Assignments', value: stats?.completedAssignments || 0, icon: FileText, color: 'text-blue-600', bg: 'bg-blue-50' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Student Workspace</h1>
        <p className="text-sm text-slate-500 mt-1">Welcome back, {user?.firstName}. Keep up the great work in Physics!</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex items-center gap-4 transition-transform hover:-translate-y-1 relative overflow-hidden">
            {loading && <div className="absolute inset-0 bg-white/50 backdrop-blur-[1px] animate-pulse z-10" />}
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center ${card.bg}`}>
              <card.icon size={24} className={card.color} />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-500">{card.label}</p>
              <h3 className="text-2xl font-bold text-slate-900 truncate max-w-[120px]">
                {card.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
          <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm flex-1 flex flex-col">
            <h2 className="font-bold text-lg text-slate-900 mb-4 flex items-center justify-between">
              Notice Board
              <Bell size={18} className="text-amber-500 animate-bounce" />
            </h2>
            <div className="space-y-4 overflow-auto max-h-[300px] pr-2 custom-scrollbar">
               {announcements.map((note) => (
                  <div key={note.id} className="p-4 rounded-xl bg-slate-50 border border-slate-100 relative group transition-all hover:bg-slate-100">
                    <div className="flex justify-between items-start mb-1">
                      <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full uppercase tracking-widest">{note.classSubject ? note.classSubject.subject.name : 'IMPORTANT'}</span>
                      <span className="text-[10px] text-slate-400 font-medium">{new Date(note.createdAt).toLocaleDateString()}</span>
                    </div>
                    <h4 className="font-bold text-sm text-slate-800">{note.title}</h4>
                    <p className="text-xs text-slate-500 mt-1 leading-relaxed">{note.content}</p>
                    <div className="mt-3 flex items-center gap-2">
                       <div className="w-5 h-5 rounded-full bg-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-500">{note.teacher.firstName[0]}</div>
                       <span className="text-[9px] font-bold text-slate-400 uppercase tracking-tight">By {note.teacher.firstName}</span>
                    </div>
                  </div>
               ))}
               {announcements.length === 0 && (
                  <div className="text-center py-12 text-slate-400">
                    <Bell size={40} className="mx-auto mb-3 opacity-20" />
                    <p className="text-sm font-medium">No new notices today.</p>
                  </div>
               )}
            </div>
          </div>
         <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm border-t-4 border-t-indigo-600 flex flex-col">
          <h2 className="font-bold text-lg text-slate-900 mb-4">Quick Links</h2>
          <div className="grid grid-cols-1 gap-3 flex-1">
             <a href="/student-assignments" className="p-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all text-left flex items-center gap-3"><FileText size={18} className="text-indigo-400"/> Submit an Assignment</a>
             <a href="/messages" className="p-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all text-left flex items-center gap-3"><Clock size={18} className="text-indigo-400"/> Contact Teacher</a>
          </div>
        </div>
      </div>
    </div>
  );
}

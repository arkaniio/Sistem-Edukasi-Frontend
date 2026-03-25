'use client';
import { useEffect, useState } from 'react';
import { Users, BookOpen, Clock, FileText, Download, Plus, Trash2 } from 'lucide-react';
import api from '../lib/api';
import { useAuthStore } from '../store/auth';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import toast from 'react-hot-toast';

export function TeacherDashboard() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState<{
    studentCount: number;
    classesCount: number;
    testsCount: number;
    assignmentCount: number;
  } | null>(null);
  
  const [chartData, setChartData] = useState<any[]>([]);
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [classSubjects, setClassSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isNoteModalOpen, setIsNoteModalOpen] = useState(false);
  const [noteData, setNoteData] = useState({ title: '', content: '', classSubjectId: '' });

  const handleExport = async (type: 'excel' | 'pdf') => {
    try {
      const toastId = toast.loading(`Generating ${type.toUpperCase()} report...`);
      const { data } = await api.get('/dashboard/export');
      
      if (type === 'excel') {
        const wb = XLSX.utils.book_new();
        const attData = data.attendances.map((a: any) => ({
           Date: new Date(a.date).toLocaleDateString(),
           Student: `${a.student.firstName} ${a.student.lastName}`,
           Class: a.class.name,
           Status: a.status
        }));
        const wsAtt = XLSX.utils.json_to_sheet(attData);
        XLSX.utils.book_append_sheet(wb, wsAtt, "Attendance");

        const grData = data.grades.map((g: any) => ({
           Date: new Date(g.submittedAt).toLocaleDateString(),
           Student: `${g.student.firstName} ${g.student.lastName}`,
           Assignment: g.assignment.title,
           Grade: g.grade || 'Not Graded'
        }));
        const wsGr = XLSX.utils.json_to_sheet(grData);
        XLSX.utils.book_append_sheet(wb, wsGr, "Grades");

        XLSX.writeFile(wb, "Sistem_Edukasi_Pembelajaran_Report.xlsx");
      } else {
        const doc = new jsPDF();
        doc.setFontSize(18);
        doc.text('Sistem Edukasi Pembelajaran Academic Report', 14, 22);
        
        doc.setFontSize(14);
        doc.text('Attendance Records', 14, 35);
        autoTable(doc, {
          startY: 40,
          head: [['Date', 'Student', 'Class', 'Status']],
          body: data.attendances.map((a: any) => [new Date(a.date).toLocaleDateString(), `${a.student.firstName} ${a.student.lastName}`, a.class.name, a.status])
        });

        doc.addPage();
        doc.setFontSize(18);
        doc.text('Sistem Edukasi Pembelajaran Academic Report', 14, 22);
        doc.setFontSize(14);
        doc.text('Grades Records', 14, 35);
        autoTable(doc, {
          startY: 40,
          head: [['Date', 'Student', 'Assignment', 'Grade']],
          body: data.grades.map((g: any) => [new Date(g.submittedAt).toLocaleDateString(), `${g.student.firstName} ${g.student.lastName}`, g.assignment.title, g.grade || 'N/A'])
        });

        doc.save("Sistem_Edukasi_Pembelajaran_Report.pdf");
      }
      toast.success(`${type.toUpperCase()} exported successfully!`, { id: toastId });
    } catch (err) {
      toast.error('Failed to export data');
    }
  };

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const [sumRes, attRes] = await Promise.all([
          api.get('/dashboard/summary'),
          api.get('/attendance')
        ]);
        
        const sumData = sumRes.data;
        setStats({
          studentCount: sumData.totalStudents,
          classesCount: sumData.classesCount,
          testsCount: sumData.activeCbtCount,
          assignmentCount: sumData.assignmentCount
        });

        const atts = attRes.data || [];
        if (atts.length >= 0) {
            const now = new Date();
            const year = now.getFullYear();
            const month = now.getMonth();
            const daysInMonth = new Date(year, month + 1, 0).getDate();
            
            let newChart = [];
            for (let i = 1; i <= daysInMonth; i++) {
              newChart.push({ name: i.toString(), present: 0, absent: 0, excused: 0 });
            }

            atts.forEach((a: any) => {
              const d = new Date(a.date);
              if (d.getMonth() === month && d.getFullYear() === year) {
                const dayNum = d.getDate();
                const match = newChart.find(c => c.name === dayNum.toString());
                if (match) {
                  if (a.status === 'PRESENT') match.present++;
                  else if (a.status === 'ABSENT') match.absent++;
                  else if (a.status === 'EXCUSED' || a.status === 'SICK') match.excused++;
                }
              }
            });
            setChartData(newChart);
        }

      } catch (err: any) {
        console.error('Failed to fetch dashboard stats:', err.response?.data || err.message);
      } finally {
        setLoading(false);
      }
    };
    
    const fetchAnnouncements = async () => {
       try {
          const { data } = await api.get('/announcements');
          setAnnouncements(data);
       } catch (err: any) { 
          console.error('Announcements fetch error:', err.response?.data || err.message); 
       }
    };

    const fetchClasses = async () => {
       try {
          const { data } = await api.get('/classes');
          const flattened = data.flatMap((c: any) => 
            (c.subjects || []).map((s: any) => ({
              id: s.id,
              name: `${c.name} - ${s.subject.name}`
            }))
          );
          setClassSubjects(flattened);
       } catch (err) { console.error(err); }
    };

    fetchDashboard();
    fetchAnnouncements();
    fetchClasses();
    const interval = setInterval(() => { fetchDashboard(); fetchAnnouncements(); }, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleCreateNote = async (e: React.FormEvent) => {
     e.preventDefault();
     try {
        await api.post('/announcements', noteData);
        toast.success('Announcement broadcasted!');
        setIsNoteModalOpen(false);
        setNoteData({ title: '', content: '', classSubjectId: '' });
        // Refresh
        const { data } = await api.get('/announcements');
        setAnnouncements(data);
     } catch (err) { toast.error('Failed to broadcast'); }
  };

  const deleteNote = async (id: string) => {
     try {
        await api.delete(`/announcements/${id}`);
        setAnnouncements(prev => prev.filter(n => n.id !== id));
        toast.success('Note removed');
     } catch (err) { toast.error('Failed to delete'); }
  };

  const statCards = [
    { label: 'Total Students', value: stats?.studentCount ?? 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: 'Active Classes', value: stats?.classesCount ?? 0, icon: BookOpen, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: 'Pending Tests', value: stats?.testsCount ?? 0, icon: Clock, color: 'text-amber-600', bg: 'bg-amber-50' },
    { label: 'Submissions', value: stats?.assignmentCount ?? 0, icon: FileText, color: 'text-purple-600', bg: 'bg-purple-50' },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dashboard Overview</h1>
        <p className="text-sm text-slate-500 mt-1">Welcome back, {user?.firstName || 'Teacher'}. Here's what's happening today.</p>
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
              <h3 className="text-2xl font-bold text-slate-900">
                {card.value}
              </h3>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-100 shadow-sm">
          <div className="mb-6">
            <h2 className="font-bold text-lg text-slate-900">Monthly Attendance Trends</h2>
            <p className="text-sm text-slate-500 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              Live Monitoring Sync
            </p>
          </div>
          <div className="h-72 w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                <Tooltip cursor={{fill: '#f8fafc'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                <Bar dataKey="present" name="Present" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="excused" name="Excused" fill="#3b82f6" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="absent" name="Absent" fill="#ef4444" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm border-t-4 border-t-slate-900 flex flex-col">
          <h2 className="font-bold text-lg text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 gap-3 flex-1">
             <a href="/students" className="p-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all text-left flex items-center gap-3"><Users size={18} className="text-slate-400"/> Manage Students</a>
             <a href="/classes" className="p-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all text-left flex items-center gap-3"><BookOpen size={18} className="text-slate-400"/> Manage Classes</a>
             <a href="/attendance" className="p-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all text-left flex items-center gap-3"><Clock size={18} className="text-slate-400"/> Mark Attendance</a>
             <a href="/assignments" className="p-4 border border-slate-200 rounded-xl text-sm font-semibold text-slate-700 hover:bg-slate-50 transition-all text-left flex items-center gap-3"><FileText size={18} className="text-slate-400"/> View Assignments</a>
             
             <div className="pt-4 mt-auto">
               <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3 block">Data Exports</label>
               <div className="flex gap-2">
                 <button onClick={() => handleExport('excel')} className="flex-1 py-2.5 bg-emerald-50 text-emerald-700 hover:bg-emerald-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-emerald-200"><Download size={14}/> EXCEL</button>
                 <button onClick={() => handleExport('pdf')} className="flex-1 py-2.5 bg-red-50 text-red-700 hover:bg-red-100 rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-colors border border-red-200"><Download size={14}/> PDF</button>
               </div>
             </div>
          </div>
        </div>
      </div>

      {/* Announcements Section */}
      <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm mt-8">
         <div className="flex justify-between items-center mb-6">
            <div>
               <h2 className="font-bold text-lg text-slate-900">Recent Announcements</h2>
               <p className="text-xs text-slate-500 font-medium">Broadcasts sent to students</p>
            </div>
            <button onClick={() => setIsNoteModalOpen(true)} className="text-xs font-bold bg-indigo-600 text-white px-3 py-1.5 rounded-lg shadow-md shadow-indigo-100 flex items-center gap-1.5 transition-all active:scale-95">
               <Plus size={14}/> New Note
            </button>
         </div>

         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {announcements.map((note) => (
               <div key={note.id} className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 group relative">
                  <button onClick={() => deleteNote(note.id)} className="absolute top-2 right-2 p-1.5 text-slate-300 hover:text-red-500 bg-white shadow-sm border border-slate-100 rounded-lg opacity-0 group-hover:opacity-100 transition-all"><Trash2 size={12}/></button>
                  <p className="text-[10px] font-bold text-indigo-600 mb-1 uppercase tracking-widest">{note.classSubject ? `${note.classSubject.class.name} / ${note.classSubject.subject.name}` : 'School Wide'}</p>
                  <h4 className="font-bold text-slate-800 text-sm mb-1">{note.title}</h4>
                  <p className="text-xs text-slate-500 line-clamp-2">{note.content}</p>
               </div>
            ))}
            {announcements.length === 0 && (
               <div className="col-span-full py-8 text-center text-slate-400 italic text-sm">No announcements sent yet.</div>
            )}
         </div>
      </div>

      {isNoteModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <h2 className="text-lg font-bold text-slate-900">Broadcast Note</h2>
              <button onClick={() => setIsNoteModalOpen(false)} className="text-slate-400 hover:text-slate-900 leading-none">×</button>
            </div>
            <form onSubmit={handleCreateNote} className="p-6 space-y-4">
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Announcement Title</label>
                <input required className="w-full bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm transition-all" value={noteData.title} onChange={e => setNoteData({...noteData, title: e.target.value})} placeholder="Exam Reminder" />
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Select Class (Optional)</label>
                <select className="w-full bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm transition-all appearance-none" value={noteData.classSubjectId} onChange={e => setNoteData({...noteData, classSubjectId: e.target.value})}>
                  <option value="">All Students (School-wide)</option>
                  {classSubjects.map(cs => <option key={cs.id} value={cs.id}>{cs.name}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Content</label>
                <textarea required className="w-full bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm transition-all h-24 resize-none" value={noteData.content} onChange={e => setNoteData({...noteData, content: e.target.value})} />
              </div>
              <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-100 transition-all active:scale-95">Send Broadcast</button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}


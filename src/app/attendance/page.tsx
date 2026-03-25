'use client';
import { useState, useEffect, useMemo } from 'react';
import { Plus, X, Calendar, Users } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';

export default function AttendancePage() {
  const [attendances, setAttendances] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ date: new Date().toISOString().split('T')[0], status: 'PRESENT', studentId: '', classId: '' });
  
  const [filter, setFilter] = useState('ALL'); // ALL, TODAY, WEEK, MONTH

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resAtt, resStud, resClass] = await Promise.all([
        api.get('/attendance'),
        api.get('/students'),
        api.get('/classes')
      ]);
      setAttendances(resAtt.data);
      setStudents(resStud.data);
      setClasses(resClass.data);
    } catch (err) {
      toast.error('Failed to load data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData() }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/attendance', form);
      toast.success('Attendance recorded');
      setModalOpen(false);
      fetchData();
    } catch (err) { toast.error('Failed to save attendance') }
  };

  // Filter Logic
  const filteredAttendances = useMemo(() => {
    const now = new Date();
    return attendances.filter(a => {
      const aDate = new Date(a.date);
      if (filter === 'TODAY') return aDate.toDateString() === now.toDateString();
      if (filter === 'WEEK') {
        const diff = now.getTime() - aDate.getTime();
        return diff <= 1000 * 60 * 60 * 24 * 7;
      }
      if (filter === 'MONTH') {
        return aDate.getMonth() === now.getMonth() && aDate.getFullYear() === now.getFullYear();
      }
      return true;
    });
  }, [attendances, filter]);

  // Chart Data Processing
  const getChartData = () => {
    const dateMap = new Map();
    const sorted = [...filteredAttendances].sort((a,b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    
    sorted.forEach(a => {
      const d = new Date(a.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      if (!dateMap.has(d)) {
         dateMap.set(d, { name: d, Present: 0, Absent: 0, Excused: 0, Sick: 0 });
      }
      const item = dateMap.get(d);
      if (a.status === 'PRESENT') item.Present++;
      else if (a.status === 'ABSENT') item.Absent++;
      else if (a.status === 'EXCUSED') item.Excused++;
      else if (a.status === 'SICK') item.Sick++;
    });
    return Array.from(dateMap.values()).slice(-7); // show last 7 days matched
  };

  // Status Summary
  const stats = useMemo(() => {
    const s = { present: 0, absent: 0, other: 0 };
    filteredAttendances.forEach(a => {
      if (a.status === 'PRESENT') s.present++;
      else if (a.status === 'ABSENT') s.absent++;
      else s.other++;
    });
    return s;
  }, [filteredAttendances]);

  return (
    <div className="max-w-6xl mx-auto space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Attendance Recap</h1>
          <p className="text-sm text-slate-500 mt-1">Track and audit student presence across all active classes</p>
        </div>
        <div className="flex items-center gap-3 w-full sm:w-auto">
          <select 
             value={filter} 
             onChange={e => setFilter(e.target.value)}
             className="px-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm font-semibold outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
          >
             <option value="ALL">All Time</option>
             <option value="TODAY">Today</option>
             <option value="WEEK">This Week</option>
             <option value="MONTH">This Month</option>
          </select>
          <button onClick={() => setModalOpen(true)} className="bg-slate-900 text-white px-4 py-2.5 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-slate-800 flex-1 sm:flex-none justify-center">
            <Plus size={18} /> Mark Absences
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
         <div className="md:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6">
            <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2"><Calendar size={18} className="text-indigo-500"/> Attendance Trends ({filter})</h3>
            <div className="h-64">
               {filteredAttendances.length === 0 ? (
                 <div className="h-full flex items-center justify-center text-slate-400 text-sm">No data available for this timeframe.</div>
               ) : (
                 <ResponsiveContainer width="100%" height="100%">
                   <BarChart data={getChartData()} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                     <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0"/>
                     <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} dy={10} />
                     <YAxis axisLine={false} tickLine={false} tick={{fontSize: 12, fill: '#64748b'}} />
                     <Tooltip cursor={{fill: '#f1f5f9'}} contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                     <Legend iconType="circle" wrapperStyle={{fontSize: '12px', paddingTop: '10px'}}/>
                     <Bar dataKey="Present" stackId="a" fill="#10b981" radius={[0, 0, 4, 4]} barSize={32} />
                     <Bar dataKey="Excused" stackId="a" fill="#3b82f6" />
                     <Bar dataKey="Sick" stackId="a" fill="#f59e0b" />
                     <Bar dataKey="Absent" stackId="a" fill="#ef4444" radius={[4, 4, 0, 0]} />
                   </BarChart>
                 </ResponsiveContainer>
               )}
            </div>
         </div>
         <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 flex flex-col">
            <h3 className="text-sm font-bold text-slate-900 mb-6 flex items-center gap-2"><Users size={18} className="text-indigo-500"/> Period Summary</h3>
            <div className="flex-1 flex flex-col justify-center gap-4">
               <div className="bg-emerald-50 p-4 rounded-xl border border-emerald-100 flex justify-between items-center">
                 <span className="text-sm font-bold text-emerald-800">Total Present</span>
                 <span className="text-2xl font-black text-emerald-600">{stats.present}</span>
               </div>
               <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex justify-between items-center">
                 <span className="text-sm font-bold text-red-800">Total Absent</span>
                 <span className="text-2xl font-black text-red-600">{stats.absent}</span>
               </div>
               <div className="bg-blue-50 p-4 rounded-xl border border-blue-100 flex justify-between items-center">
                 <span className="text-sm font-bold text-blue-800">Excused / Sick</span>
                 <span className="text-2xl font-black text-blue-600">{stats.other}</span>
               </div>
            </div>
         </div>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase text-[10px] tracking-widest">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Student</th>
              <th className="px-6 py-4">Class</th>
              <th className="px-6 py-4 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? <tr><td colSpan={4} className="p-8 text-center text-slate-400 font-medium">Loading history...</td></tr> : 
              filteredAttendances.length === 0 ? <tr><td colSpan={4} className="p-8 text-center text-slate-400 font-medium">No records found for this period.</td></tr> :
              filteredAttendances.map(a => (
              <tr key={a.id} className="hover:bg-slate-50/50 transition-colors">
                <td className="px-6 py-4 font-semibold text-slate-900">{new Date(a.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric'})}</td>
                <td className="px-6 py-4">{a.student?.firstName} {a.student?.lastName}</td>
                <td className="px-6 py-4 text-slate-500">{a.class?.name}</td>
                <td className="px-6 py-4 text-right">
                  <span className={`px-3 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase ${
                    a.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' :
                    a.status === 'ABSENT' ? 'bg-red-100 text-red-700' : 
                    a.status === 'SICK' ? 'bg-amber-100 text-amber-700' :
                    'bg-blue-100 text-blue-700'
                  }`}>
                    {a.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-xl text-slate-900">Mark Attendance</h3>
              <button onClick={() => setModalOpen(false)} className="w-8 h-8 flex items-center justify-center rounded-full bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-colors"><X size={18}/></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">Date</label>
                <input type="date" value={form.date} onChange={e=>setForm({...form, date: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-medium" required/>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">Class</label>
                  <select value={form.classId} onChange={e=>setForm({...form, classId: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-medium" required>
                    <option value="">Select</option>
                    {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </select>
                </div>
                <div>
                  <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">Status</label>
                  <select value={form.status} onChange={e=>setForm({...form, status: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-medium" required>
                    <option value="PRESENT">Present</option>
                    <option value="EXCUSED">Excused</option>
                    <option value="SICK">Sick</option>
                    <option value="ABSENT">Absent</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2">Student</label>
                <select value={form.studentId} onChange={e=>setForm({...form, studentId: e.target.value})} className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 font-medium" required>
                  <option value="">Select student</option>
                  {students.filter(s => s.classId === form.classId || !form.classId).map(s => (
                    <option key={s.id} value={s.id}>{s.firstName} {s.lastName}</option>
                  ))}
                </select>
              </div>
              <div className="pt-6 flex gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl font-bold hover:bg-slate-200 transition-colors">Cancel</button>
                <button type="submit" className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-sm">Save Record</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

'use client';
import { useState, useEffect } from 'react';
import { CheckCircle, Clock, Search, Calendar, MapPin, X } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function StudentAttendancePage() {
  const [history, setHistory] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [checkingIn, setCheckingIn] = useState(false);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/attendance');
      setHistory(data);
    } catch (err) {
      toast.error('Failed to load attendance history');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, []);

  const handleCheckIn = async (status: string) => {
    setCheckingIn(true);
    try {
      await api.post('/attendance/student', { status });
      toast.success(`Successfully recorded as ${status}!`);
      fetchHistory();
    } catch (err: any) {
      toast.error(err.response?.data?.message || err.message || 'Failed to check in');
    } finally {
      setCheckingIn(false);
    }
  };

  const hasCheckedInToday = history.some(record => {
    const recordDate = new Date(record.date);
    const today = new Date();
    return recordDate.toDateString() === today.toDateString();
  });

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Attendance</h1>
        <p className="text-sm text-slate-500 mt-1">Track your presence and mark today's attendance accurately</p>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8 text-center flex flex-col items-center justify-center relative overflow-hidden">
        {hasCheckedInToday ? (
          <>
            <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center text-emerald-600 mb-6 border-4 border-emerald-50">
               <CheckCircle size={40} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900">Attendance Recorded!</h2>
            <p className="text-slate-500 mt-2 max-w-sm mb-6">Your attendance status for today has been successfully recorded.</p>
            <div className="px-5 py-2.5 bg-slate-50 text-slate-600 font-bold text-sm rounded-lg border border-slate-200">
              {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
            </div>
          </>
        ) : (
          <div className="w-full max-w-2xl">
            <div className="w-16 h-16 bg-indigo-50 rounded-full flex items-center justify-center text-indigo-500 mb-4 mx-auto border-4 border-indigo-50">
               <MapPin size={28} />
            </div>
            <h2 className="text-2xl font-bold text-slate-900 mb-2">Today's Check-In</h2>
            <p className="text-slate-500 mb-8 max-w-md mx-auto">Please select your accurate attendance status for today's session.</p>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <button 
                onClick={() => handleCheckIn('PRESENT')}
                disabled={checkingIn}
                className="bg-emerald-500 text-white p-4 rounded-2xl font-bold hover:bg-emerald-600 transition-colors shadow-sm disabled:opacity-50 flex flex-col items-center gap-2"
              >
                <div className="p-2 bg-emerald-400/30 rounded-full"><CheckCircle size={20} /></div>
                Hadir (Present)
              </button>

              <button 
                onClick={() => handleCheckIn('EXCUSED')}
                disabled={checkingIn}
                className="bg-blue-500 text-white p-4 rounded-2xl font-bold hover:bg-blue-600 transition-colors shadow-sm disabled:opacity-50 flex flex-col items-center gap-2"
              >
                <div className="p-2 bg-blue-400/30 rounded-full"><MapPin size={20} /></div>
                Izin (Excused)
              </button>

              <button 
                onClick={() => handleCheckIn('SICK')}
                disabled={checkingIn}
                className="bg-amber-500 text-white p-4 rounded-2xl font-bold hover:bg-amber-600 transition-colors shadow-sm disabled:opacity-50 flex flex-col items-center gap-2"
              >
                <div className="p-2 bg-amber-400/30 rounded-full"><Clock size={20} /></div>
                Sakit (Sick)
              </button>

              <button 
                onClick={() => handleCheckIn('ABSENT')}
                disabled={checkingIn}
                className="bg-red-500 text-white p-4 rounded-2xl font-bold hover:bg-red-600 transition-colors shadow-sm disabled:opacity-50 flex flex-col items-center gap-2"
              >
                <div className="p-2 bg-red-400/30 rounded-full"><X size={20} /></div>
                Alpa (Absent)
              </button>
            </div>
          </div>
        )}
      </div>

      <div>
        <h3 className="text-lg font-bold text-slate-900 mb-4 flex items-center gap-2"><Calendar size={20} className="text-slate-400"/> Attendance History</h3>
        <div className="bg-white rounded-2xl border border-slate-200 overflow-hidden shadow-sm">
          <table className="w-full text-left text-sm text-slate-600 relative">
            <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold text-xs uppercase tracking-wider">
              <tr>
                <th className="px-6 py-4">Date</th>
                <th className="px-6 py-4">Class</th>
                <th className="px-6 py-4 text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? <tr><td colSpan={3} className="p-8 text-center text-slate-400 font-medium">Loading history...</td></tr> : 
                history.length === 0 ? <tr><td colSpan={3} className="p-8 text-center text-slate-400 font-medium">No previous attendance records found.</td></tr> :
                history.map((record, i) => (
                <tr key={i} className="hover:bg-slate-50 transition-colors">
                  <td className="px-6 py-4 font-semibold text-slate-900">{new Date(record.date).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}</td>
                  <td className="px-6 py-4">{record.class?.name || 'Unassigned'}</td>
                  <td className="px-6 py-4 text-right">
                    <span className={`px-3 py-1 text-xs font-bold rounded-full uppercase tracking-widest ${
                      record.status === 'PRESENT' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

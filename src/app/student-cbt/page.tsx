'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/auth';
import { Play, CheckCircle2, AlertCircle, Clock, Calendar, Lock } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import Link from 'next/link';

export default function StudentCbtPage() {
  const { user } = useAuthStore();
  const [exams, setExams] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchExams = async () => {
    try {
      const { data } = await api.get('/cbt');
      setExams(data);
    } catch (err) { toast.error('Failed to load exams'); }
    finally { setLoading(false); }
  };

  useEffect(() => {
    fetchExams();
  }, []);

  if (loading) return <div className="p-8 text-center text-slate-500">Loading exams...</div>;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Online Exams</h1>
        <p className="text-slate-500">View and take your scheduled CBT tests</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => {
          const attempt = exam.attempts?.[0];
          const isSubmitted = attempt?.status === 'SUBMITTED';
          
          return (
            <div key={exam.id} className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 hover:shadow-xl transition-all group relative overflow-hidden">
               {/* Status Badge */}
               <div className="absolute top-0 right-0 p-4">
                  {isSubmitted ? (
                    <span className="bg-green-100 text-green-700 text-[10px] font-bold px-3 py-1 rounded-full flex items-center gap-1 shadow-sm">
                       <CheckCircle2 size={10}/> FINISHED
                    </span>
                  ) : (
                    <span className="bg-blue-100 text-blue-700 text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">
                       AVAILABLE
                    </span>
                  )}
               </div>

               <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-indigo-600 group-hover:text-white transition-all duration-300 shadow-sm">
                  <Play size={24} fill="currentColor" />
               </div>

               <h3 className="font-bold text-slate-900 text-lg mb-2">{exam.title}</h3>
               
               <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                     <Clock size={16} className="text-slate-400" />
                     <span>{exam.durationMins} Minutes</span>
                  </div>
                  <div className="flex items-center gap-3 text-sm text-slate-500 font-medium">
                     <Calendar size={16} className="text-slate-400" />
                     <span>Scheduled: {new Date(exam.scheduledDate).toLocaleDateString()}</span>
                  </div>
               </div>

               {isSubmitted ? (
                 <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 mb-4">
                    <div className="flex justify-between items-center mb-1">
                       <span className="text-xs font-bold text-slate-400 uppercase tracking-widest">Your Score</span>
                       <span className={`text-lg font-black ${attempt.score >= 70 ? 'text-green-600' : 'text-amber-600'}`}>{attempt.score.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                       <div className={`h-full transition-all duration-1000 ${attempt.score >= 70 ? 'bg-green-500' : 'bg-amber-500'}`} style={{ width: `${attempt.score}%` }} />
                    </div>
                    
                    {attempt.feedback && (
                       <div className="mt-3 p-3 bg-white/50 rounded-xl border border-indigo-50/50">
                          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 shadow-sm h-min">Teacher Feedback</p>
                          <p className="text-xs text-slate-600 italic leading-relaxed">"{attempt.feedback}"</p>
                       </div>
                    )}
                 </div>
               ) : (
                 <p className="text-xs text-slate-400 line-clamp-2 mb-6 italic">"{exam.instructions || 'No special instructions.'}"</p>
               )}

               {isSubmitted ? (
                 <button disabled className="w-full py-3 bg-slate-100 text-slate-400 rounded-2xl font-bold text-sm cursor-not-allowed flex items-center justify-center gap-2">
                    <Lock size={16}/> Exam Closed
                 </button>
               ) : (
                 <Link href={`/student-cbt/${exam.id}`} className="block w-full text-center py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-100 transition-all active:scale-95">
                    Start Exam
                 </Link>
               )}
            </div>
          );
        })}
        
        {exams.length === 0 && (
           <div className="col-span-full bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
              <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-300 mb-4">
                 <AlertCircle size={40}/>
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-1">No Exams Found</h3>
              <p className="text-slate-500 text-sm">There are no scheduled exams for your class at the moment.</p>
           </div>
        )}
      </div>
    </div>
  );
}

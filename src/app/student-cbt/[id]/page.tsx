'use client';
import { useState, useEffect, use } from 'react';
import { useAuthStore } from '../../../store/auth';
import { Clock, Send, CheckCircle2, AlertTriangle, ChevronRight, ChevronLeft } from 'lucide-react';
import api from '../../../lib/api';
import toast from 'react-hot-toast';
import { useRouter } from 'next/navigation';

export default function TakeExamPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const router = useRouter();
  const { user } = useAuthStore();
  
  const [exam, setExam] = useState<any>(null);
  const [attempt, setAttempt] = useState<any>(null);
  const [currentIdx, setCurrentIdx] = useState(0);
  const [answers, setAnswers] = useState<any[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const startExam = async () => {
    try {
      // 1. Fetch Exam details
      const { data: examData } = await api.get(`/cbt/${id}`);
      setExam(examData);
      
      // 2. Start Attempt
      const { data: attemptData } = await api.post(`/cbt/${id}/start`);
      setAttempt(attemptData);
      
      setTimeLeft(examData.durationMins * 60);
      setAnswers([]);
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to start exam');
      router.push('/student-cbt');
    }
  };

  useEffect(() => {
    startExam();
  }, []);

  // Timer Logic
  useEffect(() => {
    if (timeLeft <= 0 || isSubmitting) return;
    const timer = setInterval(() => {
      setTimeLeft(prev => {
         if (prev <= 1) {
            clearInterval(timer);
            handleSubmit();
            return 0;
         }
         return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [timeLeft, isSubmitting]);

  const selectOption = (questionId: string, optionId: string) => {
     setAnswers(prev => {
        const filtered = prev.filter(a => a.questionId !== questionId);
        return [...filtered, { questionId, selectedOption: optionId }];
     });
  };

  const handleSubmit = async () => {
     if (isSubmitting) return;
     if (!confirm('Are you sure you want to submit your exam?')) return;
     
     setIsSubmitting(true);
     try {
        await api.post(`/cbt/attempts/${attempt.id}/submit`, { answers });
        toast.success('Exam submitted successfully!');
        router.push('/student-cbt');
     } catch (err) {
        toast.error('Failed to submit exam');
        setIsSubmitting(false);
     }
  };

  if (!exam) return <div className="p-12 text-center text-slate-500">Preparing Exam...</div>;

  const currentQuestion = exam.questions[currentIdx];
  const answeredCount = answers.length;
  const progress = (answeredCount / exam.questions.length) * 100;

  const formatTime = (seconds: number) => {
     const mins = Math.floor(seconds / 60);
     const secs = seconds % 60;
     return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="min-h-[calc(100vh-8rem)] bg-slate-50 -m-6 md:-m-8 p-6 md:p-8 flex flex-col gap-6 animate-in slide-in-from-right-4 duration-500">
      
      {/* Exam Header */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 flex flex-col md:flex-row justify-between items-center gap-4 sticky top-0 z-20">
         <div className="flex items-center gap-4">
            <div className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black ${timeLeft < 300 ? 'bg-red-50 text-red-600 animate-pulse' : 'bg-indigo-50 text-indigo-600'}`}>
               <Clock size={20} className="mb-0.5" />
               <span className="text-xs">{formatTime(timeLeft)}</span>
            </div>
            <div>
               <h2 className="font-bold text-slate-900">{exam.title}</h2>
               <p className="text-xs font-bold text-slate-400 uppercase tracking-widest leading-none mt-1">{exam.questions.length} Questions • {exam.durationMins} Mins</p>
            </div>
         </div>
         
         <div className="flex-1 max-w-md mx-6 hidden lg:block">
            <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase mb-1.5 px-1">
               <span>Progress: {answeredCount}/{exam.questions.length}</span>
               <span>{Math.round(progress)}%</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
               <div className="h-full bg-indigo-500 transition-all duration-500 shadow-sm" style={{ width: `${progress}%` }} />
            </div>
         </div>

         <button 
           onClick={handleSubmit}
           disabled={isSubmitting}
           className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-lg shadow-green-100 transition-all active:scale-95 disabled:opacity-50"
         >
           <Send size={18} /> Finish Exam
         </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-6 flex-1">
         {/* Question Navigation Panel */}
         <div className="w-full lg:w-72 bg-white rounded-3xl p-6 shadow-sm border border-slate-100 h-fit sticky lg:top-32">
            <h3 className="font-bold text-slate-800 text-sm mb-4 italic underline decoration-indigo-200 decoration-2">Questions</h3>
            <div className="grid grid-cols-5 gap-2">
               {exam.questions.map((_: any, idx: number) => {
                  const isCurrent = idx === currentIdx;
                  const isAnswered = answers.some(a => a.questionId === exam.questions[idx].id);
                  return (
                    <button 
                      key={idx}
                      onClick={() => setCurrentIdx(idx)}
                      className={`h-10 rounded-xl font-bold text-sm transition-all border-2 ${
                        isCurrent ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100' : 
                        isAnswered ? 'bg-green-50 text-green-600 border-green-100' : 'bg-white text-slate-400 border-slate-100 hover:border-indigo-200'
                      }`}
                    >
                      {idx + 1}
                    </button>
                  )
               })}
            </div>
            <div className="mt-8 pt-6 border-t border-slate-100 space-y-4">
               <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                  <div className="w-3 h-3 rounded bg-indigo-600" /> Current
               </div>
               <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                  <div className="w-3 h-3 rounded bg-green-50 border border-green-100" /> Answered
               </div>
               <div className="flex items-center gap-2 text-xs font-bold text-slate-400">
                  <div className="w-3 h-3 rounded bg-white border border-slate-100" /> Unanswered
               </div>
            </div>
         </div>

         {/* Question Content */}
         <div className="flex-1 bg-white rounded-3xl p-8 md:p-12 shadow-sm border border-slate-100 flex flex-col relative overflow-hidden">
            <div className="absolute top-0 left-0 w-2 h-full bg-indigo-500/10" />
            
            <div className="flex justify-between items-center mb-8">
               <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-3 py-1.5 rounded-full uppercase tracking-widest">Question {currentIdx + 1} of {exam.questions.length}</span>
               <span className="text-xs font-bold text-slate-400 italic">Points: {currentQuestion.points}</span>
            </div>

            <h2 className="text-xl md:text-2xl font-bold text-slate-900 leading-relaxed mb-8">{currentQuestion.question}</h2>

            <div className="space-y-4 flex-1">
               {(currentQuestion.options as any[]).map(opt => {
                  const selected = answers.find(a => a.questionId === currentQuestion.id)?.selectedOption === opt.id;
                  return (
                    <div 
                      key={opt.id}
                      onClick={() => selectOption(currentQuestion.id, opt.id)}
                      className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex items-center gap-4 group ${
                        selected ? 'bg-indigo-50 border-indigo-500 shadow-md shadow-indigo-50' : 'bg-white border-slate-100 hover:border-slate-300 hover:bg-slate-50'
                      }`}
                    >
                       <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black text-sm transition-all ${
                         selected ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500 group-hover:bg-slate-200'
                       }`}>
                          {opt.id}
                       </div>
                       <span className={`text-sm md:text-base font-bold transition-colors ${selected ? 'text-indigo-900' : 'text-slate-600'}`}>{opt.text}</span>
                    </div>
                  )
               })}
            </div>

            <div className="flex justify-between items-center mt-12 pt-8 border-t border-slate-100">
               <button 
                 disabled={currentIdx === 0}
                 onClick={() => setCurrentIdx(prev => prev - 1)}
                 className="px-6 py-3 rounded-2xl border-2 border-slate-200 text-slate-500 font-bold text-sm hover:bg-slate-50 disabled:opacity-30 disabled:cursor-not-allowed flex items-center gap-2 transition-all active:scale-95"
               >
                 <ChevronLeft size={18}/> Previous
               </button>
               
               {currentIdx === exam.questions.length - 1 ? (
                 <button 
                   onClick={handleSubmit}
                   className="px-8 py-3 bg-green-600 hover:bg-green-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-green-100 transition-all active:scale-95 flex items-center gap-2"
                 >
                   Final Review <ChevronRight size={18}/>
                 </button>
               ) : (
                 <button 
                   onClick={() => setCurrentIdx(prev => prev + 1)}
                   className="px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-2xl font-bold text-sm shadow-lg shadow-indigo-100 transition-all active:scale-95 flex items-center gap-2"
                 >
                   Next <ChevronRight size={18}/>
                 </button>
               )}
            </div>
         </div>
      </div>
    </div>
  );
}

'use client';
import { useState, useEffect } from 'react';
import { FileText, Send, CheckCircle, Clock, X } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function StudentAssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  
  // Modal state
  const [activeTask, setActiveTask] = useState<any>(null);
  const [content, setContent] = useState('');
  const [fileUrl, setFileUrl] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const fetchAssignments = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/assignments');
      setAssignments(data);
    } catch (err) {
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchAssignments(); 
    const interval = setInterval(fetchAssignments, 5000); // Polling for grades
    return () => clearInterval(interval);
  }, []);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if(file.size > 5 * 1024 * 1024) return toast.error('Max file size is 5MB');
      const reader = new FileReader();
      reader.onloadend = () => {
        setFileUrl(reader.result as string);
        toast.success('File attached');
      };
      reader.readAsDataURL(file);
    }
  };

  const submitWork = async () => {
    setIsSubmitting(true);
    try {
      await api.post(`/assignments/${activeTask.id}/submit`, { content, fileUrl });
      toast.success('Assignment submitted successfully!');
      setActiveTask(null);
      setContent('');
      setFileUrl('');
      fetchAssignments();
    } catch (err) {
      toast.error('Failed to submit assignment');
    } finally {
      setIsSubmitting(false);
    }
  };

  const openModal = (task: any) => {
    setActiveTask(task);
    if (task.mySubmission) {
      setContent(task.mySubmission.content || '');
      setFileUrl(task.mySubmission.fileUrl || '');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">My Assignments</h1>
        <p className="text-sm text-slate-500 mt-1">Submit your work and check live physics grades</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading && assignments.length === 0 ? (
          <div className="col-span-full text-center py-12 text-slate-500">Fetching your syllabus...</div>
        ) : assignments.length === 0 ? (
          <div className="col-span-full flex flex-col items-center justify-center p-12 bg-white rounded-2xl border border-slate-200">
            <FileText size={48} className="text-slate-200 mb-4" />
            <h3 className="font-bold text-slate-500">All caught up!</h3>
            <p className="text-sm text-slate-400">No active assignments for your class.</p>
          </div>
        ) : assignments.map(a => {
          const isGraded = a.mySubmission && a.mySubmission.grade !== null;
          const isSubmitted = !!a.mySubmission;

          return (
            <div key={a.id} className="bg-white border text-left border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden flex flex-col">
              {isGraded && <div className="absolute top-0 right-0 bg-emerald-500 text-white text-[10px] font-bold px-3 py-1 rounded-bl-xl uppercase tracking-wider flex items-center gap-1"><CheckCircle size={12}/> Graded</div>}
              
              <h3 className="font-bold text-lg text-slate-900 pr-16">{a.title}</h3>
              <p className="text-sm text-slate-500 mt-2 line-clamp-2">{a.description}</p>
              
              <div className="mt-4 flex items-center gap-1.5 text-xs font-semibold text-slate-400 uppercase tracking-wider bg-slate-50 w-max px-2 py-1 rounded-lg">
                <Clock size={14} /> Due {new Date(a.dueDate).toLocaleDateString()}
              </div>

              <div className="mt-auto pt-6">
                {isGraded ? (
                  <div className="bg-emerald-50 border border-emerald-100 rounded-xl p-4">
                     <p className="text-xs font-bold text-emerald-600 uppercase mb-1">Final Grade</p>
                     <div className="text-3xl font-black text-emerald-700">{a.mySubmission.grade}<span className="text-sm text-emerald-500">/100</span></div>
                     {a.mySubmission.feedback && <p className="text-sm text-emerald-600 mt-2 italic bg-white/60 p-2 rounded-lg">"{a.mySubmission.feedback}"</p>}
                  </div>
                ) : (
                  <button onClick={() => openModal(a)} className={`w-full py-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-colors ${isSubmitted ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-200' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}>
                    {isSubmitted ? <CheckCircle size={18}/> : <Send size={18}/>}
                    {isSubmitted ? 'Edit Submission' : 'Submit Work'}
                  </button>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {activeTask && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden flex flex-col max-h-[90vh]">
              <div className="p-6 bg-slate-50 border-b border-slate-100 flex justify-between items-center">
                 <div>
                   <h2 className="font-bold text-xl text-slate-900">Upload Submission</h2>
                   <p className="text-sm text-slate-500">{activeTask.title}</p>
                 </div>
                 <button onClick={() => setActiveTask(null)} className="text-slate-400 hover:text-slate-800 bg-white p-2 rounded-lg border border-slate-200"><X size={20}/></button>
              </div>
              <div className="p-6 overflow-auto space-y-6">
                <div>
                  <label className="text-sm font-bold text-slate-700 block mb-2">Write your answer here:</label>
                  <textarea 
                    rows={6} 
                    className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-indigo-500 text-sm"
                    placeholder="Type out your calculations, essays, or links..."
                    value={content}
                    onChange={e => setContent(e.target.value)}
                  />
                </div>
                
                <div className="p-4 border-2 border-dashed border-slate-200 rounded-xl text-center bg-slate-50">
                  <label className="cursor-pointer">
                    <div className="text-indigo-600 font-bold hover:underline mb-1">Click to Upload Document</div>
                    <div className="text-xs text-slate-400">PDF, Word, Images (Max 5MB)</div>
                    <input type="file" className="hidden" onChange={handleFileUpload} />
                  </label>
                  {fileUrl && <div className="mt-3 text-xs bg-indigo-100 text-indigo-700 py-1.5 px-3 rounded-lg inline-flex font-medium">✓ File securely attached</div>}
                </div>
              </div>
              <div className="p-6 bg-slate-50 border-t border-slate-100 flex gap-3">
                 <button onClick={() => setActiveTask(null)} className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-bold text-slate-600 hover:bg-slate-100 transition-colors">Cancel</button>
                 <button disabled={isSubmitting} onClick={submitWork} className="flex-1 py-3 bg-indigo-600 rounded-xl font-bold text-white hover:bg-indigo-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2">
                    <Send size={18} /> {isSubmitting ? 'Sending...' : 'Confim Submit'}
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

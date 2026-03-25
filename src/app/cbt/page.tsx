'use client';
import { useState, useEffect } from 'react';
import { useAuthStore } from '../../store/auth';
import { Plus, Edit2, Trash2, Eye, Play, PlusCircle, CheckCircle2 } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function CbtTeacherPage() {
  const { user } = useAuthStore();
  const [exams, setExams] = useState<any[]>([]);
  const [classSubjects, setClassSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  
  // Form State
  const [formData, setFormData] = useState({
    title: '',
    durationMins: 60,
    instructions: '',
    scheduledDate: '',
    classSubjectId: '',
    status: 'PUBLISHED'
  });

  // Question State
  const [isQuestionModalOpen, setIsQuestionModalOpen] = useState(false);
  const [selectedExam, setSelectedExam] = useState<any>(null);
  const [examQuestions, setExamQuestions] = useState<any[]>([]);
  const [attempts, setAttempts] = useState<any[]>([]);
  const [isAttemptsModalOpen, setIsAttemptsModalOpen] = useState(false);
  const [gradingData, setGradingData] = useState({ attemptId: '', score: 0, feedback: '' });
  const [newQuestion, setNewQuestion] = useState({
    question: '',
    points: 1,
    options: [
      { id: 'A', text: '', isCorrect: true },
      { id: 'B', text: '', isCorrect: false },
      { id: 'C', text: '', isCorrect: false },
      { id: 'D', text: '', isCorrect: false },
    ]
  });

  const fetchExams = async () => {
    try {
      const { data } = await api.get('/cbt');
      setExams(data);
    } catch (err) { toast.error('Failed to load exams'); }
    finally { setLoading(false); }
  };

  const fetchDependencies = async () => {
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

  useEffect(() => {
    fetchExams();
    fetchDependencies();
  }, []);

  const fetchAttempts = async (examId: string) => {
    try {
      const { data } = await api.get(`/cbt/attempts/test/${examId}`);
      setAttempts(data);
      setIsAttemptsModalOpen(true);
    } catch (err) { toast.error('Failed to load attempts'); }
  };

  const handleGrade = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch(`/cbt/attempts/${gradingData.attemptId}/grade`, {
        score: gradingData.score,
        feedback: gradingData.feedback
      });
      toast.success('Grade updated');
      setGradingData({ attemptId: '', score: 0, feedback: '' });
      fetchExams(); // Refresh to get updated stats if any
      // Refresh current attempts list
      setAttempts(prev => prev.map(a => a.id === gradingData.attemptId ? {...a, score: gradingData.score, feedback: gradingData.feedback, status: 'GRADED'} : a));
    } catch (err) { toast.error('Failed to update grade'); }
  };

  const fetchQuestions = async (examId: string) => {
    try {
      const { data } = await api.get(`/cbt/${examId}`);
      setSelectedExam(data);
      setExamQuestions(data.questions || []);
      setIsQuestionModalOpen(true);
    } catch (err) { toast.error('Failed to load questions'); }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post(`/cbt/${selectedExam.id}/questions`, newQuestion);
      toast.success('Question added');
      setNewQuestion({
        question: '',
        points: 1,
        options: [
          { id: 'A', text: '', isCorrect: true },
          { id: 'B', text: '', isCorrect: false },
          { id: 'C', text: '', isCorrect: false },
          { id: 'D', text: '', isCorrect: false },
        ]
      });
      fetchQuestions(selectedExam.id);
      fetchExams();
    } catch (err) { toast.error('Failed to add question'); }
  };

  const deleteQuestion = async (qid: string) => {
    try {
      await api.delete(`/cbt/questions/${qid}`);
      fetchQuestions(selectedExam.id);
      fetchExams();
    } catch (err) { toast.error('Failed to delete question'); }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/cbt', formData);
      toast.success('Exam created successfully');
      setIsModalOpen(false);
      fetchExams();
    } catch (err) { toast.error('Failed to create exam'); }
  };

  const deleteExam = async (id: string) => {
    if (!confirm('Are you sure you want to delete this exam?')) return;
    try {
      await api.delete(`/cbt/${id}`);
      toast.success('Exam deleted');
      fetchExams();
    } catch (err) { toast.error('Failed to delete'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Computer Based Test (CBT)</h1>
          <p className="text-slate-500">Manage online exams and question banks</p>
        </div>
        <button 
          onClick={() => setIsModalOpen(true)}
          className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-xl flex items-center gap-2 font-bold shadow-lg shadow-indigo-200 transition-all active:scale-95"
        >
          <Plus size={20} /> New Exam
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {exams.map((exam) => (
          <div key={exam.id} className="bg-white rounded-2xl p-5 shadow-sm border border-slate-100 hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
              <div className="p-3 bg-indigo-50 text-indigo-600 rounded-xl group-hover:bg-indigo-600 group-hover:text-white transition-colors duration-300">
                <Play size={24} />
              </div>
              <div className="flex gap-2">
                <button onClick={() => fetchAttempts(exam.id)} className="p-2 text-indigo-500 hover:text-indigo-700 hover:bg-indigo-50 rounded-lg transition-colors border border-indigo-100 flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-tight">
                   <Eye size={14}/> Attempts
                </button>
                <button onClick={() => deleteExam(exam.id)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={16}/></button>
              </div>
            </div>
            
            <h3 className="font-bold text-slate-900 text-lg mb-1">{exam.title}</h3>
            <p className="text-xs text-slate-500 mb-4 line-clamp-2">{exam.instructions || 'No instructions provided.'}</p>
            
            <div className="space-y-2 mb-6">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                Duration: {exam.durationMins} Mins
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                Scheduled: {new Date(exam.scheduledDate).toLocaleDateString()}
              </div>
              <div className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                Questions: {exam._count.questions}
              </div>
            </div>

            <div className="flex gap-2">
              <button className="flex-1 bg-slate-50 hover:bg-slate-100 text-slate-700 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2">
                <Edit2 size={14}/> Edit Exam
              </button>
              <button 
                onClick={() => fetchQuestions(exam.id)}
                className="flex-1 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 py-2.5 rounded-xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
              >
                <PlusCircle size={14}/> Add Qs
              </button>
            </div>
          </div>
        ))}
        {exams.length === 0 && !loading && (
          <div className="col-span-full bg-white rounded-3xl p-12 text-center border-2 border-dashed border-slate-200">
            <div className="w-20 h-20 bg-indigo-50 rounded-full flex items-center justify-center mx-auto text-indigo-300 mb-4"><Plus size={40}/></div>
            <h3 className="text-lg font-bold text-slate-800 mb-1">No Exams Created</h3>
            <p className="text-slate-500 text-sm max-w-sm mx-auto">Start by creating your first online test to share with your students.</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 bg-slate-50/50">
              <h2 className="text-xl font-bold text-slate-900">Create New Exam</h2>
              <p className="text-xs text-slate-500 font-medium">Configure basic exam settings</p>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Exam Title</label>
                <input 
                  required
                  type="text" 
                  className="w-full bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-3 text-sm transition-all"
                  value={formData.title}
                  onChange={e => setFormData({...formData, title: e.target.value})}
                  placeholder="Final Semester Exam"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Duration (Mins)</label>
                  <input 
                    required
                    type="number" 
                    className="w-full bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-3 text-sm transition-all"
                    value={formData.durationMins}
                    onChange={e => setFormData({...formData, durationMins: parseInt(e.target.value)})}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Date</label>
                  <input 
                    required
                    type="date" 
                    className="w-full bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-3 text-sm transition-all"
                    value={formData.scheduledDate}
                    onChange={e => setFormData({...formData, scheduledDate: e.target.value})}
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Assign to Class</label>
                <select 
                  required
                  className="w-full bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-3 text-sm transition-all appearance-none"
                  value={formData.classSubjectId}
                  onChange={e => setFormData({...formData, classSubjectId: e.target.value})}
                >
                  <option value="">Select Class & Subject</option>
                  {classSubjects.map(cs => (
                    <option key={cs.id} value={cs.id}>{cs.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-1.5">Instructions</label>
                <textarea 
                  className="w-full bg-slate-50 border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-3 text-sm transition-all h-24 resize-none"
                  value={formData.instructions}
                  onChange={e => setFormData({...formData, instructions: e.target.value})}
                />
              </div>
              <div className="flex gap-3 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-600 text-sm transition-all">Cancel</button>
                <button type="submit" className="flex-2 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-100 transition-all active:scale-95">Create Exam</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Question Builder Modal */}
      {isQuestionModalOpen && selectedExam && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
              <div>
                <h2 className="text-xl font-bold text-slate-900">Manage Questions</h2>
                <p className="text-xs text-slate-500 font-medium">{selectedExam.title} • {examQuestions.length} Questions</p>
              </div>
              <button onClick={() => setIsQuestionModalOpen(false)} className="bg-white p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-900 transition-colors">Close</button>
            </div>
            
            <div className="flex-1 overflow-auto flex flex-col md:flex-row divide-x divide-slate-100">
               {/* Left: Add New Question */}
               <div className="w-full md:w-5/12 p-6 bg-slate-50/30">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm italic underline decoration-indigo-200 decoration-2">Add New Question</h3>
                  <form onSubmit={handleAddQuestion} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Question Text</label>
                      <textarea 
                        required
                        className="w-full bg-white border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-3 text-sm transition-all h-24 resize-none shadow-xs"
                        value={newQuestion.question}
                        onChange={e => setNewQuestion({...newQuestion, question: e.target.value})}
                        placeholder="What is the capital of France?"
                      />
                    </div>
                    
                    <div className="space-y-3">
                       <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Options & Key</label>
                       {newQuestion.options.map((opt, idx) => (
                         <div key={opt.id} className="flex gap-2 items-center">
                            <div 
                              onClick={() => {
                                const updated = newQuestion.options.map((o, i) => ({ ...o, isCorrect: i === idx }));
                                setNewQuestion({...newQuestion, options: updated});
                              }}
                              className={`w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer transition-all shrink-0 font-bold text-xs ${opt.isCorrect ? 'bg-green-500 text-white shadow-lg shadow-green-100' : 'bg-slate-100 text-slate-400 hover:bg-slate-200'}`}
                            >
                              {opt.id}
                            </div>
                            <input 
                              required
                              type="text" 
                              className="flex-1 bg-white border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-3 py-2 text-sm transition-all"
                              value={opt.text}
                              placeholder={`Option ${opt.id}...`}
                              onChange={e => {
                                const updated = [...newQuestion.options];
                                updated[idx].text = e.target.value;
                                setNewQuestion({...newQuestion, options: updated});
                              }}
                            />
                         </div>
                       ))}
                    </div>

                    <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-bold text-sm shadow-lg shadow-indigo-100 transition-all active:scale-95 flex items-center justify-center gap-2 mt-4">
                       <Plus size={16}/> Save Question
                    </button>
                  </form>
               </div>

               {/* Right: Question List */}
               <div className="flex-1 p-6 overflow-auto">
                  <h3 className="font-bold text-slate-800 mb-4 flex items-center gap-2 text-sm italic underline decoration-indigo-200 decoration-2">Question Bank</h3>
                  <div className="space-y-4">
                     {examQuestions.map((q, idx) => (
                       <div key={q.id} className="p-4 bg-white border border-slate-100 rounded-2xl shadow-xs relative group/q h-min">
                          <div className="flex justify-between items-start mb-2">
                             <span className="text-[10px] font-bold bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full">Question {idx + 1}</span>
                             <button onClick={() => deleteQuestion(q.id)} className="text-slate-300 hover:text-red-500 transition-colors opacity-0 group-hover/q:opacity-100"><Trash2 size={14}/></button>
                          </div>
                          <p className="text-sm font-bold text-slate-800 mb-3">{q.question}</p>
                          <div className="grid grid-cols-2 gap-2">
                             {(q.options as any[]).map(opt => (
                               <div key={opt.id} className={`p-2 rounded-lg text-[11px] border flex items-center gap-2 ${opt.isCorrect ? 'bg-green-50 border-green-100 text-green-700 font-bold' : 'bg-slate-50 border-slate-100 text-slate-500'}`}>
                                  <span className="opacity-50 font-bold">{opt.id}.</span> {opt.text}
                               </div>
                             ))}
                          </div>
                       </div>
                     ))}
                     {examQuestions.length === 0 && (
                       <div className="text-center py-12 text-slate-400">
                         <p className="text-sm font-medium">No questions added yet.</p>
                         <p className="text-xs">Use the form on the left to start building your exam.</p>
                       </div>
                     )}
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}
      {/* Attempts Modal */}
      {isAttemptsModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
             <div className="p-4 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <div>
                   <h2 className="text-lg font-bold text-slate-900">Student Attempts</h2>
                   <p className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Review and finalize grades</p>
                </div>
                <button onClick={() => setIsAttemptsModalOpen(false)} className="bg-white p-2 rounded-xl border border-slate-200 text-slate-400 hover:text-slate-900 transition-colors">Close</button>
             </div>
             <div className="flex-1 overflow-auto p-4">
                <div className="overflow-x-auto">
                   <table className="w-full text-left text-sm">
                      <thead className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-50/50">
                         <tr>
                            <th className="px-5 py-3">Student</th>
                            <th className="px-5 py-3">Submitted At</th>
                            <th className="px-5 py-3">Auto Score</th>
                            <th className="px-5 py-3">Status</th>
                            <th className="px-5 py-3 text-right">Actions</th>
                         </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-50">
                         {attempts.map((a: any) => (
                            <tr key={a.id} className="hover:bg-slate-50/30 transition-colors">
                               <td className="px-5 py-4 font-semibold text-slate-700">{a.student.firstName} {a.student.lastName}</td>
                               <td className="px-5 py-4 text-xs text-slate-500">{a.endTime ? new Date(a.endTime).toLocaleString() : 'In Progress'}</td>
                               <td className="px-5 py-4">
                                  <span className={`font-bold ${a.score >= 75 ? 'text-emerald-600' : 'text-amber-600'}`}>
                                     {a.score !== null ? a.score.toFixed(1) : '-'}
                                  </span>
                               </td>
                               <td className="px-5 py-4">
                                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold tracking-tighter ${a.status === 'GRADED' ? 'bg-indigo-50 text-indigo-600' : 'bg-slate-100 text-slate-500'}`}>
                                     {a.status}
                                  </span>
                               </td>
                               <td className="px-5 py-4 text-right">
                                  <button 
                                    onClick={() => setGradingData({ attemptId: a.id, score: a.score || 0, feedback: a.feedback || '' })}
                                    className="text-[10px] font-bold text-indigo-600 hover:underline uppercase tracking-tight"
                                  >
                                     Review/Grade
                                  </button>
                               </td>
                            </tr>
                         ))}
                      </tbody>
                   </table>
                </div>
                
                {gradingData.attemptId && (
                   <div className="mt-6 p-5 bg-slate-50 rounded-2xl border border-slate-100 animate-in slide-in-from-bottom-4 duration-300">
                      <div className="flex justify-between items-center mb-4">
                        <h3 className="font-bold text-slate-900 flex items-center gap-2 text-sm uppercase tracking-tight">
                           <Edit2 size={16} className="text-indigo-600" /> Finalize Grade
                        </h3>
                        <button onClick={() => setGradingData({ attemptId: '', score: 0, feedback: '' })} className="text-xs text-slate-400 hover:text-slate-900">Cancel</button>
                      </div>
                      <form onSubmit={handleGrade} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                         <div>
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Official Score</label>
                            <input 
                              type="number" 
                              step="0.1"
                              className="w-full bg-white border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm transition-all font-bold"
                              value={gradingData.score}
                              onChange={e => setGradingData({...gradingData, score: parseFloat(e.target.value)})}
                            />
                         </div>
                         <div className="md:col-span-2">
                            <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1.5">Teacher Comments</label>
                            <input 
                              type="text" 
                              className="w-full bg-white border border-slate-200 outline-none focus:border-indigo-500 rounded-xl px-4 py-2.5 text-sm transition-all"
                              value={gradingData.feedback}
                              onChange={e => setGradingData({...gradingData, feedback: e.target.value})}
                              placeholder="Add feedback for the student..."
                            />
                         </div>
                         <div className="flex items-end">
                            <button type="submit" className="w-full bg-indigo-600 text-white py-2.5 rounded-xl font-bold text-xs shadow-md shadow-indigo-100 hover:bg-indigo-700 transition-all flex items-center justify-center gap-2">
                               <CheckCircle2 size={16}/> Save Result
                            </button>
                         </div>
                      </form>
                   </div>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
}


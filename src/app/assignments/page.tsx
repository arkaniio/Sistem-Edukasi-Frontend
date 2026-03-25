'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, X, Download, Eye, FileText, CheckCircle } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ConfirmModal';

export default function AssignmentsPage() {
  const [assignments, setAssignments] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ title: '', description: '', dueDate: '', classId: '' });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  // Submissions state
  const [activeAssignment, setActiveAssignment] = useState<any>(null);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [subLoading, setSubLoading] = useState(false); 

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resAss, resClass] = await Promise.all([
        api.get('/assignments'),
        api.get('/dashboard/classes')
      ]);
      setAssignments(resAss.data);
      setClasses(resClass.data);
    } catch (err) {
      toast.error('Failed to load assignments');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData() }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.classId) {
      toast.error('Please specify a class for this assignment');
      return;
    }
    try {
      await api.post('/assignments', {
        title: form.title,
        description: form.description,
        dueDate: new Date(form.dueDate).toISOString(),
        classId: form.classId
      });
      toast.success('Assignment created!');
      setModalOpen(false);
      setForm({ title: '', description: '', dueDate: '', classId: '' });
      fetchData();
    } catch (err) { toast.error('Failed to create assignment') }
  };

  const confirmDelete = async () => {
    if(!deleteId) return;
    try {
      await api.delete(`/assignments/${deleteId}`);
      toast.success('Assignment deleted');
      fetchData();
    } catch (err) { toast.error('Failed to delete assignment') }
    setDeleteId(null);
  };

  const viewSubmissions = async (assignment: any) => {
    setActiveAssignment(assignment);
    setSubLoading(true);
    try {
      const { data } = await api.get(`/assignments/${assignment.id}/submissions`);
      // Attach local state for form editing
      setSubmissions(data.map((s:any) => ({ ...s, draftGrade: s.grade || '', draftFeedback: s.feedback || '' })));
    } catch (err) {
      toast.error('Failed to load submissions');
    } finally {
      setSubLoading(false);
    }
  };

  const saveGrade = async (sub: any) => {
    try {
      await api.patch(`/assignments/submissions/${sub.id}/grade`, {
        grade: Number(sub.draftGrade),
        feedback: sub.draftFeedback
      });
      toast.success('Grade saved!');
    } catch (err) {
      toast.error('Failed to save grade');
    }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Manage Assignments</h1>
          <p className="text-sm text-slate-500 mt-1">Review student submissions and assign grades</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-slate-800">
          <Plus size={18} /> New Assignment
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
            <tr>
              <th className="px-6 py-4">Title</th>
              <th className="px-6 py-4">Class</th>
              <th className="px-6 py-4">Due Date</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? <tr><td colSpan={4} className="p-6 text-center text-slate-400">Loading assignments...</td></tr> : 
              assignments.length === 0 ? <tr><td colSpan={4} className="p-6 text-center text-slate-400">No assignments found.</td></tr> :
              assignments.map(a => (
              <tr key={a.id} className="hover:bg-slate-50/50">
                <td className="px-6 py-4 font-medium text-slate-900 flex flex-col">
                  <span>{a.title}</span>
                  <span className="text-xs text-slate-400 font-normal mt-0.5">{a.description}</span>
                </td>
                <td className="px-6 py-4">{a.classSubject?.class?.name || 'Unassigned'}</td>
                <td className="px-6 py-4">{new Date(a.dueDate).toLocaleDateString()}</td>
                <td className="px-6 py-4 text-right flex justify-end gap-3">
                  <button onClick={() => viewSubmissions(a)} className="text-slate-500 hover:text-indigo-600 flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 font-medium rounded-lg cursor-pointer"><Eye size={16} /> Review</button>
                  <button onClick={() => setDeleteId(a.id)} className="text-slate-400 hover:text-red-600 px-2"><Trash2 size={16} /></button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-xl">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-bold text-lg text-slate-900">New Assignment</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Assignment Title</label>
                <input type="text" value={form.title} onChange={e=>setForm({...form, title: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:border-slate-900" required/>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Class</label>
                <select value={form.classId} onChange={e=>setForm({...form, classId: e.target.value})} className="w-full p-2.5 bg-white border border-slate-200 rounded-lg outline-none focus:border-slate-900" required>
                  <option value="">Select a class...</option>
                  {classes.map(c => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Description (optional)</label>
                <textarea rows={2} value={form.description} onChange={e=>setForm({...form, description: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:border-slate-900"/>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Due Date</label>
                <input type="date" value={form.dueDate} onChange={e=>setForm({...form, dueDate: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:border-slate-900" required/>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800">Save</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Submissions Panel */}
      {activeAssignment && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex justify-end">
           <div className="w-full max-w-2xl bg-white h-full shadow-2xl flex flex-col animate-in slide-in-from-right duration-300">
              <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
                <div>
                  <h2 className="font-bold text-xl text-slate-900">{activeAssignment.title}</h2>
                  <p className="text-sm text-slate-500">Student Submissions</p>
                </div>
                <button onClick={() => setActiveAssignment(null)} className="p-2 border border-slate-200 bg-white rounded-lg text-slate-600 hover:bg-slate-100"><X size={20}/></button>
              </div>

              <div className="flex-1 overflow-auto p-6">
                {subLoading ? (
                  <div className="text-center py-12 text-slate-500">Loading submissions...</div>
                ) : submissions.length === 0 ? (
                  <div className="text-center py-12 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-slate-500">
                    <FileText size={48} className="mx-auto text-slate-300 mb-4" />
                    No students have submitted this assignment yet.
                  </div>
                ) : (
                  <div className="space-y-6">
                    {submissions.map((sub, i) => (
                      <div key={sub.id} className="bg-white border border-slate-200 p-5 rounded-2xl shadow-sm">
                        <div className="flex justify-between items-start mb-4">
                           <div className="flex items-center gap-3">
                              <div className="w-10 h-10 bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold rounded-full">
                                {sub.student.firstName[0]}
                              </div>
                              <div>
                                <h4 className="font-bold text-slate-900">{sub.student.firstName} {sub.student.lastName}</h4>
                                <p className="text-xs text-slate-500">Submitted on: {new Date(sub.submittedAt).toLocaleString()}</p>
                              </div>
                           </div>
                           <div className="flex gap-2">
                             {sub.fileUrl && (
                               <a href={sub.fileUrl} download className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-100 text-slate-700 font-medium text-xs rounded-lg hover:bg-slate-200">
                                 <Download size={14} /> Download Attachment
                               </a>
                             )}
                           </div>
                        </div>
                        {sub.content && (
                          <div className="p-4 bg-slate-50 rounded-xl text-sm text-slate-700 mb-4 border border-slate-100 whitespace-pre-wrap">
                            {sub.content}
                          </div>
                        )}
                        
                        <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                          <label className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-2 block">Teacher Grading</label>
                          <div className="flex gap-3">
                            <input 
                              type="number" 
                              placeholder="Score (0-100)" 
                              className="w-32 px-3 py-2 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg text-sm font-medium"
                              value={sub.draftGrade}
                              onChange={(e) => {
                                 const updated = [...submissions];
                                 updated[i].draftGrade = e.target.value;
                                 setSubmissions(updated);
                              }}
                            />
                            <input 
                              type="text" 
                              placeholder="Add feedback notes (optional)..." 
                              className="flex-1 px-3 py-2 border border-slate-200 focus:border-indigo-500 outline-none rounded-lg text-sm"
                              value={sub.draftFeedback}
                              onChange={(e) => {
                                 const updated = [...submissions];
                                 updated[i].draftFeedback = e.target.value;
                                 setSubmissions(updated);
                              }}
                            />
                            <button 
                              onClick={() => saveGrade(sub)}
                              className="bg-indigo-600 text-white px-4 shrink-0 font-medium text-sm rounded-lg hover:bg-indigo-700 flex items-center gap-2"
                            >
                              <CheckCircle size={16} /> Save
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
           </div>
        </div>
      )}

      <ConfirmModal 
        isOpen={!!deleteId} 
        title="Delete Assignment" 
        message="Are you sure you want to completely remove this assignment record?"
        onConfirm={confirmDelete} 
        onCancel={() => setDeleteId(null)} 
      />
    </div>
  );
}

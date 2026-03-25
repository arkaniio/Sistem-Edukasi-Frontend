'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ConfirmModal';

export default function StudentsPage() {
  const [students, setStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ firstName: '', lastName: '', classId: '' });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [resStudents, resClasses] = await Promise.all([
        api.get('/students'),
        api.get('/classes')
      ]);
      setStudents(resStudents.data);
      setClasses(resClasses.data);
    } catch (err) {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData() }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/students', form);
      toast.success('Student added successfully!');
      setModalOpen(false);
      setForm({ firstName: '', lastName: '', classId: '' });
      fetchData();
    } catch (err) { toast.error('Failed to save student') }
  };

  const confirmDelete = async () => {
    if(!deleteId) return;
    try {
      await api.delete(`/students/${deleteId}`);
      toast.success('Student deleted');
      fetchData();
    } catch (err) { toast.error('Failed to delete student') }
    setDeleteId(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Students Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage student records and class assignments</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-slate-800">
          <Plus size={18} /> Add Student
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
            <tr>
              <th className="px-6 py-4">Name</th>
              <th className="px-6 py-4">Class</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? <tr><td colSpan={3} className="p-6 text-center text-slate-400">Loading students...</td></tr> : 
              students.length === 0 ? <tr><td colSpan={3} className="p-6 text-center text-slate-400">No students found.</td></tr> :
              students.map(s => (
              <tr key={s.id} className="hover:bg-slate-50/50">
                <td className="px-6 py-4 font-medium text-slate-900">{s.firstName} {s.lastName}</td>
                <td className="px-6 py-4">
                  <span className="bg-blue-50 text-blue-700 px-3 py-1.5 rounded-full text-xs font-semibold border border-blue-100">{s.class?.name || 'Unassigned'}</span>
                </td>
                <td className="px-6 py-4 text-right flex justify-end gap-3">
                  <button className="text-slate-400 hover:text-blue-600"><Edit2 size={16} /></button>
                  <button onClick={() => setDeleteId(s.id)} className="text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>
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
              <h3 className="font-bold text-lg text-slate-900">Add New Student</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">First Name</label>
                <input type="text" value={form.firstName} onChange={e=>setForm({...form, firstName: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:border-slate-900" required/>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Last Name</label>
                <input type="text" value={form.lastName} onChange={e=>setForm({...form, lastName: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:border-slate-900" required/>
              </div>
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Assign Class</label>
                <select value={form.classId} onChange={e=>setForm({...form, classId: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:border-slate-900 bg-white" required>
                  <option value="">Select a class</option>
                  {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800">Save Student</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal 
        isOpen={!!deleteId} 
        title="Delete Student" 
        message="Are you sure you want to delete this student permanently?"
        onConfirm={confirmDelete} 
        onCancel={() => setDeleteId(null)} 
      />
    </div>
  );
}

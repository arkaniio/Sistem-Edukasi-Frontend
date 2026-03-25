'use client';
import { useState, useEffect } from 'react';
import { Plus, Trash2, Edit2, X } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';
import ConfirmModal from '../../components/ConfirmModal';

export default function ClassesPage() {
  const [classes, setClasses] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState({ name: '' });
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/classes');
      setClasses(data);
    } catch (err) {
      toast.error('Failed to fetch classes');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchData() }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/classes', form);
      toast.success('Class saved successfully!');
      setModalOpen(false);
      setForm({ name: '' });
      fetchData();
    } catch (err) { toast.error('Failed to save class') }
  };

  const confirmDelete = async () => {
    if(!deleteId) return;
    try {
      await api.delete(`/classes/${deleteId}`);
      toast.success('Class deleted');
      fetchData();
    } catch (err) { toast.error('Failed to delete') }
    setDeleteId(null);
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Classes Management</h1>
          <p className="text-sm text-slate-500 mt-1">Manage active classes and overview</p>
        </div>
        <button onClick={() => setModalOpen(true)} className="bg-slate-900 text-white px-4 py-2.5 rounded-lg text-sm font-semibold flex items-center gap-2 hover:bg-slate-800">
          <Plus size={18} /> Create Class
        </button>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <table className="w-full text-left text-sm text-slate-600">
          <thead className="bg-slate-50 border-b border-slate-200 text-slate-500 font-medium">
            <tr>
              <th className="px-6 py-4">Class Name</th>
              <th className="px-6 py-4">Total Students</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? <tr><td colSpan={3} className="p-6 text-center text-slate-400">Loading classes...</td></tr> : 
              classes.length === 0 ? <tr><td colSpan={3} className="p-6 text-center text-slate-400">No classes found.</td></tr> :
              classes.map(c => (
              <tr key={c.id} className="hover:bg-slate-50/50">
                <td className="px-6 py-4 font-medium text-slate-900">{c.name}</td>
                <td className="px-6 py-4">{c._count?.students || 0} Students</td>
                <td className="px-6 py-4 text-right flex justify-end gap-3">
                  <button className="text-slate-400 hover:text-blue-600"><Edit2 size={16} /></button>
                  <button onClick={() => setDeleteId(c.id)} className="text-slate-400 hover:text-red-600"><Trash2 size={16} /></button>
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
              <h3 className="font-bold text-lg text-slate-900">Create New Class</h3>
              <button onClick={() => setModalOpen(false)} className="text-slate-400 hover:text-slate-700"><X size={20}/></button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="text-sm font-semibold text-slate-700 block mb-1.5">Class Name</label>
                <input type="text" value={form.name} onChange={e=>setForm({name: e.target.value})} className="w-full p-2.5 border border-slate-200 rounded-lg outline-none focus:border-slate-900" placeholder="e.g., Primary 6A" required/>
              </div>
              <div className="pt-4 flex gap-3">
                <button type="button" onClick={() => setModalOpen(false)} className="flex-1 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-semibold hover:bg-slate-50">Cancel</button>
                <button type="submit" className="flex-1 py-2.5 bg-slate-900 text-white rounded-lg font-semibold hover:bg-slate-800">Save Class</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <ConfirmModal 
        isOpen={!!deleteId} 
        title="Delete Class" 
        message="Are you sure you want to delete this class? This action cannot be undone."
        onConfirm={confirmDelete} 
        onCancel={() => setDeleteId(null)} 
      />
    </div>
  );
}

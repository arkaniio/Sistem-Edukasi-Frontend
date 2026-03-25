'use client';
import { useEffect, useState } from 'react';
import { Bell, Calendar, User, Search, Filter } from 'lucide-react';
import api from '../../lib/api';
import { useAuthStore } from '../../store/auth';
import toast from 'react-hot-toast';

export default function StudentAnnouncementsPage() {
  const { user } = useAuthStore();
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchAnnouncements = async () => {
      try {
        const { data } = await api.get('/announcements');
        setAnnouncements(data);
      } catch (err) {
        toast.error('Failed to load announcements');
      } finally {
        setLoading(false);
      }
    };
    fetchAnnouncements();
  }, []);

  const filteredAnnouncements = announcements.filter(a => 
    a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
    a.content.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div className="flex items-center justify-center p-20 text-slate-400">Loading notices...</div>;

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">School Notice Board</h1>
          <p className="text-sm text-slate-500 mt-1">Stay updated with the latest news and class broadcasts.</p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
          <input 
            type="text" 
            placeholder="Search notices..." 
            className="pl-10 pr-4 py-2.5 bg-white border border-slate-200 rounded-xl text-sm focus:border-indigo-500 outline-none w-full md:w-64 transition-all shadow-sm"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {filteredAnnouncements.map((note) => (
          <div key={note.id} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
            <div className="flex justify-between items-start mb-4">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${note.classSubject ? 'bg-indigo-50 text-indigo-600' : 'bg-amber-50 text-amber-600'}`}>
                {note.classSubject ? `${note.classSubject.class?.name || 'Unknown'} / ${note.classSubject.subject?.name || 'Unknown'}` : 'School Wide'}
              </span>
              <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                <Calendar size={14} /> {new Date(note.createdAt).toLocaleDateString()}
              </span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 mb-2 group-hover:text-indigo-600 transition-colors">{note.title}</h2>
            <p className="text-slate-600 text-sm leading-relaxed whitespace-pre-wrap">{note.content}</p>
            
            <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-xs font-bold text-slate-500 uppercase font-mono">
                  {note.teacher?.firstName?.[0] || 'U'}
                </div>
                <div>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-tight">Posted By</p>
                  <p className="text-xs font-semibold text-slate-700">{note.teacher?.firstName || 'Unknown'} {note.teacher?.lastName || ''}</p>
                </div>
              </div>
              <Bell size={18} className="text-slate-200 group-hover:text-indigo-400 transition-colors" />
            </div>
          </div>
        ))}

        {filteredAnnouncements.length === 0 && (
          <div className="text-center py-20 bg-white rounded-3xl border border-dashed border-slate-200">
            <Bell size={48} className="mx-auto text-slate-200 mb-4 opacity-50" />
            <h3 className="text-lg font-bold text-slate-400">No notices found</h3>
            <p className="text-sm text-slate-400 mt-1">Try searching for something else or check back later.</p>
          </div>
        )}
      </div>
    </div>
  );
}

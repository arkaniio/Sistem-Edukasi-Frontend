'use client';
import { useState, useEffect, useMemo } from 'react';
import { useAuthStore } from '../../store/auth';
import { Plus, FileText, Download, Search, BookOpen, ExternalLink, FileVideo, FileImage, FileStack, Calendar, Clock, Loader2, UploadCloud, Filter } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function ResourcesPage() {
  const { user } = useAuthStore();
  const [resources, setResources] = useState<any[]>([]);
  const [classSubjects, setClassSubjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploadLoading, setUploadLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    type: 'DOCUMENT',
    description: '',
    accessLevel: 'CLASS',
    classSubjectId: '',
    file: null as File | null
  });

  const fetchResources = async () => {
    try {
      const endpoint = user?.role === 'STUDENT' ? '/resources/student' : '/resources';
      console.log('[DEBUG] Fetching resources from:', endpoint);
      const { data } = await api.get(endpoint);
      console.log('[DEBUG] Resources received:', data);
      setResources(data);
    } catch (err) { 
      console.error('[DEBUG] Fetch resources error:', err);
      toast.error('Failed to load resources'); 
    } finally { 
      setLoading(false); 
    }
  };

  const fetchDependencies = async () => {
    try {
      if (user?.role === 'TEACHER') {
        console.log('[DEBUG] Fetching classes...');
        const { data } = await api.get('/classes');
        console.log('[DEBUG] Classes received:', data);
        
        const flattened = data.flatMap((c: any) => 
          (c.subjects || []).map((s: any) => ({
            id: s.id,
            name: `${(c.name || 'Unnamed Class')}`
          }))
        );
        
        console.log('[DEBUG] Flattened subjects:', flattened);
        setClassSubjects(flattened);
      }
    } catch (err) { 
        console.error('[DEBUG] Fetch dependencies error:', err);
    }
  };

  useEffect(() => {
    if (user) {
      fetchResources();
      fetchDependencies();
    }
  }, [user]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.file && formData.type !== 'LINK') {
      toast.error('Please select a file to upload');
      return;
    }

    setUploadLoading(true);
    const data = new FormData();
    data.append('title', formData.title);
    data.append('type', formData.type);
    data.append('description', formData.description);
    data.append('accessLevel', formData.accessLevel);
    data.append('classSubjectId', formData.classSubjectId);
    if (formData.file) {
      data.append('file', formData.file);
    }

    try {
      await api.post('/resources', data, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      toast.success('Resource shared successfully');
      setIsModalOpen(false);
      setFormData({ title: '', type: 'DOCUMENT', description: '', accessLevel: 'CLASS', classSubjectId: '', file: null });
      fetchResources();
    } catch (err) { 
      toast.error('Failed to save resource'); 
    } finally {
      setUploadLoading(false);
    }
  };

  const getIcon = (type: string) => {
    switch (type.toUpperCase()) {
      case 'VIDEO': return <FileVideo size={24} />;
      case 'IMAGE': return <FileImage size={24} />;
      case 'LINK': return <ExternalLink size={24} />;
      case 'PPT': case 'DOCUMENT': return <FileText size={24} />;
      default: return <FileStack size={24} />;
    }
  };

  const groupedResources = useMemo(() => {
    const filtered = resources.filter(res => 
      res.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (res.classSubject?.subject?.name || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisWeekStart = new Date(today);
    thisWeekStart.setDate(today.getDate() - today.getDay());
    const thisMonthStart = new Date(today.getFullYear(), today.getMonth(), 1);

    const groups: { [key: string]: any[] } = { 'Today': [], 'This Week': [], 'This Month': [], 'Older': [] };

    filtered.forEach(res => {
      const date = new Date(res.createdAt);
      if (date >= today) groups['Today'].push(res);
      else if (date >= thisWeekStart) groups['This Week'].push(res);
      else if (date >= thisMonthStart) groups['This Month'].push(res);
      else groups['Older'].push(res);
    });
    return groups;
  }, [resources, searchTerm]);

  return (
    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in duration-700 pb-12">
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Learning Hub</h1>
          <p className="text-slate-500 font-medium">Explore and manage your educational arsenal</p>
        </div>
        
        <div className="flex items-center gap-4 w-full lg:w-auto">
          <div className="relative flex-1 lg:w-80">
             <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
             <input 
               type="text" 
               placeholder="Search materials..." 
               className="w-full bg-slate-50 border border-slate-200 outline-none focus:bg-white focus:border-indigo-500 rounded-2xl py-3 pl-12 pr-4 text-sm font-medium transition-all shadow-sm"
               value={searchTerm}
               onChange={e => setSearchTerm(e.target.value)}
             />
          </div>
          {user?.role === 'TEACHER' && (
            <button 
              onClick={() => setIsModalOpen(true)}
              className="bg-slate-900 hover:bg-slate-800 text-white px-6 py-3 rounded-2xl flex items-center gap-2 font-bold shadow-xl transition-all active:scale-95 whitespace-nowrap"
            >
              <Plus size={20} /> Share
            </button>
          )}
        </div>
      </div>

      <div className="space-y-12">
        {Object.entries(groupedResources).map(([title, items]) => (
          items.length > 0 && (
            <div key={title} className="space-y-6">
              <div className="flex items-center gap-3">
                <div className="h-px flex-1 bg-slate-100" />
                <h2 className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">{title}</h2>
                <div className="h-px flex-1 bg-slate-100" />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {items.map((res) => (
                  <ResourceCard key={res.id} res={res} getIcon={getIcon} />
                ))}
              </div>
            </div>
          )
        ))}
        
        {loading && (
          <div className="flex flex-col items-center justify-center py-24 space-y-4">
            <Loader2 size={40} className="animate-spin text-indigo-600" />
            <p className="text-slate-500 font-bold animate-pulse">Syncing Hub...</p>
          </div>
        )}

        {!loading && Object.values(groupedResources).every(g => g.length === 0) && (
           <div className="bg-white rounded-[3rem] p-24 text-center border-2 border-dashed border-slate-100">
              <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto text-slate-200 mb-6 font-black tracking-tighter">
                 <FileStack size={48}/>
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-2">Shelf is Empty</h3>
              <p className="text-slate-500 text-sm max-w-xs mx-auto font-medium">No materials found. Be the first to start sharing educational resources!</p>
           </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-300">
            <div className="p-8 border-b border-slate-100 bg-slate-50/50 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-black text-slate-900 tracking-tight">Share Material</h2>
                <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Broadcast new learning content</p>
              </div>
              <button onClick={() => setIsModalOpen(false)} className="w-10 h-10 flex items-center justify-center bg-white border border-slate-100 rounded-full text-slate-400 hover:text-slate-900 shadow-sm transition-all hover:rotate-90">×</button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-8 space-y-6">
              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Title</label>
                  <input required type="text" className="w-full bg-slate-50 border border-slate-200 outline-none focus:bg-white focus:border-indigo-500 rounded-2xl px-5 py-3.5 text-sm font-bold transition-all shadow-sm"
                    value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g., Quantum Physics Module 1" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Material Type</label>
                    <div className="relative">
                      <select className="w-full bg-slate-50 border border-slate-200 outline-none focus:bg-white focus:border-indigo-500 rounded-2xl px-5 py-3.5 text-sm font-bold transition-all appearance-none shadow-sm"
                        value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                        <option value="DOCUMENT">Document (PDF/Doc)</option>
                        <option value="PPT">Presentation (PPT)</option>
                        <option value="VIDEO">Video Content</option>
                        <option value="IMAGE">Visual Asset</option>
                        <option value="LINK">External Link</option>
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"><Filter size={14} /></div>
                    </div>
                  </div>
                  <div>
                    <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Target Class</label>
                    <div className="relative">
                      <select required className="w-full bg-slate-50 border border-slate-200 outline-none focus:bg-white focus:border-indigo-500 rounded-2xl px-5 py-3.5 text-sm font-bold transition-all appearance-none shadow-sm"
                        value={formData.classSubjectId} onChange={e => setFormData({...formData, classSubjectId: e.target.value})}>
                        <option value="">Select Class</option>
                        {classSubjects.map(cs => (
                          <option key={cs.id} value={cs.id}>{cs.name}</option>
                        ))}
                      </select>
                      <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400"><BookOpen size={14} /></div>
                    </div>
                  </div>
                </div>

                <div>
                   <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">File Attachment</label>
                   <div className="relative group/upload">
                      <input type="file" id="file-upload" className="hidden" onChange={e => setFormData({...formData, file: e.target.files?.[0] || null})} />
                      <label htmlFor="file-upload" className={`w-full flex flex-col items-center justify-center border-2 border-dashed rounded-3xl p-6 transition-all cursor-pointer ${formData.file ? 'border-indigo-500 bg-indigo-50/30' : 'border-slate-200 bg-slate-50 hover:border-indigo-400 hover:bg-slate-100'}`}>
                         <UploadCloud className={`mb-2 ${formData.file ? 'text-indigo-600' : 'text-slate-400'}`} size={32} />
                         <p className="text-xs font-bold text-slate-600">{formData.file ? formData.file.name : 'Upload files or Drag & Drop'}</p>
                         <p className="text-[9px] text-slate-400 mt-1 uppercase font-black tracking-tighter">PDF, PPT, DOC, Video, Image</p>
                      </label>
                   </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2 ml-1">Description</label>
                  <textarea className="w-full bg-slate-50 border border-slate-200 outline-none focus:bg-white focus:border-indigo-500 rounded-2xl px-5 py-3.5 text-sm font-bold transition-all h-24 resize-none shadow-sm"
                    value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Describe the materials..." />
                </div>
              </div>

              <div className="flex gap-4 pt-4">
                <button type="button" onClick={() => setIsModalOpen(false)} className="flex-1 py-4 bg-slate-100 hover:bg-slate-200 rounded-2xl font-black text-slate-500 text-xs uppercase tracking-widest transition-all">Cancel</button>
                <button type="submit" disabled={uploadLoading} className="flex-2 py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 disabled:opacity-70">
                  {uploadLoading ? (<><Loader2 size={18} className="animate-spin" /> Sharing...</>) : (<>Publish Material</>)}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function ResourceCard({ res, getIcon }: { res: any, getIcon: any }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const description = res.description || 'Access this curated educational resource shared specifically for your educational advancement.';
  const isLong = description.length > 120;

  return (
    <div className="bg-white rounded-4xl p-6 shadow-sm border border-slate-100 hover:shadow-2xl hover:shadow-indigo-500/5 transition-all group relative overflow-hidden flex flex-col h-full">
      <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/5 blur-3xl rounded-full -mr-16 -mt-16 transition-transform group-hover:scale-150" />
      
      <div className="flex justify-between items-start mb-6">
        <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-sm ${
          res.type === 'VIDEO' ? 'bg-red-50 text-red-600' : 
          res.type === 'IMAGE' ? 'bg-amber-50 text-amber-600' : 
          res.type === 'LINK' ? 'bg-blue-50 text-blue-600' : 
          'bg-indigo-50 text-indigo-600'
        } group-hover:scale-110 transition-transform`}>
          {getIcon(res.type)}
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[10px] font-black px-3 py-1 bg-slate-50 text-slate-400 rounded-full uppercase tracking-widest border border-slate-100">{res.type}</span>
          <div className="mt-2 flex items-center gap-1.5 text-slate-400">
            <Clock size={12} />
            <span className="text-[10px] font-bold">{new Date(res.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
          </div>
        </div>
      </div>

      <h3 className="font-bold text-slate-900 text-lg mb-2 group-hover:text-indigo-600 transition-colors line-clamp-1">{res.title}</h3>
      <div className="flex items-center gap-2 mb-4">
        <span className="text-[10px] font-bold text-slate-400">{res.classSubject?.class?.name}</span>
      </div>
      
      <div className="flex-1">
        <p className={`text-xs text-slate-500 mb-2 leading-relaxed ${!isExpanded ? 'line-clamp-2' : ''}`}>
          {description}
        </p>
        {isLong && (
          <button 
            onClick={() => setIsExpanded(!isExpanded)}
            className="text-[10px] font-black text-indigo-600 uppercase tracking-tighter hover:underline mb-6"
          >
            {isExpanded ? 'Sembunyikan' : 'Lihat Selengkapnya'}
          </button>
        )}
      </div>
      
      <div className="flex items-center justify-between pt-5 border-t border-slate-50 mt-auto">
         <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-linear-to-br from-indigo-500 to-blue-600 flex items-center justify-center text-xs font-bold text-white shadow-md border-2 border-white">
              {res.teacher?.firstName?.[0] || 'T'}
            </div>
            <div>
              <p className="text-[10px] font-black text-slate-900 uppercase tracking-tight">{res.teacher?.firstName} {res.teacher?.lastName || ''}</p>
              <p className="text-[9px] font-bold text-slate-400">Uploader</p>
            </div>
         </div>
         
         <a 
           href={res.fileUrl.startsWith('http') ? res.fileUrl : `http://127.0.0.1:9000${res.fileUrl}`}
           target="_blank"  rel="noopener noreferrer"
           className="flex items-center gap-2 bg-slate-50 hover:bg-indigo-600 hover:text-white text-slate-900 px-4 py-2 rounded-xl font-bold text-[10px] transition-all group/btn"
         >
           <Download size={14} /> VIEW
         </a>
      </div>
    </div>
  );
}

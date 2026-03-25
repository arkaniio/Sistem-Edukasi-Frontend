'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/auth';
import api from '../../lib/api';
import Link from 'next/link';
import { Loader2, ArrowRight, UserPlus, BookOpen, UserCircle } from 'lucide-react';

export default function RegisterPage() {
  const [role, setRole] = useState<'TEACHER' | 'STUDENT'>('TEACHER');
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', password: '', classId: '' });
  const [classes, setClasses] = useState<any[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [userCount, setUserCount] = useState<number | null>(null);
  const router = useRouter();
  const login = useAuthStore(s => s.login);

  useEffect(() => {
    api.get('/auth/classes').then(res => setClasses(res.data)).catch(err => console.error(err));
    api.get('/auth/user-count').then(res => setUserCount(res.data)).catch(err => console.error(err));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const payload: any = { ...form, role };
      if (role === 'TEACHER') delete payload.classId;
      
      await api.post('/auth/register', payload);
      const { data } = await api.post('/auth/login', { email: form.email, password: form.password });
      login(data.access_token, data.user);
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex bg-slate-50">
      
      {/* Left side: Premium Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center items-center bg-linear-to-br from-indigo-700 via-blue-800 to-slate-900 relative overflow-hidden p-12 text-center text-white">
         {/* Decorative Background Elements */}
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/20 rounded-full blur-3xl" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/20 rounded-full blur-3xl" />
         
         <div className="z-10 w-24 h-24 mb-8 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl flex items-center justify-center relative hover:scale-105 transition-transform cursor-default">
            <span className="text-white font-black text-4xl">SP</span>
            <div className="absolute inset-0 bg-white/20 rounded-3xl blur-md -z-10" />
         </div>
         <h1 className="text-4xl lg:text-5xl font-black mb-6 leading-tight max-w-lg z-10">
           Mulai Perjalanan Akademik Anda
         </h1>
         <p className="text-indigo-100 text-lg max-w-md z-10 opacity-90 leading-relaxed">
           Bergabunglah dengan Sistem Edukasi Pembelajaran. Platform manajemen kelas interaktif terdepan untuk sekolah Anda.
         </p>
         
         <div className="mt-16 flex items-center gap-6 z-10">
            <div className="flex -space-x-4">
               {[1,2,3,4].map(i => (
                 <div key={i} className={`w-12 h-12 rounded-full border-2 border-indigo-800 bg-slate-${i*100} flex items-center justify-center overflow-hidden`}>
                    <img src={`https://api.dicebear.com/7.x/avataaars/svg?seed=User${i}`} alt="user" className="w-full h-full object-cover"/>
                 </div>
               ))}
            </div>
            <div className="text-left">
              <div className="flex items-center gap-1 text-yellow-400">{'★'.repeat(5)}</div>
              <p className="text-sm font-semibold text-indigo-100 italic">Bergabung dengan {userCount !== null ? (userCount > 1000 ? `${userCount.toLocaleString()}+` : `${userCount}+`) : '...'} pengguna</p>
            </div>
         </div>
      </div>

      {/* Right side: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto max-h-screen">
        <div className="w-full max-w-md animate-in slide-in-from-right-8 fade-in duration-700">
          
          <div className="lg:hidden w-16 h-16 bg-linear-to-br from-indigo-600 to-blue-700 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-600/30">
            <span className="text-white font-black text-2xl">SP</span>
          </div>

          <h2 className="text-3xl font-black text-slate-900 mb-2">Create Account</h2>
          <p className="text-slate-500 mb-8 font-medium">Lengkapi data diri Anda sesuai peran yang dipilih.</p>
          
          <div className="flex bg-slate-100 p-1.5 rounded-2xl mb-8 relative">
            <div className={`absolute top-1.5 bottom-1.5 w-[calc(50%-6px)] bg-white shadow-md rounded-xl transition-all duration-300 ease-in-out ${role === 'STUDENT' ? 'translate-x-[calc(100%+6px)]' : 'translate-x-0'}`}></div>
            <button type="button" onClick={() => setRole('TEACHER')} className={`flex-1 py-3 text-sm font-bold rounded-xl relative z-10 flex flex-col items-center gap-1 transition-colors ${role === 'TEACHER' ? 'text-indigo-700' : 'text-slate-500 hover:text-slate-800'}`}>
              <UserCircle size={20} /> Guru
            </button>
            <button type="button" onClick={() => setRole('STUDENT')} className={`flex-1 py-3 text-sm font-bold rounded-xl relative z-10 flex flex-col items-center gap-1 transition-colors ${role === 'STUDENT' ? 'text-indigo-700' : 'text-slate-500 hover:text-slate-800'}`}>
              <BookOpen size={20} /> Siswa
            </button>
          </div>

          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm border border-red-100 font-bold flex items-center gap-2 animate-in zoom-in-95 duration-200">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-2 gap-4">
              <div className="group">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2 transition-colors group-focus-within:text-indigo-600">First Name</label>
                <input type="text" value={form.firstName} onChange={e => setForm({...form, firstName: e.target.value})} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium" placeholder="John" required />
              </div>
              <div className="group">
                <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2 transition-colors group-focus-within:text-indigo-600">Last Name</label>
                <input type="text" value={form.lastName} onChange={e => setForm({...form, lastName: e.target.value})} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium" placeholder="Doe" required />
              </div>
            </div>
            
            {role === 'STUDENT' && (
               <div className="group animate-in fade-in slide-in-from-top-4 duration-300">
                 <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2 transition-colors group-focus-within:text-indigo-600">Kelas Fisika</label>
                 <select value={form.classId} onChange={e=>setForm({...form, classId: e.target.value})} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium appearance-none" required>
                   <option value="" disabled>-- Pilih kelas Anda terdaftar --</option>
                   {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                 </select>
               </div>
            )}

            <div className="group">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2 transition-colors group-focus-within:text-indigo-600">Email Address</label>
              <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium" placeholder={`akunku_${role.toLowerCase()}@sekolah.com`} required />
            </div>
            <div className="group">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2 transition-colors group-focus-within:text-indigo-600">Password</label>
              <input type="password" value={form.password} onChange={e => setForm({...form, password: e.target.value})} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium tracking-widest" placeholder="••••••••" minLength={6} required />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 disabled:shadow-none mt-6 flex items-center justify-center gap-2 group relative overflow-hidden">
              <div className="absolute inset-0 w-full h-full bg-indigo-500/30 blur-xl opacity-0 hover:opacity-100 transition-opacity"></div>
              {loading ? (
                <><Loader2 size={20} className="animate-spin" /> Menyiapkan Akun...</>
              ) : (
                <>Daftar sebagai {role === 'TEACHER' ? 'Guru' : 'Siswa'} <UserPlus size={18} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>
          
          <p className="text-center mt-8 text-sm text-slate-500 font-medium">Sudah memiliki akun? <Link href="/login" className="text-indigo-600 hover:text-indigo-800 font-bold transition-colors">Sign In disini</Link></p>
        </div>
      </div>
    </div>
  );
}

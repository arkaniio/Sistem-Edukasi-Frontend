'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthStore } from '../../store/auth';
import api from '../../lib/api';
import Link from 'next/link';
import { ArrowRight, Loader2 } from 'lucide-react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const login = useAuthStore(s => s.login);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/auth/login', { email, password });
      login(data.access_token, data.user);
      router.push('/');
    } catch (err: any) {
      setError(err.response?.data?.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full min-h-screen flex bg-slate-50">
      
      {/* Left side: Premium Branding (Hidden on mobile) */}
      <div className="hidden lg:flex w-1/2 flex-col justify-center items-center bg-linear-to-br from-indigo-700 via-blue-800 to-slate-900 relative overflow-hidden p-12 text-center text-white">
         <div className="absolute top-[-10%] left-[-10%] w-[50%] h-[50%] bg-blue-500/20 rounded-full blur-3xl" />
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-indigo-500/20 rounded-full blur-3xl" />
         
         <div className="z-10 w-24 h-24 mb-8 bg-white/10 backdrop-blur-md rounded-3xl border border-white/20 shadow-2xl flex items-center justify-center relative hover:scale-105 transition-transform cursor-default">
            <span className="text-white font-black text-4xl">SP</span>
            <div className="absolute inset-0 bg-white/20 rounded-3xl blur-md -z-10" />
         </div>
         <h1 className="text-4xl lg:text-5xl font-black mb-6 leading-tight max-w-lg z-10">
           Sistem Edukasi Pembelajaran
         </h1>
         <p className="text-indigo-100 text-lg max-w-md z-10 opacity-90 leading-relaxed">
           Masuk kembali untuk mengelola tugas, absen, dan rekap murid dalam ekosistem akademik interaktif.
         </p>
         
         <div className="mt-16 bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl max-w-sm text-left z-10">
            <p className="italic text-indigo-50 leading-relaxed">"Sangat membantu saya merekap laporan kelas bulanan dan mengirim nilai langsung ke murid!"</p>
            <div className="mt-4 flex items-center gap-3">
              <div className="w-10 h-10 bg-indigo-500 rounded-full flex items-center justify-center font-bold">GT</div>
              <div>
                <h4 className="font-bold text-sm">Guru Teladan</h4>
                <p className="text-xs text-indigo-200">Pengampu Fisika</p>
              </div>
            </div>
         </div>
      </div>

      {/* Right side: Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white overflow-y-auto max-h-screen">
        <div className="w-full max-w-md animate-in slide-in-from-right-8 fade-in duration-700">
          
          <div className="lg:hidden w-16 h-16 bg-linear-to-br from-indigo-600 to-blue-700 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-600/30">
            <span className="text-white font-black text-2xl">SP</span>
          </div>

          <h2 className="text-3xl font-black text-slate-900 mb-2">Welcome Back</h2>
          <p className="text-slate-500 mb-8 font-medium">Please sign in to access your portal.</p>
          
          {error && (
            <div className="bg-red-50 text-red-600 p-4 rounded-xl mb-6 text-sm border border-red-100 font-bold flex items-center gap-2 animate-in zoom-in-95 duration-200">
              <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> {error}
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="group">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2 transition-colors group-focus-within:text-indigo-600">Email Address</label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium" placeholder="akunku@sekolah.com" required />
            </div>
            <div className="group">
              <label className="text-xs font-bold uppercase tracking-wider text-slate-500 block mb-2 transition-colors group-focus-within:text-indigo-600">Password</label>
              <input type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:bg-white focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 transition-all font-medium tracking-widest" placeholder="••••••••" required />
            </div>

            <button type="submit" disabled={loading} className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold hover:bg-slate-800 transition-all shadow-lg hover:shadow-xl hover:-translate-y-0.5 disabled:opacity-70 disabled:hover:translate-y-0 disabled:shadow-none mt-6 flex items-center justify-center gap-2 group relative overflow-hidden">
              <div className="absolute inset-0 w-full h-full bg-indigo-500/30 blur-xl opacity-0 hover:opacity-100 transition-opacity"></div>
              {loading ? (
                <><Loader2 size={20} className="animate-spin" /> Sedang Masuk...</>
              ) : (
                <>Sign In Securely <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" /></>
              )}
            </button>
          </form>
          
          <p className="text-center mt-8 text-sm text-slate-500 font-medium">Belum memiliki akun? <Link href="/register" className="text-indigo-600 hover:text-indigo-800 font-bold transition-colors">Daftar sekarang</Link></p>
        </div>
      </div>
    </div>
  );
}

'use client';
import { useState } from 'react';
import { useAuthStore } from '../../store/auth';
import { User, Mail, Shield, LogOut, Camera, Save, X } from 'lucide-react';
import { useRouter } from 'next/navigation';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function ProfilePage() {
  const { user, logout, setUser } = useAuthStore();
  const router = useRouter();
  
  const [isEditing, setIsEditing] = useState(false);
  const [form, setForm] = useState({
    firstName: user?.firstName || '',
    lastName: user?.lastName || '',
    email: user?.email || '',
    avatar: user?.avatar || ''
  });
  const [loading, setLoading] = useState(false);

  const handleLogout = () => {
    logout();
    router.push('/login');
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if(file.size > 2 * 1024 * 1024) return toast.error('Image max size is 2MB');
      const reader = new FileReader();
      reader.onloadend = () => {
        setForm({ ...form, avatar: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const { data } = await api.patch('/auth/update-profile', form);
      setUser(data);
      setIsEditing(false);
      toast.success('Profile updated successfully!');
    } catch (err: any) {
      toast.error(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6 pb-12">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">User Profile</h1>
        <p className="text-sm text-slate-500 mt-1">Manage your account information and avatar</p>
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="h-32 bg-slate-900"></div>
        <div className="px-8 pb-8">
          <div className="relative flex justify-between items-end -mt-12 mb-6">
            <div className="relative">
              <div className="w-24 h-24 bg-white rounded-full p-1.5 border-4 border-white shadow-sm shrink-0 relative overflow-hidden group">
                {form.avatar || user?.avatar ? (
                  <img src={isEditing ? form.avatar : user?.avatar} className="w-full h-full rounded-full object-cover" alt="Avatar"/>
                ) : (
                  <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center">
                    <User size={40} className="text-slate-400" />
                  </div>
                )}
                {isEditing && (
                  <label className="absolute inset-0 bg-black/40 flex items-center justify-center cursor-pointer rounded-full opacity-0 group-hover:opacity-100 transition-opacity">
                    <Camera size={20} className="text-white"/>
                    <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload}/>
                  </label>
                )}
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              {isEditing ? (
                <>
                  <button onClick={() => { setIsEditing(false); setForm({firstName: user?.firstName||'', lastName: user?.lastName||'', email: user?.email||'', avatar: user?.avatar||''})}} className="text-slate-500 px-4 py-2 hover:bg-slate-50 rounded-lg font-medium transition-colors">
                    Cancel
                  </button>
                  <button onClick={handleSave} disabled={loading} className="bg-slate-900 text-white px-5 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-slate-800 transition-colors disabled:opacity-50">
                    <Save size={16} /> {loading ? 'Saving...' : 'Save Changes'}
                  </button>
                </>
              ) : (
                <>
                  <button onClick={() => setIsEditing(true)} className="bg-slate-100 text-slate-700 px-5 py-2 rounded-lg font-medium hover:bg-slate-200 transition-colors">
                    Edit Profile
                  </button>
                  <button onClick={handleLogout} className="bg-red-50 text-red-600 px-4 py-2 rounded-lg font-medium flex items-center gap-2 hover:bg-red-100 transition-colors">
                    <LogOut size={16} /> Sign Out
                  </button>
                </>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-bold text-slate-900 mb-1">Personal Information</h3>
                <p className="text-sm text-slate-500">Details about your account log-in</p>
              </div>

              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <User size={20} className="text-slate-600" />
                  </div>
                  <div className="flex-1 w-full">
                    <p className="text-xs font-semibold text-slate-500 uppercase">First Name</p>
                    {isEditing ? (
                      <input type="text" value={form.firstName} onChange={e=>setForm({...form, firstName: e.target.value})} className="font-medium text-slate-900 bg-transparent border-b border-slate-300 w-full outline-none focus:border-slate-900 py-1" />
                    ) : (
                      <p className="font-medium text-slate-900">{user?.firstName}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm opacity-0"></div>
                  <div className="flex-1 w-full -ml-[52px]">
                    <p className="text-xs font-semibold text-slate-500 uppercase">Last Name</p>
                    {isEditing ? (
                      <input type="text" value={form.lastName} onChange={e=>setForm({...form, lastName: e.target.value})} className="font-medium text-slate-900 bg-transparent border-b border-slate-300 w-full outline-none focus:border-slate-900 py-1" />
                    ) : (
                      <p className="font-medium text-slate-900">{user?.lastName}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <Mail size={20} className="text-slate-600" />
                  </div>
                  <div className="flex-1 w-full">
                    <p className="text-xs font-semibold text-slate-500 uppercase">Email Address</p>
                    {isEditing ? (
                      <input type="email" value={form.email} onChange={e=>setForm({...form, email: e.target.value})} className="font-medium text-slate-900 bg-transparent border-b border-slate-300 w-full outline-none focus:border-slate-900 py-1" />
                    ) : (
                      <p className="font-medium text-slate-900">{user?.email || <span className="text-amber-600 text-xs italic">Email not set. Please Edit Profile.</span>}</p>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                  <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                    <Shield size={20} className="text-slate-600" />
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-slate-500 uppercase">Access Role</p>
                    <p className="font-medium text-slate-900">{user?.role}</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="bg-slate-50 rounded-2xl p-6 border border-slate-100 flex flex-col justify-center items-center text-center space-y-3">
              <div className="w-16 h-16 bg-blue-100 text-blue-600 rounded-full flex items-center justify-center mb-2 shadow-inner">
                <Shield size={28} />
              </div>
              <h3 className="font-bold text-slate-900">Secure Profile</h3>
              <p className="text-sm text-slate-500 max-w-xs">Your account uses standard JWT encryption for securely accessing the Sistem Edukasi Pembelajaran ecosystem.</p>
              {isEditing && (
                <div className="mt-4 text-xs font-medium text-amber-600 bg-amber-50 p-3 rounded-lg border border-amber-100">
                   A re-login may be required on some devices to fully sync Avatar changes across all browsers.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

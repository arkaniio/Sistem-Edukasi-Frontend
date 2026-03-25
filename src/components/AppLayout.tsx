'use client';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { LayoutDashboard, Users, BookOpen, Clock, FileText, User, MessageSquare, Menu, X, Play, Bell } from 'lucide-react';
import Link from 'next/link';
import { useAuthStore } from '../store/auth';
import api from '../lib/api';

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user } = useAuthStore();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [announcementCount, setAnnouncementCount] = useState(0);

  const pathname = usePathname();
  const normalizedPath = pathname.replace(/\/$/, '') || '/';
  const isAuthPage = normalizedPath === '/login' || normalizedPath === '/register';

  useEffect(() => {
    if (!user || isAuthPage) return;
    console.log('[AppLayout] Starting background fetch for counts...');
    const fetchUnread = async () => {
      try {
        const [{ data: msgData }, { data: annData }] = await Promise.all([
          api.get('/messages/unread-count'),
          api.get('/announcements')
        ]);
        setUnreadCount(msgData);
        setAnnouncementCount(Array.isArray(annData) ? annData.length : 0);
      } catch (e: any) {
        console.error('Failed to fetch counts:', e.response?.data || e.message);
      }
    };
    fetchUnread();
    const interval = setInterval(fetchUnread, 10000);
    return () => clearInterval(interval);
  }, [user, isAuthPage]);

  if (isAuthPage) {
    return <>{children}</>;
  }

  const teacherNavItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/' },
    { icon: Users, label: 'Students', path: '/students' },
    { icon: BookOpen, label: 'Classes', path: '/classes' },
    { icon: FileText, label: 'Learning Materials', path: '/resources' },
    { icon: Clock, label: 'Attendance', path: '/attendance' },
    { icon: FileText, label: 'Submissions', path: '/assignments' },
    { icon: Play, label: 'Online Exams', path: '/cbt' },
    { icon: Bell, label: 'Announcements', path: '/announcements' },
    { icon: MessageSquare, label: 'Chat Room', path: '/messages' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  const studentNavItems = [
    { icon: LayoutDashboard, label: 'My Dashboard', path: '/' },
    { icon: FileText, label: 'Learning Materials', path: '/resources' },
    { icon: FileText, label: 'My Assignments', path: '/student-assignments' },
    { icon: Clock, label: 'My Attendance', path: '/student-attendance' },
    { icon: Play, label: 'My Exams', path: '/student-cbt' },
    { icon: Bell, label: 'Announcements', path: '/announcements' },
    { icon: MessageSquare, label: 'Chat w/ Teacher', path: '/messages' },
    { icon: User, label: 'Profile', path: '/profile' },
  ];

  const navItems = user?.role === 'STUDENT' ? studentNavItems : teacherNavItems;

  return (
    <div className="flex h-screen w-full relative">
      <aside className={`fixed top-0 left-0 z-40 h-full w-64 bg-white border-r border-slate-200 transition-transform duration-300 flex flex-col ${isMobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}`}>
        <div className="h-16 flex shrink-0 items-center justify-between px-6 border-b border-slate-200">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">EP</span>
            </div>
            <span className="font-bold text-slate-900 text-lg">Sistem Edukasi Pembelajaran</span>
          </div>
          <button onClick={() => setIsMobileOpen(false)} className="md:hidden text-slate-400 hover:text-slate-900"><X size={20}/></button>
        </div>
        
        <div className="px-6 py-4 border-b border-slate-100 bg-slate-50">
            <p className="text-xs font-bold text-slate-400 uppercase tracking-widest">{user?.role} PORTAL</p>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-6 space-y-1">
          {navItems.map((item) => {
            const isMessages = item.label.toLowerCase().includes('chat') || item.label.toLowerCase().includes('message');
            return (
              <Link key={item.path} href={item.path} onClick={() => setIsMobileOpen(false)}>
                <div className={`flex items-center gap-3 px-3 py-3 rounded-xl text-sm font-medium transition-colors relative group/item ${
                  pathname === item.path ? 'bg-slate-100 text-slate-900 shadow-sm border border-slate-200' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900 border border-transparent'
                }`}>
                  <div className="relative">
                    <item.icon size={18} className={pathname === item.path ? 'text-blue-600' : ''}/>
                    {isMessages && unreadCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-red-500 text-[10px] font-bold text-white border-2 border-white animate-in zoom-in-50 duration-300 shadow-sm">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                    {item.label === 'Announcements' && announcementCount > 0 && (
                      <span className="absolute -top-1 -right-1 flex h-2 w-2 items-center justify-center rounded-full bg-amber-500 border border-white animate-pulse shadow-sm">
                      </span>
                    )}
                  </div>
                  {item.label}
                  
                  {/* Subtle hover effect indicator */}
                  <div className="absolute right-3 opacity-0 group-hover/item:opacity-100 transition-opacity">
                     <div className="w-1.5 h-1.5 rounded-full bg-slate-300" />
                  </div>
                </div>
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* Overlay for mobile mode */}
      {isMobileOpen && <div className="fixed inset-0 bg-slate-900/50 z-30 md:hidden" onClick={() => setIsMobileOpen(false)} />}

      <div className="flex-1 flex flex-col min-w-0 bg-slate-50 md:ml-64 h-full relative z-10 transition-all duration-300">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-20 w-full shadow-sm">
          <div className="flex items-center gap-4">
            <button onClick={() => setIsMobileOpen(true)} className="md:hidden text-slate-500 hover:text-slate-900"><Menu size={24}/></button>
            <h2 className="font-semibold text-slate-800 hidden sm:block">{user?.role === 'STUDENT' ? 'Student Workspace' : 'Administrator Portal'}</h2>
          </div>
          <div className="flex items-center gap-4">
            {user?.avatar ? (
              <img src={user.avatar} alt="Profile Avatar" className="w-8 h-8 rounded-full object-cover border-2 border-slate-300 shadow-sm" />
            ) : (
              <div className="w-8 h-8 rounded-full bg-slate-200 border-2 border-slate-300 flex items-center justify-center font-bold text-slate-500 text-xs shadow-sm">
                {user?.firstName?.[0] || 'U'}
              </div>
            )}
          </div>
        </header>

        <div className="flex-1 overflow-auto p-6 md:p-8">
          <div key={pathname} className="animate-in fade-in slide-in-from-bottom-2 duration-700">
            {children}
          </div>
        </div>
      </div>
    </div>
  );
}

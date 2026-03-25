'use client';
import { useState, useEffect, useRef } from 'react';
import { useAuthStore } from '../../store/auth';
import { Send, Search, MessageSquarePlus, User } from 'lucide-react';
import api from '../../lib/api';
import toast from 'react-hot-toast';

export default function MessagesPage() {
  const { user } = useAuthStore();
  const [contacts, setContacts] = useState<any[]>([]);
  const [activeContact, setActiveContact] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [content, setContent] = useState('');
  
  // New chat modal
  const [isModalOpen, setModalOpen] = useState(false);
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const [search, setSearch] = useState('');

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const fetchContacts = async () => {
    try {
      const { data } = await api.get('/messages/contacts');
      setContacts(data);
    } catch(err) { console.error('Failed to load contacts', err); }
  };

  const fetchMessages = async (contactId: string) => {
    try {
      const { data } = await api.get(`/messages/${contactId}`);
      if(JSON.stringify(data) !== JSON.stringify(messages)) {
        setMessages(data);
      }
    } catch(err) { console.error('Failed to load messages', err); }
  };

  useEffect(() => {
    fetchContacts();
    const interval = setInterval(() => {
       fetchContacts();
       if(activeContact) fetchMessages(activeContact.id);
    }, 3000);
    return () => clearInterval(interval);
  }, [activeContact]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e?: React.FormEvent) => {
    if(e) e.preventDefault();
    if(!content.trim() || !activeContact) return;

    try {
      await api.post('/messages', { receiverId: activeContact.id, content });
      setContent('');
      fetchMessages(activeContact.id);
      fetchContacts();
    } catch(err) { toast.error('Failed to send message'); }
  };

  const startNewChat = async (targetUser: any) => {
     setActiveContact(targetUser);
     setModalOpen(false);
     fetchMessages(targetUser.id);
  };

  const loadAllUsers = async () => {
    try {
      const { data } = await api.get('/messages/users');
      setAllUsers(data);
      setModalOpen(true);
    } catch(err) { toast.error('Failed to load users'); }
  };

  return (
    <div className="h-[calc(100vh-8rem)] bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex animate-in fade-in duration-300">
      
      {/* Sidebar - Contacts */}
      <div className="w-80 border-r border-slate-200 flex flex-col bg-slate-50">
         <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center">
            <h2 className="font-bold text-lg text-slate-800">Messages</h2>
            <button onClick={loadAllUsers} className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors">
              <MessageSquarePlus size={16} />
            </button>
         </div>
         <div className="flex-1 overflow-auto p-3 space-y-1">
            {contacts.length === 0 ? (
              <div className="text-center p-6 mt-10">
                <div className="w-12 h-12 bg-indigo-50 rounded-full flex items-center justify-center mx-auto text-indigo-300 mb-3"><User size={24}/></div>
                <p className="text-xs font-bold text-slate-500 mb-1">No Active Chats</p>
                <p className="text-[11px] text-slate-400 leading-relaxed px-2">Tap the + button to start messaging a {user?.role==='TEACHER' ? 'student' : 'teacher'}.</p>
              </div>
            ) : contacts.map((c, i) => (
                <div 
                  key={i} 
                  onClick={() => setActiveContact(c.user)}
                  className={`p-3 rounded-xl cursor-pointer flex items-center gap-3 transition-all relative group ${activeContact?.id === c.user.id ? 'bg-indigo-50 border border-indigo-100 shadow-sm' : 'hover:bg-slate-100 border border-transparent'}`}
                >
                   <div className="w-10 h-10 rounded-full bg-slate-200 shrink-0 flex items-center justify-center font-bold text-slate-500 text-sm border-2 border-white shadow-xs">
                     {c.user.firstName[0]}
                   </div>
                   <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center mb-0.5">
                        <h4 className="font-bold text-sm text-slate-900 truncate">{c.user.firstName} {c.user.lastName}</h4>
                        {c.unreadCount > 0 && (
                          <span className="bg-red-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full min-w-[18px] text-center animate-in zoom-in duration-300">
                            {c.unreadCount}
                          </span>
                        )}
                      </div>
                      <p className={`text-xs truncate ${c.lastMessage.senderId === user?.id ? 'text-slate-500' : 'text-slate-600 font-semibold'}`}>
                        {c.lastMessage.senderId === user?.id ? 'You: ' : ''}{c.lastMessage.content}
                      </p>
                   </div>
                   
                   {activeContact?.id === c.user.id && (
                     <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-indigo-500 rounded-r-full" />
                   )}
                </div>
            ))}
         </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-white">
        {activeContact ? (
          <>
            <div className="p-4 border-b border-slate-200 bg-white flex justify-between items-center h-16 shrink-0 shadow-sm z-10">
               <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 font-bold flex items-center justify-center text-sm shadow-sm border border-indigo-200">
                     {activeContact.firstName[0]}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-900">{activeContact.firstName} {activeContact.lastName}</h3>
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest">{activeContact.role}</p>
                  </div>
               </div>
            </div>
            
            <div className="flex-1 overflow-auto p-6 space-y-6 bg-slate-50 relative">
               {messages.map((m: any, i) => {
                 const isMe = m.senderId === user?.id;
                 return (
                   <div key={i} className={`flex flex-col ${isMe ? 'items-end' : 'items-start'} animate-in fade-in slide-in-from-bottom-2 duration-300`}>
                      <div className={`max-w-[75%] px-4 py-2.5 rounded-2xl shadow-sm text-sm border transition-transform hover:scale-[1.01] ${
                        isMe ? 'bg-indigo-600 text-white rounded-tr-sm border-indigo-700' : 'bg-white text-slate-700 rounded-tl-sm border-slate-200'
                      }`}>
                         {m.content}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1 font-medium mx-1 opacity-70 italic">{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit'})}</span>
                   </div>
                 )
               })}
               <div ref={messagesEndRef} />
            </div>

            <div className="p-4 bg-white border-t border-slate-200">
               <form onSubmit={handleSend} className="flex gap-2">
                 <input 
                   type="text" 
                   value={content}
                   onChange={e => setContent(e.target.value)}
                   className="flex-1 bg-slate-100 border-none outline-none focus:ring-2 focus:ring-indigo-500 rounded-xl px-4 py-3 text-sm placeholder:text-slate-400 transition-all font-medium"
                   placeholder="Type a message..."
                 />
                 <button type="submit" disabled={!content.trim()} className="w-12 h-12 rounded-xl bg-indigo-600 flex items-center justify-center text-white shrink-0 hover:bg-indigo-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-sm">
                   <Send size={18} className="translate-x-0.5" />
                 </button>
               </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/50">
             <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-4 border border-slate-200 shadow-sm text-slate-300">
               <Send size={32} />
             </div>
             <p className="font-medium text-slate-500">Select a conversation</p>
             <p className="text-sm">Or start a new chat from the sidebar</p>
          </div>
        )}
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
           <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden flex flex-col animate-in zoom-in-95 duration-200">
              <div className="p-4 border-b border-slate-100 bg-slate-50">
                 <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                    <input 
                      type="text" 
                      placeholder="Search users..." 
                      className="w-full bg-white border border-slate-200 outline-none focus:border-indigo-500 rounded-xl py-2 pl-10 pr-4 text-sm"
                      value={search}
                      onChange={e=>setSearch(e.target.value)}
                    />
                 </div>
              </div>
              <div className="max-h-80 overflow-auto p-2">
                 {allUsers.filter(u => `${u.firstName} ${u.lastName}`.toLowerCase().includes(search.toLowerCase())).map(u => (
                   <div key={u.id} onClick={() => startNewChat(u)} className="p-3 hover:bg-slate-50 rounded-xl cursor-pointer flex items-center gap-3 transition-colors">
                      <div className="w-9 h-9 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-xs">{u.firstName[0]}</div>
                      <div>
                        <h4 className="font-bold text-sm text-slate-800">{u.firstName} {u.lastName}</h4>
                        <p className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mt-0.5">{u.role}</p>
                      </div>
                   </div>
                 ))}
                 {allUsers.length === 0 && <div className="text-center p-6 text-sm text-slate-400">No other users found.</div>}
              </div>
              <div className="p-4 border-t border-slate-100">
                <button onClick={() => setModalOpen(false)} className="w-full py-2 bg-slate-100 hover:bg-slate-200 rounded-xl font-bold text-slate-600 text-sm transition-colors">Close</button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}

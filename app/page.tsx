'use client';

import { useEffect, useRef, useState } from 'react';

type Message = { id: number; role: string; content: string };
type ChatSession = { id: string; title: string; messages: Message[] };

export default function Chat() {
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [currentSessionId, setCurrentSessionId] = useState<string>('');
  
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const savedSessions = localStorage.getItem('cantax_sessions');
    if (savedSessions) {
      const parsed = JSON.parse(savedSessions);
      setSessions(parsed);
      setCurrentSessionId(parsed[0]?.id || '');
    } else {
      createNewSession();
    }
  }, []);

  useEffect(() => {
    if (sessions.length > 0) {
      localStorage.setItem('cantax_sessions', JSON.stringify(sessions));
    }
  }, [sessions]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [sessions, currentSessionId]);

  const currentSession = sessions.find(s => s.id === currentSessionId) || sessions[0];
  const messages = currentSession?.messages || [];

  const createNewSession = () => {
    const newId = Date.now().toString();
    setSessions([{ id: newId, title: 'New Tax Chat', messages: [] }, ...sessions]);
    setCurrentSessionId(newId);
    if (window.innerWidth < 768) setIsSidebarOpen(false);
  };

  const updateCurrentSession = (newMessages: Message[], newTitle?: string) => {
    setSessions(prev => prev.map(session => {
      if (session.id === currentSessionId) {
        return { ...session, messages: newMessages, title: newTitle || session.title };
      }
      return session;
    }));
  };

  // NEW: Function to clear browser memory
  const clearHistory = () => {
    if (confirm('Are you sure you want to delete all chat history?')) {
      localStorage.removeItem('cantax_sessions');
      const newId = Date.now().toString();
      setSessions([{ id: newId, title: 'New Tax Chat', messages: [] }]);
      setCurrentSessionId(newId);
    }
  };

  const handleSend = async (e: any) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const userMsg = { id: Date.now(), role: 'user', content: inputValue };
    const newMessages = [...messages, userMsg];
    
    const updatedTitle = messages.length === 0 
      ? inputValue.slice(0, 25) + (inputValue.length > 25 ? '...' : '') 
      : currentSession.title;

    updateCurrentSession(newMessages, updatedTitle);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await response.json();
      updateCurrentSession([...newMessages, { id: Date.now() + 1, role: 'assistant', content: data.text }]);
    } catch (error) {
      updateCurrentSession([...newMessages, { id: Date.now() + 1, role: 'assistant', content: "Network error communicating with CanTax." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex h-screen bg-[#0a0f18] text-slate-200 overflow-hidden font-sans selection:bg-emerald-500/30">
      
      {/* Background Visuals */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes float { 0%, 100% { transform: translateY(0px) rotate(0deg); } 50% { transform: translateY(-15px) rotate(1deg); } }
        @keyframes slideUpFade { from { opacity: 0; transform: translateY(15px); } to { opacity: 1; transform: translateY(0); } }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-slideUpFade { animation: slideUpFade 0.4s ease-out forwards; }
        .bg-datascape { background-image: linear-gradient(rgba(13, 222, 149, 0.03) 1px, transparent 1px), linear-gradient(90deg, rgba(13, 222, 149, 0.03) 1px, transparent 1px); background-size: 30px 30px; }
      `}} />
      <div className="absolute inset-0 bg-datascape -z-10 pointer-events-none"></div>

      {/* --- SIDEBAR --- */}
      <div className={`${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition-transform duration-300 fixed md:relative z-50 w-72 h-full bg-[#0a0f18]/95 backdrop-blur-xl border-r border-emerald-950/50 flex flex-col shadow-[10px_0_30px_rgba(0,0,0,0.5)] md:shadow-none`}>
        
        {/* Sidebar Header & New Chat Button */}
        <div className="p-4 border-b border-emerald-950/50">
          <button 
            onClick={createNewSession}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-950/30 hover:bg-emerald-900/50 border border-emerald-800/50 hover:border-emerald-500/50 text-emerald-400 rounded-xl transition-all font-semibold shadow-inner"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            New Tax Chat
          </button>
        </div>

        {/* Chat History List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2 scrollbar-thin scrollbar-thumb-emerald-950">
          <p className="text-xs font-bold text-slate-500 px-2 pt-2 pb-1 uppercase tracking-wider">Recent Inquiries</p>
          {sessions.map(session => (
            <button
              key={session.id}
              onClick={() => { setCurrentSessionId(session.id); if (window.innerWidth < 768) setIsSidebarOpen(false); }}
              className={`w-full text-left px-4 py-3 rounded-xl transition-all text-sm truncate flex items-center gap-3 ${
                currentSessionId === session.id 
                ? 'bg-emerald-950/50 border border-emerald-800/50 text-emerald-300 shadow-md' 
                : 'text-slate-400 hover:bg-[#1a1f2e] hover:text-slate-200 border border-transparent'
              }`}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4 flex-shrink-0 opacity-70"><path strokeLinecap="round" strokeLinejoin="round" d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" /></svg>
              {session.title}
            </button>
          ))}
        </div>

        {/* NEW: Clear History Button */}
        <div className="px-4 pb-2 mt-auto">
          <button 
            onClick={clearHistory}
            className="w-full flex items-center justify-center gap-2 py-2 text-xs font-semibold text-slate-500 hover:text-red-400 transition-colors"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-3.5 h-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
            Clear History
          </button>
        </div>

        {/* Contact TaxMint CTA */}
        <div className="p-4 border-t border-emerald-950/50 bg-[#0a0f18]">
          <a 
            href="https://www.tax-mint.ca/contact-us" 
            target="_blank" 
            rel="noopener noreferrer"
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-emerald-500 hover:bg-emerald-400 text-black rounded-xl transition-all font-bold shadow-[0_0_15px_rgba(16,185,129,0.3)] hover:shadow-[0_0_25px_rgba(16,185,129,0.5)] transform hover:-translate-y-0.5"
          >
            Contact TaxMint
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-4 h-4"><path strokeLinecap="round" strokeLinejoin="round" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
          </a>
        </div>
      </div>

      {/* --- MAIN CHAT AREA --- */}
      <div className="flex-1 flex flex-col min-w-0 relative z-0">
        
        {/* Header */}
        <header className="p-4 flex items-center bg-[#0a0f18]/90 backdrop-blur-xl border-b border-emerald-950/50 flex-shrink-0 gap-4">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="md:hidden p-2 text-emerald-400 bg-emerald-950/30 rounded-lg border border-emerald-800/50">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="w-6 h-6"><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>
          <h1 className="text-2xl font-black flex items-center gap-3">
            <svg viewBox="0 0 24 24" className="w-7 h-7 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2.5"><rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /></svg>
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-300">CanTax</span>
          </h1>
          <div className="hidden sm:flex ml-auto items-center gap-2 bg-emerald-950/50 p-1.5 px-3 rounded-full border border-emerald-900 text-xs font-bold text-emerald-300 uppercase tracking-wider">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Engine Online
          </div>
        </header>

        {/* Messages */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 w-full max-w-4xl mx-auto flex flex-col gap-6 scrollbar-thin scrollbar-thumb-emerald-950">
          {messages.length === 0 && (
            <div className="flex flex-col items-center justify-center h-full text-center space-y-8 my-8">
              
              <div className="relative animate-float">
                <div className="absolute inset-0 bg-emerald-400 blur-3xl opacity-30 rounded-full scale-125"></div>
                <div className="w-32 h-32 bg-gradient-to-br from-black via-emerald-950 to-black rounded-[35px] flex items-center justify-center shadow-[0_20px_60px_-15px_rgba(52,211,153,0.3)] relative border-2 border-emerald-800/60 p-5">
                  <svg viewBox="0 0 24 24" className="w-full h-full text-emerald-400 filter drop-shadow-[0_0_8px_rgba(52,211,153,0.8)]" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2v4M8 2v4M16 2v4" />
                    <rect x="3" y="10" width="18" height="12" rx="3" strokeWidth="2"/>
                    <path d="M7 14h.01M17 14h.01M12 14h.01" strokeWidth="2.5"/>
                    <path d="M9 19h6" strokeWidth="2"/>
                    <path d="M2 14h1M21 14h1" />
                  </svg>
                </div>
              </div>

              <div className="bg-emerald-950/20 backdrop-blur-lg p-8 rounded-[30px] border border-emerald-900 shadow-2xl max-w-2xl animate-slideUpFade flex flex-col gap-6">
                <h2 className="text-3xl font-black text-white tracking-tight">Welcome to CanTax!</h2>
                <div className="bg-[#0a0f18]/80 p-5 rounded-2xl border border-emerald-900/50 text-sm text-emerald-100/90 leading-relaxed text-left shadow-inner">
                  <span className="font-bold text-emerald-400">Important Disclaimer:</span> I'm CanTax, your friendly AI tax assistant from TaxMint. The information provided is for educational guidance only and does not constitute professional tax advice. For personalized official tax filing, please consult with a qualified professional at TaxMint!
                </div>
              </div>
            </div>
          )}

          {messages.map((m) => (
            <div key={m.id} className={`flex gap-4 animate-slideUpFade ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'assistant' && (
                <div className="w-10 h-10 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center shadow-lg flex-shrink-0">
                   <svg viewBox="0 0 24 24" className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2" /><circle cx="12" cy="5" r="2" /><path d="M12 7v4" /></svg>
                </div>
              )}
              <div className={`p-5 max-w-[85%] shadow-xl text-[15px] whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'bg-[#1a1f2e] text-slate-100 rounded-2xl rounded-br-none border border-slate-700/50'
                  : 'bg-emerald-950/40 backdrop-blur-sm border border-emerald-900/50 text-slate-200 rounded-2xl rounded-bl-none leading-relaxed'
              }`}>
                {m.content}
              </div>
            </div>
          ))}

          {isLoading && (
            <div className="flex gap-4 justify-start animate-slideUpFade">
               <div className="w-10 h-10 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center animate-pulse flex-shrink-0"><svg viewBox="0 0 24 24" className="w-5 h-5 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2" /></svg></div>
               <div className="p-5 bg-emerald-950/40 border border-emerald-900 rounded-2xl rounded-bl-none flex items-center space-x-2">
                  <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse"></div>
                  <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                  <div className="w-2.5 h-2.5 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
               </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </main>

        {/* Input Area */}
        <div className="p-4 bg-[#0a0f18]/95 backdrop-blur-xl border-t border-emerald-950 flex-shrink-0">
          <form onSubmit={handleSend} className="max-w-4xl mx-auto relative flex items-center">
            <input
              className="w-full p-4 pl-6 pr-14 bg-[#1a1f2e] border border-emerald-900 rounded-full focus:outline-none focus:border-emerald-500 focus:bg-black transition-all text-slate-100 text-sm placeholder-slate-500"
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              placeholder="Ask a question about Canadian taxes, accounting, or CRA rules..."
              disabled={isLoading}
            />
            <button type="submit" disabled={!inputValue.trim() || isLoading} className="absolute right-2 p-2.5 bg-emerald-500 hover:bg-emerald-400 text-black rounded-full transition-all disabled:opacity-0 disabled:scale-75">
              <svg viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5"><path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" /></svg>
            </button>
          </form>
        </div>
      </div>

    </div>
  );
}
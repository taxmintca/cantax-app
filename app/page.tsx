'use client';

import { useEffect, useRef, useState } from 'react';

export default function Chat() {
  const [messages, setMessages] = useState<any[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: any) => {
    e.preventDefault();
    if (!inputValue.trim() || isLoading) return;

    const newMessages = [...messages, { id: Date.now(), role: 'user', content: inputValue }];
    setMessages(newMessages);
    setInputValue('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await response.json();
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'assistant', content: data.text }]);
    } catch (error) {
      setMessages((prev) => [...prev, { id: Date.now() + 1, role: 'assistant', content: "Network error communicating with CanTax." }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    // FIX 1: Solid Flexbox container with NO overflow on body.
    <div className="flex flex-col h-screen relative font-sans text-slate-200 bg-[#0a0f18] overflow-hidden">
      
      {/* Visual CSS for the 'Catchy' Factor (Animations and Datascape Grid) */}
      <style dangerouslySetInnerHTML={{__html: `
        @keyframes float {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-20px) rotate(1deg); }
        }
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(15px) scale(0.98); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes scanline {
          0% { background-position: 0 0; }
          100% { background-position: 0 100%; }
        }
        @keyframes datascape {
          0%, 100% { opacity: 0.2; }
          50% { opacity: 0.6; }
        }
        .animate-float { animation: float 6s ease-in-out infinite; }
        .animate-slideUpFade { animation: slideUpFade 0.4s ease-out forwards; }
        
        /* The Animated Datascape Background Grid */
        .bg-datascape {
          background-image: 
            linear-gradient(rgba(13, 222, 149, 0.05) 1px, transparent 1px),
            linear-gradient(90deg, rgba(13, 222, 149, 0.05) 1px, transparent 1px);
          background-size: 30px 30px;
          animation: datascape 8s ease-in-out infinite;
        }
        .scanlines {
          position: absolute; inset: 0;
          background: linear-gradient(rgba(10, 15, 24, 0) 50%, rgba(0, 0, 0, 0.25) 50%);
          background-size: 100% 4px;
          animation: scanline 10s linear infinite;
          pointer-events: none; opacity: 0.3;
        }
      `}} />

      {/* Visual Background Layers */}
      <div className="absolute inset-0 bg-datascape -z-10"></div>
      <div className="scanlines -z-10"></div>
      <div className="absolute top-0 left-1/4 w-96 h-96 bg-emerald-900 rounded-full mix-blend-screen filter blur-[150px] opacity-30 animate-pulse"></div>
      <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-cyan-900 rounded-full mix-blend-screen filter blur-[150px] opacity-30 animate-pulse" style={{ animationDelay: '3s' }}></div>

      {/* Modern, Structured Header (NOT sticky, pushes content naturally) */}
      <header className="p-5 flex items-center justify-between bg-[#0a0f18]/90 backdrop-blur-xl border-b border-emerald-950/50 z-10 flex-shrink-0">
        <h1 className="text-3xl font-black flex items-center gap-3">
          <svg viewBox="0 0 24 24" className="w-8 h-8 text-emerald-400 animate-pulse" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
            <rect x="3" y="11" width="18" height="10" rx="2" />
            <circle cx="12" cy="5" r="2" />
            <path d="M12 7v4" />
            <line x1="8" y1="16" x2="8" y2="16" />
            <line x1="16" y1="16" x2="16" y2="16" />
          </svg>
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-cyan-300 to-emerald-400 tracking-tight">
            CanTax
          </span>
        </h1>
        <div className="flex items-center gap-2 bg-emerald-950/80 p-2 px-4 rounded-full border border-emerald-900 text-xs font-bold text-emerald-300 tracking-wide uppercase">
          <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse"></span>
          TaxMint Quantum Engine Online
        </div>
      </header>

      {/* Main Chat Area */}
      <main className="flex-1 overflow-y-auto p-4 sm:p-6 w-full max-w-5xl mx-auto flex flex-col gap-8 z-0 scrollbar-thin scrollbar-thumb-emerald-950 scrollbar-track-transparent">
        
        {/* Welcome State with Official TaxMint Disclaimer */}
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-8 my-8">
            <div className="relative animate-float">
              {/* Glowing Halo */}
              <div className="absolute inset-0 bg-emerald-400 blur-3xl opacity-30 rounded-full scale-125"></div>
              {/* Futuristic Bot SVG */}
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
              <h2 className="text-3xl font-black text-white tracking-tight">Welcome to CanTax! by TaxMint</h2>
              
              {/* Official Custom Disclaimer Box */}
              <div className="bg-[#0a0f18]/80 p-5 rounded-2xl border border-emerald-900/50 text-sm text-emerald-100/90 leading-relaxed text-left shadow-inner">
                <span className="font-bold text-emerald-400">Important Disclaimer:</span> I'm CanTax, your friendly AI tax assistant from TaxMint, here to provide educational and general information about the Canadian tax system. The information provided is for guidance only and does not constitute professional tax advice. Tax laws are complex and your specific situation may vary. For personalized advice, official tax filing, or partnership accounting services tailored to your unique circumstances, please consult with a qualified professional at TaxMint!
              </div>
            </div>
          </div>
        )}

        {/* Chat Bubbles */}
        {messages.map((m: any) => (
          <div key={m.id} className={`flex gap-5 animate-slideUpFade ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            
            {/* AI Avatar */}
            {m.role === 'assistant' && (
              <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center shadow-[0_0_15px_rgba(16,185,129,0.3)] flex-shrink-0">
                 <svg viewBox="0 0 24 24" className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="10" rx="2" />
                    <circle cx="12" cy="5" r="2" />
                    <path d="M12 7v4" />
                 </svg>
              </div>
            )}

            {/* Bubble Visuals */}
            <div className={`p-6 max-w-[88%] md:max-w-[80%] shadow-2xl text-[16px] whitespace-pre-wrap transition-all ${
              m.role === 'user'
                ? 'bg-[#1a1f2e] text-slate-100 rounded-[24px] rounded-br-none border border-slate-700/50 shadow-[0_10px_30px_rgba(0,0,0,0.2)]'
                : 'bg-emerald-950/50 backdrop-blur-sm border border-emerald-900/60 text-slate-200 rounded-[24px] rounded-bl-none leading-relaxed shadow-[0_10px_40px_rgba(16,185,129,0.1)]'
            }`}>
              {m.content}
            </div>

            {/* User Avatar */}
            {m.role === 'user' && (
              <div className="w-12 h-12 rounded-full bg-slate-800/80 flex items-center justify-center shadow-inner flex-shrink-0 text-slate-400 font-bold border border-slate-700">
                ME
              </div>
            )}
          </div>
        ))}

        {/* Thinking Indicator */}
        {isLoading && (
          <div className="flex gap-5 justify-start animate-slideUpFade">
             <div className="w-12 h-12 rounded-full bg-emerald-950 border border-emerald-800 flex items-center justify-center flex-shrink-0 animate-pulse shadow-[0_0_15px_rgba(16,185,129,0.3)]">
                 <svg viewBox="0 0 24 24" className="w-6 h-6 text-emerald-400" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="11" width="18" height="10" rx="2" />
                 </svg>
             </div>
             <div className="p-6 bg-emerald-950/50 backdrop-blur-sm border border-emerald-900 rounded-[24px] rounded-bl-none w-32 h-16 shadow-2xl flex items-center justify-center space-x-2.5">
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></div>
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
                <div className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </main>
      {/* Futuristic Fixed Input Area (Not sticky, solid part of flex flow) */}
      <div className="p-5 sm:p-7 bg-[#0a0f18]/95 backdrop-blur-xl border-t border-emerald-950 flex-shrink-0 shadow-[0_-15px_40px_rgba(0,0,0,0.3)]">
        <form onSubmit={handleSend} className="max-w-5xl mx-auto relative flex items-center group">
          <input
            className="w-full p-5 pl-8 pr-16 bg-[#1a1f2e] border-2 border-emerald-950 rounded-full focus:outline-none focus:border-emerald-600 focus:bg-black focus:shadow-[0_0_25px_rgba(52,211,153,0.3)] transition-all text-slate-100 text-[16px] shadow-inner font-medium placeholder-slate-600"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            placeholder="Ask a question about Canadian taxes, accounting, or CRA rules..."
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!inputValue.trim() || isLoading}
            className="absolute right-3.5 p-3.5 bg-emerald-500 hover:bg-emerald-400 text-black rounded-full shadow-lg transition-all disabled:opacity-0 disabled:scale-75 group-focus-within:shadow-[0_0_15px_rgba(52,211,153,0.8)] transform active:scale-90 duration-300"
          >
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className="w-5 h-5">
              <path d="M3.478 2.404a.75.75 0 00-.926.941l2.432 7.905H13.5a.75.75 0 010 1.5H4.984l-2.432 7.905a.75.75 0 00.926.94 60.519 60.519 0 0018.445-8.986.75.75 0 000-1.218A60.517 60.517 0 003.478 2.404z" />
            </svg>
          </button>
        </form>
        <p className="text-center text-xs text-slate-600 mt-4 font-semibold tracking-wider uppercase opacity-80">
          Verify outputs with qualified TaxMint Professionals • Toronto, Ontario
        </p>
      </div>
    </div>
  );
}
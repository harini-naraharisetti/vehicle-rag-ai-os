import React, { useState, useEffect, useRef } from 'react';
import { 
  Send, Trash2, Search, HelpCircle, Compass, FileText, CheckCircle2, 
  ArrowRight, ShieldAlert, Cpu, Pin, FolderClosed, Paperclip, MessageSquare, Volume2, Star, Activity
} from 'lucide-react';

export default function ChatAssistant() {
  const [conversationId, setConversationId] = useState<string>('');
  const [messages, setMessages] = useState<any[]>([]);
  const [input, setInput] = useState('');
  const [category, setCategory] = useState('All');
  const [loading, setLoading] = useState(false);
  const [searchingRAG, setSearchingRAG] = useState(false);
  const [confidence, setConfidence] = useState<number | null>(null);
  const [citations, setCitations] = useState<any[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Suggested prompt templates
  const suggestions = [
    { text: "Engine misfire P0300 diagnosis steps", topic: "Misfire" },
    { text: "Torque specs for front brake caliper bracket", topic: "Torque Specs" },
    { text: "Honda Civic transmission fluid flush capacity", topic: "Fluid Capacity" },
    { text: "EV high voltage battery safety checks", topic: "EV Safety" }
  ];

  // Pinned chats mock
  const pinnedChats = [
    { id: '1', title: 'Toyota Camry Hybrid specs', date: 'Jul 14' },
    { id: '2', title: 'P0300 Cylinder 2 Misfire', date: 'Jul 12' }
  ];

  useEffect(() => {
    const savedId = localStorage.getItem('active_conv_id');
    if (savedId) {
      setConversationId(savedId);
      loadHistory(savedId);
    } else {
      startNewChat();
    }
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const startNewChat = () => {
    const newId = `conv_${Date.now()}`;
    localStorage.setItem('active_conv_id', newId);
    setConversationId(newId);
    setMessages([
      {
        id: 'welcome',
        is_user: false,
        message: "Hello! I am your AI Vehicle Service & Diagnostics Assistant. Ask me any technical repair question, torque specification request, or fault code explanation, and I will search our service manual database to guide you.",
        timestamp: new Date()
      }
    ]);
    setConfidence(null);
    setCitations([]);
  };

  const loadHistory = async (convId: string) => {
    try {
      const response = await fetch(`/api/chat/history/${convId}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (response.ok) {
        const history = await response.json();
        if (history.length > 0) {
          setMessages(history);
        } else {
          startNewChat();
        }
      }
    } catch (e) {
      console.error("Failed to load chat history:", e);
    }
  };

  const clearHistory = async () => {
    if (!window.confirm("Are you sure you want to clear this conversation history?")) return;
    
    try {
      await fetch(`/api/chat/history/${conversationId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      startNewChat();
    } catch (e) {
      console.error("Failed to delete chat history:", e);
    }
  };

  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim()) return;
    
    const userMsg = {
      id: `user_${Date.now()}`,
      is_user: true,
      message: textToSend,
      timestamp: new Date()
    };
    
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setLoading(true);
    setSearchingRAG(true);
    setErrorMsg('');

    try {
      const res = await fetch('/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          message: textToSend,
          category: category === 'All' ? null : category,
          conversation_id: conversationId
        })
      });

      const data = await res.json();

      if (res.ok) {
        setMessages(prev => [...prev, {
          id: `ai_${Date.now()}`,
          is_user: false,
          message: data.answer,
          timestamp: new Date()
        }]);
        setConfidence(data.confidence_score);
        setCitations(data.citations || []);
      } else {
        throw new Error(data.detail || "Failed to compile AI response.");
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'Connection to RAG service refused.');
      setMessages(prev => [...prev, {
        id: `err_${Date.now()}`,
        is_user: false,
        is_error: true,
        message: "An internal server error occurred while retrieving information from the manual database.",
        timestamp: new Date()
      }]);
    } finally {
      setLoading(false);
      setSearchingRAG(false);
    }
  };

  const [errorMsg, setErrorMsg] = useState('');

  return (
    <div className="h-[calc(100vh-8rem)] flex gap-6 text-left font-sans">
      
      {/* LEFT SIDEBAR: Pinned chats & Categories */}
      <div className="w-64 glass-panel rounded-3xl border border-white/5 p-4 flex flex-col justify-between hidden lg:flex bg-slate-950/20">
        <div className="space-y-6">
          
          {/* Pinned Section */}
          <div className="space-y-2">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest pl-2 flex items-center gap-1">
              <Pin className="w-3 h-3 text-brand-400" /> Pinned Sessions
            </span>
            <div className="space-y-1">
              {pinnedChats.map((c) => (
                <button
                  key={c.id}
                  className="w-full flex items-center justify-between p-2.5 rounded-xl hover:bg-white/5 text-xs text-slate-300 transition-colors text-left"
                >
                  <span className="truncate pr-2">{c.title}</span>
                  <span className="text-[9px] text-slate-600 shrink-0 font-bold font-mono">{c.date}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Directory folders list */}
          <div className="space-y-2">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest pl-2 flex items-center gap-1">
              <FolderClosed className="w-3 h-3 text-indigo-400" /> Categories Filter
            </span>
            <div className="space-y-1">
              {['All', 'Toyota', 'Honda', 'Suzuki', 'Hyundai', 'Electrical', 'Engine'].map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategory(cat)}
                  className={`w-full p-2.5 rounded-xl text-xs font-semibold tracking-wide transition-colors text-left flex items-center gap-2 ${
                    category === cat 
                      ? 'bg-brand-600/10 text-brand-300 border-l-4 border-brand-500' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <MessageSquare className="w-3.5 h-3.5 opacity-60" />
                  <span>{cat}</span>
                </button>
              ))}
            </div>
          </div>

        </div>

        <button
          onClick={clearHistory}
          className="w-full py-2.5 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-bold uppercase tracking-wider hover:bg-red-500/20 transition-all flex items-center justify-center gap-1.5"
        >
          <Trash2 className="w-3.5 h-3.5" /> Clear History
        </button>
      </div>

      {/* RIGHT SIDE: Chat Workspace */}
      <div className="flex-1 flex flex-col justify-between glass-panel rounded-3xl border border-white/5 bg-slate-950/20 overflow-hidden relative">
        
        {/* Header HUD info */}
        <div className="px-6 py-4 border-b border-white/5 bg-slate-950/30 flex justify-between items-center z-10">
          <div>
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Cpu className="w-4 h-4 text-brand-400 animate-pulse" /> Diagnostics AI Copilot
            </h3>
            <span className="text-[9px] text-slate-500 font-mono block mt-0.5">Active Directory Category: {category}</span>
          </div>

          <div className="flex items-center gap-4 text-[9px] text-slate-500 font-mono">
            {confidence && (
              <span className="flex items-center gap-1 bg-slate-950 px-2.5 py-1 rounded-lg border border-white/5">
                <CheckCircle2 className="w-3 h-3 text-emerald-400" /> RAG Score: {confidence.toFixed(0)}%
              </span>
            )}
            <button
              onClick={startNewChat}
              className="bg-brand-600 hover:bg-brand-500 text-white font-bold px-3 py-1.5 rounded-xl uppercase tracking-wider transition-colors"
            >
              New Chat
            </button>
          </div>
        </div>

        {/* Messaging Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 relative">
          
          {searchingRAG && (
            <div className="absolute top-4 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full bg-brand-500/10 border border-brand-500/20 text-[10px] font-bold text-brand-400 flex items-center gap-2 z-20 animate-pulse">
              <Activity className="w-3.5 h-3.5 animate-spin" /> Querying Manual Vector Index...
            </div>
          )}

          {messages.map((m) => (
            <div
              key={m.id}
              className={`flex gap-4 max-w-2xl ${m.is_user ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
            >
              {/* Avatar */}
              <div className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                m.is_user 
                  ? 'bg-slate-800 text-white border border-white/5' 
                  : m.is_error
                    ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                    : 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
              }`}>
                {m.is_user ? 'ME' : 'AI'}
              </div>

              {/* Chat Bubble */}
              <div className={`rounded-2xl p-4 text-xs leading-relaxed ${
                m.is_user 
                  ? 'bg-brand-600/10 text-slate-100 border border-brand-500/20' 
                  : m.is_error
                    ? 'bg-red-500/10 border border-red-500/20 text-red-300'
                    : 'bg-slate-900/60 text-slate-200 border border-white/5'
              }`}>
                <p className="whitespace-pre-line">{m.message}</p>
                
                {/* Citations block for AI answers */}
                {!m.is_user && citations.length > 0 && m.id !== 'welcome' && (
                  <div className="mt-4 pt-3 border-t border-white/5 space-y-2">
                    <span className="text-[8px] text-slate-500 font-bold uppercase tracking-wider block">Cited Service Documentation</span>
                    <div className="flex flex-wrap gap-2">
                      {citations.map((c, i) => (
                        <div key={i} className="flex items-center gap-1.5 px-2 py-1 rounded bg-slate-950 border border-white/5 text-[9px] text-slate-400 font-mono">
                          <FileText className="w-3 h-3 text-brand-400" />
                          <span className="truncate max-w-[120px]">{c.manual_name}</span>
                          <span className="text-brand-400 font-bold">p.{c.page_number}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Suggestions if empty */}
          {messages.length === 1 && (
            <div className="grid grid-cols-2 gap-4 max-w-xl mx-auto pt-10 text-left">
              {suggestions.map((s, i) => (
                <button
                  key={i}
                  onClick={() => setInput(s.text)}
                  className="p-4 rounded-2xl bg-slate-900/40 hover:bg-slate-900 border border-white/5 hover:border-brand-500/20 text-xs font-semibold text-slate-300 hover:text-white transition-all space-y-1 relative group"
                >
                  <span className="text-[9px] text-brand-400 font-bold uppercase block tracking-wider">{s.topic}</span>
                  <p className="text-[11px] leading-relaxed text-slate-400 group-hover:text-slate-200">{s.text}</p>
                </button>
              ))}
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar */}
        <div className="p-6 border-t border-white/5 bg-slate-950/30">
          <form
            onSubmit={(e) => { e.preventDefault(); handleSend(input); }}
            className="flex gap-2 items-center bg-slate-900 border border-white/5 rounded-2xl p-2.5"
          >
            <button type="button" className="p-2 text-slate-500 hover:text-slate-300 transition-colors">
              <Paperclip className="w-4 h-4" />
            </button>

            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask for wiring diagrams, fault diagnostic roadmaps, or torque specifications..."
              disabled={loading}
              className="flex-1 bg-transparent border-none text-xs text-slate-200 placeholder-slate-600 focus:outline-none px-2"
            />

            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="bg-brand-600 hover:bg-brand-500 text-white p-2.5 rounded-xl disabled:opacity-30 transition-all shadow-md shadow-brand-500/10 hover:shadow-brand-500/20"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}

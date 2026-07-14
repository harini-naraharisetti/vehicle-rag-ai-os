import React, { useState, useEffect } from 'react';
import { Settings as SettingsIcon, Key, Eye, EyeOff, Save, CheckCircle, Moon, Sun, Languages } from 'lucide-react';

export default function Settings() {
  const [geminiKey, setGeminiKey] = useState('');
  const [openaiKey, setOpenaiKey] = useState('');
  const [theme, setTheme] = useState('dark');
  const [language, setLanguage] = useState('en');

  // Key Visibility states
  const [showGemini, setShowGemini] = useState(false);
  const [showOpenai, setShowOpenai] = useState(false);

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const res = await fetch('/api/settings');
      if (res.ok) {
        const data = await res.json();
        data.forEach((setting: any) => {
          if (setting.key_name === 'GEMINI_API_KEY') setGeminiKey(setting.key_value);
          if (setting.key_name === 'OPENAI_API_KEY') setOpenaiKey(setting.key_value);
          if (setting.key_name === 'THEME') setTheme(setting.key_value);
          if (setting.key_name === 'LANGUAGE') setLanguage(setting.key_value);
        });
      }
    } catch (e) {
      console.error(e);
    }
  };

  const saveSetting = async (keyName: string, keyValue: string) => {
    await fetch('/api/settings', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify({ key_name: keyName, key_value: keyValue })
    });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');

    try {
      await saveSetting('GEMINI_API_KEY', geminiKey);
      await saveSetting('OPENAI_API_KEY', openaiKey);
      await saveSetting('THEME', theme);
      await saveSetting('LANGUAGE', language);
      
      setSuccessMsg("System configuration metrics committed successfully.");
    } catch (err) {
      console.error(err);
      alert("Failed to commit settings.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 font-sans max-w-2xl mx-auto text-left">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Global OS Configuration
        </h1>
        <p className="text-xs text-slate-400 mt-1">Configure OpenAI/Gemini API endpoints, customize dashboard themes, and manage service languages.</p>
      </div>

      {successMsg && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span>{successMsg}</span>
        </div>
      )}

      {/* Main Settings Form */}
      <form onSubmit={handleSave} className="space-y-6">
        
        {/* Keys panel */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-5 bg-slate-950/20">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <Key className="w-4 h-4 text-brand-400" />
            AI Service API Credentials
          </h3>
          
          {/* Gemini */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 block pl-1">Google Gemini API Key</label>
            <div className="relative">
              <input
                type={showGemini ? 'text' : 'password'}
                value={geminiKey}
                onChange={(e) => setGeminiKey(e.target.value)}
                placeholder="Enter Gemini API key..."
                className="w-full bg-slate-900 border border-white/5 rounded-xl py-2.5 px-4 pr-10 text-xs text-slate-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowGemini(!showGemini)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showGemini ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
            <span className="text-[9px] text-slate-500 block leading-normal pt-1 pl-1">Required for RAG manual embedding generation, chat synthesis, and visual OCR dashboard readings.</span>
          </div>

          {/* OpenAI */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-slate-400 block pl-1">OpenAI GPT API Key</label>
            <div className="relative">
              <input
                type={showOpenai ? 'text' : 'password'}
                value={openaiKey}
                onChange={(e) => setOpenaiKey(e.target.value)}
                placeholder="Enter OpenAI API key..."
                className="w-full bg-slate-900 border border-white/5 rounded-xl py-2.5 px-4 pr-10 text-xs text-slate-200 focus:outline-none"
              />
              <button
                type="button"
                onClick={() => setShowOpenai(!showOpenai)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
              >
                {showOpenai ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
              </button>
            </div>
            <span className="text-[9px] text-slate-500 block leading-normal pt-1 pl-1">Optional fallback endpoint for GPT-4/5 diagnostics queries.</span>
          </div>
        </div>

        {/* Customization Panel */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-5 bg-slate-950/20">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
            <SettingsIcon className="w-4 h-4 text-brand-400" />
            UI Theme & Localization
          </h3>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            
            {/* Theme */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 block pl-1">Console Theme</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setTheme('dark')}
                  className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl border flex items-center justify-center gap-2 transition-all ${
                    theme === 'dark' 
                      ? 'bg-brand-600/10 border-brand-500 text-brand-300 shadow' 
                      : 'bg-slate-900 border-white/5 text-slate-500'
                  }`}
                >
                  <Moon className="w-4 h-4" /> Dark Mode
                </button>
                <button
                  type="button"
                  onClick={() => { setTheme('light'); alert("Note: Dark Mode is standard for full Apple Premium layout. System will fallback gracefully."); }}
                  className={`flex-1 py-2 px-3 text-xs font-bold rounded-xl border flex items-center justify-center gap-2 transition-all ${
                    theme === 'light' 
                      ? 'bg-brand-600/10 border-brand-500 text-brand-300 shadow' 
                      : 'bg-slate-900 border-white/5 text-slate-500'
                  }`}
                >
                  <Sun className="w-4 h-4" /> Light Mode
                </button>
              </div>
            </div>

            {/* Language */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-400 block pl-1">Default System Language</label>
              <div className="relative">
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl py-2.5 px-3 text-xs text-slate-300 focus:outline-none"
                >
                  <option value="en">English (US)</option>
                  <option value="es">Español (ES)</option>
                  <option value="de">Deutsch (DE)</option>
                  <option value="fr">Français (FR)</option>
                  <option value="hi">हिन्दी (IN)</option>
                </select>
              </div>
            </div>

          </div>
        </div>

        {/* Submit */}
        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-xl text-xs font-bold shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all disabled:opacity-40 flex items-center justify-center gap-2 uppercase tracking-wider"
        >
          <Save className="w-4 h-4" /> {loading ? 'Saving preferences...' : 'Save Configuration'}
        </button>

      </form>

    </div>
  );
}

import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Volume2, VolumeX, AlertCircle, HelpCircle, User, Cpu, Sparkles, Activity } from 'lucide-react';

export default function VoiceAssistant() {
  const [listening, setListening] = useState(false);
  const [speechText, setSpeechText] = useState('');
  const [aiText, setAiText] = useState('');
  const [speaking, setSpeaking] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // Speech history timeline
  const [history, setHistory] = useState<any[]>([
    { query: "Cylinder 2 misfire specs Honda Civic", answer: "Check Cylinder 2 coil resistance values. Nominal range is 0.8 - 1.2 ohms.", time: "10:30 AM" }
  ]);

  // Web Speech API references
  const recognitionRef = useRef<any>(null);
  const synthRef = useRef<SpeechSynthesis | null>(null);

  useEffect(() => {
    // Setup Speech Recognition
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const rec = new SpeechRecognition();
      rec.continuous = false;
      rec.interimResults = false;
      rec.lang = 'en-US';

      rec.onstart = () => {
        setListening(true);
        setErrorMsg('');
        setSpeechText('Listening for diagnostic prompts...');
      };

      rec.onerror = (e: any) => {
        console.error("Speech Recognition Error:", e);
        if (e.error === 'no-speech') {
          setSpeechText('No voice intake recognized. Try again.');
        } else {
          setErrorMsg(`Microphone input issue: ${e.error}`);
        }
        setListening(false);
      };

      rec.onend = () => {
        setListening(false);
      };

      rec.onresult = (event: any) => {
        const resultText = event.results[0][0].transcript;
        setSpeechText(resultText);
        queryVoiceAI(resultText);
      };

      recognitionRef.current = rec;
    } else {
      setErrorMsg("Web Speech Recognition API is unsupported on this browser directory (Chrome recommended).");
    }

    if (window.speechSynthesis) {
      synthRef.current = window.speechSynthesis;
    }

    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, []);

  const startListening = () => {
    if (synthRef.current && speaking) {
      synthRef.current.cancel();
      setSpeaking(false);
    }

    if (recognitionRef.current) {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const stopListening = () => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setListening(false);
    }
  };

  const queryVoiceAI = async (queryText: string) => {
    try {
      const formData = new FormData();
      formData.append('voice_query', queryText);

      const res = await fetch('/voice', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      const data = await res.json();
      if (res.ok) {
        setAiText(data.answer);
        
        // Add to history list
        setHistory(prev => [
          { query: queryText, answer: data.answer, time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) },
          ...prev
        ]);

        // Speak response out loud
        speakResponse(data.answer);
      } else {
        throw new Error(data.detail || "Voice response error.");
      }
    } catch (e: any) {
      setErrorMsg(e.message || "Failed to reach AI voice responder.");
    }
  };

  const speakResponse = (text: string) => {
    if (!synthRef.current) return;
    synthRef.current.cancel();

    // Clean markdown characters from synthesis string
    const cleanText = text.replace(/[*#`_\-]/g, '').trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    synthRef.current.speak(utterance);
  };

  return (
    <div className="space-y-8 font-sans text-left">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Hands-Free Voice AI Copilot
        </h1>
        <p className="text-xs text-slate-400 mt-1">Work hands-free under the hood. Retrieve torque specs or tolerances with instant audio response loops.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: Glowing Microphone HUD */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col justify-between items-center text-center bg-slate-950/20 min-h-[350px] relative overflow-hidden">
          <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl -z-10"></div>
          
          <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block pt-2">Voice HUD active</span>

          {errorMsg && (
            <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2 max-w-xs mx-auto">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Central Button pulse */}
          <div className="flex flex-col items-center justify-center space-y-6 my-auto">
            <button
              onClick={listening ? stopListening : startListening}
              className={`w-28 h-28 rounded-full flex items-center justify-center relative transition-all border ${
                listening 
                  ? 'bg-brand-500/20 border-brand-500/80 text-brand-300 shadow-[0_0_40px_rgba(59,130,246,0.3)] animate-pulse'
                  : 'bg-slate-900/60 hover:bg-slate-900 border-white/10 hover:border-brand-500/30 text-slate-400 hover:text-slate-200'
              }`}
            >
              {listening ? (
                <div className="absolute inset-0 rounded-full border-2 border-brand-500 animate-ping opacity-60"></div>
              ) : null}
              {listening ? <Mic className="w-10 h-10" /> : <MicOff className="w-10 h-10" />}
            </button>

            {/* Speech wave bars */}
            <div className="flex items-center gap-1.5 h-10">
              {listening || speaking ? (
                <>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                  <div className="wave-bar"></div>
                </>
              ) : (
                <span className="text-xs text-slate-500 font-mono">Telemetry Idle</span>
              )}
            </div>
          </div>

          <div className="space-y-1 pb-2">
            <span className="text-xs font-bold text-white block uppercase tracking-wider">
              {listening ? 'Listening for voice prompt...' : 'Microphone standby'}
            </span>
            <p className="text-[10px] text-slate-500 leading-relaxed max-w-xs mx-auto">Click circular icon above to activate microphone session</p>
          </div>
        </div>

        {/* Right: Audio Transcript History */}
        <div className="lg:col-span-2 space-y-6 flex flex-col">
          
          {/* Active response */}
          {(speechText || aiText) && (
            <div className="glass-panel p-5 rounded-3xl border border-white/10 bg-slate-950/20 space-y-4">
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-[9px] text-brand-400 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 animate-pulse" /> Active Voice Intake Session
                </span>
                {speaking && (
                  <span className="text-[9px] text-indigo-400 font-bold uppercase flex items-center gap-1.5">
                    <Volume2 className="w-3.5 h-3.5 animate-bounce" /> Audio Synthesis Active
                  </span>
                )}
              </div>
              
              <div className="space-y-3">
                {speechText && (
                  <div className="text-xs">
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">Technician Vocal intake</span>
                    <p className="text-white italic mt-0.5">"{speechText}"</p>
                  </div>
                )}
                {aiText && (
                  <div className="text-xs border-t border-white/5 pt-3">
                    <span className="text-[8px] text-slate-500 font-bold block uppercase">AI Synthesis Response</span>
                    <p className="text-slate-300 leading-relaxed mt-0.5">{aiText}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Transcript Logs */}
          <div className="flex-1 space-y-3 flex flex-col justify-between">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest pl-2">Session Voice history</span>
            
            <div className="glass-panel rounded-3xl border border-white/5 divide-y divide-white/5 overflow-y-auto max-h-[300px] bg-slate-950/20">
              {history.map((h, i) => (
                <div key={i} className="p-4 hover:bg-white/5 transition-colors space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] text-slate-500 font-mono italic">"{h.query}"</span>
                    <span className="text-[9px] text-slate-600 font-mono font-bold">{h.time}</span>
                  </div>
                  <p className="text-slate-300 leading-relaxed pl-2 border-l border-brand-500/20">{h.answer}</p>
                </div>
              ))}
              {history.length === 0 && (
                <div className="p-12 text-center text-xs text-slate-500">No transcription history logged.</div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}

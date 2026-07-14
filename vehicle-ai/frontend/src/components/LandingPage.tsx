import React, { useState, useEffect, useRef } from 'react';
import { Cpu, Zap, Activity, Shield, Camera, Mic, FileText, Globe, CheckCircle2, Lock, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface LandingPageProps {
  onGetStarted: () => void;
}

export default function LandingPage({ onGetStarted }: LandingPageProps) {
  const [booting, setBooting] = useState(true);
  const [bootProgress, setBootProgress] = useState(0);
  const [bootLogs, setBootLogs] = useState<string[]>([]);
  const [activeEnginePart, setActiveEnginePart] = useState<string>('Spark Plugs');
  
  // Interactive values for canvas rendering
  const [mouseX, setMouseX] = useState(0);
  const [mouseY, setMouseY] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Auto-play demo states
  const [ragText, setRagText] = useState('');
  const [ocrCode, setOcrCode] = useState('P0000');
  const [ocrStatus, setOcrStatus] = useState('IDLE');
  const [voiceActive, setVoiceActive] = useState(false);

  // Boot sequence simulation
  useEffect(() => {
    const logs = [
      "INITIALIZING VEHICLE AI OS v4.5...",
      "LOADING RETRIEVAL-AUGMENTED COGNITIVE MATRIX...",
      "ESTABLISHING SECURE DATABASE TELEMETRY LINK...",
      "MAPPING ENGINE BLUEPRINT SCHEMATICS...",
      "SYNCHRONIZING GLOBAL WORKSHOP FEEDS...",
      "CALIBRATING NEURAL OCR RECOGNITION CORES...",
      "SYSTEM ONLINE. SECURE DIRECTORY READY."
    ];

    const logTimer = setInterval(() => {
      setBootLogs(prev => {
        if (prev.length < logs.length) {
          return [...prev, logs[prev.length]];
        }
        return prev;
      });
    }, 450);

    const progressTimer = setInterval(() => {
      setBootProgress(prev => {
        if (prev >= 100) {
          clearInterval(progressTimer);
          clearInterval(logTimer);
          setTimeout(() => setBooting(false), 800);
          return 100;
        }
        return prev + 5;
      });
    }, 150);

    return () => {
      clearInterval(logTimer);
      clearInterval(progressTimer);
    };
  }, []);

  // Track mouse coordinates for parallax / rotates
  const handleMouseMove = (e: React.MouseEvent) => {
    const { clientX, clientY } = e;
    setMouseX((clientX / window.innerWidth) - 0.5);
    setMouseY((clientY / window.innerHeight) - 0.5);
  };

  // Auto-running RAG & OCR simulations
  useEffect(() => {
    if (booting) return;

    // RAG auto-typing
    const answer = "Catalytic converter efficiency sits below threshold. Verify O2 sensors first.";
    let charIdx = 0;
    const typeTimer = setInterval(() => {
      setRagText(answer.slice(0, charIdx));
      charIdx++;
      if (charIdx > answer.length) {
        setTimeout(() => { charIdx = 0; }, 5000); // reset loop
      }
    }, 70);

    // OCR loop
    const codes = ["P0301", "P0302", "P0171", "P0420"];
    let codeIdx = 0;
    const ocrTimer = setInterval(() => {
      setOcrStatus('SCANNING');
      setTimeout(() => {
        setOcrCode(codes[codeIdx]);
        setOcrStatus('DECIPHERED');
        codeIdx = (codeIdx + 1) % codes.length;
      }, 1500);
    }, 4000);

    // Voice wav toggle
    const voiceTimer = setInterval(() => {
      setVoiceActive(prev => !prev);
    }, 3000);

    return () => {
      clearInterval(typeTimer);
      clearInterval(ocrTimer);
      clearInterval(voiceTimer);
    };
  }, [booting]);

  // 3D Vector projection engine loop (Sports Car & Engine Block wireframe)
  useEffect(() => {
    if (booting) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const resize = () => {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    };
    window.addEventListener('resize', resize);

    // Simple 3D projection formulas
    const project = (x: number, y: number, z: number, angleX: number, angleY: number) => {
      // Rotation X (Pitch)
      const cosX = Math.cos(angleX);
      const sinX = Math.sin(angleX);
      let y1 = y * cosX - z * sinX;
      let z1 = y * sinX + z * cosX;

      // Rotation Y (Yaw)
      const cosY = Math.cos(angleY);
      const sinY = Math.sin(angleY);
      let x2 = x * cosY + z1 * sinY;
      let z2 = -x * sinY + z1 * cosY;

      // Perspective Projection
      const fov = 350;
      const scale = fov / (fov + z2);
      return {
        x: width / 2 + x2 * scale,
        y: height / 2.2 + y1 * scale,
        visible: z2 > -fov
      };
    };

    // Vector lists for Sports Car chassis
    const carVertices: [number, number, number][] = [
      [-120, 20, -50], [120, 20, -50], [120, 20, 50], [-120, 20, 50], // Bottom rim
      [-110, -10, -45], [110, -10, -45], [110, -10, 45], [-110, -10, 45], // Hood rim
      [-60, -35, -35], [50, -35, -35], [50, -35, 35], [-60, -35, 35] // Roof
    ];

    const carEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0], // Bottom loop
      [4, 5], [5, 6], [6, 7], [7, 4], // Hood loop
      [8, 9], [9, 10], [10, 11], [11, 8], // Roof loop
      [0, 4], [1, 5], [2, 6], [3, 7], // Pillars
      [4, 8], [5, 9], [6, 10], [7, 11] // Roof support
    ];

    // Engine block vertices
    const engineVertices: [number, number, number][] = [
      [-50, -30, -30], [50, -30, -30], [50, 30, -30], [-50, 30, -30],
      [-50, -30, 30], [50, -30, 30], [50, 30, 30], [-50, 30, 30]
    ];
    const engineEdges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ];

    let rotateAngleY = 0;
    let rotateAngleX = 0.2;

    const render = () => {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, width, height);

      // Perspective Grid Floor
      const mx = mouseX * 25;
      const my = mouseY * 25;
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.04)';
      ctx.lineWidth = 1;
      const gridCount = 20;
      const spacing = width / gridCount;
      for (let i = 0; i <= gridCount; i++) {
        ctx.beginPath();
        ctx.moveTo(i * spacing + mx, 0);
        ctx.lineTo((i * spacing - width / 2) * 2.5 + width / 2 + mx * 1.5, height);
        ctx.stroke();

        const yRatio = Math.pow(i / gridCount, 2) * height;
        ctx.beginPath();
        ctx.moveTo(0, yRatio + my);
        ctx.lineTo(width, yRatio + my);
        ctx.stroke();
      }

      // Draw Orbiting Ring around core
      const coreX = width / 2;
      const coreY = height / 2.2;
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.15)';
      ctx.beginPath();
      ctx.arc(coreX, coreY, 190, 0, Math.PI * 2);
      ctx.stroke();

      // Determine active display block based on scroll depth
      const scrollPos = window.scrollY;
      const pageHeight = window.innerHeight;
      const scrollStage = Math.floor(scrollPos / pageHeight);

      // Rotate values
      rotateAngleY += 0.006 + mouseX * 0.02;
      rotateAngleX = 0.15 + mouseY * 0.2;

      // Stage 1: sports car wireframe projection
      if (scrollStage <= 1) {
        ctx.strokeStyle = 'rgba(59, 130, 246, 0.25)';
        ctx.lineWidth = 1.2;
        
        const projectedPoints = carVertices.map(v => project(v[0], v[1], v[2], rotateAngleX, rotateAngleY));
        carEdges.forEach(edge => {
          const p1 = projectedPoints[edge[0]];
          const p2 = projectedPoints[edge[1]];
          if (p1.visible && p2.visible) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        });

        // Wheel circles
        const wheelCenters: [number, number, number][] = [
          [-70, 20, -50], [70, 20, -50], [-70, 20, 50], [70, 20, 50]
        ];
        wheelCenters.forEach(wc => {
          const pt = project(wc[0], wc[1], wc[2], rotateAngleX, rotateAngleY);
          if (pt.visible) {
            ctx.strokeStyle = 'rgba(6, 182, 212, 0.3)';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 16, 0, Math.PI * 2);
            ctx.stroke();
          }
        });
      } 
      // Stage 2: Engine Block projection
      else if (scrollStage === 2) {
        ctx.strokeStyle = 'rgba(139, 92, 246, 0.35)';
        ctx.lineWidth = 1.5;

        const projectedPoints = engineVertices.map(v => project(v[0], v[1], v[2], rotateAngleX, rotateAngleY));
        engineEdges.forEach(edge => {
          const p1 = projectedPoints[edge[0]];
          const p2 = projectedPoints[edge[1]];
          if (p1.visible && p2.visible) {
            ctx.beginPath();
            ctx.moveTo(p1.x, p1.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.stroke();
          }
        });

        // Orbiting glowing spark plugs markers
        const plugs: [number, number, number][] = [
          [-30, -30, 0], [0, -30, 0], [30, -30, 0]
        ];
        plugs.forEach((plug, i) => {
          const pt = project(plug[0], plug[1], plug[2], rotateAngleX, rotateAngleY);
          if (pt.visible) {
            ctx.fillStyle = '#8b5cf6';
            ctx.beginPath();
            ctx.arc(pt.x, pt.y, 6, 0, Math.PI * 2);
            ctx.fill();
            // Connect to label text
            ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
            ctx.font = '8px monospace';
            ctx.fillText(`PLUG_${i + 1}`, pt.x + 8, pt.y + 3);
          }
        });
      }

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, [booting, mouseX, mouseY]);

  return (
    <div onMouseMove={handleMouseMove} className="bg-slate-950 text-slate-100 font-sans min-h-screen relative overflow-x-hidden selection:bg-brand-500/30">
      
      {/* 1. BOOT SEQUENCE TERMINAL PANEL */}
      <AnimatePresence>
        {booting && (
          <motion.div 
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.8 }}
            className="fixed inset-0 bg-slate-950 z-50 flex flex-col justify-center items-center p-6 select-none font-mono text-left"
          >
            <div className="w-full max-w-xl glass-panel p-8 rounded-3xl border border-white/10 space-y-6 shadow-2xl relative bg-slate-950">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-600 to-indigo-500"></div>
              
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-[10px] text-brand-400 font-bold uppercase tracking-widest">Diagnostic Core Intake</span>
                <span className="text-[10px] text-slate-500">{bootProgress}% READY</span>
              </div>

              {/* Progress bar */}
              <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/5">
                <div className="bg-brand-500 h-full rounded-full transition-all duration-150" style={{ width: `${bootProgress}%` }}></div>
              </div>

              {/* Boot console logs */}
              <div className="h-44 overflow-y-auto space-y-2 text-[10px] text-slate-400 pr-2">
                {bootLogs.map((log, i) => (
                  <div key={i} className="flex gap-2 items-start animate-in fade-in duration-200">
                    <span className="text-brand-500 shrink-0">&gt;&gt;</span>
                    <span className="leading-relaxed">{log}</span>
                  </div>
                ))}
              </div>

              <span className="block text-slate-600 text-[9px] text-center pt-2">VEHICLE OS v4.5 • RUNNING CORE INTAKE PROCEDURES</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. THE FUTURISTIC VEHICLE AI OS SCREEN */}
      {!booting && (
        <div className="relative z-10 w-full">
          
          {/* Transparent Header */}
          <header className="fixed top-0 left-0 w-full z-40 px-8 py-5 flex justify-between items-center border-b border-white/5 bg-slate-950/20 backdrop-blur-md">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-brand-500/10">
                <Cpu className="w-4.5 h-4.5 text-white" />
              </div>
              <div className="text-left">
                <span className="font-extrabold text-sm tracking-wider uppercase bg-clip-text text-transparent bg-gradient-to-r from-white to-slate-400">Vehicle OS</span>
                <span className="block text-[8px] text-brand-400 font-bold uppercase tracking-widest leading-none">AI Diagnostics Desk</span>
              </div>
            </div>

            <button 
              onClick={onGetStarted}
              className="px-5 py-2 rounded-xl bg-white text-slate-950 hover:bg-slate-100 transition-colors text-xs font-bold uppercase tracking-wider shadow"
            >
              Launch Workspace
            </button>
          </header>

          {/* Interactive Floating AI Assistant Widget (Bottom Right) */}
          <div className="fixed bottom-6 right-6 z-40 max-w-xs w-72 glass-panel p-4 rounded-2xl border border-white/10 shadow-2xl bg-slate-950/80 backdrop-blur-md hidden sm:block text-left space-y-3">
            <div className="flex items-center gap-2.5 pb-2 border-b border-white/5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse shrink-0"></span>
              <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest">Active Diagnosis Assistant</span>
            </div>
            
            <div className="space-y-1.5 text-xs text-slate-300 font-medium">
              <div className="flex items-center gap-1.5">✓ Engine health 98%</div>
              <div className="flex items-center gap-1.5">✓ Battery voltage: Optimal</div>
              <div className="flex items-center gap-1.5">✓ Diagnostic code: No codes</div>
            </div>
          </div>

          {/* Canvas background projection container */}
          <canvas ref={canvasRef} className="fixed inset-0 w-full h-full -z-10 pointer-events-none" />

          {/* SECTION 1: MAIN OS CORE & SPORTS CAR PLATFORM */}
          <section className="relative min-h-screen flex flex-col justify-between items-center pt-32 pb-16 px-6 text-center">
            
            {/* Live Holographic Core & Orbital rings */}
            <div className="space-y-6 max-w-4xl mt-10">
              <span className="inline-block text-[10px] text-brand-400 font-mono tracking-[0.3em] uppercase">Phase 01 / System Command</span>
              
              <h1 className="text-7xl md:text-9xl font-black tracking-tighter leading-none bg-clip-text text-transparent bg-gradient-to-b from-white via-slate-100 to-slate-500">
                THINK FASTER.
              </h1>
              
              <p className="text-slate-400 text-xs md:text-sm font-semibold tracking-wider max-w-md mx-auto">
                Scroll down to boot digital twins, analyze vector telemetry blocks, and audit workshops.
              </p>
            </div>

            {/* Orbiting HUD details positioned relative to viewport bottom */}
            <div className="flex gap-16 text-[9px] font-mono text-slate-500 tracking-wider">
              <span>RPM: 2800 (ACTIVE)</span>
              <span>BATTERY: 14.2V</span>
              <span>SPEED: 72MPH</span>
              <span>SYS HEALTH: OPTIMAL</span>
            </div>
          </section>

          {/* SECTION 2: 3D ENGINE BLUEPRINT GRID */}
          <section className="relative min-h-screen flex flex-col justify-center items-center text-center px-6 py-20">
            <div className="max-w-5xl w-full grid grid-cols-1 lg:grid-cols-3 gap-8">
              
              {/* Hotspot parts index */}
              <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 text-left space-y-4 h-fit">
                <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest block">Phase 02 / Vector Hotspots</span>
                <h3 className="text-base font-extrabold text-white uppercase tracking-wider">Engine Schematic Overview</h3>
                
                <div className="space-y-2 pt-2 border-t border-white/5">
                  {['Spark Plugs', 'Alternator', 'Battery', 'Oil Filter'].map((part) => (
                    <button
                      key={part}
                      onClick={() => setActiveEnginePart(part)}
                      className={`w-full p-3 rounded-2xl text-xs font-bold transition-all text-left flex justify-between items-center ${
                        activeEnginePart === part 
                          ? 'bg-brand-600/10 text-brand-300 border-l-4 border-brand-500' 
                          : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                      }`}
                    >
                      <span>{part}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Spec panel details */}
              <div className="lg:col-span-2 glass-panel p-8 rounded-3xl border border-white/5 bg-slate-950/20 text-left flex flex-col justify-between min-h-[300px]">
                <div>
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Active Telemetry Spec</span>
                  <h4 className="text-lg font-black text-white mt-1 uppercase tracking-wider">{activeEnginePart} Component Analysis</h4>
                  
                  <div className="space-y-3 pt-6 text-xs text-slate-300 border-t border-white/5 mt-4">
                    {activeEnginePart === 'Spark Plugs' && (
                      <>
                        <p className="leading-relaxed">Verify nominal gap settings: 0.044 inches. Recommended replacement intervals at 60,000 miles to bypass engine cylinder misfire logs.</p>
                        <span className="block font-mono text-[9px] text-brand-400 font-bold">TORQUE SPECS: 18 FT-LBS</span>
                      </>
                    )}
                    {activeEnginePart === 'Alternator' && (
                      <>
                        <p className="leading-relaxed">Regulates 12V lead-acid battery voltage. Inspect serpentine pulley belt loops for slippage if voltage falls below 13.5V.</p>
                        <span className="block font-mono text-[9px] text-brand-400 font-bold">OUTPUT REGISTER: 140 AMPS</span>
                      </>
                    )}
                    {activeEnginePart === 'Battery' && (
                      <>
                        <p className="leading-relaxed">12V starter core. Monitor internal cell resistance parameters. Below 12V indicates low charge states.</p>
                        <span className="block font-mono text-[9px] text-brand-400 font-bold">CCA INDEX: 650 AMPS</span>
                      </>
                    )}
                    {activeEnginePart === 'Oil Filter' && (
                      <>
                        <p className="leading-relaxed">Filters engine friction sediment. Swap during seasonal flush operations. Tighten until seal makes contact plus half turn.</p>
                        <span className="block font-mono text-[9px] text-brand-400 font-bold">INTERVAL LIMIT: 7,500 MILES</span>
                      </>
                    )}
                  </div>
                </div>
                
                <span className="text-[9px] text-slate-500 font-mono block pt-6">TELEMETRY LOOP SYNCED • ENGINE SEAT NOMINAL</span>
              </div>

            </div>
          </section>

          {/* SECTION 3: VOICE & OCR DIAGNOSTICS DEMO PANELS */}
          <section className="relative min-h-screen flex flex-col justify-center items-center text-center px-6 py-20">
            <div className="max-w-5xl w-full grid grid-cols-1 md:grid-cols-3 gap-8">
              
              {/* RAG Chat panel */}
              <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 text-left flex flex-col justify-between min-h-[350px]">
                <div className="space-y-4">
                  <span className="text-[9px] text-brand-400 font-bold uppercase tracking-widest block">RAG Intelligence Terminal</span>
                  <div className="space-y-2 text-xs">
                    <span className="text-[8px] text-slate-500 font-bold block">MECHANIC TELEMETRY PROMPT</span>
                    <p className="text-white italic">"What causes P0420?"</p>
                  </div>
                  <div className="space-y-2 text-xs border-t border-white/5 pt-3">
                    <span className="text-[8px] text-slate-500 font-bold block">AI SEARCH RETRIEVAL RESPONSE</span>
                    <p className="text-slate-300 leading-relaxed font-mono min-h-[60px]">{ragText || 'Retrieving...'}</p>
                  </div>
                </div>
                
                <div className="flex justify-between items-center border-t border-white/5 pt-4 text-[9px] font-mono text-slate-500">
                  <span>Confidence: 94%</span>
                  <span>Citations: Page 14 Honda Manual</span>
                </div>
              </div>

              {/* OCR scanner panel */}
              <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 text-left flex flex-col justify-between min-h-[350px]">
                <div className="space-y-4">
                  <span className="text-[9px] text-indigo-400 font-bold uppercase tracking-widest block">OCR Laser HUD Scanner</span>
                  <div className="aspect-[4/3] rounded-2xl bg-slate-950/60 border border-white/5 flex items-center justify-center relative overflow-hidden">
                    {/* Bounding corners */}
                    <div className="absolute top-3 left-3 w-3.5 h-3.5 border-t border-l border-brand-500"></div>
                    <div className="absolute top-3 right-3 w-3.5 h-3.5 border-t border-r border-brand-500"></div>
                    <div className="absolute bottom-3 left-3 w-3.5 h-3.5 border-b border-l border-brand-500"></div>
                    <div className="absolute bottom-3 right-3 w-3.5 h-3.5 border-b border-r border-brand-500"></div>

                    {ocrStatus === 'SCANNING' && (
                      <div className="absolute left-0 right-0 h-0.5 bg-brand-500 shadow-[0_0_10px_#3b82f6] scan-line"></div>
                    )}
                    
                    <span className="text-xs font-mono font-bold text-slate-400 uppercase tracking-widest">{ocrStatus}</span>
                  </div>
                </div>

                <div className="flex justify-between items-center border-t border-white/5 pt-4 text-[9px] font-mono text-slate-500">
                  <span>Target: {ocrCode}</span>
                  <span className="text-emerald-400">Score: 98%</span>
                </div>
              </div>

              {/* Voice panel */}
              <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 text-left flex flex-col justify-between min-h-[350px]">
                <div className="space-y-4">
                  <span className="text-[9px] text-purple-400 font-bold uppercase tracking-widest block">Voice Copilot Speech</span>
                  
                  <div className="flex justify-center py-6">
                    <div className={`w-20 h-20 rounded-full border flex items-center justify-center ${
                      voiceActive ? 'bg-brand-500/20 border-brand-500 text-brand-300 shadow-[0_0_20px_rgba(59,130,246,0.25)] animate-pulse' : 'bg-slate-900 border-white/5 text-slate-500'
                    }`}>
                      <Mic className="w-8 h-8" />
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 h-8 justify-center">
                    {voiceActive ? (
                      <>
                        <div className="wave-bar"></div>
                        <div className="wave-bar"></div>
                        <div className="wave-bar"></div>
                        <div className="wave-bar"></div>
                        <div className="wave-bar"></div>
                      </>
                    ) : (
                      <span className="text-[10px] text-slate-600 font-mono">Microphone Standby</span>
                    )}
                  </div>
                </div>

                <span className="text-[9px] text-slate-500 font-mono block text-center border-t border-white/5 pt-4">Hands-Free Telemetry Listening Mode</span>
              </div>

            </div>
          </section>

          {/* SECTION 4: WORKSHOP COMMAND CENTER */}
          <section className="relative min-h-screen flex flex-col justify-center items-center text-center px-6 py-20">
            <div className="max-w-4xl w-full glass-panel p-8 rounded-[2.5rem] border border-white/5 bg-slate-950/20 text-left space-y-6">
              
              <div className="flex justify-between items-center border-b border-white/5 pb-4">
                <div>
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Command Center</span>
                  <h3 className="text-lg font-black text-white mt-1 uppercase tracking-wider">Live Workshop Feeds</h3>
                </div>
                <div className="flex items-center gap-2 bg-slate-950 px-3 py-1 rounded-xl border border-white/5 text-[9px] font-mono text-emerald-400">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                  <span>SYNCED TO GLOBAL FLEETS</span>
                </div>
              </div>

              {/* Grid detail */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-xs pt-2">
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-2">
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">Active Repair Load</span>
                  <span className="text-xl font-extrabold text-slate-200">14 Vehicles</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-2">
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">Monthly throughput</span>
                  <span className="text-xl font-extrabold text-slate-200">142 Completed</span>
                </div>
                <div className="p-4 rounded-2xl bg-slate-900/60 border border-white/5 space-y-2">
                  <span className="text-[8px] text-slate-500 font-bold block uppercase">AI Model Health</span>
                  <span className="text-xl font-extrabold text-emerald-400">99.8% ACCURATE</span>
                </div>
              </div>

              {/* Connected Workshops logs */}
              <div className="space-y-2.5 pt-4">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Active Telemetry Node logs</span>
                <div className="space-y-2">
                  <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5 flex justify-between text-slate-400">
                    <span>Toyota Camry intake registered</span>
                    <span className="text-brand-400 font-mono">10 mins ago</span>
                  </div>
                  <div className="p-3 bg-slate-900/40 rounded-xl border border-white/5 flex justify-between text-slate-400">
                    <span>OBD Diagnostic Code scan deciphered: P0301</span>
                    <span className="text-brand-400 font-mono">18 mins ago</span>
                  </div>
                </div>
              </div>

            </div>
          </section>

          {/* SECTION 5: FINAL LAUNCH SCREEN (MISSION CONTROL) */}
          <section className="relative min-h-screen flex flex-col justify-center items-center text-center px-6">
            <div className="glass-panel p-12 rounded-[2.5rem] border border-white/10 max-w-xl w-full bg-slate-950/60 backdrop-blur-3xl space-y-8 relative overflow-hidden shadow-2xl">
              
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-600 to-indigo-500"></div>

              <div className="space-y-2">
                <div className="flex items-center justify-center w-12 h-12 rounded-2xl bg-gradient-to-tr from-brand-600 to-indigo-500 mx-auto shadow-lg shadow-brand-500/20">
                  <Cpu className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-lg font-bold text-white uppercase tracking-widest">OS Mission Control</h3>
                <span className="text-[9px] text-slate-500 font-mono block">TERMINAL NODE SECURED</span>
              </div>

              <p className="text-xs text-slate-400 leading-relaxed max-w-xs mx-auto">
                Open the technician portal entrance. Enter credentials or bypass via biometric profiles to start.
              </p>

              {/* Pulsing button */}
              <button
                onClick={onGetStarted}
                className="w-48 h-48 rounded-full border border-brand-500/40 hover:border-brand-500 bg-brand-500/5 hover:bg-brand-500/10 text-white flex flex-col items-center justify-center gap-2 mx-auto relative transition-all group shadow-[0_0_30px_rgba(59,130,246,0.1)] hover:shadow-[0_0_50px_rgba(59,130,246,0.25)] hover:scale-[1.02]"
              >
                <div className="absolute inset-2 rounded-full border border-brand-500/10 group-hover:border-brand-500/30 animate-[spin_10s_linear_infinite]"></div>
                <Zap className="w-8 h-8 text-brand-400 group-hover:scale-110 transition-transform" />
                <span className="text-[9px] font-bold tracking-widest uppercase text-slate-300 group-hover:text-white">ENTER OS</span>
              </button>
            </div>
          </section>

        </div>
      )}

    </div>
  );
}

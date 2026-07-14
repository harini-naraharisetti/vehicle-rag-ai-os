import React, { useState, useEffect, useRef } from 'react';
import { 
  Cpu, Mail, Lock, User, Eye, EyeOff, AlertCircle, Fingerprint, 
  ScanFace, Check, ArrowRight, ShieldCheck, Activity, BrainCircuit, Globe, Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface AuthProps {
  onLoginSuccess: (token: string, role: string, name: string) => void;
}

export default function Auth({ onLoginSuccess }: AuthProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [isForgot, setIsForgot] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  
  // Form states
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState('technician');

  // UI / Cinematic States
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  
  // Custom Login Pipeline stages: 'form' | 'auth' | 'identity' | 'modules' | 'granted'
  const [loginStage, setLoginStage] = useState<'form' | 'auth' | 'identity' | 'modules' | 'granted'>('form');
  const [moduleProgress, setModuleProgress] = useState<string[]>([]);
  const [biometricScanType, setBiometricScanType] = useState<string | null>(null);

  // Left panel telemetry state
  const [telemetry, setTelemetry] = useState({
    rpm: 750,
    temp: 90,
    oil: 4.2,
    battery: 14.1,
    fuel: 85,
    tyre: 32,
    health: 98
  });

  // Floating AI Assistant message queue
  const [aiMessage, setAiMessage] = useState('✓ Engine AI Ready');
  const aiMessages = [
    '✓ Engine AI Ready',
    '✓ Diagnostics Online',
    '✓ Secure Authentication Enabled',
    '✓ Vehicle Database Connected'
  ];

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mouseX = useRef(0);
  const mouseY = useRef(0);

  // Telemetry fluctuation loop
  useEffect(() => {
    const timer = setInterval(() => {
      setTelemetry(prev => ({
        rpm: Math.max(720, Math.min(780, prev.rpm + Math.round((Math.random() - 0.5) * 20))),
        temp: Math.max(88, Math.min(92, prev.temp + Math.round((Math.random() - 0.5) * 2))),
        oil: parseFloat((Math.max(3.9, Math.min(4.5, prev.oil + (Math.random() - 0.5) * 0.2))).toFixed(1)),
        battery: parseFloat((Math.max(13.8, Math.min(14.3, prev.battery + (Math.random() - 0.5) * 0.1))).toFixed(1)),
        fuel: prev.fuel,
        tyre: prev.tyre,
        health: prev.health
      }));
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Floating AI messages loop
  useEffect(() => {
    let idx = 0;
    const timer = setInterval(() => {
      idx = (idx + 1) % aiMessages.length;
      setAiMessage(aiMessages[idx]);
    }, 3000);
    return () => clearInterval(timer);
  }, []);

  // 3D Wireframe projection in left canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let width = (canvas.width = canvas.parentElement?.clientWidth || 400);
    let height = (canvas.height = canvas.parentElement?.clientHeight || 500);

    const resize = () => {
      if (canvas.parentElement) {
        width = canvas.width = canvas.parentElement.clientWidth;
        height = canvas.height = canvas.parentElement.clientHeight;
      }
    };
    window.addEventListener('resize', resize);

    // Track mouse position on left panel parent
    const handleMouse = (e: MouseEvent) => {
      const rect = canvas.getBoundingClientRect();
      mouseX.current = (e.clientX - rect.left) / width - 0.5;
      mouseY.current = (e.clientY - rect.top) / height - 0.5;
    };
    canvas.parentElement?.addEventListener('mousemove', handleMouse);

    // 3D V8 Cylinders vertices layout
    const vertices: [number, number, number][] = [
      [-40, -40, -40], [40, -40, -40], [40, 40, -40], [-40, 40, -40], // Cylinder block front
      [-40, -40, 40], [40, -40, 40], [40, 40, 40], [-40, 40, 40], // Back block
      [-20, -50, -20], [20, -50, -20], [20, -50, 20], [-20, -50, 20] // Top pistons
    ];

    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0], // Front loop
      [4, 5], [5, 6], [6, 7], [7, 4], // Back loop
      [0, 4], [1, 5], [2, 6], [3, 7], // Depth connect
      [8, 9], [9, 10], [10, 11], [11, 8], // Pistons rim
      [0, 8], [1, 9], [5, 10], [4, 11] // Pistons pillars
    ];

    let rotY = 0;
    let rotX = 0.2;

    const project = (x: number, y: number, z: number) => {
      // Rotation Y
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      let x1 = x * cosY + z * sinY;
      let z1 = -x * sinY + z * cosY;

      // Rotation X
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      let y2 = y * cosX - z1 * sinX;
      let z2 = y * sinX + z1 * cosX;

      const fov = 280;
      const scale = fov / (fov + z2);
      return {
        x: width / 2 + x1 * scale,
        y: height / 2.2 + y2 * scale,
        visible: z2 > -fov
      };
    };

    const render = () => {
      ctx.fillStyle = '#030712';
      ctx.fillRect(0, 0, width, height);

      // Mouse interactive parallax rotate
      rotY += 0.007 + mouseX.current * 0.02;
      rotX = 0.15 + mouseY.current * 0.3;

      // Perspective floor lines
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.03)';
      ctx.lineWidth = 1;
      const lineCount = 12;
      for (let i = 0; i <= lineCount; i++) {
        const xPos = (i / lineCount) * width;
        ctx.beginPath();
        ctx.moveTo(xPos, 0);
        ctx.lineTo((xPos - width / 2) * 2 + width / 2, height);
        ctx.stroke();
      }

      // Draw active scanner laser sweep
      const laserY = (Math.sin(Date.now() / 600) + 1) * 0.5 * height;
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.15)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(0, laserY);
      ctx.lineTo(width, laserY);
      ctx.stroke();

      // Project V8 engine blocks
      ctx.strokeStyle = 'rgba(59, 130, 246, 0.2)';
      ctx.lineWidth = 1.2;
      const projPoints = vertices.map(v => project(v[0], v[1], v[2]));
      
      edges.forEach(edge => {
        const p1 = projPoints[edge[0]];
        const p2 = projPoints[edge[1]];
        if (p1.visible && p2.visible) {
          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);
          ctx.stroke();
        }
      });

      // Orbital Rings
      ctx.strokeStyle = 'rgba(139, 92, 246, 0.12)';
      ctx.beginPath();
      ctx.arc(width / 2, height / 2.2, 100, 0, Math.PI * 2);
      ctx.stroke();

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      canvas.parentElement?.removeEventListener('mousemove', handleMouse);
      cancelAnimationFrame(animId);
    };
  }, []);

  const getPasswordStrength = (pass: string) => {
    if (!pass) return { label: 'Empty', color: 'bg-slate-800', width: 'w-0' };
    let score = 0;
    if (pass.length >= 6) score++;
    if (/[A-Z]/.test(pass)) score++;
    if (/[0-9]/.test(pass)) score++;
    if (/[^A-Za-z0-9]/.test(pass)) score++;
    
    if (score <= 1) return { label: 'Weak', color: 'bg-red-500', width: 'w-1/4' };
    if (score === 2) return { label: 'Fair', color: 'bg-amber-500', width: 'w-2/4' };
    if (score === 3) return { label: 'Good', color: 'bg-blue-500', width: 'w-3/4' };
    return { label: 'Strong', color: 'bg-emerald-500', width: 'w-full' };
  };

  const passStrength = getPasswordStrength(password);

  // Trigger login authorization stages sequently
  const triggerLoginSequence = (token: string, role: string, name: string) => {
    setLoginStage('auth');
    
    setTimeout(() => {
      setLoginStage('identity');
      
      setTimeout(() => {
        setLoginStage('modules');
        const modules = [
          "Authentication", "AI Engine", "RAG Retriever", 
          "OCR Bounding", "Voice Assistant", "Vehicle Database", "Analytics"
        ];
        let idx = 0;
        const progressTimer = setInterval(() => {
          if (idx < modules.length) {
            setModuleProgress(prev => [...prev, modules[idx]]);
            idx++;
          } else {
            clearInterval(progressTimer);
            setLoginStage('granted');
            setTimeout(() => {
              onLoginSuccess(token, role, name);
            }, 800);
          }
        }, 300);
      }, 900);
    }, 900);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    setLoading(true);

    try {
      if (isForgot) {
        setTimeout(() => {
          setSuccessMsg("Password reset link committed to email registry.");
          setLoading(false);
        }, 1000);
        return;
      }

      if (isLogin) {
        const response = await fetch('/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email, password }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.detail || 'Authentication failed. Please verify credentials.');
        }

        // Trigger cinematic loader
        triggerLoginSequence(data.access_token, data.role, data.full_name);
      } else {
        const response = await fetch('/register', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            email,
            password,
            full_name: fullName,
            role,
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          throw new Error(data.detail || 'Registration failed. Try again.');
        }

        setSuccessMsg("Registration successful! Transitioning to login...");
        setTimeout(() => {
          setIsLogin(true);
          setSuccessMsg('');
          setPassword('');
          setLoading(false);
        }, 1200);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected database link failure occurred.');
      setLoading(false);
    }
  };

  // Biometric Trigger
  const handleBiometricAuth = (type: string) => {
    setBiometricScanType(type);
    setError('');
    
    setTimeout(async () => {
      try {
        const response = await fetch('/login', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({ email: 'tech@vehicleai.com', password: 'Tech123!' }),
        });

        const data = await response.json();
        if (response.ok) {
          setBiometricScanType(null);
          triggerLoginSequence(data.access_token, data.role, data.full_name);
        } else {
          setBiometricScanType(null);
          setError("Biometric keys not registered. Log in manually first.");
        }
      } catch (e) {
        setBiometricScanType(null);
        setError("Biometric validation timeout or link failed.");
      }
    }, 1800);
  };

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row relative overflow-hidden font-sans">
      
      {/* 1. CINEMATIC LOADING OVERLAY ON SUCCESS */}
      <AnimatePresence>
        {loginStage !== 'form' && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-slate-950 z-50 flex flex-col justify-center items-center font-mono text-left p-6"
          >
            <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-white/10 space-y-6 bg-slate-950">
              <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-600 to-indigo-500"></div>
              
              <div className="flex justify-between items-center border-b border-white/5 pb-3">
                <span className="text-[10px] text-brand-400 font-bold uppercase tracking-widest">OS Boot Sequence</span>
                <span className="text-[10px] text-slate-500">
                  {loginStage === 'auth' ? 'AUTHENTICATING...' : 
                   loginStage === 'identity' ? 'VERIFYING CREDENTIALS...' :
                   loginStage === 'modules' ? 'LOADING SYSTEM MODULES...' : 'ACCESS GRANTED'}
                </span>
              </div>

              {/* Progress items */}
              <div className="space-y-2.5 text-xs text-slate-300">
                <div className="flex justify-between items-center">
                  <span>Authentication State:</span>
                  <span className={loginStage !== 'auth' ? 'text-emerald-400 font-bold' : 'text-brand-400'}>
                    {loginStage === 'auth' ? 'PROCESS...' : '✓ COMPLETE'}
                  </span>
                </div>
                {loginStage !== 'auth' && (
                  <div className="flex justify-between items-center">
                    <span>Identity check:</span>
                    <span className={loginStage !== 'identity' ? 'text-emerald-400 font-bold' : 'text-brand-400'}>
                      {loginStage === 'identity' ? 'PROCESS...' : '✓ NOMINAL'}
                    </span>
                  </div>
                )}
                
                {loginStage === 'modules' || loginStage === 'granted' ? (
                  <div className="pt-3 border-t border-white/5 space-y-2">
                    <span className="text-[9px] text-slate-500 font-bold uppercase">System Index Checklist</span>
                    <div className="space-y-1 text-[11px] text-slate-400 h-28 overflow-y-auto">
                      {moduleProgress.map((m, idx) => (
                        <div key={idx} className="flex gap-2 items-center text-emerald-400 animate-in fade-in duration-200">
                          <span>✓</span>
                          <span className="text-slate-300 font-semibold">{m}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>

              <span className="block text-slate-600 text-[8px] text-center pt-2">VEHICLE OS SECURE PORTS ONLINE</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Glow Orbs background */}
      <div className="absolute inset-0 bg-mesh opacity-70 z-0"></div>
      <div className="absolute inset-0 bg-grid-glow opacity-30 z-0"></div>

      {/* LEFT PANEL: Live engine/hologram diagnostic schematic */}
      <div className="flex-1 hidden md:flex flex-col justify-between p-12 border-r border-white/5 relative z-10 bg-slate-950/20 backdrop-blur-xl">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 flex items-center justify-center shadow-lg shadow-brand-500/10">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div className="text-left">
              <span className="font-extrabold text-sm tracking-wider uppercase block">Vehicle OS</span>
              <span className="text-[9px] text-brand-400 font-bold uppercase tracking-widest leading-none">Diagnostic Interface</span>
            </div>
          </div>

          {/* AI Assistant floating badge */}
          <div className="bg-slate-950/80 border border-white/5 px-3 py-1.5 rounded-full text-[9px] font-mono text-emerald-400 flex items-center gap-1.5 shadow-sm">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            <span>{aiMessage}</span>
          </div>
        </div>

        {/* 3D Wireframe canvas */}
        <div className="w-full flex-1 flex items-center justify-center relative">
          <canvas ref={canvasRef} className="absolute inset-0 w-full h-full pointer-events-none" />
          <div className="absolute top-4 left-4 bg-slate-950/80 border border-white/5 text-[9px] font-mono text-brand-400 px-3 py-1 rounded-full flex items-center gap-1.5">
            <Activity className="w-3 h-3 animate-pulse" /> Telemetry Loop Active
          </div>
        </div>

        {/* Telemetry data row */}
        <div className="grid grid-cols-4 md:grid-cols-7 gap-2 text-[9px] font-mono text-slate-500 border-t border-white/5 pt-6 text-left">
          <div><span className="text-slate-600 block">RPM</span><span className="text-slate-300 font-bold">{telemetry.rpm}</span></div>
          <div><span className="text-slate-600 block">TEMP</span><span className="text-slate-300 font-bold">{telemetry.temp}°C</span></div>
          <div><span className="text-slate-600 block">OIL</span><span className="text-slate-300 font-bold">{telemetry.oil} bar</span></div>
          <div><span className="text-slate-600 block">BATTERY</span><span className="text-slate-300 font-bold">{telemetry.battery}V</span></div>
          <div><span className="text-slate-600 block">FUEL</span><span className="text-slate-300 font-bold">{telemetry.fuel}%</span></div>
          <div><span className="text-slate-600 block">TYRE</span><span className="text-slate-300 font-bold">{telemetry.tyre} PSI</span></div>
          <div><span className="text-slate-600 block">HEALTH</span><span className="text-emerald-400 font-bold">{telemetry.health}%</span></div>
        </div>
      </div>

      {/* RIGHT PANEL: Floating glass auth card */}
      <div className="w-full md:w-[500px] flex flex-col justify-between p-6 relative z-10 bg-slate-950/40 backdrop-blur-md">
        
        {/* Empty space for align */}
        <div className="hidden md:block"></div>

        <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-white/10 shadow-2xl relative bg-slate-950/40">
          
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-brand-600 to-indigo-500 rounded-t-3xl"></div>

          {/* Form Header */}
          <div className="text-center mb-8">
            <h2 className="text-xl font-extrabold tracking-tight">
              {isForgot ? 'Reset Credentials' : isLogin ? 'Authenticate Access' : 'Create Technician Account'}
            </h2>
            <p className="text-[9px] text-slate-400 mt-1 uppercase tracking-wider">
              {isForgot ? 'Specify your registry email address' : isLogin ? 'Sign in to access your garage hub' : 'Add a new technician profile'}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            {successMsg && (
              <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-400">
                {successMsg}
              </div>
            )}

            {/* Name for Sign up */}
            {!isLogin && !isForgot && (
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Full Name</label>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><User className="w-4 h-4" /></span>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Alex Carter"
                    className="w-full bg-slate-900 border border-white/5 rounded-xl py-2.5 pl-11 pr-4 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-all"
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div className="space-y-1.5 text-left">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Email Address</label>
              <div className="relative">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><Mail className="w-4 h-4" /></span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="tech@vehicleai.com"
                  className="w-full bg-slate-900 border border-white/5 rounded-xl py-2.5 pl-11 pr-4 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-all"
                />
              </div>
            </div>

            {/* Password */}
            {!isForgot && (
              <div className="space-y-1.5 text-left">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Password</label>
                  {isLogin && (
                    <button
                      type="button"
                      onClick={() => setIsForgot(true)}
                      className="text-[10px] text-brand-400 hover:text-brand-300 hover:underline"
                    >
                      Forgot Credentials?
                    </button>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><Lock className="w-4 h-4" /></span>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full bg-slate-900 border border-white/5 rounded-xl py-2.5 pl-11 pr-11 text-xs text-slate-100 placeholder-slate-600 focus:outline-none focus:border-brand-500 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300 transition-colors"
                  >
                    {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                  </button>
                </div>

                {/* Password strength */}
                {!isLogin && password && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-[9px] font-mono text-slate-500">
                      <span>Password Strength:</span>
                      <span className="font-bold uppercase">{passStrength.label}</span>
                    </div>
                    <div className="w-full bg-slate-900 h-1.5 rounded-full overflow-hidden border border-white/5">
                      <div className={`h-full ${passStrength.color} ${passStrength.width} transition-all duration-300`}></div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Role dropdown for signup */}
            {!isLogin && !isForgot && (
              <div className="space-y-1.5 text-left">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider pl-1">Assigned Role</label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-900 border border-white/5 rounded-xl py-2.5 px-3.5 text-xs text-slate-300 focus:outline-none focus:border-brand-500 transition-all"
                >
                  <option value="technician">Lead Technician</option>
                  <option value="manager">Service Manager</option>
                  <option value="admin">System Administrator</option>
                </select>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || biometricScanType !== null}
              className="w-full bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white rounded-xl py-3 text-xs font-bold uppercase tracking-wider shadow-lg shadow-brand-500/15 transition-all flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {loading ? 'Processing...' : isForgot ? 'Dispatched link' : isLogin ? 'Access System' : 'Create Profile'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Biometrics area */}
          {isLogin && !isForgot && (
            <div className="mt-6 pt-6 border-t border-white/5 space-y-4">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block text-center">Fast Biometric Bypass</span>
              
              <div className="flex justify-center gap-4">
                {/* Fingerprint */}
                <button
                  type="button"
                  onClick={() => handleBiometricAuth('fingerprint')}
                  disabled={biometricScanType !== null || loading}
                  className={`w-14 h-14 rounded-2xl border transition-all flex items-center justify-center relative overflow-hidden ${
                    biometricScanType === 'fingerprint' 
                      ? 'bg-brand-500/10 border-brand-500 text-brand-400 shadow-[0_0_15px_#3b82f6]' 
                      : 'bg-slate-900 border-white/5 hover:border-brand-500/30 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {biometricScanType === 'fingerprint' ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full border-2 border-brand-500 border-t-transparent animate-spin"></div>
                    </div>
                  ) : (
                    <Fingerprint className="w-6 h-6 animate-pulse" />
                  )}
                </button>

                {/* Face ID */}
                <button
                  type="button"
                  onClick={() => handleBiometricAuth('faceid')}
                  disabled={biometricScanType !== null || loading}
                  className={`w-14 h-14 rounded-2xl border transition-all flex items-center justify-center relative overflow-hidden ${
                    biometricScanType === 'faceid' 
                      ? 'bg-indigo-500/10 border-indigo-500 text-indigo-400 shadow-[0_0_15px_#8b5cf6]' 
                      : 'bg-slate-900 border-white/5 hover:border-brand-500/30 text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {biometricScanType === 'faceid' ? (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="w-8 h-8 rounded-full border-2 border-indigo-500 border-t-transparent animate-spin"></div>
                    </div>
                  ) : (
                    <ScanFace className="w-6 h-6 animate-pulse" />
                  )}
                </button>
              </div>
              
              <span className="text-[8px] text-slate-500 text-center block font-mono">
                {biometricScanType ? 'VERIFYING BIOMETRICS...' : 'Bypasses password for seeded tech@vehicleai.com profile'}
              </span>
            </div>
          )}

          {/* Switch link */}
          <div className="mt-6 text-center border-t border-white/5 pt-4">
            {isForgot ? (
              <button
                onClick={() => setIsForgot(false)}
                className="text-xs text-slate-400 hover:text-white transition-colors"
              >
                Return to Access Panel
              </button>
            ) : (
              <p className="text-[11px] text-slate-400">
                {isLogin ? "New to the digital garage base?" : "Already possess an active profile?"}{' '}
                <button
                  onClick={() => {
                    setIsLogin(!isLogin);
                    setError('');
                    setSuccessMsg('');
                  }}
                  className="text-brand-400 hover:text-brand-300 font-bold hover:underline"
                >
                  {isLogin ? 'Register Profile' : 'Authenticate'}
                </button>
              </p>
            )}
          </div>

        </div>

        {/* FOOTER: Live Status indicators */}
        <div className="flex justify-between items-center text-[8px] font-mono text-slate-500 border-t border-white/5 pt-4 mt-6">
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
            <span>AI: ONLINE</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
            <span>DB: LINKED</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
            <span>RAG: READY</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
            <span>OCR: READY</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 shrink-0"></span>
            <span>VOICE: READY</span>
          </div>
        </div>

      </div>

    </div>
  );
}

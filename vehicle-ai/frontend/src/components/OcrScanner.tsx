import React, { useState, useRef, useCallback } from 'react';
import Webcam from 'react-webcam';
import { Camera, Upload, AlertCircle, RefreshCw, CheckCircle, Zap, ShieldAlert, Sparkles, Activity } from 'lucide-react';

export default function OcrScanner() {
  const [useCamera, setUseCamera] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  // OCR Scan States
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  const webcamRef = useRef<Webcam>(null);

  // File Upload Selection
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      setFile(selected);
      setImagePreview(URL.createObjectURL(selected));
      setResult(null);
      setErrorMsg('');
    }
  };

  // Capture Base64 Webcam Screen
  const captureWebcam = useCallback(() => {
    if (webcamRef.current) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        setImagePreview(imageSrc);
        setFile(null);
        setResult(null);
        setErrorMsg('');
      }
    }
  }, [webcamRef]);

  // Send to API
  const handleScan = async () => {
    if (!imagePreview && !file) return;

    setScanning(true);
    setErrorMsg('');
    setResult(null);

    const formData = new FormData();
    if (file) {
      formData.append('file', file);
    } else if (imagePreview) {
      formData.append('camera_snapshot', imagePreview);
    }

    try {
      const res = await fetch('/ocr', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: formData
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.detail || "Failed to process visual OCR scan.");
      }

      setResult(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Server connection error during scan.');
    } finally {
      setScanning(false);
    }
  };

  const resetScanner = () => {
    setFile(null);
    setImagePreview(null);
    setResult(null);
    setErrorMsg('');
  };

  return (
    <div className="space-y-8 font-sans text-left">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Intelligent OCR HUD Scanner
        </h1>
        <p className="text-xs text-slate-400 mt-1">Boot the webcam feed or upload dashboard snapshots to scan warning lights and OBD-2 codes.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Left: Input / Camera Pane */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-5 bg-slate-950/20">
            
            {/* Toggle Camera vs File */}
            <div className="flex gap-2 p-1 bg-slate-950/60 rounded-2xl border border-white/5">
              <button
                type="button"
                onClick={() => { setUseCamera(false); resetScanner(); }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors uppercase tracking-wider ${
                  !useCamera ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Upload Photo
              </button>
              <button
                type="button"
                onClick={() => { setUseCamera(true); resetScanner(); }}
                className={`flex-1 py-2 rounded-xl text-xs font-bold transition-colors uppercase tracking-wider ${
                  useCamera ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                Webcam Feed
              </button>
            </div>

            {/* Viewer Box (Tesla Vision HUD Mock) */}
            <div className="relative aspect-[4/3] rounded-2xl bg-slate-950/60 overflow-hidden border border-white/10 flex items-center justify-center">
              
              {/* Corner brackets */}
              <div className="absolute top-4 left-4 w-4 h-4 border-t-2 border-l-2 border-brand-500 z-10"></div>
              <div className="absolute top-4 right-4 w-4 h-4 border-t-2 border-r-2 border-brand-500 z-10"></div>
              <div className="absolute bottom-4 left-4 w-4 h-4 border-b-2 border-l-2 border-brand-500 z-10"></div>
              <div className="absolute bottom-4 right-4 w-4 h-4 border-b-2 border-r-2 border-brand-500 z-10"></div>

              {/* Laser line scanner animation */}
              {scanning && (
                <div className="absolute left-0 right-0 h-0.5 bg-brand-500 shadow-[0_0_15px_#3b82f6] z-20 scan-line"></div>
              )}

              {/* View Selector */}
              {imagePreview ? (
                <img src={imagePreview} alt="Snapshot Preview" className="w-full h-full object-cover" />
              ) : useCamera ? (
                <div className="w-full h-full relative">
                  <Webcam
                    audio={false}
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    videoConstraints={{ width: 640, height: 480, facingMode: 'environment' }}
                  />
                  
                  {/* HUD Overlay Stats */}
                  <div className="absolute top-4 left-1/2 -translate-x-1/2 bg-slate-950/80 border border-white/5 text-[9px] font-mono text-brand-400 px-3 py-1 rounded-full flex items-center gap-1.5">
                    <Activity className="w-3 h-3 animate-pulse" /> Focus: AUTO • FPS: 30
                  </div>

                  <button
                    onClick={captureWebcam}
                    className="absolute bottom-4 left-1/2 -translate-x-1/2 px-5 py-2.5 bg-brand-600 hover:bg-brand-500 rounded-xl text-xs font-bold text-white shadow-lg shadow-brand-500/10 flex items-center gap-1.5 transition-colors uppercase tracking-wider"
                  >
                    <Camera className="w-4 h-4" /> Snap Photo
                  </button>
                </div>
              ) : (
                <div className="text-center p-6 space-y-4">
                  <div className="w-12 h-12 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center mx-auto text-slate-500">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-slate-300">Browse Snapshots</p>
                    <span className="text-[10px] text-slate-500">Supports JPG, PNG OBD-2 warning codes</span>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="absolute inset-0 opacity-0 cursor-pointer"
                  />
                </div>
              )}
            </div>

            {/* Actions Button */}
            <div className="flex gap-2">
              {imagePreview && (
                <button
                  onClick={resetScanner}
                  disabled={scanning}
                  className="flex-1 py-3 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 text-xs font-bold text-slate-300 transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
                >
                  <RefreshCw className="w-4 h-4" /> Reset Photo
                </button>
              )}
              
              {(imagePreview || file) && (
                <button
                  onClick={handleScan}
                  disabled={scanning}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-white text-xs font-bold shadow-lg shadow-brand-500/10 hover:shadow-brand-500/25 transition-all flex items-center justify-center gap-2 uppercase tracking-wider"
                >
                  {scanning ? 'Decoding...' : 'Scan & Diagnose'}
                </button>
              )}
            </div>

          </div>
        </div>

        {/* Right: AI Analysis Dashboard */}
        <div className="space-y-6">
          
          {errorMsg && (
            <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-center gap-2.5">
              <AlertCircle className="w-5 h-5 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {result ? (
            <div className="glass-panel p-6 rounded-3xl border border-white/5 space-y-6 bg-slate-950/20 text-left">
              
              {/* Header result */}
              <div className="flex items-start justify-between gap-4 border-b border-white/5 pb-4">
                <div>
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Detected HUD Trouble Code</span>
                  <h3 className="text-sm font-extrabold text-white mt-1">{result.detected_text}</h3>
                </div>
                
                <span className={`px-3 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                  result.severity.toLowerCase() === 'critical'
                    ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                    : result.severity.toLowerCase() === 'warning'
                      ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                      : 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                }`}>
                  {result.severity}
                </span>
              </div>

              {/* Description */}
              <div className="space-y-1.5">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">AI Explanation</span>
                <p className="text-xs text-slate-300 leading-relaxed">{result.explanation}</p>
              </div>

              {/* Likely Causes */}
              <div className="space-y-2">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Potential Root Causes</span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {result.causes.map((cause: string, i: number) => (
                    <li key={i} className="flex items-center gap-2">
                      <Zap className="w-3.5 h-3.5 text-brand-400 shrink-0" />
                      <span>{cause}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Recommended Steps */}
              <div className="space-y-3 border-t border-white/5 pt-4">
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">5-Step Repair Roadmap</span>
                <ul className="space-y-2.5 text-xs text-slate-300">
                  {result.repair_steps.map((step: string, i: number) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <span className="w-5 h-5 rounded-full bg-slate-900 border border-white/5 flex items-center justify-center text-[10px] font-bold text-brand-400 shrink-0 mt-0.5">
                        {i + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

            </div>
          ) : (
            <div className="glass-panel p-10 rounded-3xl border border-white/5 text-center text-xs text-slate-500 flex flex-col items-center justify-center h-full min-h-[350px] space-y-4 bg-slate-950/20">
              <Camera className="w-8 h-8 text-slate-600 animate-pulse" />
              <div className="space-y-1.5">
                <p className="font-bold text-slate-400">Scan Intake Awaiting HUD Input</p>
                <span className="block text-[10px] text-slate-500 max-w-xs mx-auto">Upload an OBD warning printout or switch to the webcam tab to capture live instrument codes.</span>
              </div>
            </div>
          )}

        </div>

      </div>

    </div>
  );
}

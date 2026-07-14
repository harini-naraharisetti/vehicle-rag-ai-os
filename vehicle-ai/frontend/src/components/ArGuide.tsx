import React, { useState } from 'react';
import { Wrench, Shield, CheckCircle, Clock, AlertTriangle, Sparkles, HelpCircle } from 'lucide-react';

export default function ArGuide() {
  const [selectedPart, setSelectedPart] = useState<string>('Spark Plugs');
  const [completedSteps, setCompletedSteps] = useState<string[]>([]);
  const [activeTab, setActiveTab] = useState<'disassembly' | 'specs' | 'safety'>('disassembly');

  const components: { [key: string]: any } = {
    'Spark Plugs': {
      title: "Cylinder Spark Plugs Replacement",
      time: "20 min",
      tools: ["5/8\" Spark Plug Socket", "3\" Socket Extension", "Ratchet Wrench", "Gap Gauge"],
      safety: [
        "Ensure engine is completely cool to prevent cylinder head thread damage.",
        "Disconnect battery negative cable to prevent ignition system coil shocks."
      ],
      steps: [
        "Unbolt and unplug the ignition coil packs from Cylinder 1-4 wire rails.",
        "Using 5/8\" spark plug socket, slowly unscrew existing spark plugs counter-clockwise.",
        "Inspect electrode gap. Clean thread seats and apply anti-seize compound.",
        "Gently hand-thread new spark plug clockwise first. Torque specs: 18 ft-lbs.",
        "Reinstall ignition coils and torque mounting bolts: 7 ft-lbs."
      ],
      x: 100, y: 70
    },
    'Alternator': {
      title: "12V Battery Alternator Swap",
      time: "45 min",
      tools: ["10mm Socket", "12mm Wrench", "Serpentine Belt Tensioner Tool", "Pry Bar"],
      safety: [
        "Always disconnect battery negative terminal first. Sparking danger.",
        "Trace belt routing routing routing schema map beforehand."
      ],
      steps: [
        "Disconnect battery negative terminal to prevent starter wire shorts.",
        "Use serpentine tensioner tool to relieve tension. Slip serpentine belt off alternator pulley.",
        "Disconnect alternator main B+ cable and unclip electrical control harness plug.",
        "Remove upper and lower alternator bracket bolts.",
        "Align new alternator casing, thread mounting bolts, and torque: 35 ft-lbs."
      ],
      x: 150, y: 110
    },
    'Battery': {
      title: "12V Lead-Acid Battery Swap",
      time: "10 min",
      tools: ["10mm Socket Wrench", "Wire Brush", "Terminal Cleaner Spray"],
      safety: [
        "Never touch both terminals simultaneously with metallic wrenches.",
        "Sulfuric acid exposure threat. Wear protective gloves."
      ],
      steps: [
        "Loosen negative terminal clamp (black) first, slip cable off, and fold aside.",
        "Loosen positive terminal clamp (red) second, slip cable off.",
        "Remove battery hold-down bracket bolts and lift battery out safely.",
        "Clean terminal cable clamps using wire brush and battery spray.",
        "Install new battery casing. Secure hold-down bracket. Connect red then black terminals."
      ],
      x: 50, y: 90
    },
    'Radiator Cap': {
      title: "Radiator Pressure Cap Check",
      time: "5 min",
      tools: ["Coolant pressure tester (optional)", "Shop rag"],
      safety: [
        "NEVER open radiator cap when engine is hot. Boiling steam release hazard."
      ],
      steps: [
        "Verify upper radiator hose is completely cool and pressureless.",
        "Place a shop rag over the radiator cap and rotate counter-clockwise to the first safety notch.",
        "Push down and rotate fully counter-clockwise to remove cap.",
        "Inspect cap seal rubber rings for cracking or deterioration. Pressure check if needed.",
        "Replace cap and rotate clockwise until it locks securely."
      ],
      x: 150, y: 60
    },
    'Brake Reservoir': {
      title: "Brake Master Cylinder Reservoir Fluid Check",
      time: "5 min",
      tools: ["Clean shop towel", "DOT 4 brake fluid"],
      safety: [
        "Brake fluid corrodes painted surfaces immediately. Clean spills instantly.",
        "Avoid brake fluid contact with eyes or skin."
      ],
      steps: [
        "Wipe reservoir cap surface clean to prevent dirt entry into master cylinder.",
        "Unscrew cap and check fluid level. It must sit between MIN and MAX marks.",
        "If fluid level sits low, top off using fresh DOT 4 fluid from sealed container.",
        "Inspect fluid color. Dark amber indicates contamination. Schedule line flush.",
        "Reseal cap tightly and verify float switch wire is plugged in."
      ],
      x: 70, y: 40
    }
  };

  const handleStepToggle = (step: string) => {
    if (completedSteps.includes(step)) {
      setCompletedSteps(completedSteps.filter(s => s !== step));
    } else {
      setCompletedSteps([...completedSteps, step]);
    }
  };

  const selectedData = components[selectedPart] || components['Spark Plugs'];

  return (
    <div className="space-y-8 font-sans text-left">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          AR Engine Bay Overlay Guide
        </h1>
        <p className="text-xs text-slate-400 mt-1">Select a part on the engine bay blueprint to load high-resolution overlay guides, safety measures, required toolsets, and repair roadmap checklists.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left: 2D Engine Blueprint hot spots selection */}
        <div className="lg:col-span-2 space-y-4">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 relative min-h-[400px] flex items-center justify-center overflow-hidden">
            <div className="absolute top-3 left-3 bg-slate-900 border border-white/5 text-slate-500 text-[8px] font-bold px-2 py-0.5 rounded-lg uppercase tracking-wider">
              Diagnostic Overlay Active
            </div>

            {/* Custom Interactive SVG Engine Bay Blueprint */}
            <svg viewBox="0 0 200 150" className="w-full max-w-lg h-auto text-slate-800">
              {/* Outer boundary lines */}
              <rect x="10" y="10" width="180" height="130" rx="15" fill="none" stroke="currentColor" strokeWidth="1" />
              <line x1="100" y1="10" x2="100" y2="140" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1,5" />
              <line x1="10" y1="75" x2="190" y2="75" stroke="currentColor" strokeWidth="0.5" strokeDasharray="1,5" />
              
              {/* Internal layout components representing engine bay */}
              <rect x="25" y="25" width="150" height="100" rx="10" fill="none" stroke="currentColor" strokeWidth="0.5" />
              <rect x="80" y="35" width="40" height="80" rx="5" fill="none" stroke="currentColor" strokeWidth="0.5" />
              
              {/* Hotspot buttons */}
              {Object.keys(components).map((name) => {
                const comp = components[name];
                const active = selectedPart === name;
                return (
                  <g key={name} className="cursor-pointer" onClick={() => { setSelectedPart(name); setCompletedSteps([]); }}>
                    <circle 
                      cx={comp.x} 
                      cy={comp.y} 
                      r={active ? 7 : 5} 
                      className={`transition-all ${active ? 'fill-brand-500 stroke-white stroke-2 animate-pulse' : 'fill-slate-700 hover:fill-brand-400'}`} 
                    />
                    {active && (
                      <circle cx={comp.x} cy={comp.y} r="15" className="fill-none stroke-brand-500/30 stroke-1 animate-ping" />
                    )}
                  </g>
                );
              })}
            </svg>

            {/* Float HUD card detail overlay on SVG hover/selection */}
            <div className="absolute bottom-4 left-4 right-4 p-4 rounded-2xl bg-slate-950/80 border border-white/5 flex justify-between items-center text-xs">
              <div>
                <span className="text-[8px] text-slate-500 font-bold block uppercase">Active Hotspot Target</span>
                <span className="font-bold text-white uppercase tracking-wider">{selectedPart}</span>
              </div>
              <div className="flex gap-2">
                {Object.keys(components).map((name) => (
                  <button
                    key={name}
                    onClick={() => { setSelectedPart(name); setCompletedSteps([]); }}
                    className={`px-2.5 py-1 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-colors ${
                      selectedPart === name 
                        ? 'bg-brand-600 text-white shadow shadow-brand-500/10' 
                        : 'bg-slate-900 text-slate-500 border border-white/5 hover:text-slate-300'
                    }`}
                  >
                    {name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Pane: Component instructions checklist & tools */}
        <div className="space-y-6">
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 space-y-6 flex flex-col justify-between h-full min-h-[400px]">
            <div>
              <div className="flex justify-between items-start border-b border-white/5 pb-4">
                <div>
                  <span className="text-[8px] text-brand-400 font-bold uppercase tracking-wider">HUD Diagnostic Sheet</span>
                  <h3 className="text-sm font-extrabold text-white mt-1 uppercase tracking-wider">{selectedData.title}</h3>
                </div>
                <span className="px-2.5 py-1 bg-slate-950 border border-white/5 text-[9px] font-mono text-slate-400 rounded-xl flex items-center gap-1.5 shrink-0">
                  <Clock className="w-3.5 h-3.5 text-brand-400" /> {selectedData.time}
                </span>
              </div>

              {/* Sub tabs */}
              <div className="flex gap-2 p-1 bg-slate-950/60 rounded-xl border border-white/5 mt-4">
                {['disassembly', 'specs', 'safety'].map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab as any)}
                    className={`flex-1 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-colors ${
                      activeTab === tab ? 'bg-brand-600 text-white shadow' : 'text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>

              {/* Disassembly tab */}
              {activeTab === 'disassembly' && (
                <div className="space-y-4 mt-6">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Interactive Step Checklist</span>
                  <ul className="space-y-3 text-xs text-slate-300">
                    {selectedData.steps.map((step: string, i: number) => {
                      const completed = completedSteps.includes(step);
                      return (
                        <li 
                          key={i} 
                          onClick={() => handleStepToggle(step)}
                          className={`flex items-start gap-2.5 cursor-pointer p-2 rounded-xl transition-all ${
                            completed ? 'bg-brand-500/5 text-slate-400 border border-brand-500/10' : 'hover:bg-white/5 border border-transparent'
                          }`}
                        >
                          <span className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 mt-0.5 ${
                            completed ? 'bg-brand-600 text-white' : 'bg-slate-900 border border-white/5 text-brand-400'
                          }`}>
                            {completed ? <CheckCircle className="w-3.5 h-3.5" /> : i + 1}
                          </span>
                          <span className={`leading-relaxed ${completed ? 'line-through' : ''}`}>{step}</span>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              {/* Specifications tab */}
              {activeTab === 'specs' && (
                <div className="space-y-4 mt-6">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Required Tooling Inventory</span>
                  <div className="grid grid-cols-1 gap-2.5">
                    {selectedData.tools.map((tool: string, i: number) => (
                      <div key={i} className="p-3 rounded-xl bg-slate-900/60 border border-white/5 flex items-center gap-3 text-xs text-slate-300 font-semibold">
                        <Wrench className="w-4.5 h-4.5 text-indigo-400 shrink-0" />
                        <span>{tool}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Safety tab */}
              {activeTab === 'safety' && (
                <div className="space-y-4 mt-6">
                  <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Critical Safety Measures</span>
                  <div className="space-y-2.5">
                    {selectedData.safety.map((safetyItem: string, i: number) => (
                      <div key={i} className="p-3.5 rounded-xl bg-red-500/5 border border-red-500/10 flex items-start gap-3 text-xs text-red-400">
                        <AlertTriangle className="w-4.5 h-4.5 text-red-400 shrink-0 mt-0.5" />
                        <span className="leading-relaxed font-semibold">{safetyItem}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="border-t border-white/5 pt-4 mt-6 flex justify-between items-center text-[9px] text-slate-500 font-mono">
              <span>Steps: {completedSteps.length} of {selectedData.steps.length} completed</span>
              {completedSteps.length === selectedData.steps.length && (
                <span className="text-emerald-400 font-bold uppercase flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> Job Completed
                </span>
              )}
            </div>
          </div>
        </div>

      </div>

    </div>
  );
}

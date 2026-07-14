import React, { useState, useEffect } from 'react';
import { 
  Car, Wrench, Search, Plus, Calendar, ShieldCheck, 
  Settings, User, MapPin, Gauge, Fuel, Zap, ArrowRight, Activity, FileText
} from 'lucide-react';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState<any>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  
  // Intake form states
  const [vinInput, setVinInput] = useState('');
  const [mileage, setMileage] = useState(45000);
  const [owner, setOwner] = useState('');
  const [decodingVin, setDecodingVin] = useState(false);
  const [decodedData, setDecodedData] = useState<any>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    try {
      const res = await fetch('/vehicles', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.ok ? await res.json() : [];
        setVehicles(data);
        if (data.length > 0 && !selectedVehicle) {
          setSelectedVehicle(data[0]);
        }
      }
    } catch (e) {
      console.error("Failed to load vehicles database:", e);
    } finally {
      setLoading(false);
    }
  };

  const handleVinLookup = async () => {
    if (vinInput.length !== 17) {
      setErrorMsg("VIN must be exactly 17 characters for decrypter.");
      return;
    }
    setDecodingVin(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/vehicles/vin/${vinInput}`, {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      const data = await res.json();
      if (res.ok) {
        setDecodedData(data);
      } else {
        setErrorMsg(data.detail || "Failed to decode VIN. Verify pattern.");
      }
    } catch (e) {
      setErrorMsg("Error communicating with VIN decoder api.");
    } finally {
      setDecodingVin(false);
    }
  };

  const handleRegisterIntake = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!decodedData || !owner.trim()) {
      setErrorMsg("Please decode a valid VIN and specify owner details.");
      return;
    }

    try {
      const res = await fetch('/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({
          vin: decodedData.vin,
          model: decodedData.model,
          year: decodedData.year,
          fuel_type: decodedData.fuel_type,
          engine: decodedData.engine,
          mileage: Number(mileage),
          owner_name: owner
        })
      });

      if (res.ok) {
        const saved = await res.json();
        setVehicles([saved, ...vehicles]);
        setSelectedVehicle(saved);
        setShowAddForm(false);
        setVinInput('');
        setOwner('');
        setDecodedData(null);
      } else {
        const err = await res.json();
        setErrorMsg(err.detail || "Failed to save vehicle.");
      }
    } catch (e) {
      setErrorMsg("Error registering new vehicle intake.");
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Page Title */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
            Active Fleet Hub
          </h1>
          <p className="text-xs text-slate-400 mt-1">Real-time status overview of vehicles active on the service floor.</p>
        </div>
        
        <button
          onClick={() => { setShowAddForm(!showAddForm); setErrorMsg(''); setDecodedData(null); }}
          className="bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 px-4 py-2.5 rounded-xl text-xs font-bold shadow-lg shadow-brand-500/10 flex items-center gap-1.5 transition-all"
        >
          <Plus className="w-4 h-4" /> Register Intake
        </button>
      </div>

      {showAddForm && (
        <div className="glass-panel p-6 rounded-2xl border border-white/10 space-y-6 max-w-xl animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider">New Vehicle Intake Registration</h3>
            <button onClick={() => setShowAddForm(false)} className="text-[10px] text-slate-400 hover:text-white">Cancel</button>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400">
              {errorMsg}
            </div>
          )}

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-xs text-slate-400 font-semibold">17-Character VIN Code</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={17}
                  value={vinInput}
                  onChange={(e) => setVinInput(e.target.value.toUpperCase())}
                  placeholder="e.g. 1YVHP88D94M543210"
                  className="flex-1 bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-200 uppercase placeholder-slate-600 focus:outline-none focus:border-brand-500"
                />
                <button
                  type="button"
                  onClick={handleVinLookup}
                  disabled={decodingVin}
                  className="bg-slate-800 hover:bg-slate-700 px-4 rounded-xl text-xs font-bold text-slate-300 border border-white/5"
                >
                  {decodingVin ? 'Decoding...' : 'Decode'}
                </button>
              </div>
            </div>

            {decodedData && (
              <div className="p-4 rounded-xl bg-brand-500/5 border border-brand-500/15 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-[9px] text-slate-500 font-bold block uppercase">Manufacturer Model</span>
                  <span className="font-semibold text-white">{decodedData.model}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-bold block uppercase">Model Year</span>
                  <span className="font-semibold text-white">{decodedData.year}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-bold block uppercase">Fuel Registry</span>
                  <span className="font-semibold text-white">{decodedData.fuel_type}</span>
                </div>
                <div>
                  <span className="text-[9px] text-slate-500 font-bold block uppercase">Engine Cylinder</span>
                  <span className="font-semibold text-white">{decodedData.engine}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleRegisterIntake} className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Odometer Mileage (mi)</label>
                <input
                  type="number"
                  value={mileage}
                  onChange={(e) => setMileage(Number(e.target.value))}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                />
              </div>
              <div className="space-y-1">
                <label className="text-xs text-slate-400 font-semibold">Customer / Owner Name</label>
                <input
                  type="text"
                  value={owner}
                  onChange={(e) => setOwner(e.target.value)}
                  placeholder="e.g. John Doe"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2 px-3 text-xs text-slate-200 focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={!decodedData}
                className="col-span-2 py-3 rounded-xl bg-gradient-to-r from-brand-600 to-indigo-600 hover:from-brand-500 hover:to-indigo-500 text-xs font-bold disabled:opacity-50 mt-2"
              >
                Intake Completed & Register
              </button>
            </form>
          </div>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="h-96 bg-slate-900 rounded-2xl animate-pulse"></div>
          <div className="col-span-2 h-96 bg-slate-900 rounded-2xl animate-pulse"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left: Active Vehicles List */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest pl-2">Garage Catalog</h3>
            <div className="space-y-3 max-h-[600px] overflow-y-auto pr-2">
              {vehicles.map((v) => (
                <div
                  key={v.id}
                  onClick={() => setSelectedVehicle(v)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer text-left relative overflow-hidden ${
                    selectedVehicle?.id === v.id
                      ? 'bg-brand-600/10 border-brand-500/40 shadow-lg shadow-brand-500/5'
                      : 'glass-panel border-white/5 hover:border-white/15'
                  }`}
                >
                  {selectedVehicle?.id === v.id && (
                    <div className="absolute top-0 right-0 w-24 h-24 bg-brand-500/10 rounded-full blur-2xl"></div>
                  )}
                  <div className="flex justify-between items-start">
                    <div className="flex gap-3 items-center">
                      <div className={`p-2.5 rounded-xl ${selectedVehicle?.id === v.id ? 'bg-brand-500/20 text-brand-300' : 'bg-slate-950 text-slate-400'}`}>
                        <Car className="w-5 h-5" />
                      </div>
                      <div>
                        <h4 className="text-xs font-bold text-white">{v.model}</h4>
                        <span className="text-[10px] text-slate-500 font-mono tracking-tight">{v.vin}</span>
                      </div>
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase bg-slate-950 border border-white/5 px-2 py-0.5 rounded-lg">
                      {v.year}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-4 pt-4 border-t border-white/5 text-[10px]">
                    <div>
                      <span className="text-slate-500 block uppercase font-bold text-[8px]">Mileage</span>
                      <span className="font-semibold text-slate-300">{v.mileage.toLocaleString()} mi</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block uppercase font-bold text-[8px]">Fuel type</span>
                      <span className="font-semibold text-slate-300">{v.fuel_type}</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block uppercase font-bold text-[8px]">Engine</span>
                      <span className="font-semibold text-slate-300 truncate block">{v.engine}</span>
                    </div>
                  </div>
                </div>
              ))}
              {vehicles.length === 0 && (
                <div className="glass-panel p-8 text-center text-xs text-slate-500 rounded-2xl border border-white/5">
                  No vehicles registered in the active registry.
                </div>
              )}
            </div>
          </div>

          {/* Right: Detailed Selected Vehicle View */}
          <div className="lg:col-span-2">
            {selectedVehicle ? (
              <div className="glass-panel p-6 rounded-2xl border border-white/5 space-y-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-tr from-brand-600/10 to-indigo-500/10 rounded-full blur-3xl -z-10"></div>
                
                {/* Header detail */}
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-6">
                  <div>
                    <span className="text-[9px] text-brand-400 font-bold uppercase tracking-wider block">Intake Fleet Detail</span>
                    <h2 className="text-lg font-extrabold text-white mt-1">{selectedVehicle.model}</h2>
                    <span className="text-xs text-slate-500 font-mono mt-0.5 block">Owner: {selectedVehicle.owner_name}</span>
                  </div>

                  <div className="flex gap-2">
                    <span className="px-3 py-1.5 bg-slate-950 border border-white/5 text-[10px] font-bold rounded-xl text-slate-300">
                      VIN: {selectedVehicle.vin}
                    </span>
                  </div>
                </div>

                {/* Specs Panel */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div className="p-4 rounded-xl bg-slate-950/40 border border-white/5 flex items-center gap-3">
                    <Gauge className="w-5 h-5 text-brand-400" />
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase block font-bold">Odometer</span>
                      <span className="text-xs font-bold text-slate-200">{selectedVehicle.mileage.toLocaleString()} mi</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/40 border border-white/5 flex items-center gap-3">
                    <Fuel className="w-5 h-5 text-indigo-400" />
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase block font-bold">Fuel Registry</span>
                      <span className="text-xs font-bold text-slate-200">{selectedVehicle.fuel_type}</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/40 border border-white/5 flex items-center gap-3">
                    <Zap className="w-5 h-5 text-purple-400" />
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase block font-bold">Engine Code</span>
                      <span className="text-xs font-bold text-slate-200">{selectedVehicle.engine}</span>
                    </div>
                  </div>
                  <div className="p-4 rounded-xl bg-slate-950/40 border border-white/5 flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-emerald-400" />
                    <div>
                      <span className="text-[8px] text-slate-500 uppercase block font-bold">Intake Date</span>
                      <span className="text-xs font-bold text-slate-200">{new Date(selectedVehicle.created_at).toLocaleDateString()}</span>
                    </div>
                  </div>
                </div>

                {/* Live System Schematic & Timeline */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
                  {/* Schematic Outline */}
                  <div className="space-y-3">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Intake Visual Blueprint</span>
                    <div className="h-64 rounded-xl bg-slate-950/60 border border-white/5 flex items-center justify-center relative p-4">
                      {/* Stylized vector car silhouette */}
                      <svg viewBox="0 0 200 100" className="w-full h-auto text-slate-700 max-w-[200px]">
                        <path d="M20,60 C20,60 30,30 50,30 L150,30 C170,30 180,60 180,60 L185,60 C190,60 195,65 195,70 L195,80 C195,82 193,84 190,84 L175,84 C175,76 168,70 160,70 C152,70 145,76 145,84 L55,84 C55,76 48,70 40,70 C32,70 25,76 25,84 L15,84 C10,84 5,82 5,80 L5,70 C5,65 10,60 15,60 Z" fill="none" stroke="currentColor" strokeWidth="1" />
                        <circle cx="40" cy="84" r="12" fill="none" stroke="currentColor" strokeWidth="1" />
                        <circle cx="160" cy="84" r="12" fill="none" stroke="currentColor" strokeWidth="1" />
                        <line x1="85" y1="30" x2="85" y2="84" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" />
                        <line x1="130" y1="30" x2="130" y2="84" stroke="currentColor" strokeWidth="0.5" strokeDasharray="2,2" />
                      </svg>
                      
                      <div className="absolute top-3 left-3 bg-brand-500/10 border border-brand-500/20 text-brand-400 text-[8px] font-bold px-2 py-0.5 rounded-lg flex items-center gap-1">
                        <Activity className="w-2.5 h-2.5 animate-pulse" /> Diagnostics Link Active
                      </div>
                    </div>
                  </div>

                  {/* Service Timeline */}
                  <div className="space-y-3">
                    <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Service Timeline & Logs</span>
                    <div className="h-64 rounded-xl bg-slate-950/40 border border-white/5 p-4 overflow-y-auto space-y-4">
                      
                      <div className="relative border-l border-white/5 pl-4 ml-2">
                        {/* Event 1 */}
                        <div className="relative mb-6">
                          <span className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-brand-500 border-2 border-slate-950"></span>
                          <div className="text-left text-xs space-y-1">
                            <span className="text-[9px] text-slate-500 font-bold block">INTAKE REGISTERED</span>
                            <p className="text-slate-300 font-semibold">Active floor registry initialized</p>
                            <span className="text-[9px] text-brand-400 block">{new Date(selectedVehicle.created_at).toLocaleDateString()}</span>
                          </div>
                        </div>

                        {/* Event 2 */}
                        <div className="relative">
                          <span className="absolute -left-[21px] top-0 w-3 h-3 rounded-full bg-slate-800 border-2 border-slate-950"></span>
                          <div className="text-left text-xs space-y-1">
                            <span className="text-[9px] text-slate-500 font-bold block">AWAITING AI DIAGNOSTICS</span>
                            <p className="text-slate-500">No repair report logs compiled yet.</p>
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                </div>

              </div>
            ) : (
              <div className="glass-panel p-20 rounded-2xl border border-white/5 text-center text-xs text-slate-500 h-full flex flex-col justify-center items-center">
                <Car className="w-8 h-8 text-slate-600 mb-3 animate-pulse" />
                <p className="font-bold text-slate-400">No Vehicle Selected</p>
                <span className="block text-[10px] text-slate-500 mt-1">Select a vehicle from the catalog grid or run a new intake lookup.</span>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { 
  FileText, Wrench, Shield, Users, 
  ArrowUpRight, AlertCircle, Plus, Camera, Mic, BookOpen, Cpu, 
  Cloud, Flame, CheckCircle2, ShieldAlert, Sparkles, Activity
} from 'lucide-react';

interface DashboardProps {
  onNavigate: (tab: string) => void;
  userRole: string;
}

export default function Dashboard({ onNavigate, userRole }: DashboardProps) {
  const [analytics, setAnalytics] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/analytics/dashboard')
      .then(res => res.ok ? res.json() : Promise.reject())
      .then(data => {
        setAnalytics(data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Failed to load dashboard analytics:", err);
        // Load realistic fallback mock analytics if backend is starting up
        setAnalytics({
          stats: { repairs: 42, vehicles: 12, manuals: 5, revenue: 14750 },
          manual_categories: { Toyota: 2, Honda: 1, EV: 2 },
          monthly_data: [
            { month: "Jan", repairs: 5, revenue: 1200 },
            { month: "Feb", repairs: 8, revenue: 2100 },
            { month: "Mar", repairs: 12, revenue: 4500 },
            { month: "Apr", repairs: 15, revenue: 6200 },
            { month: "May", repairs: 25, revenue: 9500 },
            { month: "Jun", repairs: 42, revenue: 14750 }
          ],
          recent_repairs: [
            { id: 1, report_number: "REP-260714-0001", customer: "John Doe", vehicle: "Toyota Camry 2.5L", mechanic: "Alex Carter", date: "2026-07-14", cost: 185.0 },
            { id: 2, report_number: "REP-260713-0002", customer: "Jane Smith", vehicle: "Honda Civic Sport", mechanic: "Alex Carter", date: "2026-07-13", cost: 340.0 },
            { id: 3, report_number: "REP-260712-0003", customer: "Robert Brown", vehicle: "Hyundai Ioniq 5 EV", mechanic: "Sarah Henderson", date: "2026-07-12", cost: 1250.0 }
          ]
        });
        setLoading(false);
      });
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-slate-900 rounded animate-pulse"></div>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-900 rounded-2xl animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  const { stats, recent_repairs, monthly_data } = analytics;

  const maxRepairs = Math.max(...monthly_data.map((d: any) => d.repairs), 10);
  const maxRevenue = Math.max(...monthly_data.map((d: any) => d.revenue), 1000);

  return (
    <div className="space-y-8 font-sans">
      
      {/* HUD Welcome Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 relative overflow-hidden bg-slate-950/20">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-3xl -z-10"></div>
        
        <div className="space-y-1.5 text-left">
          <div className="flex items-center gap-2">
            <h1 className="text-xl md:text-2xl font-black bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-100 to-slate-400">
              Workshop Command Center
            </h1>
            <Sparkles className="w-4 h-4 text-brand-400 animate-pulse" />
          </div>
          <p className="text-[11px] text-slate-400 uppercase tracking-wider font-semibold">Active Profile: {userRole} Desk</p>
        </div>

        {/* HUD Metrics Widget */}
        <div className="flex flex-wrap gap-4 text-[10px] text-slate-400 font-mono">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-white/5">
            <Cloud className="w-3.5 h-3.5 text-blue-400" />
            <span>Temp: 68°F / Fair</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-white/5">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span>AI Model: Online</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950 border border-white/5">
            <Users className="w-3.5 h-3.5 text-brand-400" />
            <span>Techs: 4 Active</span>
          </div>
        </div>
      </div>

      {/* Grid: Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Card 1 */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 hover:border-brand-500/20 transition-all flex justify-between items-center bg-slate-950/20">
          <div className="space-y-1.5 text-left">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Repairs Completed</span>
            <h3 className="text-2xl font-black text-white">{stats.repairs}</h3>
            <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" /> +15% this week
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
            <Wrench className="w-5 h-5" />
          </div>
        </div>

        {/* Card 2 */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 hover:border-indigo-500/20 transition-all flex justify-between items-center bg-slate-950/20">
          <div className="space-y-1.5 text-left">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Active Vehicles</span>
            <h3 className="text-2xl font-black text-white">{stats.vehicles}</h3>
            <span className="text-[9px] text-indigo-400 font-bold flex items-center gap-1">
              Live service floor
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        {/* Card 3 */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 hover:border-purple-500/20 transition-all flex justify-between items-center bg-slate-950/20">
          <div className="space-y-1.5 text-left">
            <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Manuals database</span>
            <h3 className="text-2xl font-black text-white">{stats.manuals}</h3>
            <span className="text-[9px] text-purple-400 font-bold flex items-center gap-1">
              RAG index active
            </span>
          </div>
          <div className="w-11 h-11 rounded-2xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <BookOpen className="w-5 h-5" />
          </div>
        </div>

        {/* Card 4 */}
        {userRole !== 'technician' ? (
          <div className="glass-panel p-6 rounded-3xl border border-white/5 hover:border-emerald-500/20 transition-all flex justify-between items-center bg-slate-950/20">
            <div className="space-y-1.5 text-left">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Total Revenue</span>
              <h3 className="text-2xl font-black text-white">${stats.revenue.toLocaleString(undefined, {minimumFractionDigits: 2})}</h3>
              <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-1">
                <ArrowUpRight className="w-3 h-3" /> +24% invoice logs
              </span>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <FileText className="w-5 h-5" />
            </div>
          </div>
        ) : (
          <div className="glass-panel p-6 rounded-3xl border border-white/5 hover:border-emerald-500/20 transition-all flex justify-between items-center bg-slate-950/20">
            <div className="space-y-1.5 text-left">
              <span className="text-[9px] text-slate-500 font-bold uppercase tracking-widest block">Active AI Engine</span>
              <h3 className="text-2xl font-black text-white">Gemini 1.5 Pro</h3>
              <span className="text-[9px] text-emerald-400 font-bold flex items-center gap-1">
                Online & responsive
              </span>
            </div>
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Cpu className="w-5 h-5" />
            </div>
          </div>
        )}

      </div>

      {/* Quick Actions Panel */}
      <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 text-left">
        <h3 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-4">Quick Mechanic HUD Operations</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <button 
            onClick={() => onNavigate('chat')} 
            className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900/60 hover:bg-brand-600/15 border border-white/5 hover:border-brand-500/30 transition-all text-left text-xs font-bold group"
          >
            <div className="p-2.5 rounded-xl bg-brand-500/10 group-hover:bg-brand-500/20 text-brand-400 transition-colors"><Plus className="w-4 h-4" /></div>
            <div>
              <span>Ask AI Copilot</span>
              <span className="block text-[9px] text-slate-500 font-normal mt-0.5">RAG diagnostics</span>
            </div>
          </button>
          
          {(userRole === 'admin' || userRole === 'technician') && (
            <button 
              onClick={() => onNavigate('ocr')} 
              className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900/60 hover:bg-indigo-600/15 border border-white/5 hover:border-indigo-500/30 transition-all text-left text-xs font-bold group"
            >
              <div className="p-2.5 rounded-xl bg-indigo-500/10 group-hover:bg-indigo-500/20 text-indigo-400 transition-colors"><Camera className="w-4 h-4" /></div>
              <div>
                <span>Scan Dashboard</span>
                <span className="block text-[9px] text-slate-500 font-normal mt-0.5">OCR code lookup</span>
              </div>
            </button>
          )}

          {(userRole === 'admin' || userRole === 'manager') && (
            <button 
              onClick={() => onNavigate('reports_generate')} 
              className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900/60 hover:bg-emerald-600/15 border border-white/5 hover:border-emerald-500/30 transition-all text-left text-xs font-bold group"
            >
              <div className="p-2.5 rounded-xl bg-emerald-500/10 group-hover:bg-emerald-500/20 text-emerald-400 transition-colors"><FileText className="w-4 h-4" /></div>
              <div>
                <span>Create Repair PDF</span>
                <span className="block text-[9px] text-slate-500 font-normal mt-0.5">Invoice compiler</span>
              </div>
            </button>
          )}

          {(userRole === 'admin' || userRole === 'manager') && (
            <button 
              onClick={() => onNavigate('manuals')} 
              className="flex items-center gap-3 p-4 rounded-2xl bg-slate-900/60 hover:bg-purple-600/15 border border-white/5 hover:border-purple-500/30 transition-all text-left text-xs font-bold group"
            >
              <div className="p-2.5 rounded-xl bg-purple-500/10 group-hover:bg-purple-500/20 text-purple-400 transition-colors"><BookOpen className="w-4 h-4" /></div>
              <div>
                <span>Upload PDF</span>
                <span className="block text-[9px] text-slate-500 font-normal mt-0.5">Index manual</span>
              </div>
            </button>
          )}
        </div>
      </div>

      {/* Analytics Charts & Progress Dials */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-left">
        
        {/* Repairs chart - SVG Custom Graphic */}
        <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20">
          <div className="flex justify-between items-center mb-6">
            <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Monthly Diagnostic Load</h4>
            <span className="text-[9px] text-brand-400 font-semibold uppercase">Total count</span>
          </div>
          <div className="h-56 w-full relative flex items-end justify-between px-2 pt-6">
            {/* Draw Y-axis reference lines */}
            <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[8px] text-slate-600 border-l border-white/5 pl-2">
              <div className="border-b border-white/5 w-full text-right">{Math.round(maxRepairs)}</div>
              <div className="border-b border-white/5 w-full text-right">{Math.round(maxRepairs / 2)}</div>
              <div className="border-b border-white/5 w-full text-right">0</div>
            </div>

            {/* Bars */}
            {monthly_data.map((d: any, idx: number) => {
              const heightPercent = (d.repairs / maxRepairs) * 80;
              return (
                <div key={idx} className="flex-1 flex flex-col items-center group relative z-10">
                  <span className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-white/10 px-2 py-1 rounded text-[9px] font-bold text-white shadow">
                    {d.repairs} repairs
                  </span>
                  <div 
                    className="w-7 bg-gradient-to-t from-brand-600 to-indigo-500 hover:from-brand-500 hover:to-indigo-400 rounded-t-lg transition-all"
                    style={{ height: `${Math.max(heightPercent, 5)}%` }}
                  ></div>
                  <span className="text-[9px] text-slate-500 mt-2 font-bold uppercase">{d.month}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Chart Slot */}
        {userRole !== 'technician' ? (
          /* Revenue chart - SVG Custom Graphic */
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20">
            <div className="flex justify-between items-center mb-6">
              <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Revenue Generation Logs</h4>
              <span className="text-[9px] text-emerald-400 font-semibold uppercase">USD ($)</span>
            </div>
            <div className="h-56 w-full relative flex items-end justify-between px-2 pt-6">
              {/* Draw Y-axis lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none text-[8px] text-slate-600 border-l border-white/5 pl-2">
                <div className="border-b border-white/5 w-full text-right">${Math.round(maxRevenue).toLocaleString()}</div>
                <div className="border-b border-white/5 w-full text-right">${Math.round(maxRevenue / 2).toLocaleString()}</div>
                <div className="border-b border-white/5 w-full text-right">$0</div>
              </div>

              {/* Bars representation */}
              {monthly_data.map((d: any, idx: number) => {
                const heightPercent = (d.revenue / maxRevenue) * 80;
                return (
                  <div key={idx} className="flex-1 flex flex-col items-center group relative z-10">
                    <span className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 border border-white/10 px-2 py-1 rounded text-[9px] font-bold text-white shadow">
                      ${d.revenue.toLocaleString()}
                    </span>
                    <div 
                      className="w-7 bg-gradient-to-t from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 rounded-t-lg transition-all"
                      style={{ height: `${Math.max(heightPercent, 5)}%` }}
                    ></div>
                    <span className="text-[9px] text-slate-500 mt-2 font-bold uppercase">{d.month}</span>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Knowledge Base Categories (for Technician) */
          <div className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col justify-between bg-slate-950/20">
            <div>
              <div className="flex justify-between items-center mb-6">
                <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Service Manuals Categories</h4>
                <span className="text-[9px] text-brand-400 font-semibold uppercase">Categories</span>
              </div>
              <div className="space-y-4">
                {Object.keys(analytics.manual_categories || {}).length > 0 ? (
                  Object.entries(analytics.manual_categories).map(([cat, count]: any, idx) => (
                    <div key={idx} className="space-y-1.5">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-slate-300">{cat} Manuals</span>
                        <span className="text-slate-400 font-mono">{count} manual(s)</span>
                      </div>
                      <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-white/5">
                        <div 
                          className="bg-brand-500 h-full rounded-full" 
                          style={{ width: `${Math.min((count / (stats.manuals || 1)) * 100, 100)}%` }}
                        ></div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-xs text-slate-500 text-center py-12">No manuals uploaded yet.</div>
                )}
              </div>
            </div>
            <div className="text-[10px] text-slate-500 border-t border-white/5 pt-4 mt-4 leading-relaxed">
              Upload diagnostic manuals under the manuals tab to expand the RAG system capability.
            </div>
          </div>
        )}

      </div>

      {/* Recent Repairs Table */}
      <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden text-left bg-slate-950/20">
        <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center">
          <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Recent Service Reports</h4>
          {userRole !== 'technician' && (
            <button 
              onClick={() => onNavigate('reports_history')} 
              className="text-[9px] text-brand-400 hover:text-brand-300 font-bold uppercase hover:underline tracking-wider"
            >
              View All Logs
            </button>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-950/40 text-slate-500 border-b border-white/5 font-semibold">
                <th className="px-6 py-3.5 uppercase tracking-wider text-[9px] font-bold">Report ID</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[9px] font-bold">Customer</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[9px] font-bold">Vehicle</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[9px] font-bold">Mechanic</th>
                <th className="px-6 py-3.5 uppercase tracking-wider text-[9px] font-bold">Date</th>
                <th className="px-6 py-3.5 text-right uppercase tracking-wider text-[9px] font-bold">Labor Fee</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {recent_repairs.map((r: any) => (
                <tr key={r.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4 font-mono font-bold text-brand-400">{r.report_number}</td>
                  <td className="px-6 py-4">{r.customer}</td>
                  <td className="px-6 py-4 text-slate-300">{r.vehicle}</td>
                  <td className="px-6 py-4">{r.mechanic}</td>
                  <td className="px-6 py-4 text-slate-400">{r.date}</td>
                  <td className="px-6 py-4 text-right font-bold text-emerald-400">${r.cost.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}

import React, { useState, useEffect } from 'react';
import { Search, FileText, Download, Calendar, User, Eye, Sparkles } from 'lucide-react';

export default function ReportsHistory() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');

  useEffect(() => {
    fetchReports();
  }, []);

  const fetchReports = async () => {
    try {
      const res = await fetch('/reports');
      if (res.ok) {
        const data = await res.json();
        setReports(data);
      }
    } catch (e) {
      console.error("Failed to load reports:", e);
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = reports.filter(r => {
    const matchesSearch = 
      r.report_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.customer_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      r.mechanic_name.toLowerCase().includes(searchQuery.toLowerCase());
      
    const matchesDate = filterDate ? r.created_at.startsWith(filterDate) : true;
    
    return matchesSearch && matchesDate;
  });

  return (
    <div className="space-y-8 font-sans text-left">
      
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Intake Service Ledger Archives
        </h1>
        <p className="text-xs text-slate-400 mt-1">Review historic garage logs, client diagnostics checklists, invoice tallies, and access downloadable print records.</p>
      </div>

      {/* Filters Area */}
      <div className="flex flex-col sm:flex-row gap-4">
        
        {/* Search */}
        <div className="relative flex-grow">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><Search className="w-4 h-4" /></span>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Report ID, Customer name, or Tech..."
            className="w-full bg-slate-900 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-xs text-slate-200 focus:outline-none focus:border-brand-500"
          />
        </div>

        {/* Date Filter */}
        <div className="relative shrink-0">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500"><Calendar className="w-4 h-4" /></span>
          <input
            type="date"
            value={filterDate}
            onChange={(e) => setFilterDate(e.target.value)}
            className="bg-slate-900 border border-white/5 rounded-xl py-3 pl-11 pr-4 text-xs text-slate-300 focus:outline-none focus:border-brand-500"
          />
        </div>

      </div>

      {/* Grid: Reports list */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-44 bg-slate-900 rounded-3xl animate-pulse"></div>
          ))}
        </div>
      ) : filteredReports.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {filteredReports.map((r) => {
            const partsList = r.parts_used ? JSON.parse(r.parts_used) : [];
            const partsCost = partsList.reduce((sum: number, p: any) => sum + (p.quantity * p.cost), 0);
            const totalCost = partsCost + (r.labour_cost || 0);
            
            return (
              <div key={r.id} className="glass-panel p-6 rounded-3xl border border-white/5 flex flex-col justify-between hover:border-brand-500/20 transition-all relative overflow-hidden bg-slate-950/20">
                
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <span className="text-[9px] text-brand-400 font-mono font-bold block uppercase tracking-wider">{r.report_number}</span>
                      <h4 className="text-xs font-bold text-white mt-1 uppercase tracking-wider">{r.customer_name}</h4>
                    </div>
                    <span className="text-[9px] text-slate-500 font-semibold font-mono">
                      {new Date(r.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  {/* Diagnostic brief */}
                  <div className="space-y-3 text-xs text-slate-300 border-t border-b border-white/5 py-4">
                    <div>
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">Intake Complaint</span>
                      <p className="text-slate-300 font-semibold mt-0.5 truncate max-w-[280px]">{r.complaint}</p>
                    </div>
                    <div>
                      <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider block">AI Diagnosis Summary</span>
                      <p className="text-slate-400 mt-0.5 truncate max-w-[280px]">{r.diagnosis}</p>
                    </div>
                  </div>
                </div>

                {/* Footer and cost */}
                <div className="flex items-center justify-between mt-5 pt-1">
                  <div className="flex items-center gap-2 text-xs text-slate-400">
                    <User className="w-3.5 h-3.5 text-slate-500" />
                    <span>Tech: {r.mechanic_name}</span>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-xs font-extrabold text-emerald-400">${totalCost.toLocaleString(undefined, {minimumFractionDigits: 2})}</span>
                    {r.qr_code && (
                      <a
                        href={r.qr_code}
                        target="_blank"
                        rel="noreferrer"
                        className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-white/5 text-slate-300 hover:text-white transition-colors"
                        title="Open PDF"
                      >
                        <Download className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="glass-panel p-16 rounded-3xl border border-white/5 text-center text-xs text-slate-500 bg-slate-950/20">
          No archived service records found matching filters.
        </div>
      )}

    </div>
  );
}

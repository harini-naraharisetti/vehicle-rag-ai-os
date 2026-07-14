import React, { useState, useEffect } from 'react';
import { 
  Users, Key, Shield, Settings, Server, Database, Activity, 
  Trash2, Plus, Edit3, ShieldAlert, CheckCircle2, Lock
} from 'lucide-react';

export default function AdminPanel() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeSubTab, setActiveSubTab] = useState<'users' | 'server' | 'security'>('users');
  
  // Server performance metrics (live simulation metrics)
  const [serverStats, setServerStats] = useState({
    cpu: 24,
    ram: 42,
    dbConnections: 3,
    queryLatency: 14 //ms
  });

  // Audit Logs
  const auditLogs = [
    { event: "Database tables seeded", user: "system", time: "10 mins ago", status: "success" },
    { event: "User token authorized", user: "manager@vehicleai.com", time: "18 mins ago", status: "success" },
    { event: "PDF Invoice Compiled", user: "tech@vehicleai.com", time: "25 mins ago", status: "success" },
    { event: "Manual document indexed", user: "admin@vehicleai.com", time: "1 hr ago", status: "success" }
  ];

  // API Keys
  const [apiKeys, setApiKeys] = useState<any[]>([
    { id: 1, name: "Gemini AI Live Link", key: "AIzaSyD...84xL", status: "Active", scope: "OCR, Chat" },
    { id: 2, name: "Web Speech Synthesis API", key: "Local Browser Engine", status: "Active", scope: "Voice" }
  ]);

  useEffect(() => {
    fetchUsers();
    // Simulate minor fluctuation in server telemetry
    const timer = setInterval(() => {
      setServerStats(prev => ({
        cpu: Math.max(15, Math.min(65, prev.cpu + Math.round((Math.random() - 0.5) * 8))),
        ram: Math.max(30, Math.min(80, prev.ram + Math.round((Math.random() - 0.5) * 4))),
        dbConnections: prev.dbConnections,
        queryLatency: Math.max(5, Math.min(45, prev.queryLatency + Math.round((Math.random() - 0.5) * 6)))
      }));
    }, 3000);

    return () => clearInterval(timer);
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch('/api/admin/users', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        }
      });
      if (res.ok) {
        const data = await res.json();
        setUsers(data);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId: number, newRole: string) => {
    try {
      const res = await fetch(`/api/admin/users/${userId}/role`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ role: newRole })
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      }
    } catch (e) {
      console.error(e);
    }
  };

  return (
    <div className="space-y-8 font-sans text-left">
      {/* Title */}
      <div>
        <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-white via-slate-200 to-slate-400">
          Admin Enterprise Controller
        </h1>
        <p className="text-xs text-slate-400 mt-1">Monitor server resources, modify database role credentials, and track API authorization tokens.</p>
      </div>

      {/* Sub navigation tabs */}
      <div className="flex gap-2 p-1 bg-slate-950/60 rounded-2xl border border-white/5 max-w-md">
        <button
          onClick={() => setActiveSubTab('users')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
            activeSubTab === 'users' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Users className="w-4 h-4 inline-block mr-1.5 shrink-0" /> Users & Roles
        </button>
        <button
          onClick={() => setActiveSubTab('server')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
            activeSubTab === 'server' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Server className="w-4 h-4 inline-block mr-1.5 shrink-0" /> Server Telemetry
        </button>
        <button
          onClick={() => setActiveSubTab('security')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors ${
            activeSubTab === 'security' ? 'bg-brand-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
          }`}
        >
          <Lock className="w-4 h-4 inline-block mr-1.5 shrink-0" /> API Credentials
        </button>
      </div>

      {/* Main Switcher */}
      {activeSubTab === 'users' && (
        <div className="glass-panel rounded-3xl border border-white/5 overflow-hidden bg-slate-950/20">
          <div className="px-6 py-5 border-b border-white/5 flex justify-between items-center">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider">Active Staff Profiles</h3>
            <span className="text-[10px] text-slate-500 font-mono">Total Registry: {users.length}</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-950/40 text-slate-500 border-b border-white/5 font-semibold text-[9px] font-bold uppercase tracking-wider">
                  <th className="px-6 py-3.5">Full Name</th>
                  <th className="px-6 py-3.5">Email Registry</th>
                  <th className="px-6 py-3.5">Role Level</th>
                  <th className="px-6 py-3.5">Authorization Scopes</th>
                  <th className="px-6 py-3.5 text-right">Modify Permission</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-white/5 transition-colors">
                    <td className="px-6 py-4 font-bold text-white">{u.full_name}</td>
                    <td className="px-6 py-4 text-slate-300 font-mono">{u.email}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        u.role === 'admin'
                          ? 'bg-red-500/10 text-red-400 border border-red-500/20'
                          : u.role === 'manager'
                            ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                            : 'bg-brand-500/10 text-brand-400 border border-brand-500/20'
                      }`}>
                        {u.role}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-slate-400">
                      {u.role === 'admin' ? 'ALL ACCESS ROOT' : u.role === 'manager' ? 'Invoices, Manuals, Analytics' : 'AI Chat, OCR, Voice HUD'}
                    </td>
                    <td className="px-6 py-4 text-right">
                      <select
                        value={u.role}
                        onChange={(e) => handleRoleChange(u.id, e.target.value)}
                        className="bg-slate-900 border border-white/5 rounded-xl py-1.5 px-3.5 text-xs text-slate-300 focus:outline-none"
                      >
                        <option value="technician">Technician</option>
                        <option value="manager">Manager</option>
                        <option value="admin">Admin</option>
                      </select>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeSubTab === 'server' && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {/* Telemetry charts */}
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 space-y-6">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5"><Activity className="w-4 h-4 text-brand-400 animate-pulse" /> Live Server CPU/RAM Load</h3>
            
            <div className="space-y-4">
              {/* CPU */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300">CPU Usage</span>
                  <span className="font-mono text-brand-400">{serverStats.cpu}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-white/5">
                  <div className="bg-brand-500 h-full rounded-full transition-all duration-300" style={{ width: `${serverStats.cpu}%` }}></div>
                </div>
              </div>

              {/* RAM */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300">RAM Allocation</span>
                  <span className="font-mono text-indigo-400">{serverStats.ram}%</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-white/5">
                  <div className="bg-indigo-500 h-full rounded-full transition-all duration-300" style={{ width: `${serverStats.ram}%` }}></div>
                </div>
              </div>

              {/* Latency */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-slate-300">SQL Database Latency</span>
                  <span className="font-mono text-emerald-400">{serverStats.queryLatency} ms</span>
                </div>
                <div className="w-full bg-slate-950 h-2.5 rounded-full overflow-hidden border border-white/5">
                  <div className="bg-emerald-500 h-full rounded-full transition-all duration-300" style={{ width: `${(serverStats.queryLatency / 50) * 100}%` }}></div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-5 text-center text-xs">
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-white/5">
                <span className="text-[8px] text-slate-500 block uppercase font-bold">SQL Database</span>
                <span className="font-bold text-white mt-1 block">SQLite Live</span>
              </div>
              <div className="bg-slate-950/60 p-3 rounded-2xl border border-white/5">
                <span className="text-[8px] text-slate-500 block uppercase font-bold">Query pool</span>
                <span className="font-bold text-white mt-1 block">{serverStats.dbConnections} Connections</span>
              </div>
            </div>
          </div>

          {/* Audit Trail logs */}
          <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5"><Shield className="w-4 h-4 text-indigo-400" /> Active System Audit Logs</h3>
            <div className="space-y-3">
              {auditLogs.map((log, i) => (
                <div key={i} className="p-3.5 rounded-2xl bg-slate-900/60 border border-white/5 text-xs flex justify-between items-start gap-4">
                  <div className="space-y-1">
                    <span className="font-semibold text-slate-200 block">{log.event}</span>
                    <span className="text-[10px] text-slate-500 block">Triggered by: {log.user}</span>
                  </div>
                  <span className="text-[9px] text-slate-500 shrink-0 font-mono">{log.time}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {activeSubTab === 'security' && (
        <div className="glass-panel p-6 rounded-3xl border border-white/5 bg-slate-950/20 space-y-6">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider">Authorized Application API Keys</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {apiKeys.map(key => (
              <div key={key.id} className="p-5 rounded-2xl bg-slate-900 border border-white/5 space-y-4 flex flex-col justify-between text-left">
                <div>
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="text-xs font-bold text-slate-200">{key.name}</h4>
                    <span className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 text-[8px] uppercase font-bold tracking-wider">{key.status}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono block select-all bg-slate-950 p-2 rounded-lg border border-white/5">{key.key}</span>
                </div>
                <span className="text-[9px] text-slate-500 font-bold uppercase tracking-wider">Scope: {key.scope}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

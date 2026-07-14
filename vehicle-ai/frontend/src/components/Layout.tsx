import React, { useState } from 'react';
import { 
  LayoutDashboard, MessageSquare, Camera, Mic, 
  BookOpen, FilePlus, FileText, Settings, ShieldAlert,
  LogOut, Menu, X, Cpu, User, Bell, Car
} from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  userRole: string;
  userName: string;
  onLogout: () => void;
}

export default function Layout({ 
  children, activeTab, setActiveTab, 
  userRole, userName, onLogout 
}: LayoutProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  
  // Mock active notifications
  const notifications = [
    { id: 1, text: "Repair Report REP-260714-0001 compiled.", time: "10 mins ago" },
    { id: 2, text: "Toyota Camry PDF Manual parsed and chunked.", time: "1 hour ago" },
    { id: 3, text: "New technician login from IP 192.168.1.45.", time: "2 hours ago" }
  ];

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'technician', 'manager'] },
    { id: 'vehicles', label: 'Vehicle Database', icon: Car, labelCustom: 'Vehicles', roles: ['admin', 'technician', 'manager'] },
    { id: 'chat', label: 'AI Chat Assistant', icon: MessageSquare, roles: ['admin', 'technician', 'manager'] },
    { id: 'ocr', label: 'OCR Scanner', icon: Camera, roles: ['admin', 'technician'] },
    { id: 'voice', label: 'Voice Assistant', icon: Mic, roles: ['admin', 'technician'] },
    { id: 'ar', label: 'AR Repair Guide', icon: ShieldAlert, labelCustom: 'AR Guide', roles: ['admin', 'technician'] },
    { id: 'manuals', label: 'Service Manuals', icon: BookOpen, roles: ['admin', 'technician', 'manager'] },
    { id: 'reports_generate', label: 'Compile Report', icon: FilePlus, roles: ['admin', 'manager'] },
    { id: 'reports_history', label: 'Repair History', icon: FileText, roles: ['admin', 'manager'] },
    { id: 'admin', label: 'Admin Center', icon: ShieldAlert, roles: ['admin'] },
    { id: 'settings', label: 'Settings', icon: Settings, roles: ['admin'] },
  ];

  const filteredMenuItems = menuItems.filter(item => item.roles.includes(userRole));

  return (
    <div className="min-h-screen bg-slate-950 flex flex-col md:flex-row text-slate-100 overflow-x-hidden">
      
      {/* Sidebar Panel - Desktop */}
      <aside className="w-64 glass-panel border-y-0 border-l-0 border-r border-white/5 p-6 flex flex-col justify-between hidden md:flex shrink-0 bg-slate-950/20 backdrop-blur-2xl">
        <div className="space-y-8">
          {/* Brand header */}
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-gradient-to-tr from-brand-600 to-indigo-500 shadow-md shadow-brand-500/10">
              <Cpu className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-sm tracking-wider block">VEHICLE AI</span>
              <span className="text-[9px] text-brand-400 font-bold uppercase tracking-widest leading-none">Diagnostic Hub</span>
            </div>
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {filteredMenuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => setActiveTab(item.id)}
                  className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                    isActive 
                      ? 'bg-brand-600/20 text-brand-300 border-l-4 border-brand-500' 
                      : 'text-slate-400 hover:text-slate-200 hover:bg-white/5'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-brand-400' : 'text-slate-500'}`} />
                  {item.labelCustom || item.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* User Card & Logout */}
        <div className="space-y-4 pt-6 border-t border-white/5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center font-bold text-sm text-brand-400 border border-white/5">
              {userName.substring(0, 2).toUpperCase()}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-xs font-bold truncate">{userName}</h4>
              <span className="text-[10px] text-brand-400 font-semibold uppercase tracking-wider">{userRole}</span>
            </div>
          </div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <LogOut className="w-4 h-4" />
            Logout Session
          </button>
        </div>
      </aside>

      {/* Top Navigation - Mobile Drawer & Header Widgets */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Mobile Header Bar */}
        <header className="h-16 border-b border-white/5 bg-slate-950/20 backdrop-blur-xl px-6 flex items-center justify-between md:justify-end relative z-20 shrink-0">
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg bg-slate-800 text-slate-300 md:hidden hover:bg-slate-700 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          
          <div className="flex items-center gap-3">
            
            {/* Notifications Menu Trigger */}
            <div className="relative">
              <button
                onClick={() => setShowNotifications(!showNotifications)}
                className="p-2.5 rounded-xl bg-slate-900/60 border border-white/5 text-slate-400 hover:text-slate-200 transition-colors relative"
              >
                <Bell className="w-4 h-4" />
                <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-brand-500"></span>
              </button>

              {/* Notification Overlay Popover */}
              {showNotifications && (
                <div className="absolute right-0 mt-3 w-80 rounded-xl glass-panel p-4 shadow-xl border border-white/10 z-30 space-y-3">
                  <div className="flex justify-between items-center border-b border-white/5 pb-2">
                    <span className="text-xs font-bold tracking-wide">Notifications</span>
                    <button onClick={() => setShowNotifications(false)} className="text-[10px] text-slate-500 hover:text-white">Clear</button>
                  </div>
                  <div className="space-y-3 divide-y divide-white/5">
                    {notifications.map(n => (
                      <div key={n.id} className="pt-2 text-[11px] text-slate-300">
                        <p>{n.text}</p>
                        <span className="text-[9px] text-slate-500 font-semibold">{n.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Badge */}
            <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-900/60 border border-white/5">
              <User className="w-4 h-4 text-brand-400" />
              <span className="text-[11px] font-semibold text-slate-300 hidden sm:inline-block">{userName}</span>
            </div>
          </div>
        </header>

        {/* Mobile Navigation Drawer Overlay */}
        {mobileMenuOpen && (
          <div className="absolute inset-0 bg-slate-950/80 z-10 backdrop-blur-sm md:hidden" onClick={() => setMobileMenuOpen(false)}>
            <nav 
              className="w-64 h-full bg-slate-900 p-6 flex flex-col justify-between border-r border-white/5" 
              onClick={e => e.stopPropagation()}
            >
              <div className="space-y-6">
                <div className="flex items-center gap-3">
                  <Cpu className="w-6 h-6 text-brand-400" />
                  <span className="font-extrabold text-sm">VEHICLE AI</span>
                </div>
                <div className="space-y-1">
                  {filteredMenuItems.map(item => {
                    const Icon = item.icon;
                    const isActive = activeTab === item.id;
                    return (
                      <button
                        key={item.id}
                        onClick={() => {
                          setActiveTab(item.id);
                          setMobileMenuOpen(false);
                        }}
                        className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-semibold transition-all ${
                          isActive ? 'bg-brand-600/20 text-brand-300 border-l-4 border-brand-500' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="pt-6 border-t border-white/5 space-y-4">
                <div className="flex items-center gap-3 text-xs">
                  <div className="w-8 h-8 rounded-lg bg-slate-800 flex items-center justify-center font-bold">{userName.substring(0, 2).toUpperCase()}</div>
                  <span>{userName}</span>
                </div>
                <button
                  onClick={() => {
                    onLogout();
                    setMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  Logout Session
                </button>
              </div>
            </nav>
          </div>
        )}

        {/* Central Display Pane */}
        <main className="flex-grow p-6 md:p-8 relative z-0 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

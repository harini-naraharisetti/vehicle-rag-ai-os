import React, { useState, useEffect } from 'react';
import LandingPage from './components/LandingPage';
import Auth from './components/Auth';
import Layout from './components/Layout';
import Dashboard from './components/Dashboard';
import ChatAssistant from './components/ChatAssistant';
import Manuals from './components/Manuals';
import OcrScanner from './components/OcrScanner';
import VoiceAssistant from './components/VoiceAssistant';
import ArGuide from './components/ArGuide';
import ReportGenerator from './components/ReportGenerator';
import ReportsHistory from './components/ReportsHistory';
import Settings from './components/Settings';
import AdminPanel from './components/AdminPanel';
import Vehicles from './components/Vehicles';

export default function App() {
  const [token, setToken] = useState<string | null>(null);
  const [userRole, setUserRole] = useState<string>('technician');
  const [userName, setUserName] = useState<string>('');
  
  // Navigation states
  const [showLanding, setShowLanding] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');

  // Check persistent session on load
  useEffect(() => {
    const savedToken = localStorage.getItem('token');
    const savedRole = localStorage.getItem('role');
    const savedName = localStorage.getItem('name');

    if (savedToken && savedRole && savedName) {
      setToken(savedToken);
      setUserRole(savedRole);
      setUserName(savedName);
      setShowLanding(false);
    }
  }, []);

  const handleLoginSuccess = (accessToken: string, role: string, fullName: string) => {
    localStorage.setItem('token', accessToken);
    localStorage.setItem('role', role);
    localStorage.setItem('name', fullName);

    setToken(accessToken);
    setUserRole(role);
    setUserName(fullName);
    setShowLanding(false);
    setActiveTab('dashboard');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('name');

    setToken(null);
    setUserRole('technician');
    setUserName('');
    setShowLanding(true);
    setActiveTab('dashboard');
  };

  // Render sub-components based on activeTab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard userRole={userRole} onNavigate={(tab) => setActiveTab(tab)} />;
      case 'vehicles':
        return <Vehicles />;
      case 'chat':
        return <ChatAssistant />;
      case 'ocr':
        return <OcrScanner />;
      case 'voice':
        return <VoiceAssistant />;
      case 'ar':
        return <ArGuide />;
      case 'manuals':
        return <Manuals />;
      case 'reports_generate':
        return <ReportGenerator />;
      case 'reports_history':
        return <ReportsHistory />;
      case 'admin':
        return <AdminPanel />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard userRole={userRole} onNavigate={(tab) => setActiveTab(tab)} />;
    }
  };

  // 1. Landing Page state
  if (showLanding && !token) {
    return <LandingPage onGetStarted={() => setShowLanding(false)} />;
  }

  // 2. Authenticate panel state
  if (!token) {
    return <Auth onLoginSuccess={handleLoginSuccess} />;
  }

  // 3. Authenticated dashboard layout state
  return (
    <Layout
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      userRole={userRole}
      userName={userName}
      onLogout={handleLogout}
    >
      {renderContent()}
    </Layout>
  );
}

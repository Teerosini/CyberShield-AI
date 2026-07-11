import React, { useState, useEffect } from 'react';
import Navbar from './components/Navbar';
import LandingPage from './pages/LandingPage';
import Dashboard from './pages/Dashboard';
import TrafficAnalyzer from './pages/TrafficAnalyzer';
import RealTimeMonitor from './pages/RealTimeMonitor';
import ThreatIntelligence from './pages/ThreatIntelligence';
import AttackHistory from './pages/AttackHistory';
import AdminPanel from './pages/AdminPanel';
import Profile from './pages/Profile';
import { api } from './api';
import { ShieldAlert, X, Bell } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('landing');
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [systemHealth, setSystemHealth] = useState(null);
  const [alerts, setAlerts] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(true);

  // Periodic health check loader
  useEffect(() => {
    fetchSystemDiagnostics();
    const healthInterval = setInterval(fetchSystemDiagnostics, 15000); // 15s health check
    return () => clearInterval(healthInterval);
  }, []);

  // Validate active login session on startup
  useEffect(() => {
    const checkSession = async () => {
      const storedToken = localStorage.getItem('token');
      if (storedToken) {
        try {
          const profileData = await api.getMe();
          setUser(profileData);
          setActiveTab('dashboard');
        } catch (e) {
          handleLogout();
        }
      }
      setLoading(false);
    };
    checkSession();
  }, [token]);

  const fetchSystemDiagnostics = async () => {
    const health = await api.getSystemHealth();
    setSystemHealth(health);
  };

  const handleLoginSuccess = (newToken, loggedInUser) => {
    localStorage.setItem('token', newToken);
    setToken(newToken);
    setUser(loggedInUser);
    addToast(`Analyst authentication successful. Welcome, ${loggedInUser.username}!`, 'success');
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setActiveTab('landing');
    addToast('SOC session terminated.', 'info');
  };

  // UI status toast alerts
  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts(prev => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    }, 4500); // clear after 4.5s
  };

  const removeToast = (id) => {
    setToasts(prev => prev.filter(t => t.id !== id));
  };

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-cyber-dark font-mono text-xs text-cyber-cyan">
        <div className="flex flex-col items-center gap-4">
          <span className="h-10 w-10 rounded-full border-4 border-cyber-cyan border-t-transparent animate-spin"></span>
          <span className="uppercase tracking-widest animate-pulse">Initializing Security Decryption...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cyber-bg bg-grid-mesh flex flex-col">
      
      {/* Background Matrix Scanning Line effect */}
      <div className="absolute inset-x-0 top-0 h-0.5 bg-cyber-cyan/15 scan-line pointer-events-none z-50"></div>

      {/* Futuristic top-bar diagnostic banner in Landing state */}
      {!user && (
        <div className="bg-[#030612]/95 border-b border-cyber-border/30 text-center py-2 px-4 text-[10px] font-mono tracking-widest text-slate-500 uppercase flex items-center justify-center gap-2">
          <Bell className="h-3 w-3 text-cyber-cyan animate-pulse" />
          <span>CYBERSHIELD AI NETWORK INTEGRITY THREAT LOG ANALYZER ONLINE</span>
        </div>
      )}

      {/* Common Navbar */}
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        user={user} 
        onLogout={handleLogout}
        systemHealth={systemHealth}
      />

      {/* Main Pages Switch Router */}
      <main className="flex-1 pb-16">
        {!user ? (
          <LandingPage onLoginSuccess={handleLoginSuccess} setActiveTab={setActiveTab} />
        ) : (
          <>
            {activeTab === 'dashboard' && (
              <Dashboard 
                user={user} 
                setAlerts={setAlerts} 
                addToast={addToast} 
                systemHealth={systemHealth} 
              />
            )}
            {activeTab === 'analyzer' && <TrafficAnalyzer addToast={addToast} />}
            {activeTab === 'monitor' && <RealTimeMonitor addToast={addToast} />}
            {activeTab === 'threats' && <ThreatIntelligence />}
            {activeTab === 'history' && <AttackHistory addToast={addToast} />}
            {activeTab === 'admin' && <AdminPanel addToast={addToast} systemHealth={systemHealth} />}
            {activeTab === 'profile' && <Profile user={user} addToast={addToast} />}
          </>
        )}
      </main>

      {/* Floating Status Notification Drawer (Toasts) */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-3 max-w-sm w-full font-mono text-[11px] uppercase">
        {toasts.map(toast => (
          <div 
            key={toast.id}
            className={`p-3.5 border rounded-lg shadow-glass flex items-center justify-between gap-3 animate-slideIn ${
              toast.type === 'success' 
                ? 'border-emerald-500/35 bg-[#090f1d] text-emerald-400 shadow-glow-green/10' 
                : toast.type === 'error' 
                  ? 'border-rose-500/35 bg-[#090f1d] text-rose-400 shadow-glow-red/10' 
                  : 'border-cyber-cyan/35 bg-[#090f1d] text-cyber-cyan shadow-glow-cyan/10'
            }`}
          >
            <div className="flex items-center gap-2">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{toast.message}</span>
            </div>
            <button 
              onClick={() => removeToast(toast.id)}
              className="text-slate-500 hover:text-slate-200 transition-colors"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>

    </div>
  );
}

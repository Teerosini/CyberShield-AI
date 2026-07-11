import React from 'react';
import { Shield, Server, Database, Brain, LogOut, User as UserIcon } from 'lucide-react';

export default function Navbar({ activeTab, setActiveTab, user, onLogout, systemHealth }) {
  const isOnline = (srv) => srv && srv !== 'offline';
  const getSrvColor = (srv) => {
    if (!srv || srv === 'offline') return 'bg-rose-500';
    if (srv.includes('Fallback') || srv.includes('heuristic')) return 'bg-amber-400';
    return 'bg-emerald-500';
  };

  const navItems = [
    { id: 'dashboard', label: 'SOC Dashboard' },
    { id: 'analyzer', label: 'Traffic Analyzer' },
    { id: 'monitor', label: 'Real-Time Monitor' },
    { id: 'threats', label: 'Threat Intel' },
    { id: 'history', label: 'Attack History' },
    ...(user?.role === 'admin' ? [{ id: 'admin', label: 'Admin Control' }] : [])
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-cyber-border bg-cyber-bg/85 backdrop-blur-md shadow-glass">
      <div className="mx-auto flex max-w-7xl h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
        
        {/* Brand Shield Logo */}
        <div 
          onClick={() => setActiveTab(user ? 'dashboard' : 'landing')} 
          className="flex items-center gap-2.5 cursor-pointer group"
        >
          <div className="relative flex h-10 w-10 items-center justify-center rounded-lg border border-cyber-border bg-cyan-950/40 text-cyber-cyan shadow-glow-cyan transition-transform group-hover:scale-105">
            <Shield className="h-5.5 w-5.5 animate-pulse" />
            <div className="absolute inset-0 rounded-lg border border-cyber-cyan/35 opacity-0 group-hover:opacity-100 transition-opacity"></div>
          </div>
          <div>
            <h1 className="text-md font-extrabold tracking-widest text-slate-100 bg-clip-text">
              CYBER<span className="text-cyber-cyan glow-text-cyan">SHIELD</span>
            </h1>
            <p className="text-[9px] uppercase tracking-wider text-slate-400 font-mono">SOC Threat Platform</p>
          </div>
        </div>

        {/* Diagnostic Connection Center */}
        {user && (
          <div className="hidden md:flex items-center gap-5 px-4 py-1.5 border border-cyber-border/40 bg-[#090d1f]/60 rounded-full font-mono text-[10px]">
            <div className="flex items-center gap-1.5" title={`Backend: ${systemHealth?.services?.backend || 'Offline'}`}>
              <Server className="h-3 w-3 text-slate-400" />
              <span>API</span>
              <span className={`h-1.5 w-1.5 rounded-full ${systemHealth?.services?.backend === 'online' ? 'bg-emerald-500' : 'bg-rose-500'}`} />
            </div>
            
            <div className="flex items-center gap-1.5" title={`Database: ${systemHealth?.services?.database || 'Offline'}`}>
              <Database className="h-3 w-3 text-slate-400" />
              <span>DB</span>
              <span className={`h-1.5 w-1.5 rounded-full ${getSrvColor(systemHealth?.services?.database)}`} />
            </div>
            
            <div className="flex items-center gap-1.5" title={`ML Service: ${systemHealth?.services?.mlPredictor || 'Offline'}`}>
              <Brain className="h-3 w-3 text-slate-400" />
              <span>ML</span>
              <span className={`h-1.5 w-1.5 rounded-full ${getSrvColor(systemHealth?.services?.mlPredictor)}`} />
            </div>
          </div>
        )}

        {/* Navigation Tabs */}
        {user && (
          <nav className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`relative px-4 py-2 text-xs font-mono tracking-wider transition-all duration-300 rounded-md ${
                  activeTab === item.id 
                    ? 'text-cyber-cyan bg-cyber-cyan/5 border border-cyber-cyan/20' 
                    : 'text-slate-400 hover:text-slate-100 hover:bg-slate-800/20'
                }`}
              >
                {item.label}
                {activeTab === item.id && (
                  <span className="absolute bottom-0 left-1/4 right-1/4 h-[1px] bg-cyber-cyan shadow-glow-cyan"></span>
                )}
              </button>
            ))}
          </nav>
        )}

        {/* Analyst Avatar menu */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-3 border-l border-slate-800 pl-4">
              <div 
                onClick={() => setActiveTab('profile')} 
                className="flex items-center gap-2 cursor-pointer hover:opacity-85 transition-opacity"
              >
                <div className="relative h-8 w-8 rounded-full border border-cyber-cyan/40 bg-cyber-card flex items-center justify-center text-cyber-cyan font-semibold shadow-glow-cyan text-xs">
                  {user.username.substring(0, 2).toUpperCase()}
                </div>
                <div className="hidden sm:block text-left font-mono">
                  <div className="text-xs font-bold leading-none">{user.username}</div>
                  <div className="text-[9px] text-cyber-cyan uppercase tracking-widest mt-0.5">{user.role}</div>
                </div>
              </div>
              
              <button 
                onClick={onLogout}
                className="p-2 rounded-md hover:bg-rose-500/10 hover:text-rose-400 text-slate-400 transition-colors"
                title="Logout Session"
              >
                <LogOut className="h-4.5 w-4.5" />
              </button>
            </div>
          ) : (
            <div className="flex gap-2 font-mono">
              <button 
                onClick={() => setActiveTab('login')} 
                className="px-4 py-1.5 text-xs text-cyber-cyan border border-cyber-cyan/35 rounded hover:bg-cyber-cyan/10 transition-all shadow-glow-cyan/20 hover:shadow-glow-cyan"
              >
                ANALYST PORTAL
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Cell, PieChart, Pie, Legend } from 'recharts';
import { Activity, ShieldAlert, CheckCircle, Database, Zap, Cpu, Server, Clock } from 'lucide-react';
import { api } from '../api';

export default function Dashboard({ user, setAlerts, addToast, systemHealth }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [recentAlerts, setRecentAlerts] = useState([]);

  useEffect(() => {
    fetchDashboardData();
    const interval = setInterval(fetchDashboardData, 10000); // refresh every 10s
    return () => clearInterval(interval);
  }, []);

  const fetchDashboardData = async () => {
    try {
      const statsData = await api.getStats();
      setStats(statsData);
      
      const alertsData = await api.getAlerts();
      setRecentAlerts(alertsData.slice(0, 4));
      setAlerts(alertsData); // keep parent alerts sync'd
    } catch (err) {
      console.error(err);
      setError('Diagnostics failed: Unreachable socket layers.');
    } finally {
      setLoading(false);
    }
  };

  const getSystemHealthIcon = (health) => {
    switch (health) {
      case 'Optimal': return <CheckCircle className="h-5 w-5 text-emerald-400" />;
      case 'Warning': return <ShieldAlert className="h-5 w-5 text-amber-400" />;
      default: return <ShieldAlert className="h-5 w-5 text-rose-500 animate-bounce" />;
    }
  };

  const getHealthBorder = (health) => {
    switch (health) {
      case 'Optimal': return 'border-emerald-500/25 text-emerald-400 shadow-glow-green/10';
      case 'Warning': return 'border-amber-500/25 text-amber-400 shadow-glow-purple/10';
      default: return 'border-rose-500/35 text-rose-400 shadow-glow-red/10 animate-pulse';
    }
  };

  if (loading && !stats) {
    return (
      <div className="flex h-[calc(100vh-8rem)] items-center justify-center font-mono text-xs">
        <div className="flex flex-col items-center gap-3">
          <span className="h-8 w-8 rounded-full border-2 border-cyber-cyan border-t-transparent animate-spin"></span>
          <span className="text-cyber-cyan uppercase tracking-widest animate-pulse">Establishing SOC Telemetry...</span>
        </div>
      </div>
    );
  }

  // Map Recharts bar values
  const barData = stats ? Object.entries(stats.attackCategories).map(([name, value]) => ({
    name: name.toUpperCase(),
    value
  })) : [];

  // Colors for attack bar chart
  const COLORS = ['#f43f5e', '#d946ef', '#f97316', '#00d2ff', '#10b981', '#a855f7'];

  // Map Recharts pie values
  const pieData = stats ? Object.entries(stats.protocols).map(([name, value]) => ({
    name: name.toUpperCase(),
    value
  })) : [];

  const PIE_COLORS = ['#00d2ff', '#d946ef', '#10b981'];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Page Title & Status Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h2 className="text-2xl font-extrabold tracking-wider text-slate-100 flex items-center gap-2.5">
            SECURITY OPERATIONS COMMAND
          </h2>
          <p className="text-xs text-slate-400 font-mono mt-1">
            Logged in: <span className="text-cyber-cyan">{user.username}</span> | Node Session ID: <span className="text-cyber-purple">CYBER-{((user.id || user._id || '').toString()).substring(0, 5).toUpperCase()}</span>
          </p>
        </div>
        
        {/* Connection diagnostic indicator */}
        <div className="flex items-center gap-4 font-mono text-xs">
          <div className="flex items-center gap-2 border border-slate-800 bg-slate-900/40 rounded-lg px-4 py-2">
            <span className="text-slate-500 uppercase">Gateway Mode</span>
            <span className={`h-2 w-2 rounded-full ${systemHealth?.services?.database?.includes('Fallback') ? 'bg-amber-400' : 'bg-emerald-500'} shadow-glow-cyan/20`} />
            <span className="text-slate-200">
              {systemHealth?.services?.database?.includes('Fallback') ? 'STANDBY MOCK' : 'LIVE MONGO'}
            </span>
          </div>

          <div className="flex items-center gap-2 border border-slate-800 bg-slate-900/40 rounded-lg px-4 py-2">
            <span className="text-slate-500 uppercase">ML Engine</span>
            <span className={`h-2 w-2 rounded-full ${systemHealth?.services?.mlPredictor?.includes('heuristic') ? 'bg-amber-400' : 'bg-emerald-500'} shadow-glow-purple/20`} />
            <span className="text-slate-200">
              {systemHealth?.services?.mlPredictor?.includes('heuristic') ? 'RULES SIM' : 'SCIKIT-LEARN'}
            </span>
          </div>
        </div>
      </div>

      {/* Grid of Key Numerical Metrics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        
        {/* Core Security Health Score */}
        <div className={`glass-panel p-5 border flex flex-col justify-between ${getHealthBorder(stats?.systemHealth)} shadow-lg`}>
          <div className="flex justify-between items-start font-mono">
            <span className="text-[10px] uppercase tracking-widest text-slate-400">Security Index</span>
            {getSystemHealthIcon(stats?.systemHealth)}
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tracking-tight glow-text-cyan">{stats?.securityScore}%</span>
            <span className="text-xs uppercase font-mono tracking-wider">Health</span>
          </div>
          <p className="text-[10px] text-slate-500 font-mono mt-2 uppercase tracking-wide">
            Aggregated active network incidents
          </p>
        </div>

        {/* Total Packets Inspected */}
        <div className="glass-panel glass-panel-hover p-5 border-cyber-border/30 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-start font-mono">
            <span className="text-[10px] uppercase tracking-widest text-slate-400">Total Connection Flow</span>
            <Activity className="h-4 w-4 text-cyber-cyan animate-pulse" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tracking-tight text-slate-100">{stats?.totalTraffic}</span>
            <span className="text-[10px] font-mono text-slate-500 uppercase">Flows</span>
          </div>
          <div className="text-[10px] text-emerald-400 font-mono mt-2 flex items-center gap-1">
            <CheckCircle className="h-3 w-3" />
            <span>100% telemetry streams logged</span>
          </div>
        </div>

        {/* Attacks classified */}
        <div className="glass-panel glass-panel-hover p-5 border-cyber-border/30 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-start font-mono">
            <span className="text-[10px] uppercase tracking-widest text-slate-400">ML Threat Blocks</span>
            <ShieldAlert className="h-4 w-4 text-cyber-red" />
          </div>
          <div className="mt-4 flex items-baseline gap-2">
            <span className="text-4xl font-extrabold tracking-tight text-rose-500 glow-text-red">{stats?.attacksDetected}</span>
            <span className="text-[10px] font-mono text-rose-600 uppercase">Alerts</span>
          </div>
          <div className="text-[10px] font-mono text-slate-400 mt-2">
            Normal Baseline: <span className="text-slate-200">{stats?.normalCount} flows</span>
          </div>
        </div>

        {/* System Latency & Spec */}
        <div className="glass-panel glass-panel-hover p-5 border-cyber-border/30 flex flex-col justify-between shadow-lg">
          <div className="flex justify-between items-start font-mono">
            <span className="text-[10px] uppercase tracking-widest text-slate-400">SOC Hardware Nodes</span>
            <Cpu className="h-4 w-4 text-cyber-purple" />
          </div>
          <div className="mt-4 flex items-baseline gap-2 font-mono">
            <span className="text-4xl font-extrabold tracking-tight text-slate-100">~1ms</span>
            <span className="text-[9px] text-cyber-purple uppercase">Latency</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono mt-2 uppercase flex justify-between">
            <span>MEM: {systemHealth?.systemSpecs?.memoryUsage || '48MB'}</span>
            <span>OS: {systemHealth?.systemSpecs?.platform || 'Win32'}</span>
          </div>
        </div>
      </div>

      {/* Grid of Interactive Graphs and Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left main graph: Threat timeline over time */}
        <div className="lg:col-span-8 glass-panel p-6 border-cyber-border/30 flex flex-col h-[380px]">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-2">
              <Zap className="h-4 w-4 text-cyber-cyan" />
              Real-Time Security Threat Assessment Timeline
            </h3>
            <span className="text-[10px] font-mono text-cyber-cyan bg-cyber-cyan/10 px-2 py-0.5 border border-cyber-cyan/20 rounded">
              30 Event Window
            </span>
          </div>
          
          <div className="flex-1 w-full text-xs font-mono">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.timeline || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorRisk" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#00d2ff" stopOpacity={0.45}/>
                    <stop offset="95%" stopColor="#00d2ff" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#475569" tickLine={false} style={{ fontSize: 9 }} />
                <YAxis domain={[0, 100]} stroke="#475569" tickLine={false} style={{ fontSize: 9 }} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#090d1f', border: '1px solid rgba(6, 182, 212, 0.3)', borderRadius: 8, color: '#f8fafc', fontFamily: 'Space Mono' }}
                  labelStyle={{ fontSize: 9, color: '#94a3b8' }}
                  itemStyle={{ fontSize: 10 }}
                />
                <Area type="monotone" dataKey="risk" stroke="#00d2ff" fillOpacity={1} fill="url(#colorRisk)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right sub-graph: Protocol distributions (Pie chart) */}
        <div className="lg:col-span-4 glass-panel p-6 border-cyber-border/30 flex flex-col h-[380px]">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-6 flex items-center gap-2">
            <Server className="h-4 w-4 text-cyber-purple" />
            Active Gateway Protocol Feed
          </h3>
          
          <div className="flex-1 w-full text-xs font-mono relative flex items-center justify-center">
            {pieData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="45%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={6}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#090d1f', border: '1px solid rgba(6, 182, 212, 0.3)', borderRadius: 8 }}
                  />
                  <Legend verticalAlign="bottom" height={36} wrapperStyle={{ fontSize: 10, textTransform: 'uppercase' }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="text-slate-500 font-mono uppercase text-[10px]">No protocol logs registered.</div>
            )}
          </div>
        </div>
      </div>

      {/* Grid containing Attack Categories Bar Chart & Live Alerts Tickers */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Attack Vectors Classified */}
        <div className="lg:col-span-7 glass-panel p-6 border-cyber-border/30 h-[380px] flex flex-col">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-6 flex items-center gap-2">
            <Database className="h-4 w-4 text-cyber-orange" />
            Classified Threat Attack Vectors Frequency
          </h3>
          <div className="flex-1 w-full text-xs font-mono">
            {barData.length > 0 ? (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={barData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <XAxis dataKey="name" stroke="#475569" tickLine={false} style={{ fontSize: 9 }} />
                  <YAxis stroke="#475569" tickLine={false} style={{ fontSize: 9 }} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#090d1f', border: '1px solid rgba(6, 182, 212, 0.3)', borderRadius: 8 }}
                  />
                  <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                    {barData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="flex h-full items-center justify-center text-slate-500 uppercase text-[10px]">
                Safe Baseline: Zero active malicious vectors detected.
              </div>
            )}
          </div>
        </div>

        {/* Right: SOC Alert Incident feed */}
        <div className="lg:col-span-5 glass-panel p-6 border-cyber-border/30 h-[380px] flex flex-col">
          <div className="flex justify-between items-center mb-4">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-2">
              <Clock className="h-4 w-4 text-rose-500 animate-pulse" />
              Live Alert Alarm Ticker
            </h3>
            <span className="text-[9px] uppercase font-mono text-rose-400 border border-rose-500/30 bg-rose-500/5 px-2 py-0.5 rounded">
              High Priority
            </span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 font-mono text-[11px]">
            {recentAlerts.length > 0 ? (
              recentAlerts.map((alert) => (
                <div 
                  key={alert._id} 
                  className={`p-3 border rounded-lg flex flex-col gap-1.5 transition-all ${
                    alert.severity === 'Critical' 
                      ? 'border-rose-500/35 bg-rose-950/15 text-rose-300' 
                      : alert.severity === 'High' 
                        ? 'border-orange-500/30 bg-orange-950/15 text-orange-300' 
                        : 'border-amber-500/30 bg-amber-950/10 text-amber-300'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold uppercase text-[9px] border px-1.5 py-0.5 rounded tracking-widest">
                      {alert.severity}
                    </span>
                    <span className="text-[9px] text-slate-500">
                      {new Date(alert.timestamp).toLocaleTimeString()}
                    </span>
                  </div>
                  <p className="leading-snug">{alert.message}</p>
                </div>
              ))
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-slate-500 uppercase gap-2 text-[10px]">
                <CheckCircle className="h-8 w-8 text-emerald-500/50 mb-1" />
                <span>Zero active SOC alerts flagged</span>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

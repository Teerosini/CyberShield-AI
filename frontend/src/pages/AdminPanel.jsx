import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { Server, Users, History, Cpu, FileText, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function AdminPanel({ addToast, systemHealth }) {
  const [datasets, setDatasets] = useState([]);
  const [activityLogs, setActivityLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchAdminDiagnostics();
  }, []);

  const fetchAdminDiagnostics = async () => {
    setLoading(true);
    try {
      const datasetData = await api.getDatasets();
      setDatasets(datasetData);
      
      const activityData = await api.getActivityLogs();
      setActivityLogs(activityData);
    } catch (err) {
      console.error(err);
      addToast('Diagnostics failed: System reporting layers unresponsive.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const getDatasetStatusBadge = (status) => {
    switch (status) {
      case 'Processed': return 'border-emerald-500/25 text-emerald-400 bg-emerald-500/5';
      case 'Failed': return 'border-rose-500/35 text-rose-400 bg-rose-500/5';
      default: return 'border-amber-500/30 text-amber-400 bg-amber-500/5';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Module Title */}
      <div className="border-b border-slate-800/80 pb-5">
        <h2 className="text-xl font-extrabold tracking-wider text-slate-100 flex items-center gap-2">
          <Server className="h-5 w-5 text-cyber-cyan animate-pulse" />
          SOC ADMIN DIRECTORS CENTER
        </h2>
        <p className="text-[11px] text-slate-400 font-mono mt-1 uppercase">
          Perform systems audits, monitor dataset queues, and track analyst telemetry
        </p>
      </div>

      {/* Diagnostic System Stats Card Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono text-xs">
        
        {/* API load metrics */}
        <div className="glass-panel p-5 border-cyber-border/30">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Process Telemetry</span>
            <Cpu className="h-4.5 w-4.5 text-cyber-cyan animate-spin" style={{ animationDuration: '8s' }} />
          </div>
          <div className="space-y-2 uppercase text-[10px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Node Engine:</span>
              <span className="text-slate-200">{systemHealth?.systemSpecs?.nodeVersion || 'v20.8.0'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Platform OS:</span>
              <span className="text-slate-200">{systemHealth?.systemSpecs?.platform || 'Win32_x64'}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Memory Allocated:</span>
              <span className="text-cyber-purple">{systemHealth?.systemSpecs?.memoryUsage || '48 MB'}</span>
            </div>
          </div>
        </div>

        {/* MongoDB state */}
        <div className="glass-panel p-5 border-cyber-border/30">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Database Gateway</span>
            <Users className="h-4.5 w-4.5 text-cyber-purple" />
          </div>
          <div className="space-y-2 uppercase text-[10px]">
            <div className="flex justify-between">
              <span className="text-slate-400">Connected Store:</span>
              <span className="text-slate-200 truncate max-w-[130px]" title={systemHealth?.services?.database}>
                {systemHealth?.services?.database?.includes('In-Memory') ? 'STANDBY MOCK DB' : 'MONGODB REAL'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Database Status:</span>
              <span className={systemHealth?.services?.database ? 'text-emerald-400' : 'text-rose-400'}>
                {systemHealth?.services?.database ? 'ACTIVE' : 'DEGRADED'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Telemetry Feed:</span>
              <span className="text-cyber-cyan">REAL-TIME PULL</span>
            </div>
          </div>
        </div>

        {/* System audit log overview */}
        <div className="glass-panel p-5 border-cyber-border/30">
          <div className="flex justify-between items-center mb-3">
            <span className="text-[10px] text-slate-500 uppercase tracking-widest font-black">Platform Health</span>
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-400" />
          </div>
          <div className="space-y-2 uppercase text-[10px]">
            <div className="flex justify-between">
              <span className="text-slate-400">System Gateway:</span>
              <span className="text-emerald-400 font-bold">ONLINE</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">ML Engine State:</span>
              <span className="text-slate-200">
                {systemHealth?.services?.mlPredictor?.includes('heuristic') ? 'RULES SIMULATION' : 'ONLINE (SCIKIT)'}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Audit Status:</span>
              <span className="text-cyber-cyan">OPTIMAL</span>
            </div>
          </div>
        </div>

      </div>

      {/* Main split sections: Datasets Audits & Audit Activity Trails */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Side: Uploaded Dataset Record Tracker */}
        <div className="lg:col-span-5 glass-panel p-6 border-cyber-border/30 h-[360px] flex flex-col">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
            <FileText className="h-4.5 w-4.5 text-cyber-cyan" />
            Dataset Upload Queue Histories
          </h3>

          <div className="flex-1 overflow-y-auto space-y-3 pr-1 font-mono text-[10px] uppercase">
            {datasets.length > 0 ? (
              datasets.map((ds) => (
                <div key={ds._id} className="p-3 border border-slate-800 bg-[#090d1f]/40 rounded-lg flex flex-col gap-1.5">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-slate-200 truncate max-w-[150px]">{ds.filename}</span>
                    <span className={`px-2 py-0.5 rounded text-[8px] border font-black ${getDatasetStatusBadge(ds.status)}`}>
                      {ds.status}
                    </span>
                  </div>
                  <div className="flex justify-between text-[8px] text-slate-500 mt-1">
                    <span>By: {ds.uploadedBy}</span>
                    <span>{ds.rowsCount} flows classified</span>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-slate-500 text-[10px] uppercase">
                Zero datasets uploaded.
              </div>
            )}
          </div>
        </div>

        {/* Right Side: Global Activity Logger/Audit Log */}
        <div className="lg:col-span-7 glass-panel p-6 border-cyber-border/30 h-[360px] flex flex-col">
          <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
            <History className="h-4.5 w-4.5 text-cyber-purple" />
            SOC Audit Trail Activity Logs
          </h3>

          <div className="flex-1 overflow-y-auto space-y-2 pr-1 font-mono text-[9px] uppercase">
            {activityLogs.length > 0 ? (
              activityLogs.map((log) => (
                <div key={log._id} className="p-2 border-b border-slate-900/60 flex flex-col gap-1 text-slate-400 hover:text-slate-200 transition-colors">
                  <div className="flex justify-between items-center">
                    <span className={`font-extrabold border px-1.5 rounded text-[8px] ${
                      log.action.includes('ERROR') 
                        ? 'border-rose-500/35 text-rose-400 bg-rose-500/5' 
                        : 'border-cyber-cyan/35 text-cyber-cyan bg-cyber-cyan/5'
                    }`}>
                      {log.action}
                    </span>
                    <span className="text-slate-500 text-[8px]">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="leading-snug mt-0.5 text-slate-300">{log.details}</p>
                  <span className="text-[8px] text-slate-600">IP address: {log.ipAddress} | User Node: {log.user}</span>
                </div>
              ))
            ) : (
              <div className="flex h-full flex-col items-center justify-center text-slate-500 text-[10px] uppercase">
                Zero SOC audit logs compiled.
              </div>
            )}
          </div>
        </div>

      </div>

    </div>
  );
}

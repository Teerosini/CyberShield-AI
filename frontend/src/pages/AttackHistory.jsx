import React, { useState, useEffect } from 'react';
import { api } from '../api';
import { ShieldAlert, Filter, Search, FileDown, CheckCircle, RefreshCw, Eye } from 'lucide-react';

export default function AttackHistory({ addToast }) {
  const [threats, setThreats] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('All');
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchIp, setSearchIp] = useState('');
  const [exporting, setExporting] = useState(false);

  useEffect(() => {
    fetchThreats();
  }, [filterType, filterStatus]);

  const fetchThreats = async () => {
    setLoading(true);
    try {
      const data = await api.getThreats({
        attackType: filterType,
        status: filterStatus
      });
      setThreats(data);
    } catch (err) {
      console.error(err);
      addToast('Error synchronizing database records.', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleMitigate = async (id) => {
    try {
      await api.updateThreatStatus(id, 'Mitigated');
      addToast('Threat incident successfully mitigated!', 'success');
      fetchThreats(); // reload
    } catch (err) {
      addToast('Mitigation override failed.', 'error');
    }
  };

  const handleFalsePositive = async (id) => {
    try {
      await api.updateThreatStatus(id, 'False Positive');
      addToast('Incident classified as False Positive.', 'info');
      fetchThreats();
    } catch (err) {
      addToast('Status override failed.', 'error');
    }
  };

  // Client-side CSV Exporter
  const handleExportCSV = () => {
    setExporting(true);
    try {
      if (threats.length === 0) {
        addToast('No threat records to export.', 'info');
        return;
      }
      
      const headers = ['Timestamp', 'Attack Type', 'Risk Score', 'Confidence %', 'Source IP', 'Destination IP', 'Protocol', 'Status'];
      const rows = threats.map(t => [
        new Date(t.timestamp).toISOString(),
        t.attackType,
        t.riskScore,
        t.confidence,
        t.sourceIp,
        t.destIp,
        t.protocol,
        t.status
      ]);
      
      const csvContent = [headers, ...rows]
        .map(row => row.map(val => `"${val}"`).join(','))
        .join('\n');
        
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `cybershield_threat_report_${Date.now()}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      addToast('CSV Threat Report exported successfully!', 'success');
    } catch (e) {
      addToast('CSV compilation failed.', 'error');
    } finally {
      setExporting(false);
    }
  };

  // Simple and elegant window print utility for PDF report!
  const handleExportPDF = () => {
    window.print();
  };

  // Filter lists based on searchIp
  const displayedThreats = threats.filter(t => 
    t.sourceIp.toLowerCase().includes(searchIp.toLowerCase()) ||
    t.destIp.toLowerCase().includes(searchIp.toLowerCase())
  );

  const getStatusColor = (status) => {
    switch (status) {
      case 'Mitigated': return 'border-emerald-500/25 text-emerald-400 bg-emerald-500/5';
      case 'False Positive': return 'border-slate-500/30 text-slate-400 bg-slate-500/5';
      default: return 'border-rose-500/35 text-rose-400 bg-rose-500/5';
    }
  };

  const getAttackColor = (type) => {
    if (type === 'normal') return 'text-emerald-400';
    if (['dos', 'ddos'].includes(type)) return 'text-rose-400 font-extrabold';
    return 'text-amber-400';
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Module Title */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-xl font-extrabold tracking-wider text-slate-100 flex items-center gap-2">
            <ShieldAlert className="h-5 w-5 text-cyber-cyan" />
            ATTACK HISTORY & INCIDENT LOGS
          </h2>
          <p className="text-[11px] text-slate-400 font-mono mt-1 uppercase">
            Audit historical logs, resolve incidents, and export security summaries
          </p>
        </div>

        {/* Action exports */}
        <div className="flex gap-2 font-mono text-xs">
          <button 
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 border border-cyber-cyan/35 bg-cyber-cyan/5 text-cyber-cyan rounded hover:bg-cyber-cyan/10 transition-all shadow-glow-cyan/10 hover:shadow-glow-cyan"
          >
            <FileDown className="h-3.5 w-3.5" />
            <span>EXPORT CSV</span>
          </button>
          
          <button 
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-4 py-2 border border-slate-700 bg-slate-800/30 text-slate-300 rounded hover:bg-slate-800/55 transition-all"
          >
            <Eye className="h-3.5 w-3.5" />
            <span>PRINT REPORT</span>
          </button>
        </div>
      </div>

      {/* Filter panel */}
      <div className="glass-panel p-5 border-cyber-border/30 grid grid-cols-1 md:grid-cols-4 gap-4 font-mono text-xs items-end">
        
        {/* Search IP */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Search className="h-3 w-3" /> Search Node IP
          </label>
          <input 
            type="text"
            value={searchIp}
            onChange={(e) => setSearchIp(e.target.value)}
            placeholder="e.g. 192.168.1.105"
            className="bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-100 focus:outline-none focus:border-cyber-cyan"
          />
        </div>

        {/* Vector filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Filter className="h-3 w-3" /> Attack Vectors
          </label>
          <select 
            value={filterType} 
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-300 focus:outline-none"
          >
            <option value="All">All Vectors</option>
            <option value="normal">Normal</option>
            <option value="dos">DoS</option>
            <option value="ddos">DDoS</option>
            <option value="bruteforce">Brute Force</option>
            <option value="portscan">Port Scan</option>
            <option value="botnet">Botnet</option>
            <option value="probe">Probe</option>
          </select>
        </div>

        {/* Resolution status filter */}
        <div className="flex flex-col gap-1.5">
          <label className="text-[10px] text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Filter className="h-3 w-3" /> Resolution State
          </label>
          <select 
            value={filterStatus} 
            onChange={(e) => setFilterStatus(e.target.value)}
            className="bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-300 focus:outline-none"
          >
            <option value="All">All States</option>
            <option value="Active">Active Incident</option>
            <option value="Mitigated">Mitigated</option>
            <option value="False Positive">False Positive</option>
          </select>
        </div>

        {/* Sync trigger */}
        <button 
          onClick={fetchThreats}
          className="flex items-center justify-center gap-1.5 py-2 border border-slate-700 bg-slate-900/30 rounded text-slate-400 hover:text-slate-100 hover:bg-slate-800/40"
        >
          <RefreshCw className="h-3.5 w-3.5" />
          <span>SYNC RECORDS</span>
        </button>

      </div>

      {/* Main Table */}
      <div className="glass-panel border-cyber-border/30 overflow-hidden flex flex-col min-h-[350px]">
        <div className="overflow-x-auto">
          <table className="w-full text-left font-mono text-[11px] border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-[#090d1f]/40 uppercase tracking-widest text-slate-500 text-[10px]">
                <th className="py-3.5 px-5">TIMESTAMP</th>
                <th className="py-3.5 px-5">CLASSIFIED INTEL</th>
                <th className="py-3.5 px-5 text-center">RISK INDEX</th>
                <th className="py-3.5 px-5 text-center">CONF %</th>
                <th className="py-3.5 px-5">SOURCE IP</th>
                <th className="py-3.5 px-5">DESTINATION IP</th>
                <th className="py-3.5 px-5">PROTO</th>
                <th className="py-3.5 px-5 text-center">RESOLUTION STATUS</th>
                <th className="py-3.5 px-5 text-center">ACTION OVERRIDE</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan="9" className="py-16 text-center text-slate-500 uppercase">
                    <span className="h-5 w-5 rounded-full border-2 border-cyber-cyan border-t-transparent animate-spin inline-block mr-2 align-middle"></span>
                    Audit trail loading...
                  </td>
                </tr>
              ) : displayedThreats.length > 0 ? (
                displayedThreats.map((threat) => (
                  <tr key={threat._id} className="border-b border-slate-900/60 hover:bg-slate-800/10">
                    <td className="py-3 px-5 text-slate-400">{new Date(threat.timestamp).toLocaleString()}</td>
                    <td className="py-3 px-5 uppercase">
                      <span className={`font-extrabold ${getAttackColor(threat.attackType)}`}>
                        {threat.attackType}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-center">
                      <span className={`font-extrabold ${threat.riskScore >= 75 ? 'text-rose-500' : threat.riskScore >= 45 ? 'text-amber-500' : 'text-emerald-400'}`}>
                        {threat.riskScore}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-center text-cyber-purple">{threat.confidence}%</td>
                    <td className="py-3 px-5 font-bold text-slate-300">{threat.sourceIp}</td>
                    <td className="py-3 px-5 text-slate-400">{threat.destIp}</td>
                    <td className="py-3 px-5 uppercase">{threat.protocol}</td>
                    <td className="py-3 px-5 text-center">
                      <span className={`inline-block border px-2.5 py-0.5 rounded text-[8px] uppercase tracking-widest font-extrabold ${getStatusColor(threat.status)}`}>
                        {threat.status}
                      </span>
                    </td>
                    <td className="py-3 px-5 text-center">
                      {threat.status === 'Active' && threat.attackType !== 'normal' ? (
                        <div className="flex gap-1.5 justify-center">
                          <button 
                            onClick={() => handleMitigate(threat._id)}
                            className="bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-400 px-2 py-1 rounded text-[9px] uppercase font-bold"
                          >
                            MITIGATE
                          </button>
                          <button 
                            onClick={() => handleFalsePositive(threat._id)}
                            className="bg-slate-800/60 hover:bg-slate-700/60 border border-slate-600 text-slate-300 px-2 py-1 rounded text-[9px] uppercase font-bold"
                          >
                            MOCK FP
                          </button>
                        </div>
                      ) : (
                        <span className="text-slate-600 uppercase text-[9px]">RESOLVED</span>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="py-16 text-center text-slate-500 uppercase">
                    Zero logged anomalies match the filters
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}

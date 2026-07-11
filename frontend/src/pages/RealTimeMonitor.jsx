import React, { useState, useEffect, useRef } from 'react';
import { Activity, ShieldAlert, Wifi, Play, Square, RefreshCw, AlertTriangle, ShieldCheck } from 'lucide-react';
import { api } from '../api';

export default function RealTimeMonitor({ addToast }) {
  const [isRunning, setIsRunning] = useState(true);
  const [packets, setPackets] = useState([]);
  const [activeAlert, setActiveAlert] = useState(null);
  const scrollRef = useRef(null);

  useEffect(() => {
    // Seed initial flows
    const initialPackets = Array.from({ length: 8 }).map(generateMockPacket);
    setPackets(initialPackets);
  }, []);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const newPacket = generateMockPacket();
      
      setPackets(prev => {
        const next = [newPacket, ...prev];
        return next.slice(0, 50); // limit to 50 rows max
      });

      // 18% chance of generating a malicious threat
      if (newPacket.threatLevel !== 'normal') {
        const alertMessages = {
          'dos': `Intrusion Detected: TCP SYN-Flood threat vector active from ${newPacket.srcIp}`,
          'ddos': `CRITICAL: Massive UDP-Flood DDoS swarm targeting port 80 from ${newPacket.srcIp}`,
          'bruteforce': `Alert: High rate of SSH authentication failures from ${newPacket.srcIp}`,
          'portscan': `Intrusion: Stealth SYN port scan sweeping internal addresses from ${newPacket.srcIp}`,
          'botnet': `CRITICAL: C2 Botnet outbound command channel established to ${newPacket.dstIp}`,
          'probe': `Warning: Remote network route mapping attempts from ${newPacket.srcIp}`
        };

        const severityMap = {
          'dos': 'High', 'ddos': 'Critical', 'bruteforce': 'High', 'portscan': 'Medium', 'botnet': 'Critical', 'probe': 'Low'
        };

        const alert = {
          id: Date.now(),
          type: newPacket.threatLevel,
          severity: severityMap[newPacket.threatLevel] || 'Medium',
          message: alertMessages[newPacket.threatLevel] || 'Suspicious payload patterns registered.',
          srcIp: newPacket.srcIp,
          time: newPacket.time
        };

        setActiveAlert(alert);
        addToast(`⚠ SOC ALARM: ${alert.severity} Incident classified!`, 'error');
        
        // Silently submit to backend telemetry endpoints if possible
        submitThreatToDB(newPacket);
      }

    }, 2000); // add row every 2s

    return () => clearInterval(interval);
  }, [isRunning]);

  const submitThreatToDB = async (packet) => {
    try {
      // Direct mock parameters mapping
      const token = localStorage.getItem('token');
      if (!token) return;
      
      const riskScores = { normal: 5, probe: 40, portscan: 60, bruteforce: 70, botnet: 80, dos: 85, ddos: 98 };
      
      // Hit backend prediction directly to log the entry in backend audit trails
      await fetch('http://localhost:5000/api/threats/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify([{
          duration: packet.duration,
          protocol_type: packet.proto,
          service: packet.service,
          src_bytes: packet.bytes,
          dst_bytes: Math.floor(packet.bytes * 0.8),
          count: packet.threatLevel !== 'normal' ? 300 : 5,
          srv_count: packet.threatLevel !== 'normal' ? 300 : 3,
          serror_rate: packet.threatLevel === 'dos' ? 0.9 : 0.0,
          source_ip: packet.srcIp,
          destination_ip: packet.dstIp
        }])
      });
    } catch (e) {
      // Fail silently (offline/unregistered backend runs purely locally in frontend state)
    }
  };

  const generateMockPacket = () => {
    const protocols = ['tcp', 'udp', 'icmp'];
    const services = ['http', 'dns', 'ftp', 'ssh', 'smtp', 'private'];
    const ips = [
      '192.168.1.105', '185.220.101.44', '45.143.203.12', '203.0.113.88', 
      '192.168.1.50', '192.168.1.12', '10.0.0.15', '172.16.5.9',
      '12.88.42.115', '84.21.90.3'
    ];
    const destIps = ['10.0.0.4', '10.0.0.12', '8.8.8.8', '1.1.1.1'];
    
    // Choose Threat Level
    const random = Math.random();
    let threatLevel = 'normal';
    if (random > 0.90) threatLevel = 'dos';
    else if (random > 0.85) threatLevel = 'ddos';
    else if (random > 0.81) threatLevel = 'portscan';
    else if (random > 0.77) threatLevel = 'bruteforce';
    else if (random > 0.74) threatLevel = 'botnet';
    else if (random > 0.70) threatLevel = 'probe';

    const p = protocols[Math.floor(Math.random() * protocols.length)];
    const srcIp = ips[Math.floor(Math.random() * ips.length)];
    
    return {
      id: Math.random().toString(36).substring(2, 9),
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      srcIp,
      dstIp: destIps[Math.floor(Math.random() * destIps.length)],
      proto: threatLevel === 'dos' ? 'tcp' : threatLevel === 'ddos' ? 'udp' : p,
      service: threatLevel === 'bruteforce' ? 'ssh' : services[Math.floor(Math.random() * services.length)],
      bytes: threatLevel === 'dos' ? Math.floor(Math.random() * 4000) + 1000 : Math.floor(Math.random() * 800),
      duration: threatLevel === 'bruteforce' ? Math.floor(Math.random() * 200) + 50 : Math.floor(Math.random() * 5),
      threatLevel
    };
  };

  const getThreatBadge = (level) => {
    switch (level) {
      case 'normal': return 'border-emerald-500/30 bg-emerald-500/5 text-emerald-400';
      case 'dos': 
      case 'bruteforce': return 'border-orange-500/30 bg-orange-500/5 text-orange-400';
      case 'ddos':
      case 'botnet': return 'border-rose-500/40 bg-rose-500/5 text-rose-400 glow-text-red';
      default: return 'border-amber-500/30 bg-amber-500/5 text-amber-400';
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Module Title */}
      <div className="flex justify-between items-center border-b border-slate-800/80 pb-5">
        <div>
          <h2 className="text-xl font-extrabold tracking-wider text-slate-100 flex items-center gap-2">
            <Activity className="h-5 w-5 text-cyber-cyan animate-pulse" />
            SOC REAL-TIME MONITORS
          </h2>
          <p className="text-[11px] text-slate-400 font-mono mt-1 uppercase">
            Scrolling live flow visualization of gateway traffic interceptors
          </p>
        </div>
        
        {/* Controls toggles */}
        <div className="flex gap-3">
          <button 
            onClick={() => setIsRunning(!isRunning)}
            className={`flex items-center gap-1.5 px-4 py-2 border rounded font-mono text-xs transition-all ${
              isRunning 
                ? 'border-rose-500/30 text-rose-400 bg-rose-500/5 hover:bg-rose-500/10' 
                : 'border-cyber-cyan/35 text-cyber-cyan bg-cyber-cyan/5 hover:bg-cyber-cyan/10'
            }`}
          >
            {isRunning ? (
              <>
                <Square className="h-3.5 w-3.5" />
                <span>HALT Telemetry</span>
              </>
            ) : (
              <>
                <Play className="h-3.5 w-3.5" />
                <span>RESUME Telemetry</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Flashing Warning Banner */}
      {activeAlert && (
        <div className={`p-4 border rounded-xl flex items-center justify-between animate-pulse ${
          activeAlert.severity === 'Critical' 
            ? 'border-rose-500/40 bg-rose-950/20 text-rose-300' 
            : 'border-orange-500/30 bg-orange-950/25 text-orange-300'
        }`}>
          <div className="flex items-center gap-3">
            <ShieldAlert className="h-6 w-6 text-rose-500 animate-bounce" />
            <div className="font-mono text-xs">
              <span className="font-black uppercase border px-2 py-0.5 rounded text-[10px] mr-2 bg-black/40 tracking-wider">
                {activeAlert.severity} ALARM
              </span>
              <span>{activeAlert.message} ({activeAlert.time})</span>
            </div>
          </div>
          <button 
            onClick={() => setActiveAlert(null)}
            className="text-[10px] font-mono hover:text-slate-100 uppercase border border-slate-700 bg-slate-900/60 px-3 py-1 rounded transition-colors"
          >
            Acknowledge Alert
          </button>
        </div>
      )}

      {/* Main scrolling terminal log */}
      <div className="glass-panel border-cyber-border/30 overflow-hidden flex flex-col min-h-[450px]">
        
        {/* Terminal Header */}
        <div className="bg-[#030612]/75 border-b border-cyber-border/30 px-5 py-3.5 flex justify-between items-center font-mono text-[11px]">
          <div className="flex items-center gap-2 text-slate-400">
            <Wifi className={`h-4.5 w-4.5 ${isRunning ? 'text-cyber-cyan animate-pulse' : 'text-slate-600'}`} />
            <span className="uppercase tracking-widest">GATEWAY STAT: {isRunning ? 'CONNECTED' : 'DISCONNECTED'}</span>
          </div>
          <div className="text-slate-500 uppercase">
            Inspection Buffer: <span className="text-slate-300">{packets.length} logs</span>
          </div>
        </div>

        {/* Scrollable table body */}
        <div className="flex-1 overflow-x-auto">
          <table className="w-full text-left font-mono text-[11px] border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-[#090d1f]/40 uppercase tracking-widest text-slate-500 text-[10px]">
                <th className="py-3 px-5">TIMESTAMP</th>
                <th className="py-3 px-5">FLOW ID</th>
                <th className="py-3 px-5">SOURCE IP</th>
                <th className="py-3 px-5">DESTINATION IP</th>
                <th className="py-3 px-5">PROTO</th>
                <th className="py-3 px-5">SERVICE</th>
                <th className="py-3 px-5">BYTES</th>
                <th className="py-3 px-5">DURATION</th>
                <th className="py-3 px-5 text-center">THREAT STAT</th>
              </tr>
            </thead>
            <tbody>
              {packets.length > 0 ? (
                packets.map((pkt) => (
                  <tr 
                    key={pkt.id} 
                    className={`border-b border-slate-900/60 transition-colors ${
                      pkt.threatLevel !== 'normal' 
                        ? 'bg-rose-950/5 hover:bg-rose-950/10' 
                        : 'hover:bg-slate-800/10'
                    }`}
                  >
                    <td className="py-2.5 px-5 text-slate-400">{pkt.time}</td>
                    <td className="py-2.5 px-5 text-cyber-purple">{pkt.id}</td>
                    <td className="py-2.5 px-5 font-bold text-slate-300">{pkt.srcIp}</td>
                    <td className="py-2.5 px-5 text-slate-400">{pkt.dstIp}</td>
                    <td className="py-2.5 px-5 uppercase">{pkt.proto}</td>
                    <td className="py-2.5 px-5 text-slate-400">{pkt.service}</td>
                    <td className="py-2.5 px-5">{pkt.bytes} B</td>
                    <td className="py-2.5 px-5">{pkt.duration}s</td>
                    <td className="py-2.5 px-5 text-center">
                      <span className={`inline-block border px-2 py-0.5 rounded text-[9px] uppercase tracking-widest font-extrabold ${getThreatBadge(pkt.threatLevel)}`}>
                        {pkt.threatLevel}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="9" className="py-12 text-center text-slate-600 uppercase">
                    Awaiting initialization sequence...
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

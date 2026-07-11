import React, { useState, useEffect } from 'react';
import { Globe, ShieldAlert, BookOpen, AlertCircle, Compass, ShieldCheck, Zap } from 'lucide-react';

export default function ThreatIntelligence() {
  const [activeFeeds, setActiveFeeds] = useState([]);
  const [mapPings, setMapPings] = useState([]);

  useEffect(() => {
    // Initial feed seed
    setActiveFeeds([
      { id: 1, title: 'New LockBit 4.0 ransomware variant targeting active directory nodes', time: '12m ago', severity: 'Critical', vector: 'AD Exploit' },
      { id: 2, title: 'OpenSSL zero-day bypass vulnerability identified in key-parsing modules', time: '1h ago', severity: 'High', vector: 'CVE-2026-1192' },
      { id: 3, title: 'Massive port sweeping waves targeting port 8080 observed from Asian IP blocks', time: '3h ago', severity: 'Medium', vector: 'Port Scan' },
      { id: 4, title: 'DNS cache poisoning payloads actively circulating on corporate routers', time: '6h ago', severity: 'High', vector: 'DNS Spoof' }
    ]);

    // Live world map pings simulator
    const interval = setInterval(() => {
      const cities = [
        { name: 'Frankfurt', cx: 310, cy: 95 },
        { name: 'Seoul', cx: 480, cy: 110 },
        { name: 'Silicon Valley', cx: 120, cy: 120 },
        { name: 'Sydney', cx: 520, cy: 220 },
        { name: 'São Paulo', cx: 210, cy: 210 },
        { name: 'London', cx: 290, cy: 85 },
        { name: 'Tokyo', cx: 500, cy: 115 }
      ];
      
      const targets = [
        { name: 'New York SOC', cx: 175, cy: 105 },
        { name: 'Singapore SOC', cx: 450, cy: 175 },
        { name: 'Paris SOC', cx: 300, cy: 92 }
      ];

      const from = cities[Math.floor(Math.random() * cities.length)];
      const to = targets[Math.floor(Math.random() * targets.length)];
      
      const newPing = {
        id: Date.now(),
        from: from.name,
        to: to.name,
        fx: from.cx,
        fy: from.cy,
        tx: to.cx,
        ty: to.cy,
        color: Math.random() > 0.5 ? '#f43f5e' : '#f97316'
      };

      setMapPings(prev => [newPing, ...prev].slice(0, 5));
    }, 3500);

    return () => clearInterval(interval);
  }, []);

  const securityMitigations = [
    {
      title: "DoS / SYN Flood Block Checklist",
      action: "Enable SYN Cookies via Linux kernel parameters",
      code: "sysctl -w net.ipv4.tcp_syncookies=1"
    },
    {
      title: "DDoS Swarm Scrubbing Protocol",
      action: "Configure rate limiting rule boundaries within active Nginx/Proxy proxies",
      code: "limit_req_zone $binary_remote_addr zone=one:10m rate=30r/m;"
    },
    {
      title: "Brute Force Protection Lockouts",
      action: "Configure fail2ban config sweep thresholds to lock accounts temporary",
      code: "maxretry = 5 \nfindtime = 600 \nbantime = 3600"
    }
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Module Title */}
      <div className="border-b border-slate-800/80 pb-5">
        <h2 className="text-xl font-extrabold tracking-wider text-slate-100 flex items-center gap-2">
          <Globe className="h-5 w-5 text-cyber-cyan animate-spin" style={{ animationDuration: '20s' }} />
          THREAT INTELLIGENCE HUB
        </h2>
        <p className="text-[11px] text-slate-400 font-mono mt-1 uppercase">
          Tactical threat intelligence feeds and global vector assessments
        </p>
      </div>

      {/* Main Layout Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Col: SOC Global Attack SVG Ping Map */}
        <div className="lg:col-span-8 glass-panel p-6 border-cyber-border/30 flex flex-col items-center">
          <div className="w-full flex justify-between items-center mb-6">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-2">
              <Compass className="h-4.5 w-4.5 text-cyber-cyan" />
              Global Vector Intrusion Interceptor Radar
            </h3>
            <span className="flex items-center gap-1.5 text-[9px] font-mono text-emerald-400 border border-emerald-500/25 bg-emerald-500/5 px-2 py-0.5 rounded uppercase">
              <Zap className="h-3 w-3 animate-pulse" /> Live Tracking Active
            </span>
          </div>

          {/* SVG Map Container */}
          <div className="w-full bg-[#030612]/75 border border-cyber-border/20 rounded-xl relative p-4 overflow-hidden flex items-center justify-center min-h-[320px]">
            
            {/* Pulsing radar pings overlay */}
            <svg viewBox="0 0 600 300" className="w-full h-auto opacity-70">
              
              {/* World Map Silhouette coordinates */}
              <path d="M 80,100 Q 110,80 140,90 T 220,105 Q 260,95 290,80 T 350,110 T 400,100 Q 420,70 450,85 T 480,95 Q 520,100 550,110 T 570,140 Q 570,165 540,180 Q 500,210 520,240 Q 480,240 450,210 Q 430,225 390,210 T 360,240 Q 320,250 280,210 T 220,195 Q 180,240 140,210 T 90,180 Z" fill="none" stroke="#082f49" strokeWidth="1.5" strokeDasharray="3 3" />
              <path d="M 50,120 Q 70,135 90,145 Z" fill="none" stroke="#082f49" strokeWidth="1.5" />
              
              {/* Pulsing Target nodes */}
              {/* NY */}
              <circle cx="175" cy="105" r="4" fill="#00d2ff" className="animate-ping" style={{ animationDuration: '3s' }} />
              <circle cx="175" cy="105" r="2" fill="#00d2ff" />
              
              {/* Paris */}
              <circle cx="300" cy="92" r="4" fill="#00d2ff" className="animate-ping" style={{ animationDuration: '2.5s' }} />
              <circle cx="300" cy="92" r="2" fill="#00d2ff" />

              {/* Singapore */}
              <circle cx="450" cy="175" r="4" fill="#00d2ff" className="animate-ping" style={{ animationDuration: '3.5s' }} />
              <circle cx="450" cy="175" r="2" fill="#00d2ff" />

              {/* World cities markers */}
              <circle cx="310" cy="95" r="2.5" fill="#f43f5e" />
              <circle cx="480" cy="110" r="2.5" fill="#f43f5e" />
              <circle cx="120" cy="120" r="2.5" fill="#f43f5e" />
              <circle cx="520" cy="220" r="2.5" fill="#f43f5e" />

              {/* Draw animated vectors lines and coordinate points */}
              {mapPings.map(ping => (
                <g key={ping.id}>
                  {/* Arc line */}
                  <path 
                    d={`M ${ping.fx},${ping.fy} Q ${(ping.fx+ping.tx)/2},${Math.min(ping.fy, ping.ty)-40} ${ping.tx},${ping.ty}`} 
                    fill="none" 
                    stroke={ping.color} 
                    strokeWidth="1.5" 
                    strokeDasharray="4 4"
                    className="animate-pulse"
                  />
                  {/* Pulser */}
                  <circle cx={ping.fx} cy={ping.fy} r="6" fill={ping.color} className="animate-ping" style={{ animationDuration: '1s' }} />
                </g>
              ))}

            </svg>

            {/* Float ping details list */}
            {mapPings.length > 0 && (
              <div className="absolute bottom-4 left-4 right-4 bg-black/60 border border-cyber-border/40 backdrop-blur-md rounded px-4 py-2 font-mono text-[9px] uppercase tracking-wider flex justify-between items-center text-slate-400">
                <span className="flex items-center gap-1"><AlertCircle className="h-3 w-3 text-rose-400" /> VECT: {mapPings[0].from}</span>
                <span className="text-slate-500">&gt;&gt;</span>
                <span className="text-cyber-cyan">TARGET: {mapPings[0].to}</span>
              </div>
            )}
          </div>
        </div>

        {/* Right Col: Cyber Intel Feeds & Bulletins */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Feed bulletins */}
          <div className="glass-panel p-6 border-cyber-border/30 h-[380px] flex flex-col">
            <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase mb-4 flex items-center gap-2">
              <BookOpen className="h-4.5 w-4.5 text-cyber-cyan" />
              Threat Intel Bulletin
            </h3>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-1 font-mono text-[10px]">
              {activeFeeds.map(feed => (
                <div key={feed.id} className="p-3 border border-slate-800 bg-[#090d1f]/40 rounded-lg space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className={`px-1.5 py-0.5 rounded text-[8px] uppercase font-black border ${
                      feed.severity === 'Critical' 
                        ? 'border-rose-500/40 text-rose-400 bg-rose-500/5' 
                        : 'border-orange-500/35 text-orange-400 bg-orange-500/5'
                    }`}>
                      {feed.severity}
                    </span>
                    <span className="text-slate-500 text-[8px]">{feed.time}</span>
                  </div>
                  <h4 className="font-bold text-slate-200 leading-normal uppercase">{feed.title}</h4>
                  <p className="text-[8px] text-slate-500">Vector node: {feed.vector}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Dynamic Recommendation Engine section */}
      <div className="glass-panel p-6 border-cyber-border/30 space-y-4">
        <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase flex items-center gap-2">
          <ShieldCheck className="h-4.5 w-4.5 text-cyber-cyan" />
          AI Security Recommendation Mitigation Engine
        </h3>
        <p className="text-[11px] text-slate-400 font-mono uppercase">
          Dynamic mitigations compiled from detected enterprise traffic vulnerabilities
        </p>

        <div className="grid md:grid-cols-3 gap-6 font-mono text-[10px] uppercase">
          {securityMitigations.map((s, idx) => (
            <div key={idx} className="p-4 border border-slate-800 bg-[#090d1f]/40 rounded-xl space-y-3">
              <h4 className="font-extrabold text-slate-200 text-xs border-b border-slate-800 pb-2">{s.title}</h4>
              <p className="text-slate-400 leading-normal">{s.action}</p>
              <pre className="bg-black/40 border border-slate-800/80 rounded p-2.5 text-cyber-purple font-mono text-[9px] whitespace-pre-wrap lowercase">
                {s.code}
              </pre>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}

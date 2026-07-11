import React, { useState } from 'react';
import { Shield, Brain, Cpu, Activity, ArrowRight, CheckCircle2, Lock, Terminal } from 'lucide-react';
import { api } from '../api';

export default function LandingPage({ onLoginSuccess, setActiveTab }) {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'user' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      if (isLogin) {
        const data = await api.login(formData.email, formData.password);
        onLoginSuccess(data.token, data.user);
        setActiveTab('dashboard');
      } else {
        await api.register(formData.username, formData.email, formData.password, formData.role);
        // Automatically switch to login on success
        setIsLogin(true);
        setError('Registration successful! Please login with your credentials.');
      }
    } catch (err) {
      setError(err.message || 'An authentication error occurred.');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const features = [
    {
      icon: <Brain className="h-5 w-5 text-cyber-cyan" />,
      title: "Random Forest Intrusion Model",
      desc: "Instantly classifies network threats (DoS, DDoS, Port Scan, Brute Force, Probe) with detailed probability confidence metrics."
    },
    {
      icon: <Cpu className="h-5 w-5 text-cyber-purple" />,
      title: "Dynamic Risk Scoring Matrix",
      desc: "Fuses duration, payload size, and connection counts to rank incidents from Low to Critical risk with adaptive recommendations."
    },
    {
      icon: <Activity className="h-5 w-5 text-emerald-400" />,
      title: "Real-Time SOC Packet Stream",
      desc: "Simulates continuous network flows, triggering glowing interface popup alarms the moment a signature triggers ML classifiers."
    },
    {
      icon: <Terminal className="h-5 w-5 text-cyber-orange" />,
      title: "Interactive Analyst Analytics",
      desc: "Parses, reviews, and audits logs locally. Generates custom parsed PDF incident reports and CSV log exports instantly."
    }
  ];

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-grid-mesh">
      
      {/* Background radial overlay */}
      <div className="absolute inset-0 bg-cyber-bg/40 backdrop-blur-[1px] pointer-events-none"></div>

      <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
        <div className="grid lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero Left Content */}
          <div className="lg:col-span-7 space-y-6 text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 border border-cyber-cyan/30 bg-cyber-cyan/5 rounded-full text-xs font-mono text-cyber-cyan glow-text-cyan">
              <Shield className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '6s' }} />
              NEXT-GENERATION AI SECURITY OPERATIONS
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-slate-50 leading-tight">
              Enterprise AI Threat <br />
              <span className="bg-gradient-to-r from-cyber-cyan via-cyber-blue to-cyber-purple bg-clip-text text-transparent glow-text-cyan">
                Intrusion Detection
              </span>
            </h1>
            
            <p className="text-base sm:text-lg text-slate-400 leading-relaxed max-w-xl">
              CyberShield AI combines high-performance machine learning models, reactive risk telemetry gauges, and flowing live socket streams into a single responsive SOC Command Dashboard.
            </p>

            {/* Quick Cyber Statistics tickers */}
            <div className="grid grid-cols-3 gap-4 border-t border-slate-800 pt-6">
              <div className="font-mono">
                <div className="text-2xl font-bold text-cyber-cyan glow-text-cyan">&lt; 39s</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Attack Frequency</div>
              </div>
              <div className="font-mono">
                <div className="text-2xl font-bold text-cyber-purple glow-text-purple">99.4%</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">ML Model Accuracy</div>
              </div>
              <div className="font-mono">
                <div className="text-2xl font-bold text-emerald-400 glow-text-green">0ms</div>
                <div className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">Threat Reaction</div>
              </div>
            </div>

            {/* Key feature grids */}
            <div className="grid sm:grid-cols-2 gap-6 pt-6">
              {features.map((f, idx) => (
                <div key={idx} className="flex gap-3 bg-[#0a0f26]/30 border border-cyber-border rounded-lg p-4 backdrop-blur-sm transition-all hover:border-cyber-borderHover">
                  <div className="flex-shrink-0 mt-0.5">{f.icon}</div>
                  <div>
                    <h3 className="text-xs font-bold font-mono text-slate-200 uppercase tracking-wider">{f.title}</h3>
                    <p className="text-[11px] text-slate-400 mt-1 leading-normal">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Hero Right: Analyst Login/Register Portal */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-md glass-panel p-6 border-cyber-border/40 relative">
              
              {/* Scanline decoration */}
              <div className="absolute left-0 right-0 top-0 h-[1.5px] bg-cyber-cyan shadow-glow-cyan scan-line pointer-events-none rounded-t-xl" />

              <div className="flex items-center gap-2 mb-6 font-mono text-xs text-slate-400 uppercase">
                <Lock className="h-3.5 w-3.5 text-cyber-cyan" />
                <span>ANALYST PORTAL GATEWAY</span>
              </div>

              <h2 className="text-xl font-bold text-slate-100 tracking-wider mb-2">
                {isLogin ? "PORTAL SIGN IN" : "REGISTER PROFILE"}
              </h2>
              <p className="text-[11px] text-slate-500 mb-6">
                {isLogin ? "Authenticate with security tokens to enter active SOC dashboard." : "Create analyst node account with designated access roles."}
              </p>

              {error && (
                <div className={`p-3 rounded text-[11px] font-mono border ${error.includes('successful') ? 'bg-emerald-500/10 border-emerald-500/35 text-emerald-400' : 'bg-rose-500/10 border-rose-500/35 text-rose-400'} mb-6`}>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4 font-mono text-xs">
                {!isLogin && (
                  <div>
                    <label className="block text-[10px] uppercase text-slate-400 tracking-widest mb-1.5">User Username</label>
                    <input 
                      type="text" 
                      name="username" 
                      required
                      value={formData.username}
                      onChange={handleInputChange}
                      className="w-full bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyber-cyan focus:shadow-glow-cyan" 
                      placeholder="e.g. root_analyst"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[10px] uppercase text-slate-400 tracking-widest mb-1.5">Email Address</label>
                  <input 
                    type="email" 
                    name="email" 
                    required
                    value={formData.email}
                    onChange={handleInputChange}
                    className="w-full bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyber-cyan focus:shadow-glow-cyan" 
                    placeholder="e.g. analyst@cybershield.ai"
                  />
                </div>

                <div>
                  <label className="block text-[10px] uppercase text-slate-400 tracking-widest mb-1.5">Security Credentials (Password)</label>
                  <input 
                    type="password" 
                    name="password" 
                    required
                    value={formData.password}
                    onChange={handleInputChange}
                    className="w-full bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-100 placeholder-slate-600 focus:outline-none focus:border-cyber-cyan focus:shadow-glow-cyan" 
                    placeholder="••••••••••••••"
                  />
                </div>

                {!isLogin && (
                  <div>
                    <label className="block text-[10px] uppercase text-slate-400 tracking-widest mb-1.5">SOC Role Node</label>
                    <select
                      name="role"
                      value={formData.role}
                      onChange={handleInputChange}
                      className="w-full bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-300 focus:outline-none focus:border-cyber-cyan"
                    >
                      <option value="user">Analyst Tier 1</option>
                      <option value="admin">SOC Admin Director</option>
                    </select>
                  </div>
                )}

                <button 
                  type="submit" 
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-cyber-cyan to-cyber-blue py-3 rounded text-slate-900 font-bold uppercase tracking-widest hover:opacity-90 active:scale-[0.99] transition-all flex items-center justify-center gap-2 mt-6 shadow-glow-cyan/25 shadow-md"
                >
                  {loading ? (
                    <span className="h-4 w-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></span>
                  ) : (
                    <>
                      <span>{isLogin ? "ACCESS COMMAND MODULE" : "REGISTER PORTAL NODE"}</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>

              <div className="mt-6 border-t border-slate-800 pt-4 text-center font-mono text-[10px] text-slate-500">
                {isLogin ? (
                  <p>
                    New node deployment?{" "}
                    <button onClick={() => { setIsLogin(false); setError(''); }} className="text-cyber-cyan hover:underline">
                      Create analyst ID profile
                    </button>
                  </p>
                ) : (
                  <p>
                    Profile already registered?{" "}
                    <button onClick={() => { setIsLogin(true); setError(''); }} className="text-cyber-cyan hover:underline">
                      Sign in with active keys
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

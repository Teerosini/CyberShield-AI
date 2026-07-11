import React, { useState } from 'react';
import { api } from '../api';
import { User, Lock, Key, ShieldCheck, CheckCircle2, ShieldAlert } from 'lucide-react';

export default function Profile({ user, addToast }) {
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handlePasswordUpdate = async (e) => {
    e.preventDefault();
    setError('');
    
    if (newPassword !== confirmPassword) {
      setError('Confirmation password mismatch.');
      return;
    }
    
    if (newPassword.length < 6) {
      setError('Password must contain at least 6 characters.');
      return;
    }
    
    setLoading(true);
    try {
      await api.updatePassword(oldPassword, newPassword);
      addToast('Analyst credentials successfully updated!', 'success');
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err) {
      setError(err.message || 'Error updating password credentials.');
      addToast('Profile update failed.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Module Title */}
      <div className="border-b border-slate-800/80 pb-5">
        <h2 className="text-xl font-extrabold tracking-wider text-slate-100 flex items-center gap-2">
          <User className="h-5 w-5 text-cyber-cyan" />
          ANALYST NODE PROFILE SETTINGS
        </h2>
        <p className="text-[11px] text-slate-400 font-mono mt-1 uppercase">
          Review credentials, access tokens, and update security parameters
        </p>
      </div>

      {/* Main Grid split */}
      <div className="grid md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Profile Card */}
        <div className="md:col-span-5 glass-panel p-6 border-cyber-border/30 text-center space-y-4">
          
          <div className="mx-auto h-20 w-20 rounded-full border-2 border-cyber-cyan bg-[#090d1f] flex items-center justify-center text-cyber-cyan text-2xl font-extrabold shadow-glow-cyan">
            {user.username.substring(0, 2).toUpperCase()}
          </div>
          
          <div className="font-mono">
            <h3 className="text-sm font-bold text-slate-200 uppercase tracking-wider">{user.username}</h3>
            <span className="inline-block border border-cyber-purple/35 bg-cyber-purple/5 text-cyber-purple text-[9px] uppercase font-black px-2 py-0.5 rounded tracking-widest mt-2">
              {user.role}
            </span>
          </div>

          <div className="border-t border-slate-800/80 pt-4 text-left font-mono text-[10px] space-y-2 uppercase text-slate-400">
            <div className="flex justify-between">
              <span>Node ID:</span>
              <span className="text-slate-200">CYBER-{((user.id || user._id || '').toString()).substring(0, 7).toUpperCase()}</span>
            </div>
            <div className="flex justify-between">
              <span>Email:</span>
              <span className="text-slate-200 truncate max-w-[130px]" title={user.email}>{user.email}</span>
            </div>
            <div className="flex justify-between">
              <span>Access Clearance:</span>
              <span className="text-cyber-cyan">TIER 1 SOC</span>
            </div>
          </div>

        </div>

        {/* Right Side: Security credential update */}
        <div className="md:col-span-7 glass-panel p-6 border-cyber-border/30 relative">
          
          <div className="flex items-center gap-2 mb-6 font-mono text-xs text-slate-400 uppercase">
            <Lock className="h-4 w-4 text-cyber-cyan animate-pulse" />
            <span>Update Secret Security Credentials</span>
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/35 rounded text-rose-400 font-mono text-[10px] flex items-center gap-2 mb-4">
              <ShieldAlert className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handlePasswordUpdate} className="space-y-4 font-mono text-xs uppercase tracking-wider">
            <div>
              <label className="block text-[9px] text-slate-400 mb-1.5">Current Analyst Password</label>
              <input 
                type="password" 
                required
                value={oldPassword}
                onChange={(e) => setOldPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-100 placeholder-slate-700 focus:outline-none focus:border-cyber-cyan"
              />
            </div>

            <div>
              <label className="block text-[9px] text-slate-400 mb-1.5">New Security Key (Password)</label>
              <input 
                type="password" 
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-100 placeholder-slate-700 focus:outline-none focus:border-cyber-cyan"
              />
            </div>

            <div>
              <label className="block text-[9px] text-slate-400 mb-1.5">Confirm Security Key</label>
              <input 
                type="password" 
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••••••"
                className="w-full bg-[#030612]/80 border border-cyber-border rounded px-3 py-2 text-slate-100 placeholder-slate-700 focus:outline-none focus:border-cyber-cyan"
              />
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-gradient-to-r from-cyber-cyan to-cyber-blue py-3 rounded text-slate-900 font-bold uppercase tracking-widest hover:opacity-90 transition-all flex items-center justify-center gap-2 mt-6 shadow-glow-cyan/20 font-mono text-xs"
            >
              {loading ? (
                <span className="h-4 w-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></span>
              ) : (
                <>
                  <Key className="h-4 w-4" />
                  <span>OVERWRITE SECURITY KEYS</span>
                </>
              )}
            </button>
          </form>

        </div>

      </div>

    </div>
  );
}

import React, { useState } from 'react';
import { Upload, FileText, CheckCircle, AlertTriangle, ShieldCheck, Database, Brain, Sparkles } from 'lucide-react';
import { api } from '../api';

export default function TrafficAnalyzer({ addToast }) {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [results, setResults] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [error, setError] = useState('');

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (selectedFile) => {
    setError('');
    setResults(null);
    if (!selectedFile) return;
    
    if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
      setError('Invalid file format. Please upload a structured network telemetry CSV file.');
      return;
    }
    
    setFile(selectedFile);
  };

  const handleUpload = async () => {
    if (!file) return;
    setUploading(true);
    setError('');
    
    try {
      addToast('Uploading packet dataset for ML evaluations...', 'info');
      const data = await api.uploadCSV(file);
      setResults(data);
      addToast('Threat analysis batch evaluation completed!', 'success');
    } catch (err) {
      console.error(err);
      setError(err.message || 'Error processing network traffic dataset.');
      addToast('Batch analysis failed.', 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8 space-y-8 animate-fadeIn">
      
      {/* Module Title */}
      <div className="border-b border-slate-800/80 pb-5">
        <h2 className="text-xl font-extrabold tracking-wider text-slate-100 flex items-center gap-2">
          <Database className="h-5 w-5 text-cyber-cyan" />
          NETWORK CSV TRAFFIC ANALYZER
        </h2>
        <p className="text-[11px] text-slate-400 font-mono mt-1 uppercase">
          Inject packet trace logs to evaluate vectors against AI Classifier Engines
        </p>
      </div>

      {/* Main Grid: Upload & Preview Area */}
      <div className="grid md:grid-cols-12 gap-8 items-start">
        
        {/* Left Side: Upload Box */}
        <div className="md:col-span-6 space-y-6">
          <div 
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`glass-panel p-8 border-2 border-dashed flex flex-col items-center justify-center text-center cursor-pointer transition-all min-h-[250px] relative ${
              dragOver 
                ? 'border-cyber-cyan bg-cyber-cyan/5 shadow-glow-cyan/15' 
                : 'border-cyber-border/40 hover:border-cyber-cyan/40'
            }`}
          >
            {/* Hidden Input */}
            <input 
              type="file" 
              id="file-input" 
              accept=".csv"
              onChange={handleFileChange}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            
            <div className="p-4 rounded-full border border-cyber-border/40 bg-[#090d1f]/50 mb-4 shadow-glass">
              <Upload className="h-6 w-6 text-cyber-cyan animate-pulse" />
            </div>
            
            <h3 className="text-sm font-bold font-mono text-slate-200 uppercase tracking-wider">
              {file ? file.name : "Drag & Drop Network CSV"}
            </h3>
            
            <p className="text-[10px] text-slate-500 font-mono mt-2 leading-relaxed uppercase tracking-wider">
              {file ? `${(file.size / 1024).toFixed(1)} KB` : "Supports NSL-KDD structured standard flow logs"}
            </p>
            
            {file && (
              <div className="mt-4 flex gap-1.5 items-center text-[10px] font-mono text-cyber-cyan bg-cyber-cyan/10 border border-cyber-cyan/20 px-3 py-1 rounded">
                <FileText className="h-3.5 w-3.5" />
                <span>LOADED READY</span>
              </div>
            )}
          </div>

          {error && (
            <div className="p-3 bg-rose-500/10 border border-rose-500/35 rounded text-rose-400 font-mono text-[10px] flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Trigger button */}
          {file && !results && (
            <button 
              onClick={handleUpload}
              disabled={uploading}
              className="w-full bg-gradient-to-r from-cyber-cyan to-cyber-blue py-3 rounded text-slate-950 font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-2 hover:opacity-90 shadow-glow-cyan/20 shadow-md font-mono text-xs"
            >
              {uploading ? (
                <>
                  <span className="h-4 w-4 rounded-full border-2 border-slate-950 border-t-transparent animate-spin"></span>
                  <span>PARSING TELEMETRY MATRIX...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>EXECUTE MACHINE INFERENCE</span>
                </>
              )}
            </button>
          )}

          {/* Help box for the user */}
          <div className="p-4 border border-slate-800/80 bg-[#060814]/40 rounded-lg space-y-2">
            <h4 className="text-[10px] font-mono font-bold text-cyber-cyan uppercase tracking-widest">
              Analyst Instructions:
            </h4>
            <p className="text-[10px] text-slate-400 font-mono leading-relaxed uppercase">
              1. Download the generated baseline file <a href="/sample_network_traffic.csv" className="text-cyber-purple underline" download>sample_network_traffic.csv</a> from the NIDS project root folder.<br />
              2. Drop the CSV file into the workspace above.<br />
              3. Trigger ML inference to classify malicious streams.
            </p>
          </div>
        </div>

        {/* Right Side: Telemetry Results */}
        <div className="md:col-span-6">
          {results ? (
            <div className="glass-panel p-6 border-cyber-border/30 space-y-6 animate-fadeIn relative">
              <div className="absolute right-6 top-6 flex items-center gap-1 text-[9px] font-mono text-cyber-cyan border border-cyber-cyan/30 px-2 py-0.5 rounded bg-cyber-cyan/5">
                <Brain className="h-3 w-3 animate-pulse" />
                <span>ML REPORTED</span>
              </div>

              <h3 className="text-xs font-bold font-mono tracking-widest text-slate-300 uppercase">
                Threat Classification Matrix
              </h3>
              
              {/* Summary Stats Grid */}
              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 border border-slate-800 bg-[#090d1f]/40 rounded-lg">
                  <div className="text-[9px] uppercase tracking-widest text-slate-500 font-mono">Packets Parsed</div>
                  <div className="text-2xl font-bold font-mono text-slate-100 mt-1">{results.totalRows}</div>
                </div>
                <div className="p-4 border border-rose-500/25 bg-rose-950/10 rounded-lg">
                  <div className="text-[9px] uppercase tracking-widest text-rose-500/70 font-mono">Threats Blocked</div>
                  <div className="text-2xl font-bold font-mono text-rose-400 mt-1">{results.threatCount}</div>
                </div>
              </div>

              {/* Progress split indicators */}
              <div className="space-y-3 font-mono text-[10px]">
                <div className="flex justify-between uppercase">
                  <span className="text-slate-400">Normal Baselines</span>
                  <span className="text-emerald-400">{results.normalCount} / {results.totalRows} ({Math.round(results.normalCount/results.totalRows*100)}%)</span>
                </div>
                <div className="w-full bg-[#050713] rounded-full h-2 border border-slate-800">
                  <div 
                    className="bg-emerald-500 h-1.5 rounded-full" 
                    style={{ width: `${(results.normalCount / results.totalRows) * 100}%` }}
                  />
                </div>

                <div className="flex justify-between uppercase pt-2">
                  <span className="text-slate-400">Malicious Blocks</span>
                  <span className="text-rose-400">{results.threatCount} / {results.totalRows} ({Math.round(results.threatCount/results.totalRows*100)}%)</span>
                </div>
                <div className="w-full bg-[#050713] rounded-full h-2 border border-slate-800">
                  <div 
                    className="bg-rose-500 h-1.5 rounded-full shadow-glow-red" 
                    style={{ width: `${(results.threatCount / results.totalRows) * 100}%` }}
                  />
                </div>
              </div>

              {/* Sample list preview */}
              <div className="border-t border-slate-800/80 pt-4 space-y-3">
                <h4 className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest">
                  Analyst Live Threat Sample Log
                </h4>
                <div className="max-h-[160px] overflow-y-auto space-y-2 pr-1 font-mono text-[9px] uppercase">
                  {results.sampleResults && results.sampleResults.map((t, idx) => (
                    <div 
                      key={idx} 
                      className={`p-2 border.5 rounded flex items-center justify-between ${
                        t.attackType === 'normal' 
                          ? 'border-emerald-500/20 bg-emerald-950/5 text-emerald-400' 
                          : 'border-rose-500/25 bg-rose-950/5 text-rose-400'
                      }`}
                    >
                      <div className="flex gap-4">
                        <span>{t.sourceIp}</span>
                        <span className="text-slate-500">&gt;&gt;</span>
                        <span>{t.attackType}</span>
                      </div>
                      <span className="font-extrabold text-[8px] border px-1 rounded bg-black/30">
                        {t.confidence}% CONF
                      </span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          ) : (
            <div className="border border-slate-800/80 bg-[#060814]/30 rounded-xl p-8 h-full min-h-[300px] flex flex-col items-center justify-center text-center text-slate-500">
              <ShieldCheck className="h-10 w-10 text-slate-800 mb-2" />
              <p className="text-[10px] uppercase font-mono tracking-widest">
                Standby: Awaiting telemetric file uploads.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}

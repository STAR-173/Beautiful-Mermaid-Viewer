/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Code2, 
  Eye, 
  Download, 
  Copy, 
  Check, 
  Maximize2, 
  Minimize2,
  Layout,
  Settings2,
  Info,
  Github,
  RotateCcw,
  ChevronRight,
  ChevronDown
} from 'lucide-react';
import Mermaid, { type MermaidConfig } from './components/Mermaid';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const DEFAULT_CHART = `graph TD
    A[Input] & B[Config] --> C[Processor]
    C --> D[Output] & E[Log]`;

const INITIAL_CONFIG: MermaidConfig = {
  theme: 'base',
  curve: 'linear',
  primaryColor: '#ffffff',
  primaryBorderColor: '#d1d5db',
  primaryTextColor: '#1f2937',
  lineColor: '#9ca3af',
  fontFamily: 'Inter, system-ui, sans-serif',
  fontSize: '14px',
};

export default function App() {
  const [code, setCode] = useState(DEFAULT_CHART);
  const [config, setConfig] = useState<MermaidConfig>(INITIAL_CONFIG);
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'editor' | 'preview'>('editor');
  const [showSettings, setShowSettings] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownload = () => {
    const svg = document.querySelector('.mermaid-container svg');
    if (svg) {
      const svgData = new XMLSerializer().serializeToString(svg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      const svgUrl = URL.createObjectURL(svgBlob);
      const downloadLink = document.createElement('a');
      downloadLink.href = svgUrl;
      downloadLink.download = 'diagram.svg';
      document.body.appendChild(downloadLink);
      downloadLink.click();
      document.body.removeChild(downloadLink);
    }
  };

  const resetConfig = () => setConfig(INITIAL_CONFIG);

  const updateConfig = (key: keyof MermaidConfig, value: string) => {
    setConfig(prev => ({ ...prev, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900 overflow-hidden flex flex-col">
      {/* Header */}
      <header className="h-16 border-b border-slate-200 bg-white/80 backdrop-blur-md sticky top-0 z-50 px-4 md:px-8 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-200">
            <Layout className="text-white w-6 h-6" />
          </div>
          <div>
            <h1 className="font-bold text-lg tracking-tight">Beautiful Mermaid</h1>
            <p className="text-xs text-slate-500 font-medium">Real-time Diagram Editor</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button 
            onClick={() => setShowSettings(true)}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 flex items-center gap-2 text-sm font-medium"
            title="Open Settings"
          >
            <Settings2 className="w-5 h-5" />
            <span className="hidden sm:inline">Settings</span>
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1" />
          <button 
            onClick={handleCopy}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 relative group"
            title="Copy Code"
          >
            {copied ? <Check className="w-5 h-5 text-green-600" /> : <Copy className="w-5 h-5" />}
            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              {copied ? 'Copied!' : 'Copy Code'}
            </span>
          </button>
          <button 
            onClick={handleDownload}
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600 relative group"
            title="Download SVG"
          >
            <Download className="w-5 h-5" />
            <span className="absolute -bottom-10 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
              Download SVG
            </span>
          </button>
          <div className="w-px h-6 bg-slate-200 mx-1" />
          <a 
            href="https://github.com/lukilabs/beautiful-mermaid" 
            target="_blank" 
            rel="noopener noreferrer"
            className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-600"
          >
            <Github className="w-5 h-5" />
          </a>
        </div>
      </header>

      <main className={cn(
        "p-4 md:p-6 flex-1 flex flex-col gap-4 min-h-0",
        isFullScreen ? "fixed inset-0 z-[60] bg-slate-50 p-0" : ""
      )}>
        {/* Mobile Tabs */}
        <div className="flex md:hidden bg-white p-1 rounded-xl border border-slate-200 mb-2 flex-shrink-0">
          {(['editor', 'preview'] as const).map((tab) => (
            <button 
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={cn(
                "flex-1 py-2 rounded-lg text-sm font-medium transition-all flex items-center justify-center gap-2 capitalize",
                activeTab === tab ? "bg-indigo-600 text-white shadow-md" : "text-slate-600"
              )}
            >
              {tab === 'editor' && <Code2 className="w-4 h-4" />}
              {tab === 'preview' && <Eye className="w-4 h-4" />}
              {tab}
            </button>
          ))}
        </div>

        <div className={cn(
          "flex flex-col md:flex-row gap-6 flex-1 min-h-0",
          isFullScreen ? "h-full" : ""
        )}>
          {/* Editor Section */}
          <section className={cn(
            "flex flex-col gap-3 min-h-0 flex-1",
            activeTab !== 'editor' ? "hidden md:flex" : "flex"
          )}>
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-slate-600">
                <Code2 className="w-4 h-4" />
                <span className="text-sm font-semibold uppercase tracking-wider">Editor</span>
              </div>
            </div>
            <div className="flex-1 relative group rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm focus-within:ring-2 focus-within:ring-indigo-500/20 transition-all">
              <textarea
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full h-full p-6 font-mono text-sm resize-none outline-none bg-transparent text-slate-800 leading-relaxed"
                placeholder="Paste your mermaid code here..."
                spellCheck={false}
              />
            </div>
          </section>

          {/* Preview Section */}
          <section className={cn(
            "flex flex-col gap-3 min-h-0 relative flex-[1.5]",
            activeTab === 'editor' ? "hidden md:flex" : "flex"
          )}>
            <div className="flex items-center justify-between px-1">
              <div className="flex items-center gap-2 text-slate-600">
                <Eye className="w-4 h-4" />
                <span className="text-sm font-semibold uppercase tracking-wider">Preview</span>
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setIsFullScreen(!isFullScreen)}
                  className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors text-slate-500"
                >
                  {isFullScreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </button>
              </div>
            </div>
            <div className="flex-1 rounded-2xl overflow-hidden border border-slate-200 bg-white shadow-sm relative flex flex-col md:flex-row">
              <div className="absolute inset-0 bg-[radial-gradient(#e2e8f0_1px,transparent_1px)] [background-size:20px_20px] opacity-50 pointer-events-none" />
              
              <div className="flex-1 relative w-full h-full flex items-center justify-center p-4 min-h-0">
                <Mermaid chart={code} config={config} />
              </div>
            </div>
          </section>
        </div>

        {/* Footer Info */}
        <footer className="mt-auto pt-4 flex flex-wrap items-center justify-between gap-4 text-slate-400 text-xs border-t border-slate-200 flex-shrink-0">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1.5">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>Live Rendering Active</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5" />
              <span>Supports Flowcharts, Sequence, Gantt & more</span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <span className="font-medium text-slate-500">v1.2.0</span>
          </div>
        </footer>
      </main>

      {/* Settings Overlay Drawer */}
      <AnimatePresence>
        {showSettings && (
          <>
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowSettings(false)}
              className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
            />
            <motion.aside 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 200 }}
              className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[101] flex flex-col"
            >
              <div className="p-6 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-indigo-50 rounded-lg flex items-center justify-center">
                    <Settings2 className="w-5 h-5 text-indigo-600" />
                  </div>
                  <h3 className="font-bold text-slate-900">Settings</h3>
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={resetConfig}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500 group"
                    title="Reset to Defaults"
                  >
                    <RotateCcw className="w-4 h-4 group-active:rotate-180 transition-transform" />
                  </button>
                  <button 
                    onClick={() => setShowSettings(false)}
                    className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-500"
                  >
                    <ChevronRight className="w-6 h-6" />
                  </button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6">
                <SettingsContent config={config} updateConfig={updateConfig} resetConfig={resetConfig} />
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}

function SettingsContent({ 
  config, 
  updateConfig, 
  resetConfig 
}: { 
  config: MermaidConfig, 
  updateConfig: (k: keyof MermaidConfig, v: any) => void,
  resetConfig: () => void
}) {
  return (
    <div className="space-y-8 pb-10">

      {/* Enums: Toggle Groups */}
      <div className="space-y-6">
        <section className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Line Curve</label>
          <div className="flex flex-wrap gap-1 bg-slate-200/50 p-1 rounded-xl">
            {(['linear', 'basis', 'step'] as const).map((curve) => (
              <button
                key={curve}
                onClick={() => updateConfig('curve', curve)}
                className={cn(
                  "flex-1 py-1.5 px-3 rounded-lg text-[11px] font-semibold transition-all capitalize",
                  config.curve === curve ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                {curve}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 italic">Controls line interpolation style.</p>
        </section>

        <section className="space-y-3">
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Base Theme</label>
          <div className="grid grid-cols-2 gap-1 bg-slate-200/50 p-1 rounded-xl">
            {(['base', 'neutral', 'dark', 'forest'] as const).map((theme) => (
              <button
                key={theme}
                onClick={() => updateConfig('theme', theme)}
                className={cn(
                  "py-1.5 px-3 rounded-lg text-[11px] font-semibold transition-all capitalize",
                  config.theme === theme ? "bg-white text-indigo-600 shadow-sm" : "text-slate-500 hover:text-slate-700"
                )}
              >
                {theme}
              </button>
            ))}
          </div>
          <p className="text-[10px] text-slate-400 italic">The core visual template.</p>
        </section>
      </div>

      {/* Free Will: Text Inputs */}
      <div className="space-y-6 pt-6 border-t border-slate-200">
        <section className="space-y-4">
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Colors</label>
          
          <ColorInput 
            label="Primary" 
            value={config.primaryColor} 
            onChange={(v) => updateConfig('primaryColor', v)} 
            desc="Node background color."
          />
          <ColorInput 
            label="Border" 
            value={config.primaryBorderColor} 
            onChange={(v) => updateConfig('primaryBorderColor', v)} 
            desc="Outline color for nodes."
          />
          <ColorInput 
            label="Text" 
            value={config.primaryTextColor} 
            onChange={(v) => updateConfig('primaryTextColor', v)} 
            desc="Color of labels inside nodes."
          />
          <ColorInput 
            label="Line" 
            value={config.lineColor} 
            onChange={(v) => updateConfig('lineColor', v)} 
            desc="Color of connecting arrows."
          />
        </section>

        <section className="space-y-4 pt-4 border-t border-slate-200">
          <label className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Typography</label>
          
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-600">Font Family</span>
              <input 
                type="text" 
                value={config.fontFamily}
                onChange={(e) => updateConfig('fontFamily', e.target.value)}
                className="text-[11px] bg-white border border-slate-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500 w-32"
              />
            </div>
            <p className="text-[10px] text-slate-400 italic">Font stack (e.g. Inter, sans-serif)</p>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-600">Font Size</span>
              <input 
                type="text" 
                value={config.fontSize}
                onChange={(e) => updateConfig('fontSize', e.target.value)}
                className="text-[11px] bg-white border border-slate-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500 w-32"
              />
            </div>
            <p className="text-[10px] text-slate-400 italic">CSS size (e.g. 14px)</p>
          </div>
        </section>
      </div>
    </div>
  );
}

function ColorInput({ label, value, onChange, desc }: { label: string, value: string, onChange: (v: string) => void, desc: string }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-[11px] font-medium text-slate-600">{label}</span>
        <div className="flex items-center gap-2">
          <div 
            className="w-4 h-4 rounded-full border border-slate-200 shadow-sm" 
            style={{ backgroundColor: value }}
          />
          <input 
            type="text" 
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="text-[11px] font-mono bg-white border border-slate-200 rounded px-2 py-1 outline-none focus:ring-1 focus:ring-indigo-500 w-24 uppercase"
          />
        </div>
      </div>
      <p className="text-[10px] text-slate-400 italic">{desc}</p>
    </div>
  );
}

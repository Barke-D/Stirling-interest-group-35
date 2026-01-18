
import React, { useState, Suspense, useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { Loader } from '@react-three/drei';
import StirlingEngine from './components/StirlingEngine';
import EngineControls from './components/EngineControls';
import AIAssistant from './components/AIAssistant';
import PVDiagram from './components/PVDiagram';
import EfficiencyGraph from './components/EfficiencyGraph';
import WorkGraph from './components/WorkGraph';
import { EngineState } from './types';
import { HelpCircle, Activity, Cog, BarChart3, X, Cpu, Sun, Moon, Zap, TrendingUp } from 'lucide-react';

const App: React.FC = () => {
  const [state, setState] = useState<EngineState>({
    speed: 1.5,
    isRunning: true,
    temperatureDelta: 600,
    showHeatMap: true,
    viewMode: 'perspective',
    hoveredPart: null,
    showPVGraph: false,
    showEfficiencyGraph: false,
    showWorkGraph: false,
    pressureMax: 0,
    efficiency: 0,
    workDone: 0,
    theme: 'dark'
  });

  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });
  const [showHelper, setShowHelper] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const toggleTheme = () => {
    setState(prev => ({ ...prev, theme: prev.theme === 'dark' ? 'light' : 'dark' }));
  };

  const isDark = state.theme === 'dark';

  return (
    <div className={`w-full h-screen relative transition-colors duration-500 font-sans overflow-hidden ${isDark ? 'bg-[#0a0c10] text-slate-200' : 'bg-slate-50 text-slate-800'}`}>
      {/* Tooltip */}
      {state.hoveredPart && !state.showPVGraph && !state.showEfficiencyGraph && !state.showWorkGraph && (
        <div 
          className="fixed pointer-events-none z-[100] transition-opacity duration-200"
          style={{ 
            left: mousePos.x + 24, 
            top: mousePos.y - 12,
            opacity: state.hoveredPart ? 1 : 0
          }}
        >
          <div className={`${isDark ? 'bg-slate-900/95 border-white/10 text-white' : 'bg-white/95 border-slate-200 text-slate-900'} backdrop-blur-xl px-5 py-2.5 rounded-full shadow-2xl border flex items-center gap-3`}>
            <div className="w-2 h-2 rounded-full bg-orange-500 animate-ping" />
            <span className="text-[10px] font-black uppercase tracking-[0.25em] whitespace-nowrap">
              {state.hoveredPart}
            </span>
          </div>
        </div>
      )}

      {/* Header HUD */}
      <header className="absolute top-0 left-0 right-0 p-10 flex justify-between items-start z-30 pointer-events-none">
        <div className="pointer-events-auto">
          <div className="flex items-center gap-5">
            <div className="bg-orange-500 w-14 h-14 rounded-2xl flex items-center justify-center shadow-2xl shadow-orange-500/20">
              <Cog className="text-white" size={32} />
            </div>
            <div>
              <h1 className={`text-4xl font-black tracking-tighter uppercase leading-none ${isDark ? 'text-white' : 'text-slate-900'}`}>
                STIRLING <span className="text-orange-500">PRO</span>
              </h1>
              <p className="text-[10px] font-black text-slate-500 tracking-[0.4em] uppercase mt-2">Beta-Phase Thermodynamics</p>
            </div>
          </div>
          
          <div className="mt-10 flex flex-col gap-3">
            <div className={`flex items-center gap-4 backdrop-blur-xl border p-4 px-6 rounded-2xl shadow-2xl transition-colors ${isDark ? 'bg-white/5 border-white/10' : 'bg-white border-slate-200'}`}>
              <div className={`w-3 h-3 rounded-full ${state.isRunning ? 'bg-orange-500 animate-pulse' : 'bg-slate-700'}`} />
              <div className="flex flex-col">
                <span className="text-[8px] font-black text-slate-500 uppercase tracking-widest mb-0.5">Engine Status</span>
                <span className={`text-xs font-black tracking-wider uppercase ${isDark ? 'text-white' : 'text-slate-900'}`}>
                  {state.isRunning ? 'Active - Nominal' : 'Standby'}
                </span>
              </div>
            </div>
          </div>
        </div>

        <nav className="flex gap-4 pointer-events-auto">
          <button 
            onClick={toggleTheme}
            className={`p-4 rounded-2xl transition-all border ${isDark ? 'bg-slate-900 text-slate-400 border-white/10 hover:bg-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            title="Toggle Theme"
          >
            {isDark ? <Sun size={24} /> : <Moon size={24} />}
          </button>
          <button 
            onClick={() => setState(prev => ({ ...prev, showWorkGraph: !prev.showWorkGraph, showPVGraph: false, showEfficiencyGraph: false }))}
            className={`p-4 rounded-2xl transition-all border ${state.showWorkGraph ? 'bg-green-600 text-white border-green-400' : isDark ? 'bg-slate-900 text-slate-400 border-white/10 hover:bg-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            title="Work Output Diagram"
          >
            <TrendingUp size={24} />
          </button>
          <button 
            onClick={() => setState(prev => ({ ...prev, showEfficiencyGraph: !prev.showEfficiencyGraph, showPVGraph: false, showWorkGraph: false }))}
            className={`p-4 rounded-2xl transition-all border ${state.showEfficiencyGraph ? 'bg-blue-600 text-white border-blue-400' : isDark ? 'bg-slate-900 text-slate-400 border-white/10 hover:bg-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            title="Efficiency Diagram"
          >
            <Zap size={24} />
          </button>
          <button 
            onClick={() => setState(prev => ({ ...prev, showPVGraph: !prev.showPVGraph, showEfficiencyGraph: false, showWorkGraph: false }))}
            className={`p-4 rounded-2xl transition-all border ${state.showPVGraph ? 'bg-orange-500 text-white border-orange-400' : isDark ? 'bg-slate-900 text-slate-400 border-white/10 hover:bg-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'}`}
            title="PV Diagram"
          >
            <BarChart3 size={24} />
          </button>
          <button 
            onClick={() => setShowHelper(!showHelper)}
            className={`p-4 rounded-2xl transition-all border ${showHelper ? (isDark ? 'bg-white text-slate-900 border-white' : 'bg-slate-900 text-white border-slate-900') : (isDark ? 'bg-slate-900 text-slate-400 border-white/10 hover:bg-slate-800' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50')}`}
          >
            <HelpCircle size={24} />
          </button>
        </nav>
      </header>

      {/* PV Overlay */}
      <div 
        className={`fixed inset-0 z-50 transition-all duration-700 ${
          state.showPVGraph ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <PVDiagram state={state} />
        <button 
          onClick={() => setState(prev => ({ ...prev, showPVGraph: false }))}
          className={`absolute top-12 right-12 p-5 rounded-full transition-all border ${isDark ? 'bg-white/10 border-white/10 text-white hover:bg-white/20' : 'bg-slate-900/10 border-slate-900/10 text-slate-900 hover:bg-slate-900/20'}`}
        >
          <X size={32} />
        </button>
      </div>

      {/* Efficiency Overlay */}
      <div 
        className={`fixed inset-0 z-50 transition-all duration-700 ${
          state.showEfficiencyGraph ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <EfficiencyGraph state={state} />
        <button 
          onClick={() => setState(prev => ({ ...prev, showEfficiencyGraph: false }))}
          className={`absolute top-12 right-12 p-5 rounded-full transition-all border ${isDark ? 'bg-white/10 border-white/10 text-white hover:bg-white/20' : 'bg-slate-900/10 border-slate-900/10 text-slate-900 hover:bg-slate-900/20'}`}
        >
          <X size={32} />
        </button>
      </div>

      {/* Work Overlay */}
      <div 
        className={`fixed inset-0 z-50 transition-all duration-700 ${
          state.showWorkGraph ? 'translate-y-0 opacity-100 pointer-events-auto' : 'translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <WorkGraph state={state} />
        <button 
          onClick={() => setState(prev => ({ ...prev, showWorkGraph: false }))}
          className={`absolute top-12 right-12 p-5 rounded-full transition-all border ${isDark ? 'bg-white/10 border-white/10 text-white hover:bg-white/20' : 'bg-slate-900/10 border-slate-900/10 text-slate-900 hover:bg-slate-900/20'}`}
        >
          <X size={32} />
        </button>
      </div>

      {/* AI Assistant */}
      {showHelper && <AIAssistant theme={state.theme} />}

      {/* 3D Viewport */}
      <div className={`absolute inset-0 z-0 transition-all duration-1000 ${state.showPVGraph || state.showEfficiencyGraph || state.showWorkGraph ? 'blur-2xl opacity-30' : 'blur-0 opacity-100'}`}>
        <Canvas shadows dpr={[1, 2]} camera={{ position: [25, 15, 25], fov: 30 }}>
          <color attach="background" args={[isDark ? '#0a0c10' : '#f8fafc']} />
          <fog attach="fog" args={[isDark ? '#0a0c10' : '#f8fafc', 30, 100]} />
          <Suspense fallback={null}>
            <StirlingEngine state={state} setState={setState} />
          </Suspense>
        </Canvas>
        <Loader />
      </div>

      <EngineControls state={state} setState={setState} />

      {/* Footer HUD */}
      <footer className="absolute bottom-8 left-10 flex items-center gap-8 z-10 pointer-events-none">
        <div className={`flex items-center gap-3 px-6 py-3 backdrop-blur-md rounded-xl border transition-colors ${isDark ? 'bg-white/5 border-white/10' : 'bg-white/80 border-slate-200 shadow-sm'}`}>
          <Cpu size={14} className="text-orange-500" />
          <span className={`text-[10px] font-black uppercase tracking-[0.2em] ${isDark ? 'text-slate-400' : 'text-slate-600'}`}>
            {state.hoveredPart ? `FOCUSED: ${state.hoveredPart}` : 'SYSTEM SCANNING...'}
          </span>
        </div>
      </footer>
    </div>
  );
};

export default App;

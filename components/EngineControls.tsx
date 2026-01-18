
import React from 'react';
import { EngineState } from '../types';
import { Play, Pause, Thermometer, RotateCcw, Flame } from 'lucide-react';

interface EngineControlsProps {
  state: EngineState;
  setState: React.Dispatch<React.SetStateAction<EngineState>>;
}

const EngineControls: React.FC<EngineControlsProps> = ({ state, setState }) => {
  const togglePlay = () => setState(prev => ({ ...prev, isRunning: !prev.isRunning }));
  const toggleHeat = () => setState(prev => ({ ...prev, showHeatMap: !prev.showHeatMap }));
  const isDark = state.theme === 'dark';
  
  return (
    <div className={`absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-8 backdrop-blur-2xl p-6 px-10 rounded-[3rem] border shadow-2xl z-20 transition-colors ${isDark ? 'bg-slate-900/90 border-white/10' : 'bg-white/90 border-slate-200'}`}>
      <button 
        onClick={togglePlay}
        className={`p-6 rounded-2xl transition-all shadow-lg active:scale-95 ${state.isRunning ? 'bg-red-600 text-white' : 'bg-orange-500 text-white animate-pulse'}`}
      >
        {state.isRunning ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" />}
      </button>

      <div className="flex flex-col gap-3 w-48">
        <div className="flex justify-between text-[9px] text-slate-400 font-black uppercase tracking-widest">
          <span>Velocity</span>
          <span className={isDark ? 'text-white' : 'text-slate-900'}>{(state.speed * 480).toFixed(0)} RPM</span>
        </div>
        <input 
          type="range" 
          min="0.1" 
          max="5" 
          step="0.1"
          value={state.speed}
          onChange={(e) => setState(prev => ({ ...prev, speed: parseFloat(e.target.value) }))}
          className={`w-full h-1.5 rounded-full appearance-none cursor-pointer accent-orange-500 transition-colors ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}
        />
      </div>

      <div className={`h-12 w-px ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />

      <div className="flex flex-col gap-3 w-48">
        <div className="flex justify-between text-[9px] text-slate-400 font-black uppercase tracking-widest">
          <span>Heat Source</span>
          <span className="text-orange-400">{state.temperatureDelta}K</span>
        </div>
        <div className="flex items-center gap-3">
          <Flame size={14} className="text-slate-500" />
          <input 
            type="range" 
            min="50" 
            max="1200" 
            step="10"
            value={state.temperatureDelta}
            onChange={(e) => setState(prev => ({ ...prev, temperatureDelta: parseInt(e.target.value) }))}
            className={`w-full h-1.5 rounded-full appearance-none cursor-pointer accent-red-500 transition-colors ${isDark ? 'bg-slate-700' : 'bg-slate-200'}`}
          />
        </div>
      </div>

      <div className={`h-12 w-px ${isDark ? 'bg-white/10' : 'bg-slate-200'}`} />

      <div className="flex gap-4">
        <button 
          onClick={toggleHeat}
          className={`p-4 rounded-xl transition-all border ${state.showHeatMap ? 'bg-orange-500 text-white shadow-orange-500/20 border-orange-400' : isDark ? 'bg-slate-800 text-slate-400 border-white/10' : 'bg-slate-100 text-slate-500 border-slate-200'}`}
          title="Thermal Map"
        >
          <Thermometer size={20} />
        </button>

        <button 
          onClick={() => setState(prev => ({ ...prev, speed: 1.0, temperatureDelta: 600 }))}
          className={`p-4 rounded-xl border transition-all ${isDark ? 'bg-slate-800 border-white/10 text-slate-400 hover:text-white' : 'bg-slate-100 border-slate-200 text-slate-500 hover:text-slate-900'}`}
        >
          <RotateCcw size={20} />
        </button>
      </div>
    </div>
  );
};

export default EngineControls;

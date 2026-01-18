
import React, { useMemo, useRef, useEffect, useState } from 'react';
import { EngineState } from '../types';

interface EfficiencyGraphProps {
  state: EngineState;
}

const EfficiencyGraph: React.FC<EfficiencyGraphProps> = ({ state }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 500 });
  const isDark = state.theme === 'dark';

  useEffect(() => {
    const updateSize = () => {
      if (containerRef.current) {
        setDimensions({
          width: containerRef.current.clientWidth,
          height: containerRef.current.clientHeight
        });
      }
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const T_cold = 293;
  const maxDelta = 1200;
  
  const padding = 100;
  const { width, height } = dimensions;

  const scaleX = (delta: number) => padding + (delta / maxDelta) * (width - 2 * padding);
  const scaleY = (eff: number) => (height - padding) - (eff / 100) * (height - 2 * padding);

  // Generate curves
  const curves = useMemo(() => {
    const carnotPoints: string[] = [];
    const realisticPoints: string[] = [];
    
    for (let dt = 0; dt <= maxDelta; dt += 20) {
      const T_hot = T_cold + dt;
      const effCarnot = (1 - T_cold / T_hot) * 100;
      // Realistic efficiency is often 20-40% of Carnot due to friction, heat loss, etc.
      const effRealistic = effCarnot * 0.35;
      
      const px = scaleX(dt);
      const pyC = scaleY(effCarnot);
      const pyR = scaleY(effRealistic);
      
      carnotPoints.push(`${dt === 0 ? 'M' : 'L'} ${px} ${pyC}`);
      realisticPoints.push(`${dt === 0 ? 'M' : 'L'} ${px} ${pyR}`);
    }
    
    return { carnot: carnotPoints.join(' '), realistic: realisticPoints.join(' ') };
  }, [width, height]);

  const currentEff = (1 - T_cold / (T_cold + state.temperatureDelta)) * 100;

  return (
    <div ref={containerRef} className={`w-full h-full relative flex flex-col items-center justify-center p-8 overflow-hidden transition-colors duration-500 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="absolute top-12 left-12 flex flex-col gap-2 z-10">
        <div className="flex items-center gap-3">
            <div className="w-12 h-1 bg-blue-500" />
            <h2 className={`text-3xl font-black uppercase tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>THERMAL EFFICIENCY</h2>
        </div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.5em] ml-16">Carnot vs. Practical Limits</p>
      </div>

      <div className="w-full h-full relative">
        <svg width={width} height={height} className="overflow-visible">
          {/* Grid */}
          <g className={isDark ? 'opacity-10' : 'opacity-20'}>
            {Array.from({ length: 7 }).map((_, i) => (
              <line key={`y-${i}`} x1={padding} y1={padding + (i/6) * (height - 2*padding)} x2={width - padding} y2={padding + (i/6) * (height - 2*padding)} stroke={isDark ? '#fff' : '#000'} strokeWidth="0.5" strokeDasharray="5,5" />
            ))}
            {Array.from({ length: 7 }).map((_, i) => (
              <line key={`x-${i}`} x1={padding + (i/6) * (width - 2*padding)} y1={padding} x2={padding + (i/6) * (width - 2*padding)} y2={height - padding} stroke={isDark ? '#fff' : '#000'} strokeWidth="0.5" strokeDasharray="5,5" />
            ))}
          </g>

          {/* Axes */}
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke={isDark ? '#ffffff44' : '#00000022'} strokeWidth="1" />
          <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke={isDark ? '#ffffff44' : '#00000022'} strokeWidth="1" />
          
          <text x={width - padding + 15} y={height - padding + 5} className="text-[10px] fill-slate-500 font-bold uppercase tracking-widest">Delta T (K)</text>
          <text x={padding} y={padding - 20} className="text-[10px] fill-slate-500 font-bold uppercase tracking-widest" textAnchor="middle">Efficiency (%)</text>

          {/* Curves */}
          <path d={curves.carnot} fill="none" stroke="#3b82f6" strokeWidth="2" strokeDasharray="8,4" className="opacity-50" />
          <path d={curves.realistic} fill="none" stroke="#ef4444" strokeWidth="4" />
          
          {/* Legend */}
          <g transform={`translate(${width - padding - 180}, ${padding + 20})`}>
            <line x1="0" y1="0" x2="30" y2="0" stroke="#3b82f6" strokeWidth="2" strokeDasharray="4,2" />
            <text x="40" y="5" className={`text-[10px] font-bold uppercase ${isDark ? 'fill-slate-400' : 'fill-slate-600'}`}>Theoretical Carnot</text>
            <line x1="0" y1="20" x2="30" y2="20" stroke="#ef4444" strokeWidth="3" />
            <text x="40" y="25" className={`text-[10px] font-bold uppercase ${isDark ? 'fill-slate-400' : 'fill-slate-600'}`}>Estimated Brake Eff</text>
          </g>

          {/* Indicator */}
          <g>
            <circle cx={scaleX(state.temperatureDelta)} cy={scaleY(currentEff * 0.35)} r="8" fill="#ef4444" className="animate-pulse" />
            <line x1={padding} y1={scaleY(currentEff * 0.35)} x2={scaleX(state.temperatureDelta)} y2={scaleY(currentEff * 0.35)} stroke="#ef444433" strokeDasharray="2,2" />
            <line x1={scaleX(state.temperatureDelta)} y1={height - padding} x2={scaleX(state.temperatureDelta)} y2={scaleY(currentEff * 0.35)} stroke="#ef444433" strokeDasharray="2,2" />
          </g>
        </svg>

        <div className={`absolute bottom-4 right-4 border backdrop-blur-xl p-6 rounded-3xl w-72 shadow-2xl transition-colors ${isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white/80 border-slate-200'}`}>
          <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Current Statics</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Input Power</span>
              <span className={`text-xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{(state.temperatureDelta * 1.45).toFixed(0)} <small className="text-[10px] opacity-40">W</small></span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Brake Thermal</span>
              <span className="text-xl font-black text-red-500">{(currentEff * 0.35).toFixed(1)}%</span>
            </div>
            <div className="pt-2 border-t border-white/5">
                <p className="text-[9px] text-slate-500 leading-relaxed italic">Practical efficiency accounts for regenerator dead space, mechanical friction, and non-ideal gas behavior (Schmidt analysis).</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EfficiencyGraph;

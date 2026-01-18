
import React, { useMemo, useRef, useEffect, useState } from 'react';
import { EngineState } from '../types';

interface WorkGraphProps {
  state: EngineState;
}

const WorkGraph: React.FC<WorkGraphProps> = ({ state }) => {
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

  // Constants for calculation
  // Heat Input is proportional to Temp Delta. 
  // Let's assume 1.5W per Kelvin of Delta T.
  const HEAT_COEFF = 1.5;
  const maxHeatInput = 1200 * HEAT_COEFF; // Max temp delta is 1200
  const maxWorkOutput = 500; // Max Watts output for the scale

  const padding = 100;
  const { width, height } = dimensions;

  const scaleX = (heat: number) => padding + (heat / maxHeatInput) * (width - 2 * padding);
  const scaleY = (work: number) => (height - padding) - (work / maxWorkOutput) * (height - 2 * padding);

  // Current Values
  const currentHeatInput = state.temperatureDelta * HEAT_COEFF;
  // Efficiency also scales with Temp Delta, so work is non-linear
  const calculateWork = (heat: number) => {
    const dt = heat / HEAT_COEFF;
    const carnot = (1 - 293 / (293 + dt));
    const practicalEff = carnot * 0.32; // Scaling factor for losses
    return heat * practicalEff;
  };

  const currentWorkOutput = calculateWork(currentHeatInput);

  const curveData = useMemo(() => {
    const points: string[] = [];
    const step = 50;
    for (let h = 0; h <= maxHeatInput; h += step) {
      const w = calculateWork(h);
      const px = scaleX(h);
      const py = scaleY(w);
      points.push(`${h === 0 ? 'M' : 'L'} ${px} ${py}`);
    }
    return points.join(' ');
  }, [width, height]);

  return (
    <div ref={containerRef} className={`w-full h-full relative flex flex-col items-center justify-center p-8 overflow-hidden transition-colors duration-500 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="absolute top-12 left-12 flex flex-col gap-2 z-10">
        <div className="flex items-center gap-3">
            <div className="w-12 h-1 bg-green-500" />
            <h2 className={`text-3xl font-black uppercase tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>NETWORK OUTPUT</h2>
        </div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.5em] ml-16">Mechanical Work vs. Heat Absorption</p>
      </div>

      <div className="w-full h-full relative">
        <svg width={width} height={height} className="overflow-visible">
          {/* Grid */}
          <g className={isDark ? 'opacity-10' : 'opacity-20'}>
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`y-${i}`} x1={padding} y1={padding + (i/8) * (height - 2*padding)} x2={width - padding} y2={padding + (i/8) * (height - 2*padding)} stroke={isDark ? '#fff' : '#000'} strokeWidth="0.5" strokeDasharray="5,5" />
            ))}
            {Array.from({ length: 9 }).map((_, i) => (
              <line key={`x-${i}`} x1={padding + (i/8) * (width - 2*padding)} y1={padding} x2={padding + (i/8) * (width - 2*padding)} y2={height - padding} stroke={isDark ? '#fff' : '#000'} strokeWidth="0.5" strokeDasharray="5,5" />
            ))}
          </g>

          {/* Axes */}
          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke={isDark ? '#ffffff44' : '#00000022'} strokeWidth="1" />
          <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke={isDark ? '#ffffff44' : '#00000022'} strokeWidth="1" />
          
          <text x={width - padding + 15} y={height - padding + 5} className="text-[10px] fill-slate-500 font-bold uppercase tracking-widest">Heat Input (W)</text>
          <text x={padding} y={padding - 20} className="text-[10px] fill-slate-500 font-bold uppercase tracking-widest" textAnchor="middle">Work Output (W)</text>

          {/* Fill area under curve */}
          <path d={`${curveData} L ${scaleX(maxHeatInput)} ${height - padding} L ${padding} ${height - padding} Z`} fill="url(#workGradient)" opacity="0.1" />
          
          <defs>
            <linearGradient id="workGradient" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="transparent" />
            </linearGradient>
          </defs>

          {/* Curve */}
          <path d={curveData} fill="none" stroke="#22c55e" strokeWidth="4" />
          
          {/* Indicator */}
          <g>
            <line x1={scaleX(currentHeatInput)} y1={height - padding} x2={scaleX(currentHeatInput)} y2={scaleY(currentWorkOutput)} stroke="#22c55e" strokeWidth="1" strokeDasharray="4,4" />
            <line x1={padding} y1={scaleY(currentWorkOutput)} x2={scaleX(currentHeatInput)} y2={scaleY(currentWorkOutput)} stroke="#22c55e" strokeWidth="1" strokeDasharray="4,4" />
            <circle cx={scaleX(currentHeatInput)} cy={scaleY(currentWorkOutput)} r="8" fill="#22c55e" className="animate-pulse" />
          </g>
        </svg>

        <div className={`absolute top-4 right-4 border backdrop-blur-xl p-8 rounded-[2.5rem] w-80 shadow-2xl transition-colors ${isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white/80 border-slate-200'}`}>
          <div className="flex items-center gap-3 mb-6">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-ping" />
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Network Telemetry</h3>
          </div>
          
          <div className="space-y-6">
            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Thermal Gradient Load</span>
              <div className="flex items-baseline gap-2">
                <span className={`text-4xl font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>{currentHeatInput.toFixed(0)}</span>
                <span className="text-xs font-bold text-slate-500 uppercase">Watts (In)</span>
              </div>
            </div>

            <div className="h-px bg-white/5" />

            <div>
              <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Net Kinetic Output</span>
              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-black text-green-500">{currentWorkOutput.toFixed(1)}</span>
                <span className="text-xs font-bold text-slate-500 uppercase">Watts (Out)</span>
              </div>
            </div>

            <div className="bg-green-500/10 p-4 rounded-2xl border border-green-500/20">
               <div className="flex justify-between items-center text-[10px] font-black text-green-600 uppercase">
                  <span>Power Ratio</span>
                  <span>1 : {(currentHeatInput / currentWorkOutput).toFixed(2)}</span>
               </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkGraph;

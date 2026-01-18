
import React, { useMemo, useEffect, useState, useRef } from 'react';
import { EngineState } from '../types';

interface PVDiagramProps {
  state: EngineState;
}

const PVDiagram: React.FC<PVDiagramProps> = ({ state }) => {
  const [points, setPoints] = useState<{ v: number; p: number; phase: string }[]>([]);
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

  const V_dead = 1.2;
  const V_sweep = 4.5;
  const T_cold = 293; 
  const T_hot = T_cold + state.temperatureDelta;
  const nR = 0.08206;

  useEffect(() => {
    if (!state.isRunning) return;

    let frameId: number;
    let time = 0;

    const update = () => {
      time += 0.04 * state.speed;
      
      const displacerPos = Math.sin(time); 
      const powerPos = Math.sin(time - Math.PI / 2); 
      
      const V = V_dead + (V_sweep / 2) * (1 - powerPos);
      const T_eff = T_cold + (T_hot - T_cold) * (0.5 + 0.5 * displacerPos);
      const P = (nR * T_eff) / V;

      let phase = "Transfer";
      if (displacerPos > 0.8) phase = "Expansion";
      else if (displacerPos < -0.8) phase = "Compression";

      setPoints(prev => {
        const newPoints = [...prev, { v: V, p: P, phase }];
        if (newPoints.length > 200) return newPoints.slice(1);
        return newPoints;
      });

      frameId = requestAnimationFrame(update);
    };

    update();
    return () => cancelAnimationFrame(frameId);
  }, [state.isRunning, state.speed, state.temperatureDelta]);

  const padding = 100;
  const { width, height } = dimensions;

  const vMinVal = V_dead;
  const vMaxVal = V_dead + V_sweep;
  const pMinVal = (nR * T_cold) / vMaxVal;
  const pMaxVal = (nR * (T_cold + 1200)) / V_dead;

  const scaleX = (v: number) => padding + ((v - vMinVal) / (vMaxVal - vMinVal)) * (width - 2 * padding);
  const scaleY = (p: number) => (height - padding) - ((p - pMinVal) / (pMaxVal - pMinVal)) * (height - 2 * padding);

  const pathData = useMemo(() => {
    if (points.length < 2) return "";
    return points.map((p, i) => `${i === 0 ? 'M' : 'L'} ${scaleX(p.v)} ${scaleY(p.p)}`).join(' ');
  }, [points, dimensions]);

  const carnotEfficiency = (1 - T_cold / T_hot) * 100;

  return (
    <div ref={containerRef} className={`w-full h-full relative flex flex-col items-center justify-center p-8 overflow-hidden transition-colors duration-500 ${isDark ? 'bg-slate-950' : 'bg-slate-50'}`}>
      <div className="absolute top-12 left-12 flex flex-col gap-2 z-10">
        <div className="flex items-center gap-3">
            <div className="w-12 h-1 bg-orange-500" />
            <h2 className={`text-3xl font-black uppercase tracking-tighter ${isDark ? 'text-white' : 'text-slate-900'}`}>PV THERMODYNAMICS</h2>
        </div>
        <p className="text-[10px] font-bold text-slate-500 uppercase tracking-[0.5em] ml-16">Real-Time Cycle Decomposition</p>
      </div>

      <div className="w-full h-full relative">
        <svg width={width} height={height} className="overflow-visible">
          <g className={isDark ? 'opacity-10' : 'opacity-20'}>
            {Array.from({ length: 11 }).map((_, i) => (
              <line key={`x-${i}`} x1={padding + (i/10) * (width - 2*padding)} y1={padding} x2={padding + (i/10) * (width - 2*padding)} y2={height - padding} stroke={isDark ? '#fff' : '#000'} strokeWidth="0.5" strokeDasharray="5,5" />
            ))}
          </g>

          <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke={isDark ? '#ffffff44' : '#00000022'} strokeWidth="1" />
          <line x1={padding} y1={padding} x2={padding} y2={height - padding} stroke={isDark ? '#ffffff44' : '#00000022'} strokeWidth="1" />
          
          <path d={pathData} fill="none" stroke="#f97316" strokeWidth="3" />
          
          {points.length > 0 && (
            <circle cx={scaleX(points[points.length-1].v)} cy={scaleY(points[points.length-1].p)} r="6" fill="#f59e0b" className="animate-pulse" />
          )}
        </svg>

        <div className={`absolute top-4 right-4 border backdrop-blur-xl p-6 rounded-3xl w-72 shadow-2xl transition-colors ${isDark ? 'bg-slate-900/80 border-white/10' : 'bg-white/80 border-slate-200'}`}>
          <h3 className="text-[9px] font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Live Telemetry</h3>
          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Efficiency</span>
              <span className="text-xl font-black text-green-400">{carnotEfficiency.toFixed(1)}%</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Phase</span>
              <span className="text-xs font-black text-orange-500 uppercase">{points[points.length-1]?.phase || 'IDLE'}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PVDiagram;

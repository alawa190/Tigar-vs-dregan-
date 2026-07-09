import React, { useRef, useEffect } from 'react';
import { BeadRoadItem } from '../types';
import { RefreshCw } from 'lucide-react';

interface BeadRoadProps {
  history: BeadRoadItem[];
  onReset: () => void;
}

export default function BeadRoad({ history, onReset }: BeadRoadProps) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Auto scroll to the end when history updates
  useEffect(() => {
    if (containerRef.current) {
      containerRef.current.scrollLeft = containerRef.current.scrollWidth;
    }
  }, [history]);

  // Compute stats
  const dragonCount = history.filter(h => h.winner === 'D').length;
  const tigerCount = history.filter(h => h.winner === 'T').length;
  const tieCount = history.filter(h => h.winner === 'Tie').length;
  const total = history.length || 1;

  const dPercent = Math.round((dragonCount / total) * 100);
  const tPercent = Math.round((tigerCount / total) * 100);
  const tiePercent = Math.round((tieCount / total) * 100);

  return (
    <div className="bg-slate-950/80 border border-slate-800 rounded-xl p-1.5 sm:p-2 flex items-center gap-2 sm:gap-3 w-full select-none shadow-lg">
      
      {/* Reset button on left side */}
      <button
        onClick={onReset}
        className="p-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        title="Reset Bead Road"
      >
        <RefreshCw className="w-3.5 h-3.5" />
      </button>

      {/* Vertical separator */}
      <div className="w-[1px] h-5 bg-slate-800 shrink-0"></div>

      {/* Bead Road Row */}
      <div 
        ref={containerRef}
        className="flex-1 flex items-center gap-1 sm:gap-1.5 overflow-x-auto no-scrollbar py-0.5 scroll-smooth"
      >
        {history.length === 0 ? (
          <div className="text-[10px] sm:text-xs text-slate-500 font-mono py-0.5">Waiting for game rounds...</div>
        ) : (
          history.map((item, index) => {
            let bgClass = '';
            let textClass = 'text-white';
            let label = '';

            if (item.winner === 'D') {
              bgClass = 'bg-gradient-to-br from-blue-500 to-indigo-700 shadow-blue-900/30 border border-blue-400/30';
              label = 'D';
            } else if (item.winner === 'T') {
              bgClass = 'bg-gradient-to-br from-amber-500 to-red-600 shadow-amber-950/30 border border-amber-400/30';
              label = 'T';
            } else {
              bgClass = 'bg-gradient-to-br from-emerald-500 to-teal-700 shadow-emerald-950/30 border border-emerald-400/30';
              label = 'Tie';
            }

            return (
              <div
                key={item.id}
                className={`w-7 h-7 rounded-full flex items-center justify-center font-display font-black text-xs shrink-0 shadow-md ${bgClass} ${textClass} animate-fade-in`}
                title={`Round ${index + 1}: ${item.winner}`}
              >
                {label}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}

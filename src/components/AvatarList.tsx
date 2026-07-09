import React from 'react';
import { Player } from '../types';
import { motion, AnimatePresence } from 'motion/react';

interface AvatarListProps {
  players: Player[];
  side: 'left' | 'right';
}

export default function AvatarList({ players, side }: AvatarListProps) {
  // Format balance to K standard (e.g. 77.58K)
  const formatBalance = (amount: number) => {
    if (amount >= 1000) {
      return `Rs ${(amount / 1000).toFixed(2)}K`;
    }
    return `Rs ${amount.toFixed(0)}`;
  };

  return (
    <div className={`flex flex-col gap-3 select-none ${side === 'left' ? 'items-start' : 'items-end'}`}>
      <span className="text-[10px] font-mono tracking-widest text-slate-500 uppercase">
        {side === 'left' ? 'Dealer Room A' : 'Dealer Room B'}
      </span>
      
      {players.map((player) => (
        <div
          key={player.id}
          className={`flex items-center gap-2.5 bg-slate-950/40 hover:bg-slate-900/60 transition-all p-1.5 px-3 rounded-xl border border-slate-900 w-36 sm:w-40 shadow-md ${
            side === 'left' ? 'flex-row text-left' : 'flex-row-reverse text-right'
          }`}
        >
          {/* Avatar Container with Golden Ring */}
          <div className="relative">
            <div className="w-10 h-10 rounded-full border-2 border-yellow-500/80 overflow-hidden flex items-center justify-center shadow-lg bg-slate-800">
              {/* Fallback Initial / Art representation */}
              <span className="text-sm font-bold text-yellow-500 select-none uppercase font-display">
                {player.name.slice(5, 7) || 'G'}
              </span>
            </div>
            
            {/* Online Green Indicator Dot */}
            <div className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-slate-950 shadow"></div>
          </div>

          {/* Details */}
          <div className="flex flex-col min-w-0">
            <span className="text-[10px] sm:text-xs font-semibold text-slate-300 truncate tracking-tight">
              {player.name}
            </span>
            <span className="text-[9px] sm:text-[11px] font-black font-mono text-yellow-400">
              {formatBalance(player.balance)}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}
export { AvatarList };

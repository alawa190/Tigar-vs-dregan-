import React from 'react';
import { motion } from 'motion/react';
import { soundManager } from '../utils/sound';

interface ChipSelectorProps {
  selectedChip: number;
  onSelectChip: (value: number) => void;
}

interface ChipConfig {
  value: number;
  label: string;
  color: string; // Tailwind gradient starting color
  textColor: string;
  accentColor: string; // Outer glow/ring color
  innerStyle: string;
}

const CHIPS: ChipConfig[] = [
  {
    value: 20,
    label: '20',
    color: 'from-amber-700 to-amber-900',
    textColor: 'text-amber-100',
    accentColor: 'shadow-amber-500/50 border-amber-500',
    innerStyle: 'border-amber-400/40',
  },
  {
    value: 100,
    label: '100',
    color: 'from-purple-600 to-indigo-800',
    textColor: 'text-purple-100',
    accentColor: 'shadow-purple-500/50 border-purple-400',
    innerStyle: 'border-purple-400/40',
  },
  {
    value: 200,
    label: '200',
    color: 'from-rose-600 to-red-800',
    textColor: 'text-rose-100',
    accentColor: 'shadow-rose-500/50 border-rose-400',
    innerStyle: 'border-rose-400/40',
  },
  {
    value: 1000,
    label: '1000',
    color: 'from-yellow-500 to-amber-700',
    textColor: 'text-yellow-100',
    accentColor: 'shadow-yellow-500/50 border-yellow-400',
    innerStyle: 'border-yellow-400/40',
  },
  {
    value: 2000,
    label: '2K',
    color: 'from-teal-600 to-emerald-800',
    textColor: 'text-teal-100',
    accentColor: 'shadow-teal-500/50 border-teal-400',
    innerStyle: 'border-teal-400/40',
  },
];

export default function ChipSelector({ selectedChip, onSelectChip }: ChipSelectorProps) {
  const handleSelect = (val: number) => {
    soundManager.playChip();
    onSelectChip(val);
  };

  return (
    <div className="flex items-center justify-center gap-2 sm:gap-4 md:gap-5 bg-slate-950/70 border border-slate-800/80 rounded-full px-3.5 py-1.5 sm:px-5 sm:py-2.5 shadow-2xl select-none">
      {CHIPS.map((chip) => {
        const isSelected = selectedChip === chip.value;
        return (
          <motion.button
            key={chip.value}
            onClick={() => handleSelect(chip.value)}
            whileHover={{ scale: 1.12, y: -4 }}
            whileTap={{ scale: 0.95 }}
            className={`relative w-10 h-10 sm:w-14 sm:h-14 rounded-full flex items-center justify-center cursor-pointer transition-all ${
              isSelected 
                ? 'ring-4 ring-yellow-400 shadow-[0_0_20px_rgba(250,204,21,0.6)] z-10 scale-105' 
                : 'shadow-md border border-slate-700/50'
            }`}
          >
            {/* The outer ring with dashed casino pattern */}
            <div className={`absolute inset-0.5 rounded-full bg-gradient-to-br ${chip.color} flex items-center justify-center shadow-inner`}>
              {/* Outer decorative dashed ring */}
              <div className={`absolute inset-1.5 rounded-full border-2 border-dashed ${chip.innerStyle} opacity-70`}></div>
              
              {/* Core of the chip */}
              <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-slate-900/60 flex flex-col items-center justify-center border border-white/10 shadow-md">
                <span className={`text-[9px] sm:text-xs font-black font-mono tracking-tighter ${chip.textColor}`}>
                  {chip.label}
                </span>
                <span className="text-[5px] sm:text-[6px] text-slate-400 font-mono -mt-1 uppercase tracking-widest font-bold">
                  CHIP
                </span>
              </div>
            </div>

            {/* Glowing active chip aura */}
            {isSelected && (
              <motion.div 
                layoutId="activeChipRing"
                className="absolute -inset-1.5 rounded-full border-2 border-yellow-400 opacity-60 pointer-events-none"
                animate={{ rotate: 360 }}
                transition={{ repeat: Infinity, duration: 6, ease: "linear" }}
              />
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
export { CHIPS };

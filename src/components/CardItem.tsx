import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card } from '../types';

interface CardItemProps {
  card: Card | null;
  revealed: boolean;
  label?: string;
  side?: 'dragon' | 'tiger';
}

export default function CardItem({ card, revealed, label, side }: CardItemProps) {
  const getSuitSymbol = (suit: string) => {
    switch (suit) {
      case 'hearts': return '♥';
      case 'diamonds': return '♦';
      case 'clubs': return '♣';
      case 'spades': return '♠';
      default: return '';
    }
  };

  const getSuitColor = (suit: string) => {
    return suit === 'hearts' || suit === 'diamonds' ? 'text-red-600' : 'text-slate-950';
  };

  const getRankLabel = (value: number) => {
    if (value === 1) return 'A';
    if (value === 11) return 'J';
    if (value === 12) return 'Q';
    if (value === 13) return 'K';
    return value.toString();
  };

  return (
    <div className="flex flex-col items-center gap-1">
      {label && <span className="text-[10px] font-mono tracking-widest text-slate-400 uppercase">{label}</span>}
      
      <div className="relative w-20 h-28 sm:w-24 sm:h-36 perspective-1000">
        <AnimatePresence initial={false}>
          {!revealed ? (
            // Themed Dragon/Tiger Card Back
            <motion.div
              key="back"
              initial={{ rotateY: -180, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: 180, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full rounded-xl border-2 border-yellow-500 p-1 shadow-xl cursor-pointer preserve-3d backface-hidden"
              style={{
                background: side === 'dragon' 
                  ? 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 50%, #020617 100%)' 
                  : 'linear-gradient(135deg, #1c0d02 0%, #78350f 50%, #0c0400 100%)',
              }}
            >
              {/* Ornate Casino Back Pattern with side-specific icons */}
              <div className="w-full h-full rounded-lg border border-yellow-500/40 flex flex-col items-center justify-between p-1.5 relative overflow-hidden">
                {/* Thin golden internal frame */}
                <div className="absolute inset-1 border border-yellow-500/20 rounded"></div>
                <div className="absolute inset-2 border border-dashed border-yellow-500/15 rounded"></div>
                
                {/* Top Label */}
                <span className="text-[7px] text-yellow-400 font-serif tracking-widest font-bold z-10">
                  {side === 'dragon' ? 'DRAGON' : 'TIGER'}
                </span>

                {/* Center Vector Artwork */}
                <div className="z-10 w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center opacity-90">
                  {side === 'dragon' ? (
                    // Detailed Dragon coiling vector representation
                    <svg viewBox="0 0 100 100" className="w-full h-full text-yellow-400 filter drop-shadow-[0_0_4px_rgba(250,204,21,0.5)] animate-pulse-slow">
                      <path fill="currentColor" d="M10,50 Q15,20 40,30 Q30,45 50,55 Q60,40 85,50 Q65,65 50,75 Q35,80 10,50 Z" />
                      <circle cx="35" cy="35" r="4" fill="#1e3a8a" />
                    </svg>
                  ) : (
                    // Detailed Tiger roaring vector representation
                    <svg viewBox="0 0 100 100" className="w-full h-full text-yellow-500 filter drop-shadow-[0_0_4px_rgba(245,158,11,0.5)]">
                      <path fill="currentColor" d="M90,50 Q85,20 60,30 Q70,45 50,55 Q40,40 15,50 Q35,65 50,75 Q65,80 90,50 Z" />
                      <circle cx="65" cy="35" r="4" fill="#78350f" />
                    </svg>
                  )}
                </div>

                {/* Bottom Label */}
                <span className="text-[7px] text-yellow-400 font-serif tracking-widest font-bold z-10 scale-y-[-1] scale-x-[-1]">
                  {side === 'dragon' ? 'DRAGON' : 'TIGER'}
                </span>

                {/* Subtle corner flares */}
                <div className="absolute top-0.5 left-0.5 text-[6px] text-yellow-400/50">✦</div>
                <div className="absolute top-0.5 right-0.5 text-[6px] text-yellow-400/50">✦</div>
                <div className="absolute bottom-0.5 left-0.5 text-[6px] text-yellow-400/50">✦</div>
                <div className="absolute bottom-0.5 right-0.5 text-[6px] text-yellow-400/50">✦</div>
              </div>
            </motion.div>
          ) : (
            // High fidelity styled Card Front
            <motion.div
              key="front"
              initial={{ rotateY: -180, opacity: 0 }}
              animate={{ rotateY: 0, opacity: 1 }}
              exit={{ rotateY: 180, opacity: 0 }}
              transition={{ duration: 0.5, ease: "easeInOut" }}
              className="absolute inset-0 w-full h-full rounded-xl bg-white border border-slate-300 p-2.5 shadow-xl flex flex-col justify-between preserve-3d backface-hidden select-none"
            >
              {card ? (
                <>
                  {/* Top Left Indicator */}
                  <div className="flex flex-col items-start leading-none">
                    <span className={`text-lg sm:text-xl font-bold font-display ${getSuitColor(card.suit)}`}>
                      {getRankLabel(card.value)}
                    </span>
                    <span className={`text-sm sm:text-base -mt-0.5 ${getSuitColor(card.suit)}`}>
                      {getSuitSymbol(card.suit)}
                    </span>
                  </div>

                  {/* Central Large Theme & Suit Design */}
                  <div className="flex flex-col justify-center items-center my-auto relative w-full h-12">
                    {/* Tiny background coiling dragon or tiger outline under the suit! */}
                    <div className="absolute inset-0 opacity-15 flex items-center justify-center text-slate-400 pointer-events-none">
                      {side === 'dragon' ? (
                        <svg viewBox="0 0 100 100" className="w-12 h-12">
                          <path fill="currentColor" d="M10,50 Q15,20 40,30 Q30,45 50,55" />
                        </svg>
                      ) : (
                        <svg viewBox="0 0 100 100" className="w-12 h-12 scale-x-[-1]">
                          <path fill="currentColor" d="M10,50 Q15,20 40,30 Q30,45 50,55" />
                        </svg>
                      )}
                    </div>
                    
                    <span className={`text-3xl sm:text-4xl select-none z-10 ${getSuitColor(card.suit)}`}>
                      {getSuitSymbol(card.suit)}
                    </span>
                  </div>

                  {/* Bottom Right Indicator (Rotated) */}
                  <div className="flex flex-col items-end leading-none rotate-180">
                    <span className={`text-lg sm:text-xl font-bold font-display ${getSuitColor(card.suit)}`}>
                      {getRankLabel(card.value)}
                    </span>
                    <span className={`text-sm sm:text-base -mt-0.5 ${getSuitColor(card.suit)}`}>
                      {getSuitSymbol(card.suit)}
                    </span>
                  </div>
                </>
              ) : (
                <div className="w-full h-full bg-slate-100 rounded-lg flex items-center justify-center">
                  <span className="text-slate-400 font-mono text-xs">Error</span>
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}

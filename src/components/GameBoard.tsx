import React, { useMemo, useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Card, GameState, Bet, BetType } from '../types';
import CardItem from './CardItem';
import { CHIPS } from './ChipSelector';

interface GameBoardProps {
  gameState: GameState;
  dragonCard: Card | null;
  tigerCard: Card | null;
  dragonRevealed: boolean;
  tigerRevealed: boolean;
  countdown: number;
  bets: Bet[];
  onPlaceBet: (type: BetType) => void;
  myBets: Record<BetType, number>;
  totalBets: Record<BetType, number>;
  winningSide: 'D' | 'T' | 'Tie' | null;
  winnerDeclared: boolean;
}

interface Particle {
  id: number;
  x: number;
  y: number;
  destX: number;
  destY: number;
  color: string;
  size: number;
  shape: 'circle' | 'square' | 'star';
  delay: number;
  rotation: number;
}

export default function GameBoard({
  gameState,
  dragonCard,
  tigerCard,
  dragonRevealed,
  tigerRevealed,
  countdown,
  bets,
  onPlaceBet,
  myBets,
  totalBets,
  winningSide,
  winnerDeclared,
}: GameBoardProps) {
  
  // Find color config for a chip value to style chip stacks
  const getChipStyle = (value: number) => {
    const chip = CHIPS.find(c => c.value === value);
    return chip ? chip.color : 'from-slate-600 to-slate-800';
  };

  const getChipTextColor = (value: number) => {
    const chip = CHIPS.find(c => c.value === value);
    return chip ? chip.textColor : 'text-white';
  };

  const getChipLabel = (value: number) => {
    return value >= 1000 ? `${value / 1000}K` : value.toString();
  };

  // Compute live percentages for Dragon vs Tiger bet split
  const dragonPercentage = useMemo(() => {
    const dVal = totalBets.dragon || 1;
    const tVal = totalBets.tiger || 1;
    const tieVal = totalBets.tie || 0;
    const total = dVal + tVal + tieVal;
    return Math.round((dVal / total) * 100);
  }, [totalBets]);

  const tigerPercentage = useMemo(() => {
    const dVal = totalBets.dragon || 1;
    const tVal = totalBets.tiger || 1;
    const tieVal = totalBets.tie || 0;
    const total = dVal + tVal + tieVal;
    return Math.round((tVal / total) * 100);
  }, [totalBets]);

  const tiePercentage = useMemo(() => {
    const dVal = totalBets.dragon || 1;
    const tVal = totalBets.tiger || 1;
    const tieVal = totalBets.tie || 0;
    const total = dVal + tVal + tieVal;
    return Math.round((tieVal / total) * 100);
  }, [totalBets]);

  // Format bet amounts nicely
  const formatBet = (val: number) => {
    if (val >= 1000) return `${(val / 1000).toFixed(1)}K`;
    return val.toString();
  };

  const [particles, setParticles] = useState<Particle[]>([]);

  const isMyWin = useMemo(() => {
    if (!winnerDeclared || !winningSide) return false;
    if (winningSide === 'D' && myBets.dragon > 0) return true;
    if (winningSide === 'T' && myBets.tiger > 0) return true;
    if (winningSide === 'Tie' && myBets.tie > 0) return true;
    return false;
  }, [winnerDeclared, winningSide, myBets]);

  useEffect(() => {
    if (isMyWin) {
      // Determine origin coordinates on the board based on the winning spot
      let originX = 50; // default center (%)
      let originY = 65; // lower area where cards are (%)
      
      if (winningSide === 'D') {
        originX = 25; // Dragon spot
      } else if (winningSide === 'T') {
        originX = 75; // Tiger spot
      } else if (winningSide === 'Tie') {
        originX = 50; // Tie spot in middle
      }

      const colors = [
        'bg-yellow-400', 'bg-amber-500', 'bg-yellow-300', // Gold/Amber
        'bg-blue-400', 'bg-cyan-400', 'bg-indigo-400',     // Blue/Cyan
        'bg-red-500', 'bg-orange-500', 'bg-rose-500',      // Red/Orange
        'bg-emerald-400', 'bg-green-400',                  // Green
        'bg-fuchsia-400', 'bg-purple-500',                 // Purple
      ];

      const shapes: ('circle' | 'square' | 'star')[] = ['circle', 'square', 'star'];

      const newParticles: Particle[] = Array.from({ length: 90 }).map((_, i) => {
        const angle = Math.random() * Math.PI * 2;
        // Random velocity/distance
        const distance = 80 + Math.random() * 260;
        
        return {
          id: Date.now() + i,
          x: originX,
          y: originY,
          destX: Math.cos(angle) * distance,
          // Add a slight upward bias (negative Y offset) to simulate a physical firework explosion
          destY: Math.sin(angle) * distance - (60 + Math.random() * 80),
          color: colors[Math.floor(Math.random() * colors.length)],
          size: 5 + Math.random() * 9, // 5px to 14px
          shape: shapes[Math.floor(Math.random() * shapes.length)],
          delay: Math.random() * 0.25, // Staggered entry delay
          rotation: 360 + Math.random() * 720, // spin
        };
      });

      setParticles(newParticles);

      // Clean up after the animation completes
      const timer = setTimeout(() => {
        setParticles([]);
      }, 3500);

      return () => clearTimeout(timer);
    } else {
      setParticles([]);
    }
  }, [isMyWin, winningSide]);

  return (
    <div className="relative flex flex-col w-full bg-[#0d0a1a] border-4 border-yellow-600/30 rounded-3xl overflow-hidden shadow-2xl select-none">
      
      {/* 1. Live Dealer Studio Simulated Area */}
      <div className="relative w-full h-[200px] sm:h-[240px] md:h-[275px] bg-gradient-to-b from-[#180808] via-[#100c24] to-[#0a0515] overflow-hidden border-b border-yellow-600/20">
        
        {/* Background Oriental Wall panels & Velvet drapes */}
        <div className="absolute inset-0 opacity-45 flex justify-between px-10 pointer-events-none">
          {/* Chinese Imperial wooden screens lattice pattern */}
          <div className="w-1/4 h-full border-r border-yellow-600/15 bg-[radial-gradient(#facc15_1px,transparent_1px)] [background-size:16px_16px]"></div>
          {/* Central red velvet drapery */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-1/3 h-28 bg-gradient-to-b from-red-800 to-transparent rounded-b-full filter blur-xs opacity-75"></div>
          <div className="w-1/4 h-full border-l border-yellow-600/15 bg-[radial-gradient(#facc15_1px,transparent_1px)] [background-size:16px_16px]"></div>
        </div>

        {/* Golden dragon statue on the left wall - HIGH FIDELITY REAL ANIMATED DRAGON */}
        <motion.div 
          animate={winningSide === 'D' && winnerDeclared
            ? {
                scale: [1, 1.25, 1.25, 1.1, 1],
                rotate: [0, -5, 5, -5, 5, -5, 5, 0],
                filter: ["drop-shadow(0 0 8px rgba(59,130,246,0.3))", "drop-shadow(0 0 35px rgba(59,130,246,0.9))", "drop-shadow(0 0 8px rgba(59,130,246,0.3))"],
              }
            : {
                y: [0, -6, 0],
              }
          }
          transition={winningSide === 'D' && winnerDeclared
            ? { duration: 1.8, ease: "easeInOut" }
            : { repeat: Infinity, duration: 4, ease: "easeInOut" }
          }
          className="absolute left-4 top-4 w-24 h-36 z-10 pointer-events-none flex flex-col items-center justify-center"
        >
          {/* Cyan/Blue Neon Light Ring background */}
          <div className="absolute inset-0 bg-blue-600/10 rounded-full filter blur-md animate-pulse"></div>
          
          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_0_15px_rgba(59,130,246,0.6)]">
            <defs>
              <linearGradient id="dragonGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#60a5fa" />
                <stop offset="50%" stopColor="#2563eb" />
                <stop offset="100%" stopColor="#1d4ed8" />
              </linearGradient>
              <linearGradient id="dragonGold" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#fbbf24" />
                <stop offset="100%" stopColor="#d97706" />
              </linearGradient>
            </defs>

            {/* Glowing Aura Behind Dragon Head */}
            <circle cx="60" cy="60" r="32" fill="none" stroke="url(#dragonGrad)" strokeWidth="1" strokeDasharray="4,4" className="animate-spin-slow opacity-60" />

            {/* Detailed Chinese Dragon Horns */}
            <path d="M45,35 Q25,15 20,22 Q30,30 42,38 Z" fill="url(#dragonGold)" />
            <path d="M75,35 Q95,15 100,22 Q90,30 78,38 Z" fill="url(#dragonGold)" />
            <path d="M52,30 Q45,10 40,12 Q45,22 49,31 Z" fill="url(#dragonGold)" opacity="0.8" />
            <path d="M68,30 Q75,10 80,12 Q75,22 71,31 Z" fill="url(#dragonGold)" opacity="0.8" />

            {/* Dragon Main Head Structure */}
            <path d="M40,40 Q60,25 80,40 Q85,55 80,75 Q60,95 40,75 Q35,55 40,40 Z" fill="url(#dragonGrad)" stroke="#1e40af" strokeWidth="1.5" />
            
            {/* Elegant Scales along the face */}
            <path d="M50,45 Q60,40 70,45 M48,55 Q60,50 72,55 M46,65 Q60,60 74,65" stroke="#93c5fd" strokeWidth="1" fill="none" opacity="0.4" />

            {/* Angry/Fierce Eyebrows */}
            <path d="M38,45 Q48,40 54,48" stroke="url(#dragonGold)" strokeWidth="3" fill="none" strokeLinecap="round" />
            <path d="M82,45 Q72,40 66,48" stroke="url(#dragonGold)" strokeWidth="3" fill="none" strokeLinecap="round" />

            {/* Glowing Red Dragon Eyes (Realistic fire pupils) */}
            <ellipse cx="46" cy="50" rx="6" ry="4" fill="#ffffff" />
            <ellipse cx="46" cy="50" rx="3.5" ry="2.5" fill="#ef4444" />
            <circle cx="45" cy="49" r="1" fill="#ffffff" />

            <ellipse cx="74" cy="50" rx="6" ry="4" fill="#ffffff" />
            <ellipse cx="74" cy="50" rx="3.5" ry="2.5" fill="#ef4444" />
            <circle cx="73" cy="49" r="1" fill="#ffffff" />

            {/* Detailed Snout & Golden Whiskers */}
            <path d="M50,55 Q60,48 70,55 Q75,70 60,74 Q45,70 50,55 Z" fill="#1e3a8a" opacity="0.9" />
            <path d="M38,62 Q15,68 18,78 Q25,82 35,70" stroke="url(#dragonGold)" strokeWidth="2.5" fill="none" strokeLinecap="round" />
            <path d="M82,62 Q105,68 102,78 Q95,82 85,70" stroke="url(#dragonGold)" strokeWidth="2.5" fill="none" strokeLinecap="round" />

            {/* Roaring Mouth with sharp White Fangs */}
            <path d="M46,68 Q60,82 74,68 Q60,78 46,68 Z" fill="#991b1b" />
            <path d="M48,67 L51,72 L54,67 Z" fill="#ffffff" />
            <path d="M72,67 L69,72 L66,67 Z" fill="#ffffff" />
            <path d="M57,74 L60,69 L63,74 Z" fill="#ffffff" />

            {/* Golden beard / flame mane bottom */}
            <path d="M45,78 Q35,100 60,105 Q85,100 75,78 Q60,92 45,78 Z" fill="url(#dragonGold)" />
            
            {/* Dynamic floating sparkles/particles around the head */}
            <circle cx="30" cy="30" r="1.5" fill="#fef08a" className="animate-ping" />
            <circle cx="90" cy="30" r="1.5" fill="#fef08a" className="animate-ping" />
          </svg>
          <span className="text-[10px] text-blue-400 font-mono font-black tracking-widest bg-slate-950/80 px-2 py-0.5 rounded border border-blue-500/20 shadow-md">
            REAL DRAGON
          </span>
        </motion.div>

        {/* Golden tiger statue on the right wall - HIGH FIDELITY REAL ANIMATED TIGER */}
        <motion.div 
          animate={winningSide === 'T' && winnerDeclared
            ? {
                scale: [1, 1.25, 1.25, 1.1, 1],
                rotate: [0, 5, -5, 5, -5, 5, -5, 0],
                filter: ["drop-shadow(0 0 8px rgba(249,115,22,0.3))", "drop-shadow(0 0 35px rgba(249,115,22,0.9))", "drop-shadow(0 0 8px rgba(249,115,22,0.3))"],
              }
            : {
                y: [0, -6, 0],
              }
          }
          transition={winningSide === 'T' && winnerDeclared
            ? { duration: 1.8, ease: "easeInOut" }
            : { repeat: Infinity, duration: 4, ease: "easeInOut", delay: 0.5 }
          }
          className="absolute right-4 top-4 w-24 h-36 z-10 pointer-events-none flex flex-col items-center justify-center scale-x-[-1]"
        >
          {/* Amber/Orange Neon Light Ring background */}
          <div className="absolute inset-0 bg-orange-600/10 rounded-full filter blur-md animate-pulse"></div>

          <svg viewBox="0 0 120 120" className="w-full h-full drop-shadow-[0_0_15px_rgba(249,115,22,0.6)]">
            <defs>
              <linearGradient id="tigerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#f97316" />
                <stop offset="50%" stopColor="#ea580c" />
                <stop offset="100%" stopColor="#7c2d12" />
              </linearGradient>
              <linearGradient id="tigerMuzzle" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#ffffff" />
                <stop offset="100%" stopColor="#e2e8f0" />
              </linearGradient>
            </defs>

            {/* Glowing Aura Behind Tiger Head */}
            <circle cx="60" cy="60" r="32" fill="none" stroke="url(#tigerGrad)" strokeWidth="1" strokeDasharray="4,4" className="animate-spin-slow opacity-60" />

            {/* Rounded Tiger Ears */}
            <path d="M35,32 Q22,18 30,12 Q45,15 42,28 Z" fill="#7c2d12" />
            <path d="M36,30 Q26,20 31,16 Q40,18 39,26 Z" fill="#fee2e2" />

            <path d="M85,32 Q98,18 90,12 Q75,15 78,28 Z" fill="#7c2d12" />
            <path d="M84,30 Q94,20 89,16 Q80,18 81,26 Z" fill="#fee2e2" />

            {/* Main Tiger Head Contour */}
            <path d="M35,32 Q60,20 85,32 Q95,50 85,82 Q60,98 35,82 Q25,50 35,32 Z" fill="url(#tigerGrad)" stroke="#431407" strokeWidth="1.5" />

            {/* Fierce Bengal Tiger Black Stripes */}
            {/* Forehead Stripes */}
            <path d="M50,22 L70,22 M45,26 L75,26 M40,30 L80,30" stroke="#000000" strokeWidth="2.5" strokeLinecap="round" />
            <path d="M60,20 L60,32" stroke="#000000" strokeWidth="3" strokeLinecap="round" />
            
            {/* Cheek Stripes */}
            <path d="M28,52 L40,50" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M26,60 L38,58" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M25,68 L36,65" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />

            <path d="M92,52 L80,50" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M94,60 L82,58" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />
            <path d="M95,68 L84,65" stroke="#000000" strokeWidth="3.5" strokeLinecap="round" />

            {/* Piercing Yellow-Green Eyes */}
            <ellipse cx="44" cy="45" rx="7" ry="4" fill="#a3e635" />
            <ellipse cx="44" cy="45" rx="3.5" ry="3.5" fill="#000000" />
            <circle cx="42" cy="43" r="1" fill="#ffffff" />

            <ellipse cx="76" cy="45" rx="7" ry="4" fill="#a3e635" />
            <ellipse cx="76" cy="45" rx="3.5" ry="3.5" fill="#000000" />
            <circle cx="74" cy="43" r="1" fill="#ffffff" />

            {/* White/Silver Tiger Muzzle/Cheeks */}
            <path d="M42,65 Q60,54 78,65 Q82,85 60,88 Q38,85 42,65 Z" fill="url(#tigerMuzzle)" />
            
            {/* Cute Pink Tiger Nose */}
            <path d="M54,58 L66,58 L60,65 Z" fill="#fda4af" stroke="#f43f5e" strokeWidth="1" />

            {/* Roaring Tiger Mouth with Giant Fangs */}
            <path d="M48,68 Q60,82 72,68 Q60,72 48,68 Z" fill="#4c0519" />
            {/* Top Fangs */}
            <path d="M49,67 L52,74 L55,68 Z" fill="#ffffff" />
            <path d="M71,67 L68,74 L65,68 Z" fill="#ffffff" />
            {/* Bottom Fangs */}
            <path d="M54,78 L56,73 L58,78 Z" fill="#ffffff" />
            <path d="M66,78 L64,73 L62,78 Z" fill="#ffffff" />

            {/* Whisker dots & whiskers */}
            <circle cx="48" cy="62" r="1" fill="#000" />
            <circle cx="51" cy="64" r="1" fill="#000" />
            <circle cx="72" cy="62" r="1" fill="#000" />
            <circle cx="69" cy="64" r="1" fill="#000" />

            <path d="M42,64 Q25,60 18,65" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.8" />
            <path d="M42,67 Q23,66 16,73" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.8" />
            <path d="M78,64 Q95,60 102,65" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.8" />
            <path d="M78,67 Q97,66 104,73" stroke="#ffffff" strokeWidth="1" fill="none" opacity="0.8" />
          </svg>
          <span className="text-[10px] text-orange-400 font-mono font-black tracking-widest bg-slate-950/80 px-2 py-0.5 rounded border border-orange-500/20 shadow-md scale-x-[-1]">
            REAL TIGER
          </span>
        </motion.div>

        {/* Simulated Live Dealer Girl (Beautiful avatar setup) */}
        <motion.div 
          animate={winnerDeclared 
            ? { 
                y: [0, -10, 0, -10, 0], // excited bouncy reaction
                rotate: [0, 1.5, -1.5, 1.5, 0] // cheerful celebration swaying
              }
            : { y: 0, rotate: 0 }
          }
          transition={winnerDeclared 
            ? { duration: 1.8, repeat: Infinity, ease: "easeInOut" } 
            : { duration: 0.5 }
          }
          className="absolute bottom-11 sm:bottom-15 md:bottom-18 left-1/2 -translate-x-1/2 flex flex-col items-center pointer-events-none z-10 scale-[0.82] sm:scale-[0.92] md:scale-100 origin-bottom"
        >
          {/* Face and hair frame */}
          <div className="relative w-40 h-48 sm:w-48 sm:h-56 flex flex-col items-center">
            {/* Dark long flowing hair behind */}
            <div className="absolute top-1 w-32 h-44 sm:w-40 sm:h-52 bg-gradient-to-b from-[#0e0c15] to-[#040307] rounded-t-full"></div>
            
            {/* Left Animated Arm (deals card or waves in celebration) */}
            <motion.div
              initial={{ rotate: 15, x: 0, y: 0 }}
              animate={gameState === 'dealing' || gameState === 'revealing-dragon'
                ? { 
                    rotate: [15, -45, -45, 15], 
                    x: [0, -45, -45, 0], 
                    y: [0, 15, 15, 0] 
                  } 
                : winnerDeclared
                  ? {
                      rotate: [15, -65, -35, -65, -35, 15], // waving arm enthusiastically in celebration
                      x: [0, -10, -5, -10, -5, 0],
                      y: [0, -5, 0, -5, 0, 0]
                    }
                  : { rotate: 15, x: 0, y: 0 }
              }
              transition={{ 
                duration: (gameState === 'dealing' || gameState === 'revealing-dragon') ? 1.6 : 2, 
                repeat: winnerDeclared ? Infinity : 0,
                ease: "easeInOut" 
              }}
              className="absolute left-[-20px] top-[72px] sm:top-[88px] w-9 h-28 sm:w-11 sm:h-34 bg-gradient-to-b from-[#ffd1b3] to-[#e69d73] rounded-full origin-top border-l border-slate-950/20 shadow-lg"
              style={{ transformOrigin: 'top center' }}
            >
              {/* Sleek Black Sleeve with Golden Cuff */}
              <div className="w-full h-16 sm:h-20 bg-gradient-to-b from-[#0a0712] to-[#161224] rounded-t-full border-b border-yellow-500/40 relative">
                <div className="absolute bottom-0 inset-x-0 h-[2px] bg-yellow-400"></div>
              </div>
              {/* Dealing Card Back representation in hand during sweep */}
              {(gameState === 'dealing' || gameState === 'revealing-dragon') && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: 1 }}
                  transition={{ duration: 1.6 }}
                  className="absolute bottom-[-18px] left-[-6px] w-8 h-12 bg-blue-900 border border-yellow-400 rounded-xs flex items-center justify-center rotate-[-25deg] shadow-md"
                >
                  <div className="w-6 h-10 border border-white/20 rounded-xs bg-slate-950"></div>
                </motion.div>
              )}
            </motion.div>

            {/* Right Animated Arm (deals card or waves in celebration) */}
            <motion.div
              initial={{ rotate: -15, x: 0, y: 0 }}
              animate={gameState === 'dealing' || gameState === 'revealing-tiger'
                ? { 
                    rotate: [-15, 45, 45, -15], 
                    x: [0, 45, 45, 0], 
                    y: [0, 15, 15, 0] 
                  } 
                : winnerDeclared
                  ? {
                      rotate: [-15, 65, 35, 65, 35, -15], // waving arm enthusiastically in celebration
                      x: [0, 10, 5, 10, 5, 0],
                      y: [0, -5, 0, -5, 0, 0]
                    }
                  : { rotate: -15, x: 0, y: 0 }
              }
              transition={{ 
                duration: (gameState === 'dealing' || gameState === 'revealing-tiger') ? 1.6 : 2, 
                repeat: winnerDeclared ? Infinity : 0,
                ease: "easeInOut" 
              }}
              className="absolute right-[-20px] top-[72px] sm:top-[88px] w-9 h-28 sm:w-11 sm:h-34 bg-gradient-to-b from-[#ffd1b3] to-[#e69d73] rounded-full origin-top border-r border-slate-950/20 shadow-lg"
              style={{ transformOrigin: 'top center' }}
            >
              {/* Sleek Black Sleeve with Golden Cuff */}
              <div className="w-full h-16 sm:h-20 bg-gradient-to-b from-[#0a0712] to-[#161224] rounded-t-full border-b border-yellow-500/40 relative">
                <div className="absolute bottom-0 inset-x-0 h-[2px] bg-yellow-400"></div>
              </div>
              {/* Dealing Card Back representation in hand during sweep */}
              {(gameState === 'dealing' || gameState === 'revealing-tiger') && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.5 }}
                  animate={{ opacity: [0, 1, 1, 0], scale: 1 }}
                  transition={{ duration: 1.6 }}
                  className="absolute bottom-[-18px] right-[-6px] w-8 h-12 bg-orange-900 border border-yellow-400 rounded-xs flex items-center justify-center rotate-[25deg] shadow-md"
                >
                  <div className="w-6 h-10 border border-white/20 rounded-xs bg-slate-950"></div>
                </motion.div>
              )}
            </motion.div>

            {/* Skin tone face */}
            <div className="absolute top-10 w-16 h-16 sm:w-20 sm:h-20 bg-gradient-to-b from-[#ffe5d9] to-[#ffd1b3] rounded-full border border-slate-950/20 shadow-md"></div>
            {/* Bangs / elegant hairstyle front */}
            <div className="absolute top-8 w-18 h-9 sm:w-22 sm:h-11 bg-[#0a0712] rounded-b-md"></div>
            {/* Eyes & Smile (minimalistic, premium, and responsive to winning) */}
            <div className="absolute top-15 flex gap-4 sm:gap-5">
              <motion.span 
                animate={winnerDeclared 
                  ? { scaleY: 0.2, y: 1, rotate: -5 } // cute smiling squint
                  : { scaleY: 1, y: 0, rotate: 0 }
                }
                className="w-2.5 h-1.5 bg-slate-900 rounded-full"
              ></motion.span>
              <motion.span 
                animate={winnerDeclared 
                  ? { scaleY: 0.2, y: 1, rotate: 5 } // cute smiling squint
                  : { scaleY: 1, y: 0, rotate: 0 }
                }
                className="w-2.5 h-1.5 bg-slate-900 rounded-full"
              ></motion.span>
            </div>
            {/* Speaking/mouth animation when talking, and wide cheerful smile when someone wins! */}
            <motion.div 
              animate={winnerDeclared
                ? { scaleX: 1.4, scaleY: 1.4, y: 1 } // cheerful happy smile
                : gameState === 'betting' || gameState === 'dealing'
                  ? { scaleY: [1, 1.8, 1, 1.8, 1], borderRadius: ["50% 50% 50% 50%", "30% 30% 70% 70%", "50% 50% 50% 50%"] }
                  : { scaleY: 1 }
              }
              transition={winnerDeclared ? { duration: 0.3 } : { repeat: 4, duration: 0.4 }}
              className="absolute top-20 w-4 h-2 bg-red-600 rounded-b-full border-t border-red-700 shadow-inner"
            ></motion.div>

            {/* Classy black dress with golden floral embroidery and keyhole neckline (From Screenshot!) */}
            <div className="absolute bottom-0 w-36 h-22 sm:w-44 sm:h-26 bg-gradient-to-t from-slate-950 via-[#120e24] to-[#0d0718] rounded-t-3xl border-t-2 border-yellow-500/30 flex flex-col items-center justify-start pt-1.5 shadow-2xl overflow-hidden">
              {/* Keyhole Neckline cut-out with skin tone behind */}
              <div className="w-11 h-8 bg-[#ffd1b3] rounded-b-full border border-slate-950/10 flex items-end justify-center relative overflow-hidden">
                {/* Black cleavage line shadow */}
                <div className="w-[1.5px] h-5 bg-red-950/30 mb-0.5"></div>
              </div>
              
              {/* Golden floral embroidery around the neckline */}
              <div className="absolute top-6 inset-x-3 flex justify-between px-1 opacity-90 pointer-events-none">
                {/* Elegant golden curves */}
                <svg viewBox="0 0 40 15" className="w-12 h-6 text-yellow-400">
                  <path fill="none" stroke="currentColor" strokeWidth="1" d="M2,10 Q10,2 20,12 Q30,2 38,10" />
                  <circle cx="20" cy="12" r="1.5" fill="currentColor" />
                  <circle cx="10" cy="6" r="1" fill="currentColor" />
                  <circle cx="30" cy="6" r="1" fill="currentColor" />
                </svg>
                <svg viewBox="0 0 40 15" className="w-12 h-6 text-yellow-400 scale-x-[-1]">
                  <path fill="none" stroke="currentColor" strokeWidth="1" d="M2,10 Q10,2 20,12 Q30,2 38,10" />
                  <circle cx="20" cy="12" r="1.5" fill="currentColor" />
                  <circle cx="10" cy="6" r="1" fill="currentColor" />
                  <circle cx="30" cy="6" r="1" fill="currentColor" />
                </svg>
              </div>

              {/* Gold borders on shoulder straps */}
              <div className="absolute left-2 top-2 w-4 h-14 border-r border-yellow-500/30 rotate-12"></div>
              <div className="absolute right-2 top-2 w-4 h-14 border-l border-yellow-500/30 -rotate-12"></div>
            </div>
          </div>
        </motion.div>

        {/* Circular Live Countdown Timer Arc (Top Right) */}
        <div className="absolute right-5 top-5 flex items-center justify-center">
          <div className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-slate-950/90 border-2 border-slate-800 flex items-center justify-center shadow-lg">
            {/* Progress Circle SVG */}
            <svg className="absolute inset-0 w-full h-full -rotate-90">
              <circle
                cx="50%"
                cy="50%"
                r="44%"
                stroke={gameState === 'betting' ? (countdown <= 4 ? '#ef4444' : '#22c55e') : '#64748b'}
                strokeWidth="4"
                fill="transparent"
                strokeDasharray="100"
                strokeDashoffset={gameState === 'betting' ? 100 - (countdown / 15) * 100 : 100}
                className="transition-all duration-1000 ease-linear"
              />
            </svg>
            <div className="flex flex-col items-center">
              <span className={`text-lg sm:text-xl font-display font-black leading-none ${
                gameState === 'betting' && countdown <= 4 ? 'text-red-500 animate-pulse' : 'text-white'
              }`}>
                {gameState === 'betting' ? countdown : 'X'}
              </span>
              <span className="text-[7px] text-slate-500 font-mono tracking-widest uppercase">SEC</span>
            </div>
          </div>
        </div>

        {/* 3D Black felt table in perspective */}
        <div className="absolute bottom-0 inset-x-0 h-24 sm:h-30 bg-gradient-to-t from-[#090611] to-[#140e24] rounded-t-[100px] border-t-4 border-yellow-600/30 flex justify-between items-center px-6 md:px-24 overflow-hidden z-20">
          
          {/* Golden Chinese Dragon Felt Sketch (Left side under Dragon) */}
          <div className="absolute left-8 bottom-1 w-32 h-24 opacity-35 pointer-events-none select-none text-yellow-500/70">
            <svg viewBox="0 0 120 90" className="w-full h-full">
              {/* Artistic flowing dragon sketch */}
              <path fill="none" stroke="currentColor" strokeWidth="1.2" d="M10,45 Q20,15 45,25 Q35,45 60,55 Q80,45 105,35" strokeLinecap="round" />
              <path fill="none" stroke="currentColor" strokeWidth="1" d="M15,48 Q25,22 42,29 M50,28 Q70,22 90,20 Q100,30 85,45" strokeLinecap="round" />
              <path fill="none" stroke="currentColor" strokeWidth="0.8" d="M8,42 L16,40 L12,48 M102,30 L110,36 L104,42" />
              {/* Back whiskers & horns */}
              <path fill="none" stroke="currentColor" strokeWidth="1.2" d="M22,32 Q15,10 10,12 M30,35 Q25,12 20,15" />
              {/* Detailed scale hints */}
              <path d="M25,35 L28,38 M30,32 L33,35 M35,29 L38,32" stroke="currentColor" strokeWidth="1" />
              <path d="M55,38 L58,41 M60,35 L63,38 M65,32 L68,35" stroke="currentColor" strokeWidth="1" />
            </svg>
          </div>

          {/* Golden Chinese Tiger Felt Sketch (Right side under Tiger) */}
          <div className="absolute right-8 bottom-1 w-32 h-24 opacity-35 pointer-events-none select-none text-yellow-500/70 scale-x-[-1]">
            <svg viewBox="0 0 120 90" className="w-full h-full">
              {/* Artistic crouched tiger sketch */}
              <path fill="none" stroke="currentColor" strokeWidth="1.2" d="M10,45 Q20,15 45,25 Q35,45 60,55 Q80,45 105,35" strokeLinecap="round" />
              <path fill="none" stroke="currentColor" strokeWidth="1" d="M15,48 Q25,22 42,29 M50,28 Q70,22 90,20 Q100,30 85,45" strokeLinecap="round" />
              <path fill="none" stroke="currentColor" strokeWidth="0.8" d="M8,42 L16,40 L12,48 M102,30 L110,36 L104,42" />
              {/* Tiger Stripes line representation */}
              <path d="M30,30 L26,38 M35,27 L31,35 M40,24 L36,32" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              <path d="M60,32 L56,40 M65,29 L61,37 M70,26 L66,34" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
            </svg>
          </div>

          {/* Green "Place Your Bets" / "No More Bets" bar exactly like the screenshot! */}
          <div className="absolute bottom-1 left-1/2 -translate-x-1/2 z-20 flex justify-center items-center">
            <motion.div 
              animate={gameState === 'betting' 
                ? { scale: [1, 1.03, 1], filter: ["drop-shadow(0 0 4px rgba(34,197,94,0.4))", "drop-shadow(0 0 12px rgba(34,197,94,0.8))", "drop-shadow(0 0 4px rgba(34,197,94,0.4))"] }
                : {}
              }
              transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
              className={`px-8 py-1 rounded-full border text-center font-display font-black text-[10px] sm:text-xs tracking-widest shadow-xl transition-all duration-300 ${
                gameState === 'betting'
                  ? 'bg-gradient-to-r from-emerald-600 to-green-500 text-white border-green-400'
                  : 'bg-gradient-to-r from-red-800 to-rose-700 text-white border-red-500'
              }`}
            >
              {gameState === 'betting' ? 'PLACE YOUR BETS' : 'NO MORE BETS'}
            </motion.div>
          </div>
          
          {/* Discard Tray on the left */}
          <div className="w-12 h-14 bg-slate-900 border border-slate-700 rounded shadow-md flex flex-col justify-end p-1 z-10">
            <div className="w-full h-1 bg-yellow-500/20 rounded"></div>
            <span className="text-[7px] text-slate-500 font-mono text-center">DISCARD</span>
          </div>

          {/* Cards spots dealt on Felt */}
          <div className="flex items-center gap-12 sm:gap-20 z-10">
            {/* Dragon card felt spot */}
            <div className="flex flex-col items-center relative">
              <span className="text-[9px] text-blue-400 font-mono font-bold tracking-widest mb-1">DRAGON</span>
              <div className="relative">
                <CardItem card={dragonCard} revealed={dragonRevealed} label="" side="dragon" />
                {winningSide === 'D' && winnerDeclared && (
                  <motion.div 
                    className="absolute -inset-1.5 border-2 border-yellow-400 rounded-xl shadow-[0_0_20px_rgba(250,204,21,0.8)]"
                    animate={{ scale: [1, 1.04, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  />
                )}
              </div>
            </div>

            {/* Tiger card felt spot */}
            <div className="flex flex-col items-center relative">
              <span className="text-[9px] text-orange-400 font-mono font-bold tracking-widest mb-1">TIGER</span>
              <div className="relative">
                <CardItem card={tigerCard} revealed={tigerRevealed} label="" side="tiger" />
                {winningSide === 'T' && winnerDeclared && (
                  <motion.div 
                    className="absolute -inset-1.5 border-2 border-yellow-400 rounded-xl shadow-[0_0_20px_rgba(250,204,21,0.8)]"
                    animate={{ scale: [1, 1.04, 1] }}
                    transition={{ repeat: Infinity, duration: 1 }}
                  />
                )}
              </div>
            </div>
          </div>

          {/* Multi-deck Dealing shoe on the right */}
          <div className="w-14 h-16 bg-gradient-to-br from-slate-800 to-slate-950 border border-slate-600 rounded-lg shadow-xl relative overflow-hidden flex flex-col justify-center items-center rotate-12 z-10">
            {/* Blue back lines representing stacked cards */}
            <div className="absolute inset-x-2 top-2 bottom-6 bg-blue-900 border border-blue-400 rounded-xs flex flex-col gap-0.5 p-0.5">
              <div className="w-full h-1 bg-blue-300 opacity-40"></div>
              <div className="w-full h-1 bg-blue-300 opacity-40"></div>
              <div className="w-full h-1 bg-blue-300 opacity-40"></div>
            </div>
            <span className="text-[6px] text-yellow-400/80 font-mono absolute bottom-1 uppercase font-bold">DEAL SHOE</span>
          </div>

        </div>

      </div>

      {/* 2. Main Betting Board (Aligns perfectly with screenshots!) */}
      <div className="grid grid-cols-12 gap-0 relative bg-[#090514] select-none h-[155px] sm:h-[180px]">
        
        {/* DRAGON Betting Box (Col span 5) - Deep Ruby Red */}
        <div 
          onClick={() => onPlaceBet('dragon')}
          className={`col-span-5 relative cursor-pointer transition-all duration-300 flex flex-col justify-between p-2 sm:p-3 select-none overflow-hidden ${
            winningSide === 'D' && winnerDeclared 
              ? 'bg-[#5e0909] border-y border-l border-red-500 shadow-inner' 
              : 'bg-[#3b0606] hover:bg-[#4d0909] border-y border-l border-red-950/50'
          }`}
        >
          {/* Subtle coiling golden dragon lines in the background */}
          <div className="absolute inset-0 opacity-15 pointer-events-none flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-32 h-32 text-yellow-500">
              <path fill="currentColor" d="M10,50 Q15,20 40,30 Q30,45 50,55 Q60,40 85,50 Q65,65 50,75 Q35,80 10,50 Z" />
            </svg>
          </div>

          {/* Left top percentage circle & active values */}
          <div className="flex justify-between items-start z-10">
            {/* Round % Badge exactly like screenshot */}
            <div className="w-8 h-8 rounded-full bg-black/60 border border-red-600/30 flex items-center justify-center shadow-lg">
              <span className="text-[10px] font-black text-red-500 font-mono">
                {dragonPercentage}%
              </span>
            </div>

            {/* Total bet stats */}
            <div className="flex flex-col text-right">
              <span className="text-[8px] text-red-400/70 font-mono uppercase tracking-wider font-semibold">TOTAL BETS</span>
              <span className="text-xs sm:text-sm font-black text-white font-mono leading-none">
                Rs {totalBets.dragon.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Huge Elegant Serif/Roman Text: DRAGON (Exact same look) */}
          <div className="flex flex-col items-center justify-center my-auto z-10">
            <span className="text-xl sm:text-3xl font-serif font-black tracking-widest text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              DRAGON
            </span>
            <span className="text-[10px] font-semibold text-red-400/80 -mt-1 tracking-widest uppercase">1:1</span>
          </div>

          {/* Bottom user status */}
          <div className="flex justify-between items-end z-10 mt-auto">
            {myBets.dragon > 0 ? (
              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="bg-yellow-500/20 border border-yellow-500/40 rounded px-1.5 py-0.5 text-[8px] font-black text-yellow-400 font-mono shadow"
              >
                MY BET: Rs {myBets.dragon}
              </motion.div>
            ) : (
              <span className="text-[8px] text-slate-500 font-mono">Rate: 1:1</span>
            )}
          </div>

          {/* Stacked bet chips animation layer */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <AnimatePresence>
              {bets.filter(b => b.type === 'dragon').map((bet) => (
                <motion.div
                  key={bet.id}
                  initial={{ 
                    x: bet.x - 100, 
                    y: bet.y - 120, 
                    scale: 1.5,
                    opacity: 0,
                    rotate: Math.random() * 360
                  }}
                  animate={{ 
                    x: bet.x, 
                    y: bet.y, 
                    scale: 0.75,
                    opacity: 1,
                    rotate: bet.x % 180
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 180, damping: 15 }}
                  className={`absolute w-7 h-7 rounded-full bg-gradient-to-br ${getChipStyle(bet.chipValue)} flex items-center justify-center border border-white/20 shadow-lg text-[8px] font-black font-mono ${getChipTextColor(bet.chipValue)}`}
                  style={{ left: `${bet.x}%`, top: `${bet.y}%` }}
                >
                  {getChipLabel(bet.chipValue)}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* TIE / SUITED TIE Roulette Circle Center (Col span 2) */}
        <div 
          className="col-span-2 relative border-y border-slate-900 bg-[#06150e] flex flex-col items-center justify-center p-1 select-none"
        >
          {/* Beautiful Roulette Segmented Circle representing Tie Slots */}
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full border-2 border-emerald-500/30 bg-[#031c10] flex flex-col overflow-hidden shadow-lg relative">
            
            {/* Top Semi-circle: TIE 11:1 */}
            <div 
              onClick={() => onPlaceBet('tie')}
              className={`h-1/2 w-full border-b border-emerald-500/20 hover:bg-emerald-950/40 transition-colors flex flex-col justify-center items-center cursor-pointer p-0.5 ${
                winningSide === 'Tie' && winnerDeclared ? 'bg-emerald-900/60' : ''
              }`}
            >
              <span className="text-[7px] text-emerald-400 font-mono tracking-widest leading-none">TIE</span>
              <span className="text-[9px] font-black text-white leading-none">11:1</span>
              <span className="text-[6px] text-emerald-500/80 font-mono mt-0.5">Rs {formatBet(totalBets.tie)}</span>
            </div>

            {/* Middle Divider bar exactly like screenshot */}
            <div className="h-[1px] w-full bg-emerald-500/40 relative z-10 flex justify-center">
              <div className="absolute -top-1.5 bg-black px-1 rounded-full text-[6px] font-bold text-emerald-400">
                {tiePercentage}%
              </div>
            </div>

            {/* Bottom Semi-circle: SUITED TIE 50:1 */}
            <div 
              onClick={() => onPlaceBet('tie')}
              className="h-1/2 w-full hover:bg-emerald-950/40 transition-colors flex flex-col justify-center items-center cursor-pointer p-0.5"
            >
              <span className="text-[6px] text-emerald-400 font-mono tracking-tighter leading-none">SUITED TIE</span>
              <span className="text-[9px] font-black text-yellow-400 leading-none">50:1</span>
              <span className="text-[5px] text-emerald-500/60 font-mono mt-0.5">Rate: 1:50</span>
            </div>

          </div>

          {/* User's active tie bets indicator */}
          {myBets.tie > 0 && (
            <div className="absolute bottom-1 bg-yellow-400 text-slate-950 text-[7px] font-black px-1.5 py-0.5 rounded shadow">
              My Tie: Rs {myBets.tie}
            </div>
          )}

          {/* Stacked bets in Tie sector */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <AnimatePresence>
              {bets.filter(b => b.type === 'tie').map((bet) => (
                <motion.div
                  key={bet.id}
                  initial={{ 
                    x: bet.x - 20, 
                    y: bet.y - 120, 
                    scale: 1.5,
                    opacity: 0,
                    rotate: Math.random() * 360
                  }}
                  animate={{ 
                    x: bet.x, 
                    y: bet.y, 
                    scale: 0.7,
                    opacity: 1,
                    rotate: bet.x % 180
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 180, damping: 15 }}
                  className={`absolute w-7 h-7 rounded-full bg-gradient-to-br ${getChipStyle(bet.chipValue)} flex items-center justify-center border border-white/20 shadow-lg text-[8px] font-black font-mono ${getChipTextColor(bet.chipValue)}`}
                  style={{ left: `${bet.x}%`, top: `${bet.y}%` }}
                >
                  {getChipLabel(bet.chipValue)}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

        {/* TIGER Betting Box (Col span 5) - Golden Amber */}
        <div 
          onClick={() => onPlaceBet('tiger')}
          className={`col-span-5 relative cursor-pointer transition-all duration-300 flex flex-col justify-between p-2 sm:p-3 select-none overflow-hidden ${
            winningSide === 'T' && winnerDeclared 
              ? 'bg-[#5e4709] border-y border-r border-yellow-500 shadow-inner' 
              : 'bg-[#3b2b06] hover:bg-[#4d3a09] border-y border-r border-yellow-950/50'
          }`}
        >
          {/* Subtle tiger face sketch in the background */}
          <div className="absolute inset-0 opacity-15 pointer-events-none flex items-center justify-center">
            <svg viewBox="0 0 100 100" className="w-32 h-32 text-yellow-500">
              <path fill="currentColor" d="M90,50 Q85,20 60,30 Q70,45 50,55 Q40,40 15,50 Q35,65 50,75 Q65,80 90,50 Z" />
            </svg>
          </div>

          {/* Right top percentage circle & active values */}
          <div className="flex justify-between items-start z-10">
            {/* Total bet stats */}
            <div className="flex flex-col text-left">
              <span className="text-[8px] text-yellow-400/70 font-mono uppercase tracking-wider font-semibold">TOTAL BETS</span>
              <span className="text-xs sm:text-sm font-black text-white font-mono leading-none">
                Rs {totalBets.tiger.toLocaleString()}
              </span>
            </div>

            {/* Round % Badge exactly like screenshot */}
            <div className="w-8 h-8 rounded-full bg-black/60 border border-yellow-600/30 flex items-center justify-center shadow-lg">
              <span className="text-[10px] font-black text-yellow-500 font-mono">
                {tigerPercentage}%
              </span>
            </div>
          </div>

          {/* Huge Elegant Serif/Roman Text: TIGER (Exact same look) */}
          <div className="flex flex-col items-center justify-center my-auto z-10">
            <span className="text-xl sm:text-3xl font-serif font-black tracking-widest text-white drop-shadow-[0_2px_4px_rgba(0,0,0,0.9)]">
              TIGER
            </span>
            <span className="text-[10px] font-semibold text-yellow-400/80 -mt-1 tracking-widest uppercase">1:1</span>
          </div>

          {/* Bottom user status */}
          <div className="flex justify-between items-end z-10 mt-auto">
            {myBets.tiger > 0 ? (
              <motion.div 
                initial={{ scale: 0.8 }}
                animate={{ scale: 1 }}
                className="bg-yellow-500/20 border border-yellow-500/40 rounded px-1.5 py-0.5 text-[8px] font-black text-yellow-400 font-mono shadow"
              >
                MY BET: Rs {myBets.tiger}
              </motion.div>
            ) : (
              <span className="text-[8px] text-slate-500 font-mono">Rate: 1:1</span>
            )}
          </div>

          {/* Stacked bets chips layer */}
          <div className="absolute inset-0 pointer-events-none z-0">
            <AnimatePresence>
              {bets.filter(b => b.type === 'tiger').map((bet) => (
                <motion.div
                  key={bet.id}
                  initial={{ 
                    x: bet.x + 100, 
                    y: bet.y - 120, 
                    scale: 1.5,
                    opacity: 0,
                    rotate: Math.random() * 360
                  }}
                  animate={{ 
                    x: bet.x, 
                    y: bet.y, 
                    scale: 0.75,
                    opacity: 1,
                    rotate: bet.x % 180
                  }}
                  exit={{ scale: 0, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 180, damping: 15 }}
                  className={`absolute w-7 h-7 rounded-full bg-gradient-to-br ${getChipStyle(bet.chipValue)} flex items-center justify-center border border-white/20 shadow-lg text-[8px] font-black font-mono ${getChipTextColor(bet.chipValue)}`}
                  style={{ left: `${bet.x}%`, top: `${bet.y}%` }}
                >
                  {getChipLabel(bet.chipValue)}
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        </div>

      </div>

      {/* 3. Stat/Indicator Footer Row (Exact copy of the screenshot's statistics strip!) */}
      <div className="bg-[#05030d] border-t border-yellow-600/10 py-1.5 px-4 flex flex-wrap gap-x-6 gap-y-2 items-center justify-between text-xs text-slate-400 font-mono">
        {/* Left historic indicators */}
        <div className="flex items-center gap-3">
          <span className="text-[10px] text-slate-500"># 130</span>
          
          <div className="flex items-center gap-1">
            <span className="w-5 h-5 rounded-full bg-blue-600 border border-blue-400/20 text-white flex items-center justify-center font-bold text-[9px]">D</span>
            <span className="text-slate-300 font-bold">53</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="w-5 h-5 rounded-full bg-yellow-600 border border-yellow-400/20 text-white flex items-center justify-center font-bold text-[9px]">T</span>
            <span className="text-slate-300 font-bold">71</span>
          </div>

          <div className="flex items-center gap-1">
            <span className="w-5 h-5 rounded-full bg-emerald-600 border border-emerald-400/20 text-white flex items-center justify-center font-bold text-[9px]">T</span>
            <span className="text-slate-300 font-bold">6</span>
          </div>
        </div>

        {/* Right predictive indicators */}
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-500">D?</span>
            <span className="w-3.5 h-3.5 rounded-full border border-red-500 bg-red-950/20"></span>
            <span className="w-3.5 h-3.5 rounded-full bg-yellow-500/40"></span>
            <span className="text-[9px] text-slate-500">✏️</span>
          </div>
          
          <div className="flex items-center gap-1.5">
            <span className="text-[10px] text-slate-500">T?</span>
            <span className="w-3.5 h-3.5 rounded-full bg-red-500/40"></span>
            <span className="w-3.5 h-3.5 rounded-full border border-yellow-500 bg-yellow-950/20"></span>
            <span className="text-[9px] text-slate-500">✏️</span>
          </div>
        </div>
      </div>

      {/* 4. Beautiful RESULTS Card announcement overlay (Sem to sem!) */}
      <AnimatePresence>
        {winnerDeclared && winningSide && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center z-30 bg-black/75 backdrop-blur-xs select-none"
          >
            {/* The main golden-bordered container card */}
            <motion.div 
              initial={{ scale: 0.7, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.7, y: 30 }}
              className="relative w-[230px] h-[250px] rounded-[24px] overflow-hidden border-[4px] border-yellow-500/90 shadow-[0_0_40px_rgba(234,179,8,0.4)] flex flex-col items-center bg-[#0d0718]"
            >
              
              {/* RESULTS yellow banner tab at the top of the card */}
              <div className="absolute top-0 left-1/2 -translate-x-1/2 bg-gradient-to-b from-yellow-400 to-amber-500 border-b border-yellow-600 px-5 py-1 rounded-b-xl shadow-sm z-20">
                <span className="text-[9px] font-sans font-black tracking-widest text-slate-950 uppercase">
                  RESULTS
                </span>
              </div>
              
              {/* Dynamic Winner Image (Roaring Tiger or Coiling Dragon) inside the card body */}
              <div className="w-full h-full relative flex items-center justify-center">
                {winningSide === 'T' ? (
                  // Siberian Tiger win backdrop
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(249,115,22,0.4)_0%,transparent_80%)]">
                    {/* Stylized realistic tiger image using glowing red-orange vector flame paths */}
                    <div className="w-full h-full flex items-center justify-center scale-90 relative opacity-95">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-orange-500">
                        {/* Core Tiger Face Illustration and flaming aura */}
                        <defs>
                          <radialGradient id="tigerGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#ea580c" stopOpacity="0.8" />
                            <stop offset="50%" stopColor="#ca8a04" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#0d0718" stopOpacity="0" />
                          </radialGradient>
                        </defs>
                        <rect x="0" y="0" width="100" height="100" fill="url(#tigerGlow)" />
                        
                        {/* Tiger silhouette & fiery outlines */}
                        <path fill="#f97316" d="M30,75 Q40,60 35,45 Q40,40 50,40 Q60,40 65,45 Q60,60 70,75 Q50,85 30,75 Z" opacity="0.3" />
                        <path fill="#ca8a04" d="M40,48 Q42,42 50,43 Q58,42 60,48 Q50,55 40,48 Z" />
                        <path fill="#ffffff" d="M42,50 Q50,58 58,50 Q50,62 42,50 Z" /> {/* White roaring mouth and fangs */}
                        <circle cx="43" cy="42" r="2" fill="#ef4444" /> {/* Evil red glowing eyes */}
                        <circle cx="57" cy="42" r="2" fill="#ef4444" />
                        <path stroke="#f59e0b" strokeWidth="2.5" fill="none" d="M50,22 L50,32 M42,25 Q50,28 58,25 M32,32 Q50,38 68,32 M45,35 L55,35" /> {/* Forehead stripes */}
                      </svg>

                      {/* Giant floating typography overlay: TIGER */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-sans font-black tracking-widest text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.95)] stroke-black uppercase" style={{ WebkitTextStroke: '1.5px #000' }}>
                          TIGER
                        </span>
                      </div>
                    </div>
                  </div>
                ) : winningSide === 'D' ? (
                  // Imperial Dragon win backdrop
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(59,130,246,0.4)_0%,transparent_80%)]">
                    <div className="w-full h-full flex items-center justify-center scale-90 relative opacity-95">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-blue-500">
                        <defs>
                          <radialGradient id="dragonGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#2563eb" stopOpacity="0.8" />
                            <stop offset="50%" stopColor="#4f46e5" stopOpacity="0.4" />
                            <stop offset="100%" stopColor="#0d0718" stopOpacity="0" />
                          </radialGradient>
                        </defs>
                        <rect x="0" y="0" width="100" height="100" fill="url(#dragonGlow)" />
                        
                        {/* Coiling fire dragon */}
                        <path fill="#3b82f6" d="M15,50 Q25,15 50,25 Q35,45 60,45 Q75,25 85,50 Q70,75 50,65 Q30,75 15,50 Z" opacity="0.3" />
                        <circle cx="45" cy="30" r="2.5" fill="#ef4444" />
                        <circle cx="55" cy="30" r="2.5" fill="#ef4444" />
                        <path stroke="#60a5fa" strokeWidth="2" fill="none" d="M30,35 Q50,45 70,35 M20,50 Q50,65 80,50" />
                      </svg>

                      {/* Giant floating typography overlay: DRAGON */}
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-sans font-black tracking-widest text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.95)] stroke-black uppercase" style={{ WebkitTextStroke: '1.5px #000' }}>
                          DRAGON
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  // Tie backdrop
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(16,185,129,0.4)_0%,transparent_80%)]">
                    <div className="w-full h-full flex items-center justify-center scale-90 relative opacity-95">
                      <svg viewBox="0 0 100 100" className="w-full h-full text-emerald-500">
                        <defs>
                          <radialGradient id="tieGlow" cx="50%" cy="50%" r="50%">
                            <stop offset="0%" stopColor="#059669" stopOpacity="0.8" />
                            <stop offset="100%" stopColor="#0d0718" stopOpacity="0" />
                          </radialGradient>
                        </defs>
                        <rect x="0" y="0" width="100" height="100" fill="url(#tieGlow)" />
                        <circle cx="50" cy="50" r="20" stroke="#fbbf24" strokeWidth="3" fill="transparent" />
                      </svg>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-3xl font-sans font-black tracking-widest text-white drop-shadow-[0_4px_8px_rgba(0,0,0,0.95)] stroke-black uppercase" style={{ WebkitTextStroke: '1.5px #000' }}>
                          TIE
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                {/* Smaller micro-text showing round and card counts at bottom of result card */}
                <div className="absolute bottom-4 bg-black/80 border border-yellow-500/20 rounded-xl px-3 py-1 flex items-center gap-4 shadow-md">
                  <div className="flex flex-col items-center">
                    <span className="text-[7px] text-blue-400 font-bold uppercase">DRAGON</span>
                    <span className="text-sm font-black text-white font-mono leading-none">
                      {dragonCard ? `${dragonCard.value === 1 ? 'A' : dragonCard.value === 11 ? 'J' : dragonCard.value === 12 ? 'Q' : dragonCard.value === 13 ? 'K' : dragonCard.value}` : '-'}
                    </span>
                  </div>
                  <div className="w-[1px] h-4 bg-yellow-500/20"></div>
                  <div className="flex flex-col items-center">
                    <span className="text-[7px] text-orange-400 font-bold uppercase">TIGER</span>
                    <span className="text-sm font-black text-white font-mono leading-none">
                      {tigerCard ? `${tigerCard.value === 1 ? 'A' : tigerCard.value === 11 ? 'J' : tigerCard.value === 12 ? 'Q' : tigerCard.value === 13 ? 'K' : tigerCard.value}` : '-'}
                    </span>
                  </div>
                </div>

              </div>

            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. Celebratory Particle Explosion Layer */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden z-40">
        <AnimatePresence>
          {particles.map((p) => (
            <motion.div
              key={p.id}
              initial={{ 
                x: `${p.x}%`, 
                y: `${p.y}%`, 
                scale: 0, 
                opacity: 1,
                rotate: 0 
              }}
              animate={{ 
                x: `calc(${p.x}% + ${p.destX}px)`, 
                y: `calc(${p.y}% + ${p.destY}px)`, 
                scale: [1, 1.4, 0.5, 0], 
                opacity: [1, 1, 0.8, 0],
                rotate: p.rotation
              }}
              exit={{ opacity: 0 }}
              transition={{ 
                duration: 1.6 + Math.random() * 0.8, 
                delay: p.delay,
                ease: [0.1, 0.8, 0.3, 1] // Firework blast outwards with deceleration
              }}
              className={`absolute ${p.color} ${
                p.shape === 'circle' 
                  ? 'rounded-full shadow-[0_0_10px_rgba(255,255,255,0.7)]' 
                  : p.shape === 'square'
                    ? 'rounded-xs rotate-45 shadow-[0_0_8px_rgba(255,255,255,0.4)]'
                    : 'shadow-[0_0_12px_rgba(250,204,21,0.8)]'
              }`}
              style={{
                width: `${p.size}px`,
                height: `${p.size}px`,
                transform: 'translate(-50%, -50%)',
              }}
            >
              {p.shape === 'star' && (
                <div className="w-full h-full flex items-center justify-center text-white font-extrabold leading-none select-none text-[10px] sm:text-[12px] filter drop-shadow-[0_0_2px_rgba(0,0,0,0.5)]">
                  ✦
                </div>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

    </div>
  );
}
export { GameBoard };

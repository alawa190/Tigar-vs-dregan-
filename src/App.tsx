import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Player, GameState, Bet, BetType, Card, BeadRoadItem, ChatMessage 
} from './types';
import { soundManager } from './utils/sound';
import BeadRoad from './components/BeadRoad';
import ChipSelector from './components/ChipSelector';
import AvatarList from './components/AvatarList';
import LiveChat from './components/LiveChat';
import GameBoard from './components/GameBoard';
import { Volume2, VolumeX, BookOpen, Coins, HelpCircle, Trophy } from 'lucide-react';

// Predefined names & avatar setups for simulated multiplayer guests
const BOT_NAMES = [
  'Guest2767968',
  'Guest39850',
  'Guest2749803',
  'Guest5765907',
  'Guest2759120',
  'Guest2731182'
];

const PREDEFINED_BOT_MESSAGES = [
  'Dragon is on a roll! 🐉',
  'Tiger is coming next, mark my words.',
  'Puttin 1K on Tie! 💸',
  'Wow, what a close match!',
  'I lost my last bet, hope tiger wins this.',
  'Tie rate is 75%, let us go!',
  'Streak of 4 Tigers! Let us break it!',
  'Who is betting on Dragon with me? 🔥',
  'My balance is getting huge today!',
  'Nice dealer card flip! 🔥',
  'Always bet on tie for high payout! 🏆',
  'Dragon vs Tiger is my favorite game'
];

const DEALER_MESSAGES = [
  'Welcome to the Royal Club Table!',
  'Place your bets now, ladies and gentlemen!',
  'Betting is open! Good luck!',
  'Be quick! Only a few seconds left to bet!',
  'No more bets! Let the dealer reveal the cards.'
];

export default function App() {
  // Sound Muted state
  const [isMuted, setIsMuted] = useState(false);
  const [showRules, setShowRules] = useState(false);

  // My Balance
  const [myBalance, setMyBalance] = useState(25000);
  const [selectedChip, setSelectedChip] = useState(100);

  // Simulated Guests (3 left, 3 right)
  const [guests, setGuests] = useState<Player[]>([
    { id: 'bot-1', name: 'Guest2767968', avatarUrl: '', balance: 77580 },
    { id: 'bot-2', name: 'Guest39850', avatarUrl: '', balance: 54200 },
    { id: 'bot-3', name: 'Guest2749803', avatarUrl: '', balance: 12300 },
    { id: 'bot-4', name: 'Guest5765907', avatarUrl: '', balance: 8850 },
    { id: 'bot-5', name: 'Guest2759120', avatarUrl: '', balance: 93400 },
    { id: 'bot-6', name: 'Guest2731182', avatarUrl: '', balance: 35100 },
  ]);

  // Game Loop states
  const [gameState, setGameState] = useState<GameState>('betting');
  const [countdown, setCountdown] = useState(15);
  const [bets, setBets] = useState<Bet[]>([]);
  
  // Accumulated statistics
  const [myBets, setMyBets] = useState<Record<BetType, number>>({ dragon: 0, tie: 0, tiger: 0 });
  const [totalBets, setTotalBets] = useState<Record<BetType, number>>({ dragon: 12000, tie: 1500, tiger: 18000 });

  // Cards
  const [dragonCard, setDragonCard] = useState<Card | null>(null);
  const [tigerCard, setTigerCard] = useState<Card | null>(null);
  const [dragonRevealed, setDragonRevealed] = useState(false);
  const [tigerRevealed, setTigerRevealed] = useState(false);

  // Winner calculation
  const [winningSide, setWinningSide] = useState<'D' | 'T' | 'Tie' | null>(null);
  const [winnerDeclared, setWinnerDeclared] = useState(false);

  // Bead Road pre-populated history
  const [beadRoadHistory, setBeadRoadHistory] = useState<BeadRoadItem[]>([
    { id: 'h1', winner: 'D' },
    { id: 'h2', winner: 'T' },
    { id: 'h3', winner: 'T' },
    { id: 'h4', winner: 'D' },
    { id: 'h5', winner: 'Tie' },
    { id: 'h6', winner: 'T' },
    { id: 'h7', winner: 'D' },
    { id: 'h8', winner: 'D' },
    { id: 'h9', winner: 'T' },
    { id: 'h10', winner: 'D' },
  ]);

  // Live Chat
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    { id: 'm1', sender: 'Dealer', text: 'Welcome to Dragon vs Tiger Royal Club! Have a seat and enjoy the game.', time: '18:10' },
    { id: 'm2', sender: 'Guest2759120', text: 'Hey guys! Dragon looks strong today!', time: '18:11' },
  ]);

  // Refs for background bot interval
  const botIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const chatIntervalRef = useRef<NodeJS.Timeout | null>(null);

  // Toggle Mute
  const handleToggleMute = () => {
    const nextMute = !isMuted;
    setIsMuted(nextMute);
    soundManager.setMuted(nextMute);
  };

  // Pre-seed some chat action
  const addChat = (sender: string, text: string) => {
    const timeStr = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setChatMessages((prev) => [
      ...prev,
      {
        id: Math.random().toString(),
        sender,
        text,
        time: timeStr
      }
    ].slice(-50)); // Keep last 50
  };

  // Reset bead road history
  const handleResetBeadRoad = () => {
    setBeadRoadHistory([]);
    addChat('System', 'Bead road statistical history has been reset.');
  };

  // Refill balance if zero
  const handleRefillBalance = () => {
    setMyBalance((prev) => prev + 10000);
    soundManager.playBell();
    addChat('System', 'You received an instant refill of Rs 10,000!');
  };

  // Bot random betting simulation during 'betting' phase
  useEffect(() => {
    if (gameState === 'betting') {
      botIntervalRef.current = setInterval(() => {
        // Randomly pick a bot
        const botIndex = Math.floor(Math.random() * guests.length);
        const bot = guests[botIndex];
        
        // Pick a random chip value the bot can afford
        const chipValues = [20, 100, 200, 1000];
        const chipValue = chipValues[Math.floor(Math.random() * chipValues.length)];

        if (bot.balance >= chipValue) {
          // Bet types weightings: Dragon (45%), Tiger (45%), Tie (10%)
          const roll = Math.random();
          let type: BetType = 'dragon';
          if (roll > 0.45 && roll <= 0.90) type = 'tiger';
          else if (roll > 0.90) type = 'tie';

          // Coordinates inside the bet slots
          const x = 20 + Math.random() * 60; // 20% to 80%
          const y = 20 + Math.random() * 55; // 20% to 75%

          const newBet: Bet = {
            id: Math.random().toString(),
            playerId: bot.id,
            type,
            amount: chipValue,
            chipValue,
            x,
            y
          };

          setBets((prev) => [...prev, newBet]);
          soundManager.playChip();

          // Update board cumulative total bets
          setTotalBets((prev) => ({
            ...prev,
            [type]: prev[type] + chipValue
          }));

          // Deduct bot balance
          setGuests((prev) => 
            prev.map((g, idx) => idx === botIndex ? { ...g, balance: g.balance - chipValue } : g)
          );
        }
      }, 400); // place a bot bet every 400ms
    } else {
      if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    }

    return () => {
      if (botIntervalRef.current) clearInterval(botIntervalRef.current);
    };
  }, [gameState, guests]);

  // Dealer Voice Announcements
  useEffect(() => {
    if (gameState === 'betting') {
      soundManager.speak("Place your bets, please.");
    } else if (gameState === 'dealing') {
      soundManager.speak("No more bets.");
    } else if (gameState === 'revealing-dragon' && dragonCard) {
      const cardName = dragonCard.value === 1 ? 'Ace' : dragonCard.value === 11 ? 'Jack' : dragonCard.value === 12 ? 'Queen' : dragonCard.value === 13 ? 'King' : dragonCard.value.toString();
      soundManager.speak(`Dragon ${cardName}.`);
    } else if (gameState === 'revealing-tiger' && tigerCard) {
      const cardName = tigerCard.value === 1 ? 'Ace' : tigerCard.value === 11 ? 'Jack' : tigerCard.value === 12 ? 'Queen' : tigerCard.value === 13 ? 'King' : tigerCard.value.toString();
      soundManager.speak(`Tiger ${cardName}.`);
    } else if (gameState === 'winner-declared') {
      const winnerText = winningSide === 'D' ? 'Dragon wins!' : winningSide === 'T' ? 'Tiger wins!' : 'It is a tie!';
      const isMyWin = 
        (winningSide === 'D' && myBets.dragon > 0) ||
        (winningSide === 'T' && myBets.tiger > 0) ||
        (winningSide === 'Tie' && myBets.tie > 0);
      const hasBetAtAll = myBets.dragon > 0 || myBets.tiger > 0 || myBets.tie > 0;
      
      // Speak the winner first
      soundManager.speak(winnerText);
      
      // Speak congratulations if player wins, after a short delay
      if (hasBetAtAll && isMyWin) {
        setTimeout(() => {
          soundManager.speak("Congratulations! You win!");
        }, 1800);
      }
    }
  }, [gameState, dragonCard, tigerCard, winningSide]);

  // Bot chat simulation
  useEffect(() => {
    chatIntervalRef.current = setInterval(() => {
      const isDealerMessage = Math.random() < 0.25;
      if (isDealerMessage) {
        const msg = DEALER_MESSAGES[Math.floor(Math.random() * DEALER_MESSAGES.length)];
        addChat('Dealer', msg);
      } else {
        const botName = BOT_NAMES[Math.floor(Math.random() * BOT_NAMES.length)];
        const msg = PREDEFINED_BOT_MESSAGES[Math.floor(Math.random() * PREDEFINED_BOT_MESSAGES.length)];
        addChat(botName, msg);
      }
    }, 6000); // every 6s

    return () => {
      if (chatIntervalRef.current) clearInterval(chatIntervalRef.current);
    };
  }, []);

  // Main game timer and state transitions
  useEffect(() => {
    const timer = setInterval(() => {
      if (gameState === 'betting') {
        if (countdown > 0) {
          setCountdown((prev) => prev - 1);
          if (countdown <= 4) {
            soundManager.playTick(); // Tick countdown sound for urgency
          }
        } else {
          // Time's up! Stop betting and transition to Dealing
          soundManager.playBell();
          setGameState('dealing');
          setCountdown(0);
          addChat('Dealer', 'No more bets! Revealing cards...');
          
          // Generate actual random cards
          const suits: Card['suit'][] = ['hearts', 'diamonds', 'clubs', 'spades'];
          const dragonVal = Math.floor(Math.random() * 13) + 1;
          const tigerVal = Math.floor(Math.random() * 13) + 1;
          
          setDragonCard({ suit: suits[Math.floor(Math.random() * 4)], value: dragonVal });
          setTigerCard({ suit: suits[Math.floor(Math.random() * 4)], value: tigerVal });

          // Determine winner
          let winner: 'D' | 'T' | 'Tie' = 'Tie';
          if (dragonVal > tigerVal) winner = 'D';
          else if (tigerVal > dragonVal) winner = 'T';
          setWinningSide(winner);
        }
      }
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, countdown]);

  // Dealing and card reveal choreography
  useEffect(() => {
    if (gameState === 'dealing') {
      // Simulate dealing
      soundManager.playCardDeal();
      
      const revealDragonTimer = setTimeout(() => {
        setGameState('revealing-dragon');
        setDragonRevealed(true);
        soundManager.playCardFlip();
      }, 1500);

      return () => clearTimeout(revealDragonTimer);
    }

    if (gameState === 'revealing-dragon') {
      const revealTigerTimer = setTimeout(() => {
        setGameState('revealing-tiger');
        setTigerRevealed(true);
        soundManager.playCardFlip();
      }, 1500);

      return () => clearTimeout(revealTigerTimer);
    }

    if (gameState === 'revealing-tiger') {
      const winnerTimer = setTimeout(() => {
        setGameState('winner-declared');
        setWinnerDeclared(true);

        // Play the custom animal roar sounds based on who wins!
        if (winningSide === 'D') {
          soundManager.playDragonRoar();
        } else if (winningSide === 'T') {
          soundManager.playTigerRoar();
        }

        // Sound the celebration or loss
        const isMyWin = 
          (winningSide === 'D' && myBets.dragon > 0) ||
          (winningSide === 'T' && myBets.tiger > 0) ||
          (winningSide === 'Tie' && myBets.tie > 0);
        
        const hasBetAtAll = myBets.dragon > 0 || myBets.tiger > 0 || myBets.tie > 0;

        if (hasBetAtAll) {
          if (isMyWin) {
            // Delay win bells slightly to let the roar finish or play together
            setTimeout(() => {
              soundManager.playWin();
            }, 600);
          } else {
            setTimeout(() => {
              soundManager.playLoss();
            }, 600);
          }
        } else {
          setTimeout(() => {
            soundManager.playBell();
          }, 400);
        }

        // Add history item
        if (winningSide) {
          setBeadRoadHistory((prev) => [...prev, { id: Math.random().toString(), winner: winningSide }]);
          const winnerText = winningSide === 'D' ? 'Dragon wins!' : winningSide === 'T' ? 'Tiger wins!' : 'Tie round!';
          addChat('Dealer', `${winnerText} Card Values: Dragon [${dragonCard?.value}], Tiger [${tigerCard?.value}]`);
        }
      }, 1500);

      return () => clearTimeout(winnerTimer);
    }

    if (gameState === 'winner-declared') {
      const cleanupTimer = setTimeout(() => {
        setGameState('cleanup');
        
        // Payout Calculations
        let netPayout = 0;
        if (winningSide === 'D') {
          netPayout += myBets.dragon * 2; // Returns original + 1x win
        } else if (winningSide === 'T') {
          netPayout += myBets.tiger * 2;
        } else if (winningSide === 'Tie') {
          netPayout += myBets.tie * 9; // Payout is 8:1 (Returns original + 8x)
          // If Tie, some tables return half of Dragon/Tiger bets. Let's return 100% of Tie and lose D/T.
        }

        if (netPayout > 0) {
          setMyBalance((prev) => prev + netPayout);
          addChat('System', `You won Rs ${netPayout.toLocaleString()}! 🎉`);
        }

        // Reset Bot balances for bots that won
        setGuests((prevGuests) => {
          return prevGuests.map((bot) => {
            // Find bot's total bets this round
            const botBets = bets.filter(b => b.playerId === bot.id);
            let botWinAmount = 0;
            botBets.forEach((b) => {
              if (b.type === 'dragon' && winningSide === 'D') botWinAmount += b.amount * 2;
              else if (b.type === 'tiger' && winningSide === 'T') botWinAmount += b.amount * 2;
              else if (b.type === 'tie' && winningSide === 'Tie') botWinAmount += b.amount * 9;
            });
            return {
              ...bot,
              balance: bot.balance + botWinAmount
            };
          });
        });

        // Clear everything for next round
        const nextRoundTimer = setTimeout(() => {
          setBets([]);
          setMyBets({ dragon: 0, tie: 0, tiger: 0 });
          setTotalBets({ 
            dragon: Math.floor(Math.random() * 10000) + 5000, 
            tie: Math.floor(Math.random() * 1500) + 200, 
            tiger: Math.floor(Math.random() * 10000) + 5000 
          });
          setDragonCard(null);
          setTigerCard(null);
          setDragonRevealed(false);
          setTigerRevealed(false);
          setWinningSide(null);
          setWinnerDeclared(false);
          setGameState('betting');
          setCountdown(15);
          soundManager.playStartBetting();
        }, 1500);

        return () => clearTimeout(nextRoundTimer);
      }, 4000);

      return () => clearTimeout(cleanupTimer);
    }
  }, [gameState, winningSide, myBets, bets]);

  // Handle human placing a bet
  const handlePlaceBet = (type: BetType) => {
    if (gameState !== 'betting') return;

    if (myBalance < selectedChip) {
      addChat('System', 'Insufficient balance! Refill your balance to keep playing.');
      soundManager.playLoss();
      return;
    }

    // Coordinates inside betting box
    const x = 15 + Math.random() * 70; // 15% to 85%
    const y = 15 + Math.random() * 60; // 15% to 75%

    const newBet: Bet = {
      id: Math.random().toString(),
      playerId: 'me',
      type,
      amount: selectedChip,
      chipValue: selectedChip,
      x,
      y
    };

    soundManager.playChip();
    setBets((prev) => [...prev, newBet]);
    setMyBets((prev) => ({
      ...prev,
      [type]: prev[type] + selectedChip
    }));
    setTotalBets((prev) => ({
      ...prev,
      [type]: prev[type] + selectedChip
    }));
    setMyBalance((prev) => prev - selectedChip);
  };

  // Handle text chat send
  const handleSendMessage = (text: string) => {
    addChat('Guest (You)', text);
  };

  return (
    <div className="min-h-screen bg-[#070512] text-white flex flex-col items-center justify-between font-sans relative overflow-hidden p-2 sm:p-4">
      
      {/* Absolute Decorative Neon Background Glows */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-blue-900/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-orange-900/10 rounded-full blur-[120px] pointer-events-none"></div>

      {/* Top Header Bar */}
      <header className="w-full max-w-7xl flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-slate-950/80 border border-slate-900 px-3 py-2 sm:px-4 sm:py-3 rounded-2xl shadow-xl backdrop-blur-md z-10">
        <div className="flex items-center justify-between sm:justify-start gap-3">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br from-yellow-500 to-amber-700 flex items-center justify-center border-2 border-yellow-400/80 shadow-[0_0_10px_rgba(250,204,21,0.3)] shrink-0">
              <Trophy className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-950" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xs sm:text-base font-display font-black tracking-widest text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-amber-300 to-yellow-500 leading-none">
                DRAGON VS TIGER
              </h1>
              <span className="text-[7px] sm:text-[9px] text-slate-400 font-mono tracking-wider uppercase">
                ROYAL MULTIPLAYER CLUB
              </span>
            </div>
          </div>

          {/* Quick Info rules & volume on the left for mobile to save space */}
          <div className="flex items-center gap-1.5 sm:hidden">
            <button
              onClick={() => setShowRules(true)}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/80 cursor-pointer"
              title="Rules"
            >
              <BookOpen className="w-3.5 h-3.5 text-yellow-500" />
            </button>
            <button
              onClick={handleToggleMute}
              className="p-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/80 cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-500" />}
            </button>
          </div>
        </div>

        {/* Right Section: Player Profile & Action controls */}
        <div className="flex items-center justify-between sm:justify-end gap-2 sm:gap-4">
          
          {/* USER PROFILE - Separate premium option display! */}
          <div className="flex items-center gap-2 bg-slate-900/60 border border-slate-800/80 rounded-full pl-1.5 pr-2.5 py-0.5 sm:py-1 shadow-md shadow-slate-950/40">
            {/* Avatar */}
            <div className="relative shrink-0">
              <div className="w-7 h-7 rounded-full border border-yellow-400 bg-slate-950 flex items-center justify-center">
                <span className="text-[10px] font-black text-yellow-400 font-display">ME</span>
              </div>
              <div className="absolute bottom-0 right-0 w-2 h-2 rounded-full bg-emerald-500 border border-slate-950"></div>
            </div>
            
            {/* Balance Details */}
            <div className="flex flex-col text-left">
              <span className="text-[8px] font-bold text-slate-400 uppercase leading-none">Your Balance</span>
              <span className="text-[11px] sm:text-xs font-black font-mono text-yellow-400 mt-0.5">
                Rs {myBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
            </div>

            {/* Quick Refill + Button inside the profile container (standard premium design) */}
            <button
              onClick={handleRefillBalance}
              className="ml-1.5 p-1 rounded-full bg-gradient-to-r from-emerald-600 to-teal-700 hover:from-emerald-500 hover:to-teal-600 border border-emerald-400/40 text-white shadow-sm cursor-pointer transition-all active:scale-90 flex items-center justify-center"
              title="Refill Balance"
            >
              <Coins className="w-3 h-3 text-yellow-300 animate-pulse" />
            </button>
          </div>

          {/* Desktop controls */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              onClick={() => setShowRules(true)}
              className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800/80 px-2.5 py-1.5 rounded-xl text-xs font-semibold cursor-pointer transition-all"
            >
              <BookOpen className="w-3.5 h-3.5 text-yellow-500" />
              <span>Rules</span>
            </button>

            <button
              onClick={handleToggleMute}
              className="p-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800/80 cursor-pointer transition-all"
              title={isMuted ? 'Unmute game' : 'Mute game'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-500" /> : <Volume2 className="w-3.5 h-3.5 text-emerald-500" />}
            </button>
          </div>
        </div>
      </header>

      {/* Main Grid Viewport */}
      <main className="w-full max-w-7xl flex-1 grid grid-cols-12 gap-2.5 sm:gap-4 my-2 sm:my-4 items-stretch z-10">
        
        {/* Left Guest List (Col span 2 on Desktop) */}
        <div className="hidden lg:flex col-span-2 flex-col justify-center gap-4 py-4">
          <AvatarList players={guests.slice(0, 3)} side="left" />
        </div>

        {/* Central Game Stage (Col span 12 on mobile, 8 on desktop) */}
        <div className="col-span-12 lg:col-span-8 flex flex-col gap-2.5 sm:gap-3">
          {/* Bead Road stats */}
          <BeadRoad history={beadRoadHistory} onReset={handleResetBeadRoad} />

          {/* Primary Game Interactive Stage */}
          <GameBoard
            gameState={gameState}
            dragonCard={dragonCard}
            tigerCard={tigerCard}
            dragonRevealed={dragonRevealed}
            tigerRevealed={tigerRevealed}
            countdown={countdown}
            bets={bets}
            onPlaceBet={handlePlaceBet}
            myBets={myBets}
            totalBets={totalBets}
            winningSide={winningSide}
            winnerDeclared={winnerDeclared}
          />

          {/* Dynamic Chip Selector placed right under the GameBoard to prevent any vertical scrolling! */}
          <div className="w-full flex justify-center py-0.5">
            <ChipSelector selectedChip={selectedChip} onSelectChip={setSelectedChip} />
          </div>
        </div>

        {/* Right Guest List (Col span 2 on Desktop) */}
        <div className="hidden lg:flex col-span-2 flex-col justify-center gap-4 py-4">
          <AvatarList players={guests.slice(3, 6)} side="right" />
        </div>
      </main>

      {/* Rules overlay Modal */}
      <AnimatePresence>
        {showRules && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowRules(false)}
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-md z-50 flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-lg w-full text-left shadow-2xl relative select-none"
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3 mb-4">
                <div className="flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" />
                  <h3 className="text-lg font-display font-black text-white">How to Play: Dragon vs Tiger</h3>
                </div>
                <button
                  onClick={() => setShowRules(false)}
                  className="text-slate-400 hover:text-white font-mono text-lg font-bold"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4 text-sm text-slate-300 leading-relaxed overflow-y-auto max-h-[350px] pr-1">
                <div>
                  <h4 className="font-bold text-yellow-400 font-display">1. The Objective</h4>
                  <p>Dragon vs Tiger is a fast-paced card casino game. Two cards are dealt: one to the <strong>Dragon</strong> side and one to the <strong>Tiger</strong> side. You bet on which card will be higher!</p>
                </div>

                <div>
                  <h4 className="font-bold text-yellow-400 font-display">2. Card Rankings</h4>
                  <p>Cards are ranked from lowest to highest: <strong>Ace (1) is the lowest</strong>, followed by 2, 3, ..., 10, Jack, Queen, and <strong>King (13) is the highest</strong>. Suits (hearts, spades, etc.) do not affect rankings.</p>
                </div>

                <div>
                  <h4 className="font-bold text-yellow-400 font-display">3. Payout Rates</h4>
                  <ul className="list-disc pl-5 space-y-1">
                    <li><strong>Dragon Bet</strong>: Pays <strong>1 : 1</strong> if Dragon gets the higher card.</li>
                    <li><strong>Tiger Bet</strong>: Pays <strong>1 : 1</strong> if Tiger gets the higher card.</li>
                    <li><strong>Tie Bet</strong>: Pays <strong>1 : 8</strong> if both cards have exactly the same numerical value (e.g. both are 7).</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-bold text-yellow-400 font-display">4. Placing Bets</h4>
                  <p>Select your favorite chip value (20, 100, 200, 1000, 2K) from the bottom panel. Then, click anywhere inside the Dragon, Tie, or Tiger betting boxes on the table during the 15-second Betting Phase!</p>
                </div>

                <div>
                  <h4 className="font-bold text-yellow-400 font-display">5. Live Simulator Experience</h4>
                  <p>You are sitting with other online players (Guest bots) who actively place bets and chat in real-time. Enjoy the realistic sound effects, and check out the top Bead Road roadmaps to predict winning trends!</p>
                </div>
              </div>

              <button
                onClick={() => setShowRules(false)}
                className="mt-6 w-full py-2.5 rounded-xl bg-yellow-500 hover:bg-yellow-600 text-slate-950 font-black text-sm transition-all shadow-md active:scale-95 cursor-pointer"
              >
                Let us Play!
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
export { App };

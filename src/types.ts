export type BetType = 'dragon' | 'tie' | 'tiger';

export interface Player {
  id: string;
  name: string;
  avatarUrl: string;
  balance: number;
  isMe?: boolean;
}

export interface Bet {
  id: string;
  playerId: string;
  type: BetType;
  amount: number;
  chipValue: number;
  x: number; // For chip positioning
  y: number; // For chip positioning
}

export interface Card {
  suit: 'hearts' | 'diamonds' | 'clubs' | 'spades';
  value: number; // 1 (Ace) to 13 (King)
}

export type GameState = 'betting' | 'dealing' | 'revealing-dragon' | 'revealing-tiger' | 'winner-declared' | 'cleanup';

export interface BeadRoadItem {
  id: string;
  winner: 'D' | 'T' | 'Tie';
}

export interface ChatMessage {
  id: string;
  sender: string;
  text: string;
  time: string;
}

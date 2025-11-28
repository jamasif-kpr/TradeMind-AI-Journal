export enum TradeType {
  LONG = 'LONG',
  SHORT = 'SHORT'
}

export enum TradeStatus {
  OPEN = 'OPEN',
  WIN = 'WIN',
  LOSS = 'LOSS',
  BREAK_EVEN = 'BREAK_EVEN'
}

export enum AssetType {
  FOREX = 'FOREX',
  CRYPTO = 'CRYPTO',
  STOCK = 'STOCK',
  INDICES = 'INDICES',
  COMMODITIES = 'COMMODITIES'
}

export interface User {
  id: string;
  email: string;
  name: string;
  joinedDate: string;
}

export interface Trade {
  id: string;
  userId: string; // Added to link trade to specific user
  symbol: string;
  assetType: AssetType;
  entryDate: string;
  type: TradeType;
  status: TradeStatus;
  entryPrice: number;
  exitPrice: number;
  quantity: number; 
  contractSize: number; 
  pnl: number;
  pips?: number; 
  setup: string;
  notes: string;
  aiAnalysis?: string;
}

export interface DashboardStats {
  totalTrades: number;
  winRate: number;
  profitFactor: number;
  netPnL: number;
  bestTrade: number;
  worstTrade: number;
}

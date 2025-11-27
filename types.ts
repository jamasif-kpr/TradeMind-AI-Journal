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

export interface Trade {
  id: string;
  symbol: string;
  assetType: AssetType; // Added to distinguish calculation logic
  entryDate: string;
  type: TradeType;
  status: TradeStatus;
  entryPrice: number;
  exitPrice: number;
  quantity: number; // Represents Lots for Forex, Shares for Stocks
  contractSize: number; // Multiplier (e.g., 100000 for Std Forex Lot, 100 for Gold)
  pnl: number;
  pips?: number; // Added for Forex/Gold tracking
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
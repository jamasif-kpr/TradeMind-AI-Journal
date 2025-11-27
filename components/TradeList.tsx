import React from 'react';
import { Trade, TradeStatus, TradeType, AssetType } from '../types';
import { Trash2, Edit } from 'lucide-react';

interface TradeListProps {
  trades: Trade[];
  onEdit: (trade: Trade) => void;
  onDelete: (id: string) => void;
}

const getAssetColor = (type: AssetType) => {
  switch (type) {
    case AssetType.FOREX: return 'bg-purple-500/20 text-purple-400';
    case AssetType.COMMODITIES: return 'bg-yellow-500/20 text-yellow-400';
    case AssetType.CRYPTO: return 'bg-indigo-500/20 text-indigo-400';
    case AssetType.INDICES: return 'bg-pink-500/20 text-pink-400';
    default: return 'bg-slate-500/20 text-slate-400';
  }
};

const TradeList: React.FC<TradeListProps> = ({ trades, onEdit, onDelete }) => {
  const sortedTrades = [...trades].sort((a, b) => new Date(b.entryDate).getTime() - new Date(a.entryDate).getTime());

  return (
    <div className="bg-trade-card border border-trade-border rounded-xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="bg-slate-900/50 text-gray-400 font-medium">
            <tr>
              <th className="px-6 py-4">Date</th>
              <th className="px-6 py-4">Symbol</th>
              <th className="px-6 py-4">Class</th>
              <th className="px-6 py-4">Side</th>
              <th className="px-6 py-4 text-right">Vol</th>
              <th className="px-6 py-4 text-right">Entry</th>
              <th className="px-6 py-4 text-right">Exit</th>
              <th className="px-6 py-4 text-right">Pips</th>
              <th className="px-6 py-4 text-right">P&L</th>
              <th className="px-6 py-4 text-center">Result</th>
              <th className="px-6 py-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-trade-border">
            {sortedTrades.map((trade) => (
              <tr key={trade.id} className="hover:bg-slate-700/30 transition-colors group">
                <td className="px-6 py-4 text-gray-300 whitespace-nowrap">{trade.entryDate}</td>
                <td className="px-6 py-4 font-bold text-white">{trade.symbol}</td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold tracking-wide ${getAssetColor(trade.assetType || AssetType.STOCK)}`}>
                    {trade.assetType || 'STOCK'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 rounded text-xs font-semibold ${
                    trade.type === TradeType.LONG ? 'bg-blue-500/20 text-blue-400' : 'bg-orange-500/20 text-orange-400'
                  }`}>
                    {trade.type}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-gray-400 font-mono">{trade.quantity}</td>
                <td className="px-6 py-4 text-right text-gray-300 font-mono">{trade.entryPrice}</td>
                <td className="px-6 py-4 text-right text-gray-300 font-mono">{trade.exitPrice}</td>
                <td className={`px-6 py-4 text-right font-mono ${!trade.pips ? 'text-gray-600' : trade.pips >= 0 ? 'text-blue-400' : 'text-orange-400'}`}>
                  {trade.pips ? trade.pips.toFixed(1) : '-'}
                </td>
                <td className={`px-6 py-4 text-right font-medium ${trade.pnl >= 0 ? 'text-trade-profit' : 'text-trade-loss'}`}>
                  {trade.pnl > 0 ? '+' : ''}{trade.pnl.toFixed(2)}
                </td>
                <td className="px-6 py-4 text-center">
                   <span className={`inline-block w-2 h-2 rounded-full ${
                     trade.status === TradeStatus.WIN ? 'bg-trade-profit' : 
                     trade.status === TradeStatus.LOSS ? 'bg-trade-loss' : 'bg-gray-500'
                   }`}></span>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button 
                      onClick={() => onEdit(trade)}
                      className="p-1.5 hover:bg-slate-700 rounded text-blue-400 transition-colors"
                    >
                      <Edit size={16} />
                    </button>
                    <button 
                      onClick={() => onDelete(trade.id)}
                      className="p-1.5 hover:bg-slate-700 rounded text-red-400 transition-colors"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {trades.length === 0 && (
              <tr>
                <td colSpan={11} className="px-6 py-12 text-center text-gray-500">
                  No trades recorded yet. Start journaling!
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TradeList;
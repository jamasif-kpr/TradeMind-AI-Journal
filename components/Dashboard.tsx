import React, { useMemo } from 'react';
import { Trade, DashboardStats } from '../types';
import StatsCard from './StatsCard';
import { Activity, DollarSign, TrendingUp, BarChart3, BrainCircuit } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, Cell } from 'recharts';

interface DashboardProps {
  trades: Trade[];
  onAnalyzeJournal: () => void;
  isAnalyzing: boolean;
}

const Dashboard: React.FC<DashboardProps> = ({ trades, onAnalyzeJournal, isAnalyzing }) => {
  const stats: DashboardStats = useMemo(() => {
    if (trades.length === 0) {
      return { totalTrades: 0, winRate: 0, profitFactor: 0, netPnL: 0, bestTrade: 0, worstTrade: 0 };
    }

    const totalTrades = trades.length;
    const wins = trades.filter(t => t.pnl > 0);
    const losses = trades.filter(t => t.pnl <= 0);
    const winRate = (wins.length / totalTrades) * 100;
    
    const grossProfit = wins.reduce((acc, t) => acc + t.pnl, 0);
    const grossLoss = Math.abs(losses.reduce((acc, t) => acc + t.pnl, 0));
    const profitFactor = grossLoss === 0 ? grossProfit : grossProfit / grossLoss;
    const netPnL = trades.reduce((acc, t) => acc + t.pnl, 0);
    const bestTrade = Math.max(...trades.map(t => t.pnl));
    const worstTrade = Math.min(...trades.map(t => t.pnl));

    return { totalTrades, winRate, profitFactor, netPnL, bestTrade, worstTrade };
  }, [trades]);

  // Prepare chart data (Cumulative PnL)
  const chartData = useMemo(() => {
    let cumulative = 0;
    return trades
      .sort((a, b) => new Date(a.entryDate).getTime() - new Date(b.entryDate).getTime())
      .map(t => {
        cumulative += t.pnl;
        return {
          date: new Date(t.entryDate).toLocaleDateString(),
          pnl: cumulative,
          rawPnl: t.pnl
        };
      });
  }, [trades]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-white">Performance Overview</h2>
        <button
          onClick={onAnalyzeJournal}
          disabled={isAnalyzing || trades.length < 3}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors ${
            isAnalyzing ? 'bg-slate-700 text-gray-400' : 'bg-trade-accent hover:bg-blue-600 text-white'
          }`}
        >
          <BrainCircuit size={18} />
          {isAnalyzing ? 'Analyzing...' : 'AI Journal Review'}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard 
          title="Net P&L" 
          value={`$${stats.netPnL.toLocaleString()}`} 
          icon={DollarSign}
          trend={stats.netPnL >= 0 ? 'up' : 'down'}
        />
        <StatsCard 
          title="Win Rate" 
          value={`${stats.winRate.toFixed(1)}%`} 
          icon={Activity}
          subtext={`${stats.totalTrades} Trades`}
        />
        <StatsCard 
          title="Profit Factor" 
          value={stats.profitFactor.toFixed(2)} 
          icon={TrendingUp}
        />
        <StatsCard 
          title="Best Trade" 
          value={`$${stats.bestTrade.toLocaleString()}`} 
          icon={BarChart3}
          trend="up"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-trade-card border border-trade-border p-6 rounded-xl">
          <h3 className="text-lg font-semibold text-white mb-6">Equity Curve</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="#94a3b8" fontSize={12} tickFormatter={(val) => `$${val}`} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                  itemStyle={{ color: '#3b82f6' }}
                  formatter={(value: number) => [`$${value.toLocaleString()}`, 'Cumulative P&L']}
                />
                <Area type="monotone" dataKey="pnl" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorPnl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-trade-card border border-trade-border p-6 rounded-xl">
          <h3 className="text-lg font-semibold text-white mb-6">Daily P&L</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.slice(-10)}> {/* Last 10 trades/days */}
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" vertical={false} />
                <XAxis dataKey="date" stroke="#94a3b8" fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                   cursor={{fill: 'transparent'}}
                   contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f8fafc' }}
                />
                <Bar dataKey="rawPnl" radius={[4, 4, 0, 0]}>
                  {chartData.slice(-10).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.rawPnl >= 0 ? '#10b981' : '#ef4444'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
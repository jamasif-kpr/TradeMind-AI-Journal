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

  const chartData = useMemo(() => {
    let cumulative = 0;
    return trades
      .sort((a, b) => new Date(a.entryDate).getTime() - new Date(b.entryDate).getTime())
      .map(t => {
        cumulative += t.pnl;
        return {
          date: new Date(t.entryDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
          pnl: cumulative,
          rawPnl: t.pnl
        };
      });
  }, [trades]);

  return (
    <div className="space-y-6 animate-fade-in pb-10">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
           <h2 className="text-3xl font-bold text-white tracking-tight">Dashboard</h2>
           <p className="text-gray-400 text-sm mt-1">Real-time performance metrics</p>
        </div>
        <button
          onClick={onAnalyzeJournal}
          disabled={isAnalyzing || trades.length === 0}
          className={`glass flex items-center gap-2 px-5 py-2.5 rounded-xl font-semibold transition-all hover:bg-white/10 ${
            isAnalyzing ? 'opacity-70 cursor-wait' : trades.length === 0 ? 'opacity-50 cursor-not-allowed text-gray-500 border-gray-700' : 'text-trade-accent border-trade-accent/30'
          }`}
          title={trades.length === 0 ? "Log at least one trade to generate analysis" : "Generate AI Insights"}
        >
          <BrainCircuit size={18} className={isAnalyzing ? 'animate-pulse' : ''} />
          {isAnalyzing ? 'Processing Journal...' : 'Generate AI Review'}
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
          subtext={`${stats.totalTrades} Trades Executed`}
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
        <div className="lg:col-span-2 glass-high rounded-2xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <TrendingUp size={18} className="text-trade-accent" />
            Equity Curve
          </h3>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorPnl" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2979FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#2979FF" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} dy={10} />
                <YAxis stroke="#64748b" fontSize={11} tickFormatter={(val) => `$${val}`} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#f8fafc', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.5)' }}
                  itemStyle={{ color: '#3b82f6' }}
                  cursor={{ stroke: 'rgba(255,255,255,0.1)', strokeWidth: 2 }}
                />
                <Area type="monotone" dataKey="pnl" stroke="#2979FF" strokeWidth={3} fillOpacity={1} fill="url(#colorPnl)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-high rounded-2xl p-6 shadow-xl">
          <h3 className="text-lg font-semibold text-white mb-6 flex items-center gap-2">
            <BarChart3 size={18} className="text-trade-accent" />
            Recent Performance
          </h3>
          <div className="h-[320px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData.slice(-10)} barSize={20}> 
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
                <XAxis dataKey="date" stroke="#64748b" fontSize={10} tickLine={false} axisLine={false} dy={10} />
                <Tooltip 
                   cursor={{fill: 'rgba(255,255,255,0.05)'}}
                   contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255,255,255,0.1)', color: '#f8fafc', borderRadius: '8px' }}
                />
                <Bar dataKey="rawPnl" radius={[4, 4, 4, 4]}>
                  {chartData.slice(-10).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.rawPnl >= 0 ? '#00E676' : '#FF5252'} />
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
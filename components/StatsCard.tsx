import React from 'react';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: 'up' | 'down' | 'neutral';
  subtext?: string;
}

const StatsCard: React.FC<StatsCardProps> = ({ title, value, icon: Icon, trend, subtext }) => {
  return (
    <div className="glass hover:bg-slate-800/40 transition-all duration-300 p-6 rounded-2xl shadow-lg border border-white/5 group">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-400 text-xs font-bold uppercase tracking-wider">{title}</h3>
        <div className="p-2.5 bg-slate-700/30 rounded-xl text-trade-accent group-hover:scale-110 transition-transform duration-300">
          <Icon size={20} />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <h2 className="text-3xl font-bold text-white tracking-tight">{value}</h2>
        {subtext && <span className="text-xs text-gray-500 font-medium">{subtext}</span>}
      </div>
      {trend && (
        <div className={`mt-3 text-sm font-medium flex items-center gap-1 ${trend === 'up' ? 'text-trade-profit' : trend === 'down' ? 'text-trade-loss' : 'text-gray-400'}`}>
          {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '•'} 
          <span className="opacity-80">Trend</span>
        </div>
      )}
    </div>
  );
};

export default StatsCard;

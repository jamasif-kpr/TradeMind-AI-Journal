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
    <div className="bg-trade-card border border-trade-border p-6 rounded-xl shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-gray-400 text-sm font-medium uppercase tracking-wider">{title}</h3>
        <div className="p-2 bg-slate-700/50 rounded-lg text-trade-accent">
          <Icon size={20} />
        </div>
      </div>
      <div className="flex items-baseline gap-2">
        <h2 className="text-3xl font-bold text-white">{value}</h2>
        {subtext && <span className="text-xs text-gray-500">{subtext}</span>}
      </div>
      {trend && (
        <div className={`mt-2 text-sm ${trend === 'up' ? 'text-trade-profit' : trend === 'down' ? 'text-trade-loss' : 'text-gray-400'}`}>
          {trend === 'up' ? '↗' : trend === 'down' ? '↘' : '•'} Trend
        </div>
      )}
    </div>
  );
};

export default StatsCard;
import React, { useState, useEffect } from 'react';
import { Trade } from './types';
import Dashboard from './components/Dashboard';
import TradeList from './components/TradeList';
import TradeForm from './components/TradeForm';
import { LayoutDashboard, BookOpen, Plus, Zap, AlertCircle } from 'lucide-react';
import { generateJournalInsights } from './services/geminiService';
import ReactMarkdown from 'react-markdown';

const App: React.FC = () => {
  const [trades, setTrades] = useState<Trade[]>([]);
  const [view, setView] = useState<'dashboard' | 'journal'>('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [journalAnalysis, setJournalAnalysis] = useState<string | null>(null);
  const [isAnalyzingJournal, setIsAnalyzingJournal] = useState(false);

  // Load trades from localStorage
  useEffect(() => {
    const savedTrades = localStorage.getItem('tradeMind_trades');
    if (savedTrades) {
      setTrades(JSON.parse(savedTrades));
    }
  }, []);

  // Save trades to localStorage
  useEffect(() => {
    localStorage.setItem('tradeMind_trades', JSON.stringify(trades));
  }, [trades]);

  const handleSaveTrade = (trade: Trade) => {
    if (editingTrade) {
      setTrades(prev => prev.map(t => t.id === trade.id ? trade : t));
    } else {
      setTrades(prev => [...prev, trade]);
    }
    setShowForm(false);
    setEditingTrade(null);
  };

  const handleDeleteTrade = (id: string) => {
    if (confirm('Are you sure you want to delete this trade?')) {
      setTrades(prev => prev.filter(t => t.id !== id));
    }
  };

  const handleEditTrade = (trade: Trade) => {
    setEditingTrade(trade);
    setShowForm(true);
  };

  const handleAnalyzeJournal = async () => {
    setIsAnalyzingJournal(true);
    const analysis = await generateJournalInsights(trades);
    setJournalAnalysis(analysis);
    setIsAnalyzingJournal(false);
  };

  return (
    <div className="min-h-screen bg-trade-bg text-gray-200 flex">
      {/* Sidebar Navigation */}
      <aside className="w-20 lg:w-64 border-r border-trade-border bg-slate-900/50 flex flex-col sticky top-0 h-screen">
        <div className="p-6 flex items-center justify-center lg:justify-start gap-3">
          <div className="bg-trade-accent p-2 rounded-lg">
            <Zap className="text-white" size={24} />
          </div>
          <h1 className="text-xl font-bold text-white hidden lg:block tracking-tight">TradeMind</h1>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          <button 
            onClick={() => setView('dashboard')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === 'dashboard' ? 'bg-slate-800 text-white' : 'text-gray-400 hover:text-white hover:bg-slate-800/50'}`}
          >
            <LayoutDashboard size={20} />
            <span className="hidden lg:block font-medium">Dashboard</span>
          </button>
          <button 
            onClick={() => setView('journal')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${view === 'journal' ? 'bg-slate-800 text-white' : 'text-gray-400 hover:text-white hover:bg-slate-800/50'}`}
          >
            <BookOpen size={20} />
            <span className="hidden lg:block font-medium">Journal</span>
          </button>
        </nav>

        <div className="p-4 border-t border-trade-border space-y-4">
          {/* Developer Info */}
          <div className="hidden lg:block px-2">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-2">Developed By</p>
            <div className="bg-slate-800/40 rounded-lg p-3 border border-slate-700/50 backdrop-blur-sm">
               <p className="text-sm font-bold text-white">Jam Asif</p>
               <p className="text-xs text-trade-accent font-medium mb-1">SMC Trader</p>
               <p className="text-[10px] text-gray-500 break-all leading-tight">jamfxtrader@gmail.com</p>
            </div>
          </div>

          <div className="bg-slate-800/50 rounded-lg p-3">
             <div className="flex items-center gap-2 mb-2 text-xs text-gray-400 uppercase font-bold">
               <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
               API Status
             </div>
             <div className="text-xs text-gray-500 truncate">
                {process.env.API_KEY ? 'Connected' : 'Missing Key'}
             </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-8 overflow-y-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h2 className="text-2xl font-bold text-white">{view === 'dashboard' ? 'Dashboard' : 'Trade Journal'}</h2>
            <p className="text-gray-500 text-sm">Welcome back, Trader.</p>
          </div>
          <button 
            onClick={() => { setEditingTrade(null); setShowForm(true); }}
            className="bg-trade-profit hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold flex items-center gap-2 transition-colors shadow-lg shadow-emerald-900/20"
          >
            <Plus size={20} />
            <span className="hidden sm:inline">Log Trade</span>
          </button>
        </header>

        {/* Global AI Insights Banner */}
        {journalAnalysis && (
          <div className="mb-8 bg-gradient-to-r from-slate-800 to-slate-900 border border-trade-accent/30 rounded-xl p-6 relative overflow-hidden animate-fade-in">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <Zap size={100} />
             </div>
             <div className="flex items-start gap-4 relative z-10">
               <div className="bg-trade-accent/20 p-3 rounded-lg text-trade-accent mt-1">
                 <Zap size={24} />
               </div>
               <div>
                 <h3 className="text-lg font-bold text-white mb-2">Weekly Insights</h3>
                 <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                    <ReactMarkdown>{journalAnalysis}</ReactMarkdown>
                 </div>
                 <button 
                   onClick={() => setJournalAnalysis(null)}
                   className="mt-4 text-xs text-gray-500 hover:text-white underline"
                 >
                   Dismiss
                 </button>
               </div>
             </div>
          </div>
        )}

        {!process.env.API_KEY && (
           <div className="mb-6 bg-red-900/20 border border-red-500/50 p-4 rounded-lg flex items-center gap-3 text-red-200">
             <AlertCircle size={20} />
             <span>Warning: <code>API_KEY</code> is missing from environment. AI features will not work.</span>
           </div>
        )}

        {view === 'dashboard' ? (
          <Dashboard 
            trades={trades} 
            onAnalyzeJournal={handleAnalyzeJournal} 
            isAnalyzing={isAnalyzingJournal}
          />
        ) : (
          <TradeList 
            trades={trades} 
            onEdit={handleEditTrade}
            onDelete={handleDeleteTrade}
          />
        )}
      </main>

      {/* Trade Form Modal */}
      {showForm && (
        <TradeForm 
          initialData={editingTrade}
          onSave={handleSaveTrade} 
          onCancel={() => setShowForm(false)} 
        />
      )}
    </div>
  );
};

export default App;
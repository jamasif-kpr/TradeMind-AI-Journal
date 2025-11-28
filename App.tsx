import React, { useState, useEffect } from 'react';
import { Trade, User } from './types';
import Dashboard from './components/Dashboard';
import TradeList from './components/TradeList';
import TradeForm from './components/TradeForm';
import AuthPage from './components/AuthPage';
import { getTradesForUser, saveTradeToStorage, deleteTradeFromStorage } from './services/storageService';
import { LayoutDashboard, BookOpen, Plus, Zap, AlertCircle, LogOut, User as UserIcon } from 'lucide-react';
import { generateJournalInsights } from './services/geminiService';
import ReactMarkdown from 'react-markdown';

const App: React.FC = () => {
  // Auth State
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  
  // App State
  const [trades, setTrades] = useState<Trade[]>([]);
  const [view, setView] = useState<'dashboard' | 'journal'>('dashboard');
  const [showForm, setShowForm] = useState(false);
  const [editingTrade, setEditingTrade] = useState<Trade | null>(null);
  const [journalAnalysis, setJournalAnalysis] = useState<string | null>(null);
  const [isAnalyzingJournal, setIsAnalyzingJournal] = useState(false);

  // Load User from Session on Mount
  useEffect(() => {
    const storedUser = localStorage.getItem('tm_current_user');
    if (storedUser) {
      setCurrentUser(JSON.parse(storedUser));
    }
  }, []);

  // Load Trades when User Changes
  useEffect(() => {
    if (currentUser) {
      const userTrades = getTradesForUser(currentUser.id);
      setTrades(userTrades);
      localStorage.setItem('tm_current_user', JSON.stringify(currentUser));
    } else {
      setTrades([]);
    }
  }, [currentUser]);

  const handleLogin = (user: User) => {
    setCurrentUser(user);
    setView('dashboard');
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem('tm_current_user');
  };

  const handleSaveTrade = (trade: Trade) => {
    if (!currentUser) return;

    // Ensure trade is linked to user
    const tradeWithUser = { ...trade, userId: currentUser.id };
    
    saveTradeToStorage(tradeWithUser);
    
    // Update local state
    if (editingTrade) {
      setTrades(prev => prev.map(t => t.id === tradeWithUser.id ? tradeWithUser : t));
    } else {
      setTrades(prev => [...prev, tradeWithUser]);
    }
    
    setShowForm(false);
    setEditingTrade(null);
  };

  const handleDeleteTrade = (id: string) => {
    if (confirm('Are you sure you want to delete this trade?')) {
      deleteTradeFromStorage(id);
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

  // --- Auth View ---
  if (!currentUser) {
    return <AuthPage onLogin={handleLogin} />;
  }

  // --- Main App View ---
  return (
    <div className="min-h-screen bg-trade-bg text-gray-200 flex font-sans">
      {/* Dynamic Background */}
      <div className="fixed inset-0 pointer-events-none z-[-1]">
        <div className="absolute top-[-20%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[120px] opacity-50"></div>
        <div className="absolute bottom-[-20%] right-[-10%] w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[120px] opacity-30"></div>
      </div>

      {/* Sidebar Navigation */}
      <aside className="w-20 lg:w-72 glass-high border-r border-trade-border flex flex-col sticky top-0 h-screen z-20 transition-all duration-300">
        <div className="p-6 flex items-center justify-center lg:justify-start gap-3 border-b border-trade-border">
          <div className="bg-gradient-to-br from-blue-600 to-blue-400 p-2.5 rounded-xl shadow-lg shadow-blue-500/20">
            <Zap className="text-white fill-white" size={20} />
          </div>
          <h1 className="text-xl font-bold text-white hidden lg:block tracking-tight">TradeMind <span className="text-trade-accent">AI</span></h1>
        </div>

        <div className="p-6">
          <div className="hidden lg:flex items-center gap-3 p-3 rounded-xl bg-slate-800/50 border border-slate-700/50 mb-6">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-lg">
              {currentUser.name.charAt(0)}
            </div>
            <div className="overflow-hidden">
              <p className="text-sm font-bold text-white truncate">{currentUser.name}</p>
              <p className="text-xs text-gray-400 truncate">{currentUser.email}</p>
            </div>
          </div>

          <button 
            onClick={() => { setEditingTrade(null); setShowForm(true); }}
            className="w-full bg-gradient-to-r from-trade-profit to-emerald-500 hover:from-emerald-400 hover:to-emerald-500 text-white p-3 rounded-xl font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-500/20 mb-8 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <Plus size={20} />
            <span className="hidden lg:inline">Log New Trade</span>
          </button>

          <nav className="space-y-2">
            <button 
              onClick={() => setView('dashboard')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${view === 'dashboard' ? 'bg-trade-accent text-white shadow-lg shadow-blue-500/25' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              <LayoutDashboard size={20} />
              <span className="hidden lg:block font-medium">Dashboard</span>
            </button>
            <button 
              onClick={() => setView('journal')}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${view === 'journal' ? 'bg-trade-accent text-white shadow-lg shadow-blue-500/25' : 'text-gray-400 hover:text-white hover:bg-white/5'}`}
            >
              <BookOpen size={20} />
              <span className="hidden lg:block font-medium">Journal</span>
            </button>
          </nav>
        </div>

        <div className="mt-auto p-6 space-y-4">
          <div className="hidden lg:block px-2">
            <p className="text-[10px] text-gray-500 font-bold uppercase tracking-wider mb-2">Developed By</p>
            <div className="glass p-4 rounded-xl border border-slate-700/50">
               <p className="text-sm font-bold text-white">Jam Asif</p>
               <p className="text-xs text-trade-accent font-medium mb-1">SMC Trader</p>
               <p className="text-[10px] text-gray-500 break-all leading-tight opacity-70">jamfxtrader@gmail.com</p>
            </div>
          </div>

          <button 
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors"
          >
            <LogOut size={20} />
            <span className="hidden lg:block font-medium">Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 lg:p-10 overflow-y-auto h-screen scroll-smooth">
        {/* Global AI Insights Banner */}
        {journalAnalysis && (
          <div className="mb-8 bg-gradient-to-r from-blue-900/40 to-slate-900/40 backdrop-blur-md border border-trade-accent/30 rounded-2xl p-6 relative overflow-hidden animate-fade-in shadow-xl">
             <div className="absolute top-0 right-0 p-4 opacity-10">
               <Zap size={120} />
             </div>
             <div className="flex items-start gap-4 relative z-10">
               <div className="bg-trade-accent p-3 rounded-xl text-white mt-1 shadow-lg shadow-blue-500/30">
                 <Zap size={24} />
               </div>
               <div className="flex-1">
                 <div className="flex justify-between items-start">
                   <h3 className="text-lg font-bold text-white mb-2">Weekly Performance Analysis</h3>
                   <button onClick={() => setJournalAnalysis(null)} className="text-gray-400 hover:text-white">✕</button>
                 </div>
                 <div className="prose prose-invert prose-sm max-w-none text-gray-300">
                    <ReactMarkdown>{journalAnalysis}</ReactMarkdown>
                 </div>
               </div>
             </div>
          </div>
        )}

        {!process.env.API_KEY && (
           <div className="mb-6 bg-red-900/20 border border-red-500/50 p-4 rounded-xl flex items-center gap-3 text-red-200 backdrop-blur-sm">
             <AlertCircle size={20} />
             <span>Warning: <code>API_KEY</code> is missing. AI features disabled.</span>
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

import React, { useState, useEffect } from 'react';
import { Trade, TradeType, TradeStatus, AssetType } from '../types';
import { X, Sparkles, Save, Loader2, Calculator, Info } from 'lucide-react';
import { analyzeTrade } from '../services/geminiService';
import ReactMarkdown from 'react-markdown';

interface TradeFormProps {
  initialData?: Trade | null;
  onSave: (trade: Trade) => void;
  onCancel: () => void;
}

const POPULAR_SYMBOLS = [
  "XAUUSD", "GBPUSD", "GBPJPY", "EURUSD", "US30", "NAS100", "BTCUSD", "ETHUSD",
  "USDJPY", "AUDUSD", "USDCAD", "SPX500", "GER40"
];

const TradeForm: React.FC<TradeFormProps> = ({ initialData, onSave, onCancel }) => {
  const [formData, setFormData] = useState<Partial<Trade>>({
    assetType: AssetType.FOREX,
    type: TradeType.LONG,
    status: TradeStatus.OPEN,
    entryDate: new Date().toISOString().split('T')[0],
    symbol: '',
    entryPrice: 0,
    exitPrice: 0,
    quantity: 0, // Lots
    contractSize: 100000, // Default Standard Lot
    pnl: 0,
    pips: 0,
    setup: '',
    notes: '',
    aiAnalysis: ''
  });

  const [isAnalyzing, setIsAnalyzing] = useState(false);

  useEffect(() => {
    if (initialData) {
      setFormData({
        ...initialData,
        // Ensure legacy data has a valid contract size/asset type if missing
        contractSize: initialData.contractSize || (initialData.assetType === AssetType.FOREX ? 100000 : 1),
        assetType: initialData.assetType || AssetType.STOCK,
        pips: initialData.pips || 0
      });
    }
  }, [initialData]);

  // Smart defaults for Contract Size based on Symbol/Asset Type
  useEffect(() => {
    if (initialData) return; // Don't override if editing existing trade

    const sym = formData.symbol?.toUpperCase() || '';
    let newContractSize = formData.contractSize;

    if (formData.assetType === AssetType.FOREX) {
      // Standard Lot
      newContractSize = 100000;
    } else if (formData.assetType === AssetType.COMMODITIES) {
      if (sym.includes('XAU') || sym.includes('GOLD')) {
        newContractSize = 100; // Standard Gold Lot is 100 oz
      } else if (sym.includes('XAG') || sym.includes('SILVER')) {
        newContractSize = 5000; // Standard Silver Lot is 5000 oz
      } else if (sym.includes('OIL') || sym.includes('WTI')) {
        newContractSize = 1000; // Standard Oil
      } else {
        newContractSize = 100; // Generic default
      }
    } else if (formData.assetType === AssetType.INDICES) {
        // Indices are tricky, usually 1, 10, or 20 depending on broker (e.g. US30)
        // Leaving as 1 for user to adjust
        newContractSize = 1;
    } else {
      // Stocks / Crypto
      newContractSize = 1;
    }

    // Only update if it changed to avoid loops, but allow user override
    if (newContractSize !== formData.contractSize && !formData.entryPrice) {
        setFormData(prev => ({ ...prev, contractSize: newContractSize }));
    }
  }, [formData.symbol, formData.assetType]);

  // Auto-calculate PnL and Pips
  useEffect(() => {
    const { entryPrice = 0, exitPrice = 0, quantity = 0, type, contractSize = 1, symbol = '', assetType } = formData;
    
    if (entryPrice && exitPrice && quantity) {
      let priceDiff = 0;
      if (type === TradeType.LONG) {
        priceDiff = exitPrice - entryPrice;
      } else {
        priceDiff = entryPrice - exitPrice;
      }

      // PnL Calculation
      const calcPnl = priceDiff * quantity * contractSize;

      // Pips Calculation
      let pipSize = 0.0001; // Default for most Forex pairs
      const sym = symbol.toUpperCase();

      if (assetType === AssetType.FOREX) {
        if (sym.includes('JPY')) {
          pipSize = 0.01; // JPY pairs
        } else {
          pipSize = 0.0001; // Major pairs
        }
      } else if (assetType === AssetType.COMMODITIES) {
        if (sym.includes('XAU') || sym.includes('GOLD')) {
          pipSize = 0.1; // Typically $0.10 move is 1 pip (some brokers use 0.01)
        } else if (sym.includes('OIL')) {
          pipSize = 0.01;
        }
      } else if (assetType === AssetType.INDICES) {
        pipSize = 1; // 1 point = 1 pip usually
      } else if (assetType === AssetType.CRYPTO) {
        pipSize = 1; // $1 = 1 pip (approx)
      }

      const calcPips = priceDiff / pipSize;

      setFormData(prev => ({ 
        ...prev, 
        pnl: Number(calcPnl.toFixed(2)),
        pips: Number(calcPips.toFixed(1))
      }));
    }
  }, [formData.entryPrice, formData.exitPrice, formData.quantity, formData.type, formData.contractSize, formData.symbol, formData.assetType]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: ['entryPrice', 'exitPrice', 'quantity', 'pnl', 'contractSize', 'pips'].includes(name)
        ? parseFloat(value) 
        : value
    }));
  };

  const handleAnalyze = async () => {
    if (!formData.symbol || !formData.entryPrice) return;
    setIsAnalyzing(true);
    const tradeToAnalyze = { ...formData, id: 'temp' } as Trade;
    const analysis = await analyzeTrade(tradeToAnalyze);
    setFormData(prev => ({ ...prev, aiAnalysis: analysis }));
    setIsAnalyzing(false);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.symbol || !formData.entryDate) return;

    const tradeToSave: Trade = {
      id: initialData?.id || crypto.randomUUID(),
      userId: initialData?.userId || '', // Placeholder, will be overwritten by parent
      symbol: formData.symbol!.toUpperCase(),
      assetType: formData.assetType || AssetType.FOREX,
      entryDate: formData.entryDate!,
      type: formData.type!,
      status: formData.pnl! > 0 ? TradeStatus.WIN : formData.pnl! < 0 ? TradeStatus.LOSS : TradeStatus.BREAK_EVEN,
      entryPrice: formData.entryPrice || 0,
      exitPrice: formData.exitPrice || 0,
      quantity: formData.quantity || 0,
      contractSize: formData.contractSize || 1,
      pnl: formData.pnl || 0,
      pips: formData.pips || 0,
      setup: formData.setup || '',
      notes: formData.notes || '',
      aiAnalysis: formData.aiAnalysis
    };

    onSave(tradeToSave);
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 z-50">
      <div className="bg-trade-bg border border-trade-border rounded-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto shadow-2xl flex flex-col md:flex-row">
        
        {/* Left Side: Form */}
        <div className="p-6 md:p-8 flex-1">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-white">
              {initialData ? 'Edit Trade' : 'Log New Trade'}
            </h2>
            <button onClick={onCancel} className="text-gray-400 hover:text-white">
              <X size={24} />
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Top Row: Date, Asset Class, Symbol */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Date</label>
                <input 
                  type="date" name="entryDate" 
                  value={formData.entryDate} onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-blue-500 outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Asset Class</label>
                <select 
                  name="assetType" value={formData.assetType} onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-blue-500 outline-none"
                >
                  <option value={AssetType.FOREX}>Forex (Pairs)</option>
                  <option value={AssetType.COMMODITIES}>Commodities (Gold/Oil)</option>
                  <option value={AssetType.INDICES}>Indices (US30/NAS100)</option>
                  <option value={AssetType.CRYPTO}>Crypto</option>
                  <option value={AssetType.STOCK}>Stocks</option>
                </select>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Symbol</label>
                <input 
                  type="text" name="symbol" placeholder="e.g. XAUUSD"
                  value={formData.symbol} onChange={handleChange}
                  list="symbol-suggestions"
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-blue-500 outline-none uppercase font-mono"
                  required
                />
                <datalist id="symbol-suggestions">
                  {POPULAR_SYMBOLS.map((s) => (
                    <option key={s} value={s} />
                  ))}
                </datalist>
              </div>
            </div>

            {/* Strategy Row */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Direction</label>
                <div className="flex gap-2">
                  <label className={`flex-1 cursor-pointer py-2 rounded text-center font-bold transition-colors ${formData.type === TradeType.LONG ? 'bg-blue-600 text-white' : 'bg-slate-800 text-gray-400'}`}>
                    <input type="radio" name="type" value={TradeType.LONG} checked={formData.type === TradeType.LONG} onChange={handleChange} className="hidden" />
                    LONG (Buy)
                  </label>
                  <label className={`flex-1 cursor-pointer py-2 rounded text-center font-bold transition-colors ${formData.type === TradeType.SHORT ? 'bg-orange-600 text-white' : 'bg-slate-800 text-gray-400'}`}>
                    <input type="radio" name="type" value={TradeType.SHORT} checked={formData.type === TradeType.SHORT} onChange={handleChange} className="hidden" />
                    SHORT (Sell)
                  </label>
                </div>
              </div>
              <div>
                <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Setup / Strategy</label>
                <input 
                  type="text" name="setup" placeholder="e.g. SMC, Supply & Demand"
                  value={formData.setup} onChange={handleChange}
                  className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Execution Data */}
            <div className="p-4 bg-slate-900/50 rounded-xl border border-slate-800 space-y-4">
                <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2 text-gray-400">
                        <Calculator size={16} />
                        <span className="text-xs font-bold uppercase">Trade Execution</span>
                    </div>
                </div>
                
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Entry Price</label>
                    <input 
                      type="number" step="any" name="entryPrice" 
                      value={formData.entryPrice} onChange={handleChange}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-blue-500 outline-none font-mono"
                      placeholder="e.g. 1.0950"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">Exit Price</label>
                    <input 
                      type="number" step="any" name="exitPrice" 
                      value={formData.exitPrice} onChange={handleChange}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-blue-500 outline-none font-mono"
                      placeholder="e.g. 1.1020"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-500 mb-1">
                        {formData.assetType === AssetType.STOCK ? 'Shares' : 'Lots (Volume)'}
                    </label>
                    <input 
                      type="number" step="0.01" name="quantity" 
                      value={formData.quantity} onChange={handleChange}
                      className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-blue-500 outline-none font-mono"
                      placeholder="1.00"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-4 items-end">
                    <div>
                        <label className="block text-xs text-gray-500 mb-1 flex items-center justify-between">
                            <span>Contract Size</span>
                        </label>
                        <input 
                          type="number" step="1" name="contractSize" 
                          value={formData.contractSize} onChange={handleChange}
                          className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-gray-300 text-sm focus:border-blue-500 outline-none font-mono"
                        />
                        <div className="text-[10px] text-gray-600 mt-1">
                           {formData.assetType === AssetType.FOREX ? 'Std: 100k' : 
                            formData.assetType === AssetType.COMMODITIES ? 'Gold: 100' : 'Default: 1'}
                        </div>
                    </div>
                    
                    <div className="bg-slate-800 p-2 rounded border border-slate-700 flex flex-col justify-center">
                        <span className="text-xs text-gray-400 mb-1">Pips/Points</span>
                        <span className={`text-lg font-bold font-mono ${formData.pips! >= 0 ? 'text-blue-400' : 'text-orange-400'}`}>
                            {formData.pips?.toFixed(1)}
                        </span>
                    </div>

                    <div className="bg-slate-800 p-2 rounded border border-slate-700 flex flex-col justify-center">
                        <span className="text-xs text-gray-400 mb-1">Net P&L</span>
                        <span className={`text-xl font-bold font-mono ${formData.pnl! >= 0 ? 'text-trade-profit' : 'text-trade-loss'}`}>
                            {formData.pnl! >= 0 ? '+' : ''}{formData.pnl?.toFixed(2)}
                        </span>
                    </div>
                </div>
            </div>

            <div>
              <label className="block text-xs text-gray-400 mb-1 uppercase tracking-wider">Psychology & Notes</label>
              <textarea 
                name="notes" rows={3} 
                placeholder="What was your thought process? Emotions? Execution errors?"
                value={formData.notes} onChange={handleChange}
                className="w-full bg-slate-800 border border-slate-700 rounded p-2 text-white focus:border-blue-500 outline-none resize-none"
              ></textarea>
            </div>

            <div className="flex gap-4 pt-4 border-t border-slate-800">
               <button 
                type="submit" 
                className="flex-1 bg-trade-profit hover:bg-emerald-600 text-white py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors"
              >
                <Save size={18} /> Save Trade
              </button>
            </div>
          </form>
        </div>

        {/* Right Side: AI Analysis */}
        <div className="bg-slate-900 border-l border-trade-border p-6 md:w-[350px] flex flex-col">
          <div className="flex items-center gap-2 mb-6 text-trade-accent">
            <Sparkles size={20} />
            <h3 className="text-lg font-bold">Gemini Coach</h3>
          </div>
          
          <div className="flex-1 overflow-y-auto mb-4 text-sm text-gray-300 leading-relaxed bg-slate-800/50 p-4 rounded-lg border border-slate-800">
            {formData.aiAnalysis ? (
              <div className="prose prose-invert prose-sm">
                <ReactMarkdown>
                  {formData.aiAnalysis}
                </ReactMarkdown>
              </div>
            ) : (
              <div className="text-center text-gray-500 py-10">
                <p className="mb-2">Enter trade details to unlock AI insights.</p>
                <p className="text-xs opacity-70">Supports: Forex, Gold, Crypto</p>
                <div className="mt-4 p-3 bg-slate-800 rounded text-left text-xs text-gray-400 border border-slate-700">
                   <p className="font-semibold text-gray-300 mb-1">Developer Note:</p>
                   <p>Smart P&L is active. XAUUSD defaults to 100 contract size. Check contract size if using Mini/Micro lots.</p>
                </div>
              </div>
            )}
          </div>

          <button 
            type="button" 
            onClick={handleAnalyze}
            disabled={isAnalyzing || !formData.entryPrice}
            className={`w-full py-3 rounded-lg font-bold flex items-center justify-center gap-2 transition-colors ${
              isAnalyzing ? 'bg-slate-700 text-gray-400' : 'bg-trade-accent hover:bg-blue-600 text-white'
            }`}
          >
            {isAnalyzing ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}
            {isAnalyzing ? 'Analyzing...' : 'Analyze Trade'}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TradeForm;
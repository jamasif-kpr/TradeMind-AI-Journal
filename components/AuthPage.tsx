import React, { useState } from 'react';
import { User } from '../types';
import { loginUser, registerUser } from '../services/storageService';
import { Loader2, Zap, TrendingUp, ShieldCheck } from 'lucide-react';

interface AuthPageProps {
  onLogin: (user: User) => void;
}

const AuthPage: React.FC<AuthPageProps> = ({ onLogin }) => {
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: ''
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      let user: User;
      if (isLogin) {
        user = await loginUser(formData.email, formData.password);
      } else {
        if (!formData.name) throw new Error("Name is required");
        user = await registerUser(formData.name, formData.email, formData.password);
      }
      onLogin(user);
    } catch (err: any) {
      setError(err.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Dynamic Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute top-[-10%] left-[-10%] w-96 h-96 bg-blue-600/20 rounded-full blur-[100px] animate-blob"></div>
        <div className="absolute bottom-[-10%] right-[-10%] w-96 h-96 bg-green-500/10 rounded-full blur-[100px] animate-blob animation-delay-2000"></div>
      </div>

      <div className="w-full max-w-md bg-trade-card backdrop-blur-xl border border-trade-border rounded-2xl shadow-2xl p-8 animate-fade-in">
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-trade-accent/10 text-trade-accent mb-4">
            <Zap size={32} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">TradeMind AI</h1>
          <p className="text-gray-400">Master your psychology. Scale your edge.</p>
        </div>

        <div className="flex gap-4 mb-8 p-1 bg-slate-900/50 rounded-lg">
          <button 
            onClick={() => { setIsLogin(true); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${isLogin ? 'bg-trade-surface text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Sign In
          </button>
          <button 
            onClick={() => { setIsLogin(false); setError(''); }}
            className={`flex-1 py-2 text-sm font-medium rounded-md transition-all ${!isLogin ? 'bg-trade-surface text-white shadow-lg' : 'text-gray-500 hover:text-gray-300'}`}
          >
            Create Account
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {!isLogin && (
            <div className="space-y-1 animate-slide-up">
              <label className="text-xs font-semibold text-gray-400 uppercase">Full Name</label>
              <input 
                type="text" 
                className="w-full bg-slate-900/50 border border-trade-border rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-trade-accent focus:border-transparent outline-none transition-all"
                placeholder="Jam Asif"
                value={formData.name}
                onChange={(e) => setFormData({...formData, name: e.target.value})}
              />
            </div>
          )}

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase">Email Address</label>
            <input 
              type="email" 
              className="w-full bg-slate-900/50 border border-trade-border rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-trade-accent focus:border-transparent outline-none transition-all"
              placeholder="trader@example.com"
              value={formData.email}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
              required
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-semibold text-gray-400 uppercase">Password</label>
            <input 
              type="password" 
              className="w-full bg-slate-900/50 border border-trade-border rounded-lg px-4 py-3 text-white focus:ring-2 focus:ring-trade-accent focus:border-transparent outline-none transition-all"
              placeholder="••••••••"
              value={formData.password}
              onChange={(e) => setFormData({...formData, password: e.target.value})}
              required
            />
          </div>

          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-400 text-sm text-center">
              {error}
            </div>
          )}

          <button 
            type="submit" 
            disabled={loading}
            className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 text-white font-bold py-3.5 rounded-xl shadow-lg shadow-blue-500/20 transition-all transform active:scale-[0.98] flex items-center justify-center gap-2"
          >
            {loading ? <Loader2 className="animate-spin" size={20} /> : (isLogin ? 'Access Journal' : 'Start Trading Journey')}
          </button>
        </form>

        <div className="mt-8 pt-6 border-t border-trade-border">
          <div className="grid grid-cols-2 gap-4 text-center">
            <div className="flex flex-col items-center gap-2 text-gray-500">
              <TrendingUp size={20} />
              <span className="text-xs">Advanced Analytics</span>
            </div>
            <div className="flex flex-col items-center gap-2 text-gray-500">
              <ShieldCheck size={20} />
              <span className="text-xs">Secure Local Data</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthPage;

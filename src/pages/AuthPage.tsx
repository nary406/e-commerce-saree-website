import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import { Lock, Mail, User, Eye, EyeOff, Sparkles } from 'lucide-react';

export default function AuthPage() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  
  const navigate = useNavigate();
  const location = useLocation();
  const redirectPath = new URLSearchParams(location.search).get('redirect') || '/account';

  useEffect(() => {
    // If user is already logged in, redirect them immediately
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate(redirectPath);
      }
    });
  }, [navigate, redirectPath]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      if (isSignUp) {
        if (!name.trim()) throw new Error('Please enter your full name');
        
        // 1. Sign up user via Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: { full_name: name }
          }
        });

        if (authError) throw authError;

        // 2. Create customer record in our custom database table
        if (authData.user) {
          const { error: customerError } = await supabase
            .from('customers')
            .upsert({
              email: email.toLowerCase(),
              name: name.trim(),
              phone: ''
            });

          if (customerError) console.error('Error creating customer record:', customerError);
        }

        setError('Account created successfully! You can now log in.');
        setIsSignUp(false);
        setPassword('');
      } else {
        const { error: authError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });

        if (authError) throw authError;

        navigate(redirectPath);
      }
    } catch (err: any) {
      setError(err.message || 'An error occurred during authentication');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-[85vh] bg-ink-50/40 flex items-center justify-center py-16 px-4">
      <div className="w-full max-w-md bg-white rounded-3xl border border-ink-100 shadow-[0_20px_50px_rgba(0,0,0,0.05)] overflow-hidden">
        
        {/* Top Header Card */}
        <div className="bg-ink-950 text-white py-8 px-6 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-tr from-purple-900/30 to-amber-500/10" />
          <div className="relative z-10">
            <div className="inline-flex items-center justify-center p-2.5 rounded-full bg-white/10 mb-3 backdrop-blur-md">
              <Sparkles size={20} className="text-amber-300 animate-pulse" />
            </div>
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-white">
              {isSignUp ? 'Create an Account' : 'Welcome Back'}
            </h1>
            <p className="text-xs text-ink-300 mt-1 max-w-[240px] mx-auto">
              {isSignUp ? 'Join us to track orders and save your delivery details' : 'Log in to manage your orders and profile'}
            </p>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex border-b border-ink-100">
          <button
            onClick={() => { setIsSignUp(false); setError(null); }}
            className={`flex-1 py-3.5 text-sm font-semibold tracking-wide border-b-2 transition-all ${
              !isSignUp 
                ? 'border-brand-700 text-brand-800' 
                : 'border-transparent text-ink-500 hover:text-ink-700'
            }`}
          >
            Log In
          </button>
          <button
            onClick={() => { setIsSignUp(true); setError(null); }}
            className={`flex-1 py-3.5 text-sm font-semibold tracking-wide border-b-2 transition-all ${
              isSignUp 
                ? 'border-brand-700 text-brand-800' 
                : 'border-transparent text-ink-500 hover:text-ink-700'
            }`}
          >
            Register
          </button>
        </div>

        {/* Form Area */}
        <form onSubmit={handleSubmit} className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className={`p-3 text-xs rounded-xl border ${
              error.includes('successfully') 
                ? 'bg-green-50 border-green-200 text-green-700' 
                : 'bg-red-50 border-red-200 text-red-700'
            }`}>
              {error}
            </div>
          )}

          {isSignUp && (
            <div className="space-y-1.5">
              <label htmlFor="name" className="text-xs font-semibold text-ink-700">Full Name</label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-400">
                  <User size={16} />
                </span>
                <input
                  id="name"
                  type="text"
                  required
                  placeholder="e.g. Narendra Vemula"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink-200 text-sm focus:outline-none focus:border-brand-600 transition-colors"
                />
              </div>
            </div>
          )}

          <div className="space-y-1.5">
            <label htmlFor="email" className="text-xs font-semibold text-ink-700">Email Address</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-400">
                <Mail size={16} />
              </span>
              <input
                id="email"
                type="email"
                required
                placeholder="narendra@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-ink-200 text-sm focus:outline-none focus:border-brand-600 transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="pass" className="text-xs font-semibold text-ink-700">Password</label>
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-ink-400">
                <Lock size={16} />
              </span>
              <input
                id="pass"
                type={showPassword ? 'text' : 'password'}
                required
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 rounded-xl border border-ink-200 text-sm focus:outline-none focus:border-brand-600 transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-ink-400 hover:text-ink-600"
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand-700 hover:bg-brand-800 text-white font-semibold py-3 rounded-xl transition-all shadow-[0_4px_20px_rgba(110,20,40,0.15)] flex items-center justify-center gap-2 mt-2 disabled:opacity-50 disabled:pointer-events-none"
          >
            {loading ? 'Processing...' : isSignUp ? 'Create Account' : 'Log In'}
          </button>
        </form>
      </div>
    </main>
  );
}

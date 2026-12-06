import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, User, ArrowRight, Sparkles } from 'lucide-react';
import Dream11Logo from '../components/Dream11Logo';
import { useAuth } from '../context/AuthContext';

const DEMO_ACCOUNTS = [
  {
    label: 'You (Gold II)',
    tag: 'Starter Player',
    email: 'you@dream11.com',
    pass: 'Dream@123',
    color: '#E1001A',
  },
  {
    label: 'Arjun Verma',
    tag: 'Fantasy God • Legend',
    email: 'arjun@dream11.com',
    pass: 'Arjun@123',
    color: '#7C3AED',
  },
  {
    label: 'Priya Verma',
    tag: 'Weekly Fantasy God',
    email: 'priya@dream11.com',
    pass: 'Priya@123',
    color: '#0284C7',
  },
];

export default function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('you@dream11.com');
  const [password, setPassword] = useState('Dream@123');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    try {
      if (mode === 'login') {
        await login({ email, password });
      } else {
        await register({ displayName, email, password });
      }
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleQuickDemo(demo) {
    setMode('login');
    setEmail(demo.email);
    setPassword(demo.pass);
    setError('');
    setSubmitting(true);
    try {
      await login({ email: demo.email, password: demo.pass });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || 'Demo login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#F3F4F6] flex flex-col justify-center px-3 sm:px-4 py-5 sm:py-8">
      <div className="w-full max-w-md mx-auto space-y-4 sm:space-y-5">
        {/* Brand Banner */}
        <div className="bg-gradient-to-br from-[#2A2E35] to-[#343A44] rounded-3xl p-4 sm:p-6 text-white shadow-lg border border-white/10 space-y-2.5 sm:space-y-3">
          <Dream11Logo />
          <p className="text-xs text-white/75 leading-relaxed">
            Sign in to track live match scores, watch AI ball replays, build free 11-player squads, and climb the 500-player leaderboard.
          </p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-3xl border border-gray-200/90 shadow-sm p-4 sm:p-6 space-y-4 sm:space-y-5">
          <div className="grid grid-cols-2 bg-gray-100 p-1 rounded-xl">
            {[
              { key: 'login', label: 'Sign In' },
              { key: 'register', label: 'Create Account' },
            ].map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => {
                  setMode(t.key);
                  setError('');
                }}
                className={`py-2 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
                  mode === t.key
                    ? 'bg-[#2B3038] text-white shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          {error && (
            <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {mode === 'register' && (
              <div>
                <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                  Display Name
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    value={displayName}
                    onChange={(e) => setDisplayName(e.target.value)}
                    placeholder="e.g. Rohit Fan"
                    className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#E1001A]"
                  />
                </div>
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@dream11.com"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#E1001A]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold uppercase text-gray-500 mb-1">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-gray-200 text-base sm:text-sm font-semibold text-gray-900 focus:outline-none focus:border-[#E1001A]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3 rounded-xl bg-[#E1001A] hover:bg-[#C70017] disabled:bg-gray-300 text-white text-sm font-extrabold inline-flex items-center justify-center gap-2 shadow-sm transition-colors cursor-pointer"
            >
              {submitting
                ? 'Please wait...'
                : mode === 'login'
                  ? 'Sign In'
                  : 'Create Free Account'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* One-Click Demo Accounts */}
          <div className="pt-4 border-t border-gray-100 space-y-2.5">
            <div className="flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-gray-500">
              <Sparkles className="w-3.5 h-3.5 text-[#E1001A]" />
              Quick Demo Credentials (Tap to Sign In)
            </div>
            <div className="space-y-2">
              {DEMO_ACCOUNTS.map((demo) => (
                <button
                  key={demo.email}
                  type="button"
                  disabled={submitting}
                  onClick={() => handleQuickDemo(demo)}
                  className="w-full p-2.5 rounded-xl bg-gray-50 hover:bg-gray-100 border border-gray-200 flex items-center justify-between gap-2 text-left transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className="w-8 h-8 rounded-full flex items-center justify-center text-white text-[11px] font-black shrink-0"
                      style={{ backgroundColor: demo.color }}
                    >
                      {demo.label.slice(0, 2).toUpperCase()}
                    </span>
                    <div className="min-w-0">
                      <div className="text-xs font-extrabold text-gray-900 truncate">
                        {demo.label}
                      </div>
                      <div className="text-[10px] text-gray-500 truncate">
                        {demo.email} • {demo.pass}
                      </div>
                    </div>
                  </div>
                  <span className="shrink-0 px-2 py-0.5 rounded-full bg-white border border-gray-200 text-[10px] font-bold text-gray-700">
                    {demo.tag}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

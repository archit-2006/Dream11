import { Bell, LogOut } from 'lucide-react';
import { Link, useLocation } from 'react-router-dom';
import Dream11Logo from './Dream11Logo';
import { useAuth } from '../context/AuthContext';

export default function Header() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const onProfile = location.pathname === '/profile';

  return (
    <header className="sticky top-0 z-40 bg-gradient-to-r from-[#2A2E35] to-[#343A44] text-white border-b border-white/10 shadow-md">
      <div className="max-w-5xl mx-auto px-3 sm:px-4 h-14 sm:h-16 flex items-center justify-between gap-2">
        <Link to="/" className="shrink-0">
          <Dream11Logo />
        </Link>

        <div className="flex items-center gap-2 sm:gap-3">
          {user && (
            <Link
              to="/profile"
              title="View Profile & Rank Badges"
              className={`flex items-center gap-2 px-2.5 py-1 rounded-full border text-xs font-semibold transition-colors ${
                onProfile
                  ? 'bg-[#E1001A]/25 border-white/60 text-white'
                  : 'bg-white/10 hover:bg-white/15 border-white/10 text-white'
              }`}
            >
              <span
                className="w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-black text-white shrink-0"
                style={{ backgroundColor: user.avatarColor || '#E1001A' }}
              >
                {user.displayName?.slice(0, 2).toUpperCase()}
              </span>
              <span className="max-w-[76px] sm:max-w-[140px] truncate">{user.displayName}</span>
            </Link>
          )}

          <button
            type="button"
            aria-label="Notifications"
            className="relative p-2 rounded-full bg-white/10 hover:bg-white/15 transition-colors border border-white/10 cursor-pointer"
          >
            <Bell className="w-4 h-4 text-white/90" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#E1001A] ring-2 ring-[#2A2E35]" />
          </button>

          {user && (
            <button
              type="button"
              onClick={logout}
              aria-label="Sign out"
              title="Sign out"
              className="p-2 rounded-full bg-white/10 hover:bg-[#E1001A] transition-colors border border-white/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4 text-white/90" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}

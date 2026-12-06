import { NavLink } from 'react-router-dom';
import { Home, Trophy, CalendarDays } from 'lucide-react';

const navItems = [
  { to: '/', label: 'Home', icon: Home },
  { to: '/matches', label: 'Matches', icon: CalendarDays },
  { to: '/fantasy', label: 'Fantasy', icon: Trophy },
];

export default function BottomNav() {
  return (
    <nav
      aria-label="Bottom Navigation"
      className="fixed bottom-0 inset-x-0 z-50 bg-white/95 backdrop-blur-md border-t border-gray-200 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-5xl mx-auto px-2 sm:px-6 h-16 flex items-center justify-around">
        {navItems.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `relative flex flex-col items-center justify-center gap-1 flex-1 max-w-[112px] py-1.5 rounded-xl transition-all ${
                isActive
                  ? 'text-[#E1001A] font-bold'
                  : 'text-gray-500 hover:text-gray-800 font-medium'
              }`
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute -top-1.5 w-8 h-1 rounded-full bg-[#E1001A]" />
                )}
                <div
                  className={`p-1.5 rounded-lg transition-colors ${
                    isActive ? 'bg-[#E1001A]/10' : 'bg-transparent'
                  }`}
                >
                  <Icon className="w-5 h-5" strokeWidth={isActive ? 2.5 : 2} />
                </div>
                <span className="text-[11px] tracking-tight">{label}</span>
              </>
            )}
          </NavLink>
        ))}
      </div>
    </nav>
  );
}

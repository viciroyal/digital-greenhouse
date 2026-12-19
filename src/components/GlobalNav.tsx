import { useAuth, useUser } from '@clerk/clerk-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Home, LogIn, User } from 'lucide-react';
import { hasSharedTopRow } from '@/lib/floatingExtras';

const pill = 'pointer-events-auto flex items-center gap-1.5 px-3 sm:px-4 min-h-11 rounded-full text-sm font-semibold transition-transform duration-300 hover:scale-105 shrink-0';
const green = {
  background: 'hsl(230 30% 12% / 0.85)',
  border: '1px solid hsl(140 50% 35% / 0.4)',
  color: 'hsl(140 50% 70%)',
  backdropFilter: 'blur(12px)',
};
const gold = {
  background: 'hsl(230 30% 12% / 0.85)',
  border: '1px solid hsl(45 70% 45% / 0.5)',
  color: 'hsl(45 70% 75%)',
  backdropFilter: 'blur(12px)',
};

/** Home, Help and Sign In / Profile — the same three buttons on every page. */
export const NavButtons = () => {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav aria-label="Main" className="flex items-center gap-2 pointer-events-none">
      {pathname !== '/' && (
        <button onClick={() => navigate('/')} className={pill} style={green}>
          <Home size={18} aria-hidden="true" />
          <span>Home</span>
        </button>
      )}
      <button onClick={() => navigate('/user-guide')} className={pill} style={green}>
        <BookOpen size={18} aria-hidden="true" />
        <span>Help</span>
      </button>
      {isSignedIn ? (
        <button onClick={() => navigate('/profile')} className={pill} style={gold}>
          <User size={18} aria-hidden="true" />
          <span className="truncate max-w-[5rem]">{user?.firstName || 'Profile'}</span>
        </button>
      ) : (
        <button onClick={() => navigate('/auth')} className={pill} style={gold}>
          <LogIn size={18} aria-hidden="true" />
          <span>Sign In</span>
        </button>
      )}
    </nav>
  );
};

/** Floating copy of the buttons for pages without the shared top row. */
const GlobalNav = () => {
  const { pathname } = useLocation();
  if (pathname.startsWith('/auth') || hasSharedTopRow(pathname)) return null;
  return (
    <div className="fixed top-4 right-4 z-40 pointer-events-none">
      <NavButtons />
    </div>
  );
};

export default GlobalNav;

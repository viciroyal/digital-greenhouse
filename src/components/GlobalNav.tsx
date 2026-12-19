import { useAuth, useUser } from '@clerk/clerk-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Home, LogIn, User } from 'lucide-react';
import { hasSharedTopRow } from '@/lib/floatingExtras';

const pill = 'page-nav-button';

/** Home, Help and Sign In / Profile — the same three buttons on every page. */
export const NavButtons = () => {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  return (
    <nav aria-label="Main" className="flex items-center gap-2 pointer-events-none">
      {pathname !== '/' && (
        <button onClick={() => navigate('/')} className={pill}>
          <Home size={18} aria-hidden="true" />
          <span>Home</span>
        </button>
      )}
      <button onClick={() => navigate('/user-guide')} className={pill}>
        <BookOpen size={18} aria-hidden="true" />
        <span>Help</span>
      </button>
      {isSignedIn ? (
        <button onClick={() => navigate('/profile')} className={`${pill} page-nav-account`}>
          <User size={18} aria-hidden="true" />
          <span className="truncate max-w-[5rem]">{user?.firstName || 'Profile'}</span>
        </button>
      ) : (
        <button onClick={() => navigate('/auth')} className={`${pill} page-nav-account`}>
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

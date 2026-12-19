import { useAuth, useUser } from '@clerk/clerk-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { BookOpen, Home, LogIn, User } from 'lucide-react';
import { motion } from 'framer-motion';

const GlobalNav = () => {
  const { isSignedIn } = useAuth();
  const { user } = useUser();
  const navigate = useNavigate();
  const { pathname } = useLocation();

  // Hide on auth page itself
  if (pathname.startsWith('/auth')) return null;

  return (
    <motion.nav
      className={`fixed right-4 z-40 flex items-center gap-2 pointer-events-none ${pathname.startsWith('/crop-oracle') ? 'top-16' : 'top-4'}`}
      initial={{ opacity: 0, y: -10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.3 }}
    >
      {pathname !== '/' && (
        <button
          onClick={() => navigate('/')}
          className="pointer-events-auto flex items-center gap-1.5 px-4 min-h-11 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105"
          style={{
            background: 'hsl(230 30% 12% / 0.85)',
            border: '1px solid hsl(140 50% 35% / 0.4)',
            color: 'hsl(140 50% 70%)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <Home size={18} />
          <span>Home</span>
        </button>
      )}
      <button
        onClick={() => navigate('/user-guide')}
        className="pointer-events-auto flex items-center gap-1.5 px-4 min-h-11 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105"
        style={{
          background: 'hsl(230 30% 12% / 0.85)',
          border: '1px solid hsl(140 50% 35% / 0.4)',
          color: 'hsl(140 50% 70%)',
          backdropFilter: 'blur(12px)',
        }}
      >
        <BookOpen size={18} />
        <span>Help</span>
      </button>

      {/* Login / Profile */}
      {isSignedIn ? (
        <button
          onClick={() => navigate('/profile')}
          className="pointer-events-auto flex items-center gap-1.5 px-4 min-h-11 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105"
          style={{
            background: 'hsl(230 30% 12% / 0.85)',
            border: '1px solid hsl(45 70% 45% / 0.5)',
            color: 'hsl(45 70% 75%)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <User size={18} />
          <span>
            {user?.firstName || 'Profile'}
          </span>
        </button>
      ) : (
        <button
          onClick={() => navigate('/auth')}
          className="pointer-events-auto flex items-center gap-1.5 px-4 min-h-11 rounded-full text-sm font-semibold transition-all duration-300 hover:scale-105"
          style={{
            background: 'linear-gradient(135deg, hsl(45 80% 50% / 0.15), hsl(45 70% 40% / 0.1))',
            border: '1px solid hsl(45 70% 45% / 0.5)',
            color: 'hsl(45 70% 75%)',
            backdropFilter: 'blur(12px)',
          }}
        >
          <LogIn size={18} />
          <span>Sign In</span>
        </button>
      )}
    </motion.nav>
  );
};

export default GlobalNav;

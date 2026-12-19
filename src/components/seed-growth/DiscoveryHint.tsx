import { motion, AnimatePresence } from 'framer-motion';
import { useEffect, useState, useMemo } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ALL_DISCOVERIES, getDiscoveries } from '@/lib/discoveryEvents';
import { Compass, ArrowRight } from 'lucide-react';

const DISMISS_KEY = 'pharmboi-hint-dismissed';

/**
 * Floating directional hint that appears on pages,
 * nudging users toward their next undiscovered area or feature.
 * Tapping the hint navigates directly to the suggested page/feature.
 */
const DiscoveryHint = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const [dismissed, setDismissed] = useState<string[]>(() => {
    try {
      return JSON.parse(sessionStorage.getItem(DISMISS_KEY) || '[]');
    } catch {
      return [];
    }
  });
  const [visible, setVisible] = useState(true);

  const hint = useMemo(() => {
    const discoveries = getDiscoveries();
    const currentPath = location.pathname;

    for (const [key, item] of Object.entries(ALL_DISCOVERIES)) {
      if (discoveries.includes(key)) continue;
      if (dismissed.includes(key)) continue;
      if (!item.hint || !item.hintPages) continue;
      if (item.hintPages.some((p) => p === currentPath || (p !== '/' && currentPath.startsWith(p)))) {
        return { key, ...item };
      }
    }
    return null;
  }, [location.pathname, dismissed]);

  useEffect(() => {
    setVisible(true);
    const t = setTimeout(() => setVisible(false), 12000);
    return () => clearTimeout(t);
  }, [location.pathname]);

  const dismiss = () => {
    if (!hint) return;
    const next = [...dismissed, hint.key];
    setDismissed(next);
    sessionStorage.setItem(DISMISS_KEY, JSON.stringify(next));
  };

  const handleTap = () => {
    if (!hint) return;
    dismiss();
    if (hint.linkTo) {
      navigate(hint.linkTo);
    }
  };

  const activeHint = hint && visible ? hint : null;
  const isNavigable = activeHint?.linkTo;

  return (
    <AnimatePresence>
      {activeHint && (
        <motion.div
          key={activeHint.key}
          className="fixed bottom-28 left-4 z-[55] hidden sm:block max-w-xs w-[calc(100%-2rem)]"
          initial={{ opacity: 0, y: 30, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 20, scale: 0.95 }}
          transition={{ type: 'spring', damping: 18, stiffness: 200 }}
        >
          <div
            className="flex items-start gap-3 px-4 py-3 rounded-2xl cursor-pointer"
            onClick={handleTap}
            style={{
              background: 'hsl(var(--card))',
              border: '1px solid hsl(var(--primary) / 0.45)',
              backdropFilter: 'none',
              boxShadow: '0 8px 32px hsl(var(--foreground) / 0.06), 0 0 16px hsl(var(--foreground) / 0.06)',
            }}
          >
            <motion.div
              className="mt-0.5 flex-shrink-0"
              animate={{ rotate: [0, 15, -15, 0] }}
              transition={{ duration: 3, repeat: Infinity, repeatDelay: 2 }}
            >
              <Compass className="w-4 h-4" style={{ color: 'hsl(var(--muted-foreground))' }} />
            </motion.div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-body tracking-widest mb-0.5" style={{ color: 'hsl(var(--muted-foreground))' }}>
                {activeHint.emoji} NEXT DISCOVERY
              </p>
              <p className="text-sm font-body leading-relaxed" style={{ color: 'hsl(var(--muted-foreground))' }}>
                {activeHint.hint}
              </p>
              {isNavigable && (
                <div className="flex items-center gap-1 mt-1.5">
                  <motion.span
                    className="text-sm font-body tracking-wider"
                    style={{ color: 'hsl(var(--muted-foreground))' }}
                    animate={{ opacity: [0.5, 1, 0.5] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    TAP TO GO
                  </motion.span>
                  <motion.div
                    animate={{ x: [0, 4, 0] }}
                    transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut' }}
                  >
                    <ArrowRight className="w-3 h-3" style={{ color: 'hsl(var(--muted-foreground))' }} />
                  </motion.div>
                </div>
              )}
            </div>
            <button
              className="text-sm font-body flex-shrink-0 mt-1 px-2 py-0.5 rounded-md"
              style={{
                color: 'hsl(var(--muted-foreground))',
                background: 'hsl(var(--card))',
                border: '1px solid hsl(var(--border))',
              }}
              onClick={(e) => {
                e.stopPropagation();
                dismiss();
              }}
            >
              ✕
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default DiscoveryHint;

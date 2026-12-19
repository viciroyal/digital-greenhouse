import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { NavButtons } from '@/components/GlobalNav';

interface PageHeaderProps {
  /** Short page name, shown in the top row. */
  title: string;
  icon?: ReactNode;
  /** Leave out to hide the Back button (first step of Home). */
  onBack?: () => void;
  backLabel?: string;
  compact?: boolean;
}

/**
 * The one top row every page shares: Back on the left, page name in the
 * middle, Home / Help / Sign In on the right. On phones the page name sits
 * on its own line just below, so the buttons never cover it.
 */
const PageHeader = ({ title, icon, onBack, backLabel = 'Back', compact = false }: PageHeaderProps) => (
  <>
    <header className="page-header no-print sticky top-0 z-40">
      <div className="page-shell flex items-center gap-2 h-16">
        {onBack ? (
          <button onClick={onBack} aria-label={backLabel} className="page-header-back">
            <ArrowLeft className="w-5 h-5" aria-hidden="true" />
          </button>
        ) : (
          <span className="w-11 shrink-0" aria-hidden="true" />
        )}
        <p className="hidden sm:flex flex-1 min-w-0 items-center justify-center gap-2 page-header-title">
          {icon}<span className="truncate">{title}</span>
        </p>
        <div className="flex flex-1 sm:flex-none justify-end min-w-0">
          <NavButtons />
        </div>
      </div>
    </header>
    {!compact && <p className="sm:hidden no-print flex items-center justify-center gap-2 pt-4 px-4 page-header-title">
      {icon}<span>{title}</span>
    </p>}
  </>
);

export default PageHeader;

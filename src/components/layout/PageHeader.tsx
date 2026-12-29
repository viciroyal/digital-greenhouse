import type { ReactNode } from 'react';
import { NavButtons } from '@/components/GlobalNav';
import ReadAloudButton from './ReadAloudButton';
import { Picture } from './gardenPictures';

interface PageHeaderProps {
  /** Short page name, shown in the top row. */
  title: string;
  icon?: ReactNode;
  /** Leave out to hide the Back button (first step of Home). */
  onBack?: () => void;
  backLabel?: string;
}

const pageRoot = () => document.querySelector('main') ?? document.getElementById('root');

/**
 * The one top row every page shares: Back on the left, page name in the
 * middle, then Read it to me and Home / Help / My garden on the right.
 * On phones the page name and Read it to me sit on a second row of the same
 * header, so every button stays in the same place on every page.
 */
const PageHeader = ({ title, icon, onBack, backLabel = 'Back' }: PageHeaderProps) => (
  <header className="page-header no-print sticky top-0 z-40">
    <div className="page-shell flex items-center gap-2 h-14 sm:h-16">
      {onBack ? (
        <button onClick={onBack} aria-label={backLabel} className="page-header-back">
          <Picture name="back" />
        </button>
      ) : (
        <span className="w-11 shrink-0" aria-hidden="true" />
      )}
      <p className="hidden sm:flex flex-1 min-w-0 items-center justify-center gap-2 page-header-title">
        {icon}<span className="truncate">{title}</span>
      </p>
      <div className="flex flex-1 sm:flex-none items-center justify-end gap-2 min-w-0">
        <ReadAloudButton className="max-sm:hidden" heading={title} getRoot={pageRoot} />
        <NavButtons />
      </div>
    </div>
    <div className="page-shell sm:hidden flex items-center justify-between gap-2 h-11 pb-0">
      <p className="flex min-w-0 items-center gap-2 page-header-title">{icon}<span className="truncate">{title}</span></p>
      <ReadAloudButton heading={title} getRoot={pageRoot} />
    </div>
  </header>
);

export default PageHeader;

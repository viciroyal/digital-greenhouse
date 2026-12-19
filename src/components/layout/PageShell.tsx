import type { ReactNode } from 'react';

/** One reading width and side space for every page. */
const PageShell = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`page-shell ${className}`}>{children}</div>
);

export default PageShell;

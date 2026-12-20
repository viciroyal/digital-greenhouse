/** Calm screens: the music player, growth seed and discovery hints float on no page. */
export const FLOATING_EXTRA_PAGES: readonly string[] = [];
/** The two still logos stay on these pages. */
export const LOGO_PAGES: readonly string[] = ['/', '/stage'];

const noTask = (search: string) => !new URLSearchParams(search).has('task');
export const showsFloatingExtras = (pathname: string, search = '') => FLOATING_EXTRA_PAGES.includes(pathname) && noTask(search);
export const showsLogos = (pathname: string, search = '') => LOGO_PAGES.includes(pathname) && noTask(search);

/** Pages that carry the shared top row, so the floating nav is not drawn twice. */
export const PAGES_WITH_TOP_ROW = ['/', '/stage', '/studio-intake', '/crop-oracle', '/ten-by-ten', '/user-guide', '/profile', '/weekly-tasks', '/crop-library', '/dev-guide', '/testing-docs', '/auth', '/auth/sign-in', '/auth/sign-up'] as const;

export const hasSharedTopRow = (pathname: string) =>
  (PAGES_WITH_TOP_ROW as readonly string[]).includes(pathname) ||
  // Every unmatched path renders NotFound, which also has the shared header.
  pathname !== '/first-garden';

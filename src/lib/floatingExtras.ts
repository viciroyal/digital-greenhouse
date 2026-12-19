/** Pages where the music player, growth seed, discovery hints and logos float. */
export const FLOATING_EXTRA_PAGES = ['/', '/stage'] as const;

export const showsFloatingExtras = (pathname: string, search = '') =>
  (FLOATING_EXTRA_PAGES as readonly string[]).includes(pathname) && !new URLSearchParams(search).has('task');

/** Pages that carry the shared top row, so the floating nav is not drawn twice. */
export const PAGES_WITH_TOP_ROW = ['/', '/stage', '/studio-intake', '/crop-oracle', '/ten-by-ten', '/user-guide', '/profile', '/weekly-tasks'] as const;

export const hasSharedTopRow = (pathname: string) =>
  (PAGES_WITH_TOP_ROW as readonly string[]).includes(pathname);

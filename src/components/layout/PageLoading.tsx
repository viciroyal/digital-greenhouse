/** Lightweight layout while a separately loaded page or tool opens. */
export default function PageLoading({ compact = false }: { compact?: boolean }) {
  return <div className={compact ? 'space-y-4 p-4' : 'loading-page'} role="status" aria-live="polite">
    <p className="text-base font-semibold text-muted-foreground">{compact ? 'Opening your tool…' : 'Opening your garden…'}</p>
    <div aria-hidden="true" className="space-y-4">
      <div className="loading-shape h-8 w-2/3" />
      <div className="loading-shape h-36 w-full" />
      <div className="loading-shape h-12 w-1/2" />
    </div>
  </div>;
}

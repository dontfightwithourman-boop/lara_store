/** Product-grid skeleton: same card geometry as the real grid, no layout shift. */
export default function CollectionLoading() {
  return (
    <div className="shell py-10 md:py-14" aria-busy="true">
      <div className="h-3 w-24 animate-pulse rounded-pill bg-surface-2" />
      <div className="mt-5 h-9 w-2/3 max-w-[420px] animate-pulse rounded-btn bg-surface-2" />
      <div className="mt-4 h-4 w-full max-w-[520px] animate-pulse rounded-pill bg-surface-2" />

      <div className="mt-10 flex flex-wrap gap-2">
        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="h-7 w-20 animate-pulse rounded-pill bg-surface-2" />
        ))}
      </div>

      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="overflow-hidden rounded-card border border-line-soft bg-surface shadow-[var(--shadow-card)]"
          >
            <div className="aspect-square animate-pulse bg-surface-2" />
            <div className="space-y-3 p-4">
              <div className="h-3 w-1/3 animate-pulse rounded-pill bg-surface-2" />
              <div className="h-4 w-4/5 animate-pulse rounded-pill bg-surface-2" />
              <div className="h-4 w-1/2 animate-pulse rounded-pill bg-surface-2" />
              <div className="mt-2 h-11 w-full animate-pulse rounded-btn bg-surface-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

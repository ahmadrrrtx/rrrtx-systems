export function PageSkeleton({ cards = 3 }: { cards?: number }) {
  return (
    <main
      className="min-h-screen bg-paper"
      aria-busy="true"
      aria-label="Loading page"
    >
      <div className="h-16 border-b border-line lg:h-20" />
      <div className="mx-auto max-w-6xl px-6 pb-24 pt-32">
        <div className="mb-16 max-w-2xl space-y-4">
          <div className="skeleton h-3 w-32" />
          <div className="skeleton h-12 w-full" />
          <div className="skeleton h-5 w-4/5" />
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: cards }).map((_, index) => (
            <div
              key={index}
              className="space-y-4 rounded-lg border border-line bg-paper-2 p-6"
            >
              <div className="skeleton aspect-video w-full" />
              <div className="skeleton h-6 w-4/5" />
              <div className="skeleton h-4 w-full" />
              <div className="skeleton h-4 w-2/3" />
            </div>
          ))}
        </div>
      </div>
      <span className="sr-only">Loading content</span>
    </main>
  );
}

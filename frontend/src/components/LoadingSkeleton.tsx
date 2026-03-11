export function LoadingSkeleton({ compare = false }: { compare?: boolean }) {
  return (
    <div className={`grid gap-6 ${compare ? "xl:grid-cols-2" : ""}`}>
      {Array.from({ length: compare ? 2 : 1 }).map((_, index) => (
        <div
          key={index}
          className="animate-pulseSlow rounded-[28px] border border-white/10 bg-white/[0.08] p-6"
        >
          <div className="h-6 w-28 rounded-full bg-white/10" />
          <div className="mt-4 h-10 w-56 rounded-full bg-white/10" />
          <div className="mt-2 h-5 w-40 rounded-full bg-white/10" />
          <div className="mt-6 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
            {Array.from({ length: 4 }).map((__, statIndex) => (
              <div key={statIndex} className="h-24 rounded-2xl bg-white/10" />
            ))}
          </div>
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            {Array.from({ length: 3 }).map((__, dayIndex) => (
              <div key={dayIndex} className="h-32 rounded-2xl bg-white/10" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

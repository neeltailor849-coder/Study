"use client";

type SkeletonGridProps = {
  count?: number;
};

export function SkeletonGrid({ count = 6 }: SkeletonGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="rounded-lg border border-white/5 bg-white/5 p-4 animate-shimmer relative overflow-hidden min-h-[110px]"
        >
          <div className="absolute inset-0 shimmer-overlay" />
          <div className="space-y-3">
            <div className="h-4 w-2/3 bg-white/10 rounded" />
            <div className="h-3 w-full bg-white/8 rounded" />
            <div className="h-3 w-5/6 bg-white/8 rounded" />
          </div>
        </div>
      ))}
    </div>
  );
}


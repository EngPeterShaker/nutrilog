/** Pulsing skeleton placeholder */
function Bone({ className = "", style = {} }) {
  return (
    <div
      className={`rounded-lg animate-pulse ${className}`}
      style={{ background: "var(--color-cream-dark)", ...style }}
    />
  );
}

/** Dashboard skeleton with summary cards and entry placeholders */
export function DashboardSkeleton() {
  return (
    <div>
      <div className="grid grid-cols-2 gap-2.5 mb-5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="rounded-2xl p-3.5"
            style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}
          >
            <Bone style={{ width: 60, height: 10, marginBottom: 10 }} />
            <Bone style={{ width: 90, height: 28 }} />
          </div>
        ))}
      </div>
      <Bone style={{ width: 140, height: 10, marginBottom: 12 }} />
      {[0, 1, 2].map((i) => (
        <div
          key={i}
          className="rounded-2xl p-3.5 flex gap-3 mb-2"
          style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}
        >
          <Bone style={{ width: 52, height: 52, borderRadius: 12, flexShrink: 0 }} />
          <div className="flex-1">
            <Bone style={{ width: "70%", height: 14, marginBottom: 6 }} />
            <Bone style={{ width: "40%", height: 10, marginBottom: 10 }} />
            <div className="flex gap-2">
              {[0, 1, 2, 3].map((j) => (
                <Bone key={j} style={{ width: 55, height: 20, borderRadius: 6 }} />
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Trends chart skeleton */
export function TrendsSkeleton() {
  return (
    <div>
      <Bone style={{ width: 120, height: 10, marginBottom: 16 }} />
      <div className="flex gap-1 mb-4">
        {[0, 1, 2].map((i) => (
          <Bone key={i} style={{ width: 44, height: 30, borderRadius: 8 }} />
        ))}
      </div>
      <div
        className="rounded-2xl p-4"
        style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}
      >
        <Bone style={{ width: "100%", height: 240, borderRadius: 8 }} />
      </div>
    </div>
  );
}

/** Generic card skeleton */
export function CardSkeleton({ lines = 3 }) {
  return (
    <div
      className="rounded-2xl p-4"
      style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}
    >
      {Array.from({ length: lines }).map((_, i) => (
        <Bone
          key={i}
          style={{
            width: `${70 + Math.random() * 30}%`,
            height: 12,
            marginBottom: i < lines - 1 ? 10 : 0,
          }}
        />
      ))}
    </div>
  );
}

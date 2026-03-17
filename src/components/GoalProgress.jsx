/** Circular progress indicator */
export function ProgressRing({ progress, size = 44, strokeWidth = 3.5, color }) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.min(Math.max(progress, 0), 1);
  const offset = circumference - clamped * circumference;

  return (
    <svg width={size} height={size} className="shrink-0" style={{ transform: "rotate(-90deg)" }}>
      {/* Background track */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke="var(--color-cream-dark)"
        strokeWidth={strokeWidth}
      />
      {/* Progress arc */}
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        fill="none"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        style={{ transition: "stroke-dashoffset 0.6s ease-out" }}
      />
      {/* Over-100% indicator */}
      {progress > 1 && (
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference - Math.min(progress - 1, 1) * circumference}
          opacity={0.3}
          style={{ transition: "stroke-dashoffset 0.6s ease-out" }}
        />
      )}
    </svg>
  );
}

/** Summary card with goal progress */
export function GoalCard({ label, value, goal, unit, color, round = false }) {
  const progress = goal > 0 ? value / goal : 0;
  const pct = Math.round(progress * 100);
  const display = round ? Math.round(value || 0) : (value || 0).toFixed(1);

  return (
    <div
      className="rounded-2xl p-3.5 flex items-center gap-3"
      style={{ background: "white", border: "1px solid var(--color-cream-dark)" }}
    >
      <ProgressRing progress={progress} color={color} />
      <div className="flex-1 min-w-0">
        <p
          className="text-[10px] font-medium uppercase"
          style={{ color: "var(--color-bark-muted)", letterSpacing: "0.06em" }}
        >
          {label}
        </p>
        <p
          className="text-xl mt-0.5"
          style={{ fontFamily: "var(--font-serif)", fontWeight: 700, color, lineHeight: 1 }}
        >
          {display}
          <span className="text-[10px] font-normal ml-0.5" style={{ color: "var(--color-bark-muted)" }}>
            {unit}
          </span>
        </p>
        {goal > 0 && (
          <p className="text-[10px] mt-0.5" style={{ color: progress > 1 ? color : "var(--color-bark-muted)" }}>
            {pct}% of {round ? goal : goal.toFixed(0)} {unit} goal
          </p>
        )}
      </div>
    </div>
  );
}


import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";

export default function StatCard({
  title,
  value,
  icon: Icon,
  trend,
  trendLabel = "vs previous period",
  accent = "cyan",
  subtitle,
}) {
  const accentStyles = {
    cyan: {
      icon: "bg-info-bg text-cyan",
      border: "hover:border-cyan/40",
    },
    green: {
      icon: "bg-healthy-bg text-healthy",
      border: "hover:border-healthy/40",
    },
    red: {
      icon: "bg-critical-bg text-critical",
      border: "hover:border-critical/40",
    },
    yellow: {
      icon: "bg-warning-bg text-warning",
      border: "hover:border-warning/40",
    },
    blue: {
      icon: "bg-active text-blue-400",
      border: "hover:border-active-border",
    },
  };

  const style = accentStyles[accent] || accentStyles.cyan;

  const isPositive = trend > 0;
  const isNegative = trend < 0;

  return (
    <div
      className={`group rounded-card border border-panel-border bg-panel p-5 shadow-panel transition-all duration-300 hover:-translate-y-1 ${style.border}`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm font-medium text-muted">
            {title}
          </p>

          <h3 className="mt-3 font-mono text-3xl font-semibold tracking-tight text-text">
            {value ?? "--"}
          </h3>
        </div>

        {Icon && (
          <div className={`rounded-xl p-3 ${style.icon}`}>
            <Icon size={21} strokeWidth={1.8} />
          </div>
        )}
      </div>

      <div className="mt-5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5 text-xs">
          {isPositive ? (
            <ArrowUpRight size={15} className="text-healthy" />
          ) : isNegative ? (
            <ArrowDownRight size={15} className="text-critical" />
          ) : (
            <Minus size={14} className="text-muted" />
          )}

          <span
            className={
              isPositive
                ? "text-healthy"
                : isNegative
                  ? "text-critical"
                  : "text-muted"
            }
          >
            {trend !== undefined && trend !== null
              ? `${Math.abs(trend)}%`
              : "No trend data"}
          </span>
        </div>

        <span className="text-[10px] text-muted">
          {subtitle || trendLabel}
        </span>
      </div>
    </div>
  );
}

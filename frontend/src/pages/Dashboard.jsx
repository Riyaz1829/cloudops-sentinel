
import {
  Server,
  HeartPulse,
  AlertTriangle,
  ShieldCheck,
  Clock3,
  Activity,
  RefreshCw,
} from "lucide-react";

import StatCard from "../components/ui/StatCard";
import useDashboard from "../hooks/useDashboard";

export default function Dashboard() {
  const { data, loading, error } = useDashboard();

  const metrics = [
    {
      title: "Total Applications",
      value: data?.applications?.total_applications,
      icon: Server,
      accent: "blue",
      subtitle: "Registered applications",
    },
    {
      title: "Healthy Applications",
      value: data?.applications?.healthy_applications,
      icon: ShieldCheck,
      accent: "green",
      subtitle: "Currently operational",
    },
    {
      title: "Down Applications",
      value: data?.applications?.down_applications,
      icon: AlertTriangle,
      accent: "red",
      subtitle: "Currently unavailable",
    },
    {
      title: "Active Incidents",
      value: data?.incidents?.open_incidents,
      icon: HeartPulse,
      accent: "yellow",
      subtitle: "Awaiting resolution",
    },
    {
      title: "Average Response",
      value:
        data?.health_checks?.average_response_time_ms != null
          ? `${data.health_checks.average_response_time_ms.toFixed(2)} ms`
          : "--",
      icon: Clock3,
      accent: "cyan",
      subtitle: "Across health checks",
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Activity size={16} className="text-cyan" />
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan">
              System Overview
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-text">
            Command Center
          </h1>

          <p className="mt-2 text-sm text-muted">
            Monitor application health and infrastructure performance.
          </p>
        </div>

        <div className="flex items-center gap-2 rounded-button border border-panel-border bg-panel px-3 py-2">
          <span className="h-2 w-2 animate-pulse rounded-full bg-healthy" />
          <span className="text-xs font-medium text-healthy">
            Live Monitoring
          </span>
          <RefreshCw size={13} className="ml-1 text-muted" />
        </div>
      </div>

      {loading && (
        <div className="rounded-card border border-panel-border bg-panel p-5 text-sm text-muted">
          Loading dashboard metrics...
        </div>
      )}

      {error && (
        <div className="rounded-card border border-critical/30 bg-critical-bg p-5 text-sm text-critical">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5">
        {metrics.map((metric) => (
          <StatCard key={metric.title} {...metric} />
        ))}
      </div>

      {data && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
          <div className="rounded-card border border-panel-border bg-panel p-5">
            <p className="text-sm text-muted">Total Health Checks</p>
            <h2 className="mt-3 font-mono text-2xl font-semibold text-text">
              {data.health_checks.total_health_checks}
            </h2>
          </div>

          <div className="rounded-card border border-panel-border bg-panel p-5">
            <p className="text-sm text-muted">Successful Checks</p>
            <h2 className="mt-3 font-mono text-2xl font-semibold text-healthy">
              {data.health_checks.successful_checks}
            </h2>
          </div>

          <div className="rounded-card border border-panel-border bg-panel p-5">
            <p className="text-sm text-muted">Failed Checks</p>
            <h2 className="mt-3 font-mono text-2xl font-semibold text-critical">
              {data.health_checks.failed_checks}
            </h2>
          </div>
        </div>
      )}
    </div>
  );
}

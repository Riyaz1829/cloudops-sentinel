
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Activity,
  Server,
  ShieldAlert,
  Clock3,
  RefreshCw,
  TrendingUp,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Gauge,
  Percent,
  CalendarClock,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";

import apiClient from "../api/client";
import { getApplications } from "../api/applications";
import { getIncidents } from "../api/incidents";
import { getHealthCheckHistory } from "../api/healthChecks";

const COLORS = {
  healthy: "#34D399",
  failed: "#F87171",
  open: "#FBBF24",
  resolved: "#22D3EE",
  primary: "#3B82F6",
};

const SLOW_RESPONSE_THRESHOLD = 1000;

// Fetches everything the Analytics page needs. Pure data loading:
// it performs no React state updates, so callers decide how and
// whether to apply the result.
async function loadAnalyticsData() {
  const [
    dashboardResponse,
    applicationsResponse,
    incidentsResponse,
  ] = await Promise.all([
    apiClient.get("/dashboard/summary"),
    getApplications(),
    getIncidents(),
  ]);

  const appList = applicationsResponse.applications || [];
  const incidentList = incidentsResponse.incidents || [];

  const historyResponses = await Promise.all(
    appList.map(async (app) => {
      try {
        const response = await getHealthCheckHistory(app.id);

        return {
          applicationId: app.id,
          applicationName: app.name,
          healthChecks: response.health_checks || [],
        };
      } catch (historyError) {
        console.error(
          `Unable to load health history for application ${app.id}:`,
          historyError
        );

        return {
          applicationId: app.id,
          applicationName: app.name,
          healthChecks: [],
        };
      }
    })
  );

  const allChecks = historyResponses.flatMap((item) =>
    item.healthChecks.map((check) => ({
      ...check,
      applicationName: item.applicationName,
    }))
  );

  return {
    summary: dashboardResponse.data,
    applications: appList,
    incidents: incidentList,
    healthChecks: allChecks,
  };
}

function MetricCard({ title, value, subtitle, icon: Icon, color }) {
  return (
    <div className="rounded-card border border-panel-border bg-panel p-5 transition-all hover:-translate-y-1 hover:border-active-border">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted">{title}</p>
        <div className="rounded-xl bg-page p-3">
          <Icon size={21} style={{ color }} />
        </div>
      </div>

      <h2 className="mt-4 font-mono text-3xl font-semibold text-text">
        {value}
      </h2>

      <p className="mt-2 text-xs text-muted">{subtitle}</p>
    </div>
  );
}

function ChartCard({ title, subtitle, children }) {
  return (
    <div className="rounded-card border border-panel-border bg-panel p-5">
      <div className="mb-5">
        <h2 className="font-semibold text-text">{title}</h2>
        <p className="mt-1 text-xs text-muted">{subtitle}</p>
      </div>
      {children}
    </div>
  );
}

function EmptyChart({ message }) {
  return (
    <div className="flex h-[280px] items-center justify-center text-sm text-muted">
      {message}
    </div>
  );
}

function getStatusClass(status) {
  switch ((status || "").toLowerCase()) {
    case "healthy":
    case "resolved":
      return "bg-healthy-bg text-healthy";

    case "open":
      return "bg-warning-bg text-warning";

    case "down":
    case "critical":
      return "bg-critical-bg text-critical";

    default:
      return "bg-page text-muted";
  }
}

function formatDate(date) {
  if (!date) return "Not available";

  const parsed = new Date(date);

  if (Number.isNaN(parsed.getTime())) return "Not available";

  return parsed.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Analytics() {
  const [applications, setApplications] = useState([]);
  const [incidents, setIncidents] = useState([]);
  const [healthChecks, setHealthChecks] = useState([]);
  const [summary, setSummary] = useState(null);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  // Incremented for every new request and on unmount. A response is only
  // applied if it belongs to the latest request, so stale or post-unmount
  // responses never overwrite newer state.
  const requestIdRef = useRef(0);

  // Runs one load and applies the result. All state updates here happen
  // after an await, so it is safe to start from an effect.
  const runRequest = useCallback(async (requestId) => {
    try {
      const data = await loadAnalyticsData();

      if (requestId !== requestIdRef.current) return;

      setSummary(data.summary);
      setApplications(data.applications);
      setIncidents(data.incidents);
      setHealthChecks(data.healthChecks);
    } catch (err) {
      if (requestId !== requestIdRef.current) return;

      console.error("Analytics loading error:", err);
      setError("Unable to load analytics. Please check your backend.");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  // Used by the Retry / Refresh buttons and the auto-refresh interval.
  const fetchAnalytics = useCallback(
    (isRefresh = false) => {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      setError("");

      requestIdRef.current += 1;
      return runRequest(requestIdRef.current);
    },
    [runRequest]
  );

  useEffect(() => {
    // Initial load: `loading` already starts as true and `error` as "",
    // so no synchronous state update is needed before the request.
    requestIdRef.current += 1;
    runRequest(requestIdRef.current);

    const interval = setInterval(() => {
      fetchAnalytics(true);
    }, 60000);

    return () => {
      clearInterval(interval);
      // Invalidate any in-flight request so it cannot update state
      // after unmount.
      requestIdRef.current += 1;
    };
  }, [runRequest, fetchAnalytics]);

  const formatTime = (date) =>
    new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

  const formatResponseTime = (value) =>
    `${Number(value).toFixed(0)} ms`;

  // Only the records returned by the health-history API are used here.
  const successfulChecks = healthChecks.filter(
    (check) => check.status === "healthy"
  ).length;

  const failedChecks = healthChecks.filter(
    (check) => check.status !== "healthy"
  ).length;

  const loadedCheckCount = healthChecks.length;

  const uptimePercentage =
    loadedCheckCount > 0
      ? (successfulChecks / loadedCheckCount) * 100
      : null;

  const failureRate =
    loadedCheckCount > 0
      ? (failedChecks / loadedCheckCount) * 100
      : null;

  const openIncidents = incidents.filter(
    (incident) => incident.status === "open"
  ).length;

  const resolvedIncidents = incidents.filter(
    (incident) => incident.status === "resolved"
  ).length;

  const healthTrend = [...healthChecks]
    .sort(
      (a, b) =>
        new Date(a.checked_at) - new Date(b.checked_at)
    )
    .slice(-30)
    .map((check) => ({
      time: formatTime(check.checked_at),
      responseTime: Number(check.response_time_ms || 0),
      application: check.applicationName,
    }));

  const incidentDistribution = [
    { name: "Open", value: openIncidents, color: COLORS.open },
    {
      name: "Resolved",
      value: resolvedIncidents,
      color: COLORS.resolved,
    },
  ].filter((item) => item.value > 0);

  const healthDistribution = [
    {
      name: "Successful",
      value: successfulChecks,
      color: COLORS.healthy,
    },
    {
      name: "Failed",
      value: failedChecks,
      color: COLORS.failed,
    },
  ].filter((item) => item.value > 0);

  const applicationPerformance = applications.map((app) => {
    const checks = healthChecks.filter(
      (check) => check.application_id === app.id
    );

    const successful = checks.filter(
      (check) => check.status === "healthy"
    ).length;

    const failed = checks.length - successful;

    const average =
      checks.length > 0
        ? checks.reduce(
            (total, check) =>
              total + Number(check.response_time_ms || 0),
            0
          ) / checks.length
        : 0;

    const uptime =
      checks.length > 0
        ? (successful / checks.length) * 100
        : null;

    const failure =
      checks.length > 0
        ? (failed / checks.length) * 100
        : null;

    return {
      id: app.id,
      name: app.name,
      status: app.status || "unknown",
      totalChecks: checks.length,
      successfulChecks: successful,
      failedChecks: failed,
      uptime,
      failureRate: failure,
      averageResponse: average,
      isSlow: average > SLOW_RESPONSE_THRESHOLD,
    };
  });

  const slowApplications = applicationPerformance.filter(
    (app) => app.isSlow
  );

  const recentIncidents = useMemo(
    () =>
      [...incidents]
        .sort(
          (a, b) =>
            new Date(b.opened_at) - new Date(a.opened_at)
        )
        .slice(0, 5),
    [incidents]
  );

  const dashboardApplications = summary?.applications || {};
  const dashboardHealth = summary?.health_checks || {};
  const dashboardIncidents = summary?.incidents || {};

  const dashboardTotalChecks =
    Number(dashboardHealth.total_health_checks || 0);

  const hasCheckCountDifference =
    dashboardTotalChecks !== loadedCheckCount;

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center text-muted">
        Loading analytics...
      </div>
    );
  }

  if (error && !summary) {
    return (
      <div className="rounded-card border border-critical/20 bg-panel p-8 text-center">
        <XCircle className="mx-auto text-critical" size={32} />
        <p className="mt-4 text-sm text-critical">{error}</p>

        <button
          onClick={() => fetchAnalytics()}
          className="mt-4 rounded-button bg-primary px-5 py-2.5 text-sm text-white"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <TrendingUp size={16} className="text-cyan" />
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan">
              Performance Insights
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-text">
            Analytics & Reports
          </h1>

          <p className="mt-2 text-sm text-muted">
            Monitor application performance, health trends and incidents.
          </p>
        </div>

        <button
          onClick={() => fetchAnalytics(true)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-button border border-panel-border bg-panel px-4 py-2.5 text-sm text-text hover:border-active-border disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />
          Refresh Analytics
        </button>
      </div>

      {error && (
        <p className="rounded-lg border border-critical/20 bg-critical-bg p-3 text-sm text-critical">
          {error} Showing the last successfully loaded data.
        </p>
      )}

      {/* Dashboard summary cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          title="Total Applications"
          value={dashboardApplications.total_applications ?? 0}
          subtitle="Registered applications"
          icon={Server}
          color="#22D3EE"
        />

        <MetricCard
          title="Total Health Checks"
          value={dashboardTotalChecks}
          subtitle="Backend dashboard aggregate"
          icon={Activity}
          color="#3B82F6"
        />

        <MetricCard
          title="Total Incidents"
          value={dashboardIncidents.total_incidents ?? 0}
          subtitle={`${dashboardIncidents.open_incidents ?? 0} currently open`}
          icon={ShieldAlert}
          color="#F87171"
        />

        <MetricCard
          title="Average Response"
          value={`${Number(
            dashboardHealth.average_response_time_ms || 0
          ).toFixed(0)} ms`}
          subtitle="Backend dashboard average"
          icon={Clock3}
          color="#FBBF24"
        />
      </div>

      {/* New reliability cards */}
      <div>
        <div className="mb-4">
          <h2 className="text-lg font-semibold text-text">
            Reliability Insights
          </h2>
          <p className="mt-1 text-xs text-muted">
            Calculated from health-check records currently loaded from the API
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <MetricCard
            title="Observed Uptime"
            value={
              uptimePercentage === null
                ? "--"
                : `${uptimePercentage.toFixed(2)}%`
            }
            subtitle={`${successfulChecks} successful loaded checks`}
            icon={Gauge}
            color="#34D399"
          />

          <MetricCard
            title="Failure Rate"
            value={
              failureRate === null
                ? "--"
                : `${failureRate.toFixed(2)}%`
            }
            subtitle={`${failedChecks} non-healthy loaded checks`}
            icon={Percent}
            color="#F87171"
          />

          <MetricCard
            title="Loaded Health Checks"
            value={loadedCheckCount}
            subtitle="Records returned by health-history APIs"
            icon={Activity}
            color="#3B82F6"
          />

          <MetricCard
            title="Slow Applications"
            value={slowApplications.length}
            subtitle={`Average response above ${SLOW_RESPONSE_THRESHOLD} ms`}
            icon={AlertTriangle}
            color="#FBBF24"
          />
        </div>
      </div>

      {/* Health and Incident Charts */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartCard
          title="Response Time Trend"
          subtitle="Latest 30 loaded health-check records, across applications"
        >
          {healthTrend.length === 0 ? (
            <EmptyChart message="No health-check data available." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <LineChart data={healthTrend}>
                <CartesianGrid
                  stroke="#26334D"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="time"
                  stroke="#94A3B8"
                  tick={{ fontSize: 10 }}
                />

                <YAxis
                  stroke="#94A3B8"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(value) => `${value}ms`}
                />

                <Tooltip
                  contentStyle={{
                    background: "#111A2E",
                    border: "1px solid #26334D",
                    borderRadius: 10,
                    color: "#fff",
                  }}
                  formatter={(value) => formatResponseTime(value)}
                />

                <Legend />

                <Line
                  type="monotone"
                  dataKey="responseTime"
                  name="Response Time"
                  stroke="#22D3EE"
                  strokeWidth={2}
                  dot={false}
                  activeDot={{ r: 5 }}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Incident Distribution"
          subtitle="Open versus resolved incidents in loaded results"
        >
          {incidentDistribution.length === 0 ? (
            <EmptyChart message="No incident records available." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={incidentDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={5}
                  label
                >
                  {incidentDistribution.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "#111A2E",
                    border: "1px solid #26334D",
                    borderRadius: 10,
                    color: "#fff",
                  }}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Health Check Distribution and Application Comparison */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
        <ChartCard
          title="Health Check Distribution"
          subtitle="Successful and non-healthy records currently loaded from the API"
        >
          {healthDistribution.length === 0 ? (
            <EmptyChart message="No health-check records available." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <PieChart>
                <Pie
                  data={healthDistribution}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {healthDistribution.map((item) => (
                    <Cell key={item.name} fill={item.color} />
                  ))}
                </Pie>

                <Tooltip
                  contentStyle={{
                    background: "#111A2E",
                    border: "1px solid #26334D",
                    borderRadius: 10,
                    color: "#fff",
                  }}
                />

                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard
          title="Application Response Comparison"
          subtitle="Average response time from loaded history per application"
        >
          {applicationPerformance.length === 0 ? (
            <EmptyChart message="No applications available." />
          ) : (
            <ResponsiveContainer width="100%" height={280}>
              <BarChart data={applicationPerformance}>
                <CartesianGrid
                  stroke="#26334D"
                  strokeDasharray="3 3"
                />

                <XAxis
                  dataKey="name"
                  stroke="#94A3B8"
                  tick={{ fontSize: 10 }}
                />

                <YAxis
                  stroke="#94A3B8"
                  tick={{ fontSize: 10 }}
                  tickFormatter={(value) => `${value}ms`}
                />

                <Tooltip
                  contentStyle={{
                    background: "#111A2E",
                    border: "1px solid #26334D",
                    borderRadius: 10,
                    color: "#fff",
                  }}
                  formatter={(value) => formatResponseTime(value)}
                />

                <Bar
                  dataKey="averageResponse"
                  name="Average Response"
                  fill={COLORS.primary}
                  radius={[6, 6, 0, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>

      {/* Application Performance Table */}
      <div className="overflow-hidden rounded-card border border-panel-border bg-panel">
        <div className="border-b border-panel-border px-5 py-4">
          <h2 className="font-semibold text-text">
            Application Performance
          </h2>

          <p className="mt-1 text-xs text-muted">
            Reliability and performance calculated from loaded health-check history
          </p>
        </div>

        {applications.length === 0 ? (
          <EmptyChart message="No applications registered." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-page/60 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Application</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Health Checks</th>
                  <th className="px-5 py-4 font-medium">Uptime</th>
                  <th className="px-5 py-4 font-medium">Failure Rate</th>
                  <th className="px-5 py-4 font-medium">Avg Response</th>
                  <th className="px-5 py-4 font-medium">Performance</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-panel-border">
                {applicationPerformance.map((app) => (
                  <tr key={app.id} className="hover:bg-page/40">
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-text">
                        {app.name}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        Application #{app.id}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${getStatusClass(
                          app.status
                        )}`}
                      >
                        {app.status}
                      </span>
                    </td>

                    <td className="px-5 py-4 font-mono text-sm text-text">
                      {app.totalChecks}
                    </td>

                    <td className="px-5 py-4 font-mono text-sm text-healthy">
                      {app.uptime === null
                        ? "--"
                        : `${app.uptime.toFixed(2)}%`}
                    </td>

                    <td className="px-5 py-4 font-mono text-sm text-critical">
                      {app.failureRate === null
                        ? "--"
                        : `${app.failureRate.toFixed(2)}%`}
                    </td>

                    <td className="px-5 py-4 font-mono text-sm text-text">
                      {app.totalChecks > 0
                        ? `${app.averageResponse.toFixed(2)} ms`
                        : "--"}
                    </td>

                    <td className="px-5 py-4">
                      {app.totalChecks === 0 ? (
                        <span className="text-xs text-muted">
                          No data
                        </span>
                      ) : app.isSlow ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-warning-bg px-3 py-1 text-xs font-semibold text-warning">
                          <AlertTriangle size={12} />
                          Slow
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-healthy-bg px-3 py-1 text-xs font-semibold text-healthy">
                          <CheckCircle2 size={12} />
                          Normal
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Performance Alerts */}
      <div className="overflow-hidden rounded-card border border-panel-border bg-panel">
        <div className="border-b border-panel-border px-5 py-4">
          <div className="flex items-center gap-2">
            <AlertTriangle size={17} className="text-warning" />
            <h2 className="font-semibold text-text">
              Performance Alerts
            </h2>
          </div>

          <p className="mt-1 text-xs text-muted">
            Applications with average response time above{" "}
            {SLOW_RESPONSE_THRESHOLD} ms
          </p>
        </div>

        <div className="space-y-3 p-5">
          {slowApplications.length === 0 ? (
            <div className="flex items-center gap-3 rounded-lg border border-healthy/20 bg-healthy-bg/30 p-4">
              <CheckCircle2 size={20} className="text-healthy" />

              <div>
                <p className="text-sm font-semibold text-healthy">
                  No slow applications detected
                </p>

                <p className="mt-1 text-xs text-muted">
                  No application currently exceeds the configured response-time threshold.
                </p>
              </div>
            </div>
          ) : (
            slowApplications.map((app) => (
              <div
                key={app.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-warning/20 bg-warning-bg/20 p-4"
              >
                <div>
                  <p className="text-sm font-semibold text-text">
                    {app.name}
                  </p>

                  <p className="mt-1 text-xs text-muted">
                    Application #{app.id} has a high average response time.
                  </p>
                </div>

                <span className="font-mono text-sm font-semibold text-warning">
                  {app.averageResponse.toFixed(2)} ms
                </span>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Recent Incident Activity */}
      <div className="overflow-hidden rounded-card border border-panel-border bg-panel">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-panel-border px-5 py-4">
          <div>
            <div className="flex items-center gap-2">
              <CalendarClock size={17} className="text-cyan" />
              <h2 className="font-semibold text-text">
                Recent Incident Activity
              </h2>
            </div>

            <p className="mt-1 text-xs text-muted">
              Latest incident records returned by the incidents API
            </p>
          </div>

          <span className="rounded-full bg-page px-3 py-1 text-xs text-muted">
            {incidents.length} incidents
          </span>
        </div>

        {recentIncidents.length === 0 ? (
          <div className="p-8 text-center">
            <CheckCircle2
              size={28}
              className="mx-auto text-healthy"
            />

            <p className="mt-3 text-sm font-semibold text-text">
              No incidents recorded
            </p>

            <p className="mt-1 text-xs text-muted">
              New incident activity will appear here when available.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-panel-border">
            {recentIncidents.map((incident) => {
              const application = applications.find(
                (app) => app.id === incident.application_id
              );

              return (
                <div
                  key={incident.id}
                  className="flex flex-wrap items-center justify-between gap-4 px-5 py-4 hover:bg-page/40"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-semibold text-text">
                      {incident.title}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      {application?.name ||
                        `Application #${incident.application_id}`}
                      {" · "}
                      Incident #{incident.id}
                    </p>

                    <p className="mt-1 text-xs text-muted">
                      Opened: {formatDate(incident.opened_at)}
                    </p>

                    {incident.resolved_at && (
                      <p className="mt-1 text-xs text-muted">
                        Resolved: {formatDate(incident.resolved_at)}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${getStatusClass(
                        incident.severity
                      )}`}
                    >
                      {incident.severity || "Unknown"}
                    </span>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-semibold uppercase ${getStatusClass(
                        incident.status
                      )}`}
                    >
                      {incident.status || "Unknown"}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Data consistency information */}
      {hasCheckCountDifference && (
        <div className="rounded-card border border-warning/20 bg-warning-bg/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle
              size={18}
              className="mt-0.5 shrink-0 text-warning"
            />

            <div>
              <p className="text-sm font-semibold text-warning">
                Health-check totals differ between API sources
              </p>

              <p className="mt-1 text-xs leading-5 text-muted">
                Dashboard aggregate: {dashboardTotalChecks} records.
                Loaded application history: {loadedCheckCount} records.
                These values are displayed separately because they come
                from different API responses. Verify backend aggregation
                and history-query behaviour before treating them as the
                same reporting total.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-muted">
        <span>
          <CheckCircle2 size={13} className="mr-1 inline text-healthy" />
          Connected to CloudOps Sentinel API
        </span>

        <span>Auto-refresh interval: 60 seconds</span>
      </div>
    </div>
  );
}

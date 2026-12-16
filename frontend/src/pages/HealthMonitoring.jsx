
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Activity,
  RefreshCw,
  HeartPulse,
  Clock3,
  CheckCircle2,
  XCircle,
  Play,
  Server,
} from "lucide-react";

import { getApplications } from "../api/applications";
import {
  getHealthCheckHistory,
  runHealthCheck,
} from "../api/healthChecks";

function StatusBadge({ status }) {
  const normalized = (status || "unknown").toLowerCase();

  const styles = {
    healthy: "bg-healthy-bg text-healthy border-healthy/20",
    unhealthy: "bg-critical-bg text-critical border-critical/20",
    down: "bg-critical-bg text-critical border-critical/20",
    unknown: "bg-warning-bg text-warning border-warning/20",
  };

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[normalized] || styles.unknown
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {normalized.toUpperCase()}
    </span>
  );
}

export default function HealthMonitoring() {
  const [applications, setApplications] = useState([]);
  const [selectedId, setSelectedId] = useState("");
  // The last loaded history, tagged with the application it belongs to.
  const [historyResult, setHistoryResult] = useState({
    applicationId: "",
    checks: [],
    total: 0,
  });

  const [loading, setLoading] = useState(true);
  const [historyRefreshing, setHistoryRefreshing] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Derived values: with no application selected there is no history.
  const history = selectedId ? historyResult.checks : [];
  const totalChecks = selectedId ? historyResult.total : 0;

  // History is loading while the selected application's history has not
  // arrived yet, or while a manual refresh is in progress.
  const historyLoading =
    historyRefreshing ||
    (Boolean(selectedId) && historyResult.applicationId !== selectedId);

  const selectedApplication = applications.find(
    (app) => String(app.id) === String(selectedId)
  );

  // Incremented for every new request and on unmount / selection change.
  // A response is only applied if it belongs to the latest request.
  const appsRequestIdRef = useRef(0);
  const historyRequestIdRef = useRef(0);

  // Loads applications. All state updates happen after an await,
  // so it is safe to start from an effect.
  const runApplicationsRequest = useCallback(async (requestId) => {
    try {
      const response = await getApplications();

      if (requestId !== appsRequestIdRef.current) return;

      const appList = response.applications || [];

      setApplications(appList);

      setSelectedId((previous) => {
        if (appList.some((app) => String(app.id) === String(previous))) {
          return previous;
        }

        return appList.length ? String(appList[0].id) : "";
      });
    } catch {
      if (requestId !== appsRequestIdRef.current) return;

      setError("Unable to load registered applications.");
    } finally {
      if (requestId === appsRequestIdRef.current) {
        setLoading(false);
      }
    }
  }, []);

  // Used after a manual health check.
  const fetchApplications = useCallback(() => {
    setLoading(true);
    setError("");

    appsRequestIdRef.current += 1;
    return runApplicationsRequest(appsRequestIdRef.current);
  }, [runApplicationsRequest]);

  // Loads history for one application. All state updates happen after
  // an await, so it is safe to start from an effect.
  const runHistoryRequest = useCallback(async (applicationId, requestId) => {
    const key = String(applicationId);

    try {
      const response = await getHealthCheckHistory(applicationId);

      if (requestId !== historyRequestIdRef.current) return;

      setHistoryResult({
        applicationId: key,
        checks: response.health_checks || [],
        total: response.total_checks || 0,
      });
    } catch {
      if (requestId !== historyRequestIdRef.current) return;

      setError("Unable to load health-check history.");
      setHistoryResult({ applicationId: key, checks: [], total: 0 });
    } finally {
      if (requestId === historyRequestIdRef.current) {
        setHistoryRefreshing(false);
      }
    }
  }, []);

  // Used by the Refresh History button and after a manual health check.
  const fetchHistory = useCallback(
    (applicationId) => {
      if (!applicationId) return;

      setHistoryRefreshing(true);
      setError("");

      historyRequestIdRef.current += 1;
      return runHistoryRequest(applicationId, historyRequestIdRef.current);
    },
    [runHistoryRequest]
  );

  useEffect(() => {
    // Initial load: `loading` already starts as true and `error` as "".
    appsRequestIdRef.current += 1;
    runApplicationsRequest(appsRequestIdRef.current);

    return () => {
      appsRequestIdRef.current += 1;
    };
  }, [runApplicationsRequest]);

  useEffect(() => {
    if (!selectedId) return;

    // The loading indicator is derived from historyResult, so no
    // synchronous state update is needed before the request.
    historyRequestIdRef.current += 1;
    runHistoryRequest(selectedId, historyRequestIdRef.current);

    return () => {
      // Drop responses for the previous selection, or after unmount.
      historyRequestIdRef.current += 1;
    };
  }, [selectedId, runHistoryRequest]);

  const handleManualCheck = async () => {
    if (!selectedId) return;

    try {
      setChecking(true);
      setError("");
      setMessage("");

      const response = await runHealthCheck(selectedId);

      setMessage(response.message || "Health check completed.");

      await fetchHistory(selectedId);
      await fetchApplications();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Manual health check failed. Please try again."
      );
    } finally {
      setChecking(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
  };

  const latestCheck = history[0];

  const averageResponseTime =
    history.length > 0
      ? (
          history.reduce(
            (sum, check) => sum + (Number(check.response_time_ms) || 0),
            0
          ) / history.length
        ).toFixed(2)
      : "--";

  const successfulChecks = history.filter(
    (check) => check.status?.toLowerCase() === "healthy"
  ).length;

  const failedChecks = history.length - successfulChecks;

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <HeartPulse size={16} className="text-cyan" />
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan">
              Infrastructure
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-text">
            Health Monitoring
          </h1>

          <p className="mt-2 text-sm text-muted">
            Monitor application availability and API response performance.
          </p>
        </div>

        <button
          onClick={() => fetchHistory(selectedId)}
          disabled={!selectedId || historyLoading}
          className="flex items-center gap-2 rounded-button border border-panel-border bg-panel px-4 py-2.5 text-sm text-text hover:border-active-border disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={historyLoading ? "animate-spin" : ""}
          />
          Refresh History
        </button>
      </div>

      {/* Application Selector */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-panel-border bg-panel p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-info-bg p-3 text-cyan">
            <Server size={20} />
          </div>

          <div>
            <p className="text-xs text-muted">Selected Application</p>
            <p className="mt-1 font-semibold text-text">
              {selectedApplication?.name || "No application selected"}
            </p>
          </div>
        </div>

        <select
          value={selectedId}
          onChange={(event) => {
            setMessage("");
            setError("");
            setSelectedId(event.target.value);
          }}
          disabled={loading || applications.length === 0}
          className="min-w-[220px] rounded-button border border-panel-border bg-page px-4 py-3 text-sm text-text outline-none focus:border-cyan"
        >
          {applications.length === 0 && (
            <option value="">No applications available</option>
          )}

          {applications.map((app) => (
            <option key={app.id} value={app.id}>
              {app.name}
            </option>
          ))}
        </select>
      </div>

      {loading && (
        <div className="rounded-card border border-panel-border bg-panel p-5 text-sm text-muted">
          Loading applications...
        </div>
      )}

      {error && (
        <div className="rounded-card border border-critical/30 bg-critical-bg p-4 text-sm text-critical">
          {error}
        </div>
      )}

      {message && (
        <div className="rounded-card border border-healthy/30 bg-healthy-bg p-4 text-sm text-healthy">
          {message}
        </div>
      )}

      {selectedApplication && (
        <>
          {/* Current Health Status */}
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-card border border-panel-border bg-panel p-5">
            <div>
              <p className="text-sm text-muted">Application Health Status</p>

              <div className="mt-3">
                <StatusBadge status={latestCheck?.status || selectedApplication.status} />
              </div>

              <p className="mt-3 text-xs text-muted">
                Last checked: {formatDate(latestCheck?.checked_at)}
              </p>
            </div>

            <button
              onClick={handleManualCheck}
              disabled={checking}
              className="flex items-center gap-2 rounded-button bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
            >
              {checking ? (
                <RefreshCw size={16} className="animate-spin" />
              ) : (
                <Play size={16} />
              )}

              {checking ? "Checking..." : "Run Health Check"}
            </button>
          </div>

          {/* Health Metrics */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-card border border-panel-border bg-panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">Total Checks</p>
                <Activity size={19} className="text-cyan" />
              </div>
              <h2 className="mt-4 font-mono text-3xl font-semibold text-text">
                {totalChecks}
              </h2>
              <p className="mt-2 text-xs text-muted">
                Recorded health checks
              </p>
            </div>

            <div className="rounded-card border border-panel-border bg-panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">Successful Checks</p>
                <CheckCircle2 size={19} className="text-healthy" />
              </div>
              <h2 className="mt-4 font-mono text-3xl font-semibold text-healthy">
                {successfulChecks}
              </h2>
              <p className="mt-2 text-xs text-muted">
                In loaded history
              </p>
            </div>

            <div className="rounded-card border border-panel-border bg-panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">Failed Checks</p>
                <XCircle size={19} className="text-critical" />
              </div>
              <h2 className="mt-4 font-mono text-3xl font-semibold text-critical">
                {failedChecks}
              </h2>
              <p className="mt-2 text-xs text-muted">
                In loaded history
              </p>
            </div>

            <div className="rounded-card border border-panel-border bg-panel p-5">
              <div className="flex items-center justify-between">
                <p className="text-sm text-muted">Average Response</p>
                <Clock3 size={19} className="text-cyan" />
              </div>
              <h2 className="mt-4 font-mono text-3xl font-semibold text-text">
                {averageResponseTime}
              </h2>
              <p className="mt-2 text-xs text-muted">
                Milliseconds · Loaded history
              </p>
            </div>
          </div>

          {/* Health Check History */}
          <div className="overflow-hidden rounded-card border border-panel-border bg-panel">
            <div className="flex items-center justify-between border-b border-panel-border px-5 py-4">
              <div>
                <h2 className="font-semibold text-text">
                  Health Check History
                </h2>
                <p className="mt-1 text-xs text-muted">
                  Historical monitoring records from FastAPI
                </p>
              </div>

              <span className="rounded-full bg-info-bg px-3 py-1 text-xs font-medium text-cyan">
                {totalChecks} Total
              </span>
            </div>

            {historyLoading ? (
              <div className="p-10 text-center text-sm text-muted">
                Loading health-check history...
              </div>
            ) : history.length === 0 ? (
              <div className="p-10 text-center text-sm text-muted">
                No health-check records available.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[750px] text-left">
                  <thead className="bg-page/60 text-xs uppercase tracking-wider text-muted">
                    <tr>
                      <th className="px-5 py-4 font-medium">Check ID</th>
                      <th className="px-5 py-4 font-medium">Status</th>
                      <th className="px-5 py-4 font-medium">HTTP Code</th>
                      <th className="px-5 py-4 font-medium">Response Time</th>
                      <th className="px-5 py-4 font-medium">Checked At</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-panel-border">
                    {history.map((check) => (
                      <tr
                        key={check.id}
                        className="transition-colors hover:bg-page/40"
                      >
                        <td className="px-5 py-4 font-mono text-xs text-muted">
                          #{check.id}
                        </td>

                        <td className="px-5 py-4">
                          <StatusBadge status={check.status} />
                        </td>

                        <td className="px-5 py-4 font-mono text-sm text-text">
                          {check.status_code ?? "--"}
                        </td>

                        <td className="px-5 py-4 font-mono text-sm text-cyan">
                          {check.response_time_ms != null
                            ? `${Number(check.response_time_ms).toFixed(2)} ms`
                            : "--"}
                        </td>

                        <td className="px-5 py-4 text-xs text-muted">
                          {formatDate(check.checked_at)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

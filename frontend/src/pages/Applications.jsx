
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Server,
  RefreshCw,
  Plus,
  ExternalLink,
  CalendarDays,
  Pencil,
  Trash2,
} from "lucide-react";

import { getApplications } from "../api/applications";

import AddApplicationModal from "../components/modals/AddApplicationModal";
import EditApplicationModal from "../components/modals/EditApplicationModal";
import DeleteApplicationModal from "../components/modals/DeleteApplicationModal";

function StatusBadge({ status }) {
  const styles = {
    healthy: "bg-healthy-bg text-healthy border-healthy/20",
    down: "bg-critical-bg text-critical border-critical/20",
    unknown: "bg-warning-bg text-warning border-warning/20",
  };

  const normalizedStatus = (status || "unknown").toLowerCase();

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
        styles[normalizedStatus] || styles.unknown
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {normalizedStatus.toUpperCase()}
    </span>
  );
}

export default function Applications() {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [refreshing, setRefreshing] = useState(false);

  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  // Incremented for every new request and on unmount. A response is only
  // applied if it belongs to the latest request, so stale or post-unmount
  // responses never overwrite newer state.
  const requestIdRef = useRef(0);

  // Runs one load and applies the result. All state updates here happen
  // after an await, so it is safe to start from an effect.
  const runRequest = useCallback(async (requestId) => {
    try {
      const response = await getApplications();

      if (requestId !== requestIdRef.current) return;

      setApplications(response.applications || []);
    } catch {
      if (requestId !== requestIdRef.current) return;

      setError("Unable to load applications. Please check your backend.");
    } finally {
      if (requestId === requestIdRef.current) {
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, []);

  // Used by the Refresh / Retry buttons and after create, update or delete.
  const fetchApplications = useCallback(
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

    return () => {
      // Invalidate any in-flight request so it cannot update state
      // after unmount.
      requestIdRef.current += 1;
    };
  }, [runRequest]);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const healthyCount = applications.filter(
    (app) => app.status?.toLowerCase() === "healthy"
  ).length;

  const unhealthyCount = applications.length - healthyCount;

  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <Server size={16} className="text-cyan" />
            <span className="text-xs font-semibold uppercase tracking-widest text-cyan">
              Infrastructure
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-text">
            Applications
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage and monitor all your registered applications.
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => fetchApplications(true)}
            disabled={refreshing}
            className="flex items-center gap-2 rounded-button border border-panel-border bg-panel px-4 py-2.5 text-sm text-text transition hover:border-active-border disabled:opacity-50"
          >
            <RefreshCw
              size={15}
              className={refreshing ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 rounded-button bg-primary px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover"
          >
            <Plus size={16} />
            Add Application
          </button>
        </div>
      </div>

      {/* Application Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-card border border-panel-border bg-panel p-5">
          <p className="text-sm text-muted">Total Applications</p>
          <h2 className="mt-3 font-mono text-3xl font-semibold text-text">
            {applications.length}
          </h2>
        </div>

        <div className="rounded-card border border-panel-border bg-panel p-5">
          <p className="text-sm text-muted">Healthy</p>
          <h2 className="mt-3 font-mono text-3xl font-semibold text-healthy">
            {healthyCount}
          </h2>
        </div>

        <div className="rounded-card border border-panel-border bg-panel p-5">
          <p className="text-sm text-muted">Unhealthy / Unknown</p>
          <h2 className="mt-3 font-mono text-3xl font-semibold text-critical">
            {unhealthyCount}
          </h2>
        </div>
      </div>

      {/* Registered Applications Table */}
      <div className="overflow-hidden rounded-card border border-panel-border bg-panel">
        <div className="flex items-center justify-between border-b border-panel-border px-5 py-4">
          <div>
            <h2 className="font-semibold text-text">
              Registered Applications
            </h2>
            <p className="mt-1 text-xs text-muted">
              Live data from CloudOps Sentinel API
            </p>
          </div>

          <span className="rounded-full bg-info-bg px-3 py-1 text-xs font-medium text-cyan">
            {applications.length} Applications
          </span>
        </div>

        {loading ? (
          <div className="p-10 text-center text-sm text-muted">
            Loading applications...
          </div>
        ) : error ? (
          <div className="p-10 text-center text-sm text-critical">
            {error}
            <button
              onClick={() => fetchApplications()}
              className="ml-2 underline"
            >
              Try again
            </button>
          </div>
        ) : applications.length === 0 ? (
          <div className="p-10 text-center">
            <Server size={30} className="mx-auto text-muted" />
            <p className="mt-3 font-medium text-text">
              No applications registered
            </p>
            <p className="mt-1 text-sm text-muted">
              Add your first application to start monitoring.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left">
              <thead className="bg-page/60 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Application</th>
                  <th className="px-5 py-4 font-medium">Environment</th>
                  <th className="px-5 py-4 font-medium">Health Status</th>
                  <th className="px-5 py-4 font-medium">Registered</th>
                  <th className="px-5 py-4 font-medium">Endpoint</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-panel-border">
                {applications.map((app) => (
                  <tr
                    key={app.id}
                    className="transition-colors hover:bg-page/40"
                  >
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-active text-cyan">
                          <Server size={17} />
                        </div>

                        <div>
                          <p className="text-sm font-semibold text-text">
                            {app.name}
                          </p>
                          <p className="mt-1 text-xs text-muted">
                            ID: {app.id}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-md border border-panel-border bg-page px-2.5 py-1 text-xs capitalize text-muted">
                        {app.environment}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <StatusBadge status={app.status} />
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-xs text-muted">
                        <CalendarDays size={14} />
                        {formatDate(app.created_at)}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <a
                        href={app.endpoint}
                        target="_blank"
                        rel="noreferrer"
                        title={app.endpoint}
                        className="inline-flex max-w-[180px] items-center gap-2 truncate text-xs text-cyan hover:underline"
                      >
                        <span className="truncate">{app.endpoint}</span>
                        <ExternalLink size={13} className="shrink-0" />
                      </a>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => setSelectedApplication(app)}
                          title="Edit application"
                          className="flex items-center gap-2 rounded-lg border border-panel-border bg-page px-3 py-2 text-xs font-medium text-muted transition hover:border-active-border hover:text-cyan"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() => setDeleteTarget(app)}
                          title="Delete application"
                          className="flex items-center gap-2 rounded-lg border border-critical/20 bg-critical-bg px-3 py-2 text-xs font-medium text-critical transition hover:border-critical"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add Application Modal */}
      {showAddModal && (
        <AddApplicationModal
          onClose={() => setShowAddModal(false)}
          onCreated={() => fetchApplications(true)}
        />
      )}

      {/* Edit Application Modal */}
      {selectedApplication && (
        <EditApplicationModal
          application={selectedApplication}
          onClose={() => setSelectedApplication(null)}
          onUpdated={() => fetchApplications(true)}
        />
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <DeleteApplicationModal
          application={deleteTarget}
          onClose={() => setDeleteTarget(null)}
          onDeleted={() => fetchApplications(true)}
        />
      )}
    </div>
  );
}

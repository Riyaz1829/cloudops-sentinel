
import { useCallback, useEffect, useState } from "react";
import {
  ShieldAlert,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock3,
  Filter,
  Eye,
  Pencil,
  Trash2,
  X,
  Calendar,
  Hash,
  Server,
  FileText,
} from "lucide-react";

import { getIncidents } from "../api/incidents";
import EditIncidentModal from "../components/modals/EditIncidentModal";
import DeleteIncidentModal from "../components/modals/DeleteIncidentModal";


function SeverityBadge({ severity }) {
  const styles = {
    critical: "bg-critical-bg text-critical border-critical/20",
    high: "bg-warning-bg text-warning border-warning/20",
    medium: "bg-info-bg text-cyan border-info/20",
    low: "bg-healthy-bg text-healthy border-healthy/20",
  };

  const value = (severity || "low").toLowerCase();

  return (
    <span
      className={`inline-flex rounded-full border px-3 py-1 text-xs font-semibold uppercase ${
        styles[value] || styles.low
      }`}
    >
      {value}
    </span>
  );
}


function IncidentStatus({ status }) {
  const resolved = status === "resolved";

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 text-xs font-semibold ${
        resolved
          ? "border-healthy/20 bg-healthy-bg text-healthy"
          : "border-critical/20 bg-critical-bg text-critical"
      }`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {resolved ? "RESOLVED" : "OPEN"}
    </span>
  );
}


function IncidentDetailsModal({ incident, onClose, formatDate }) {
  if (!incident) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-card border border-panel-border bg-panel shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-panel-border px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-critical-bg p-3">
              <ShieldAlert className="text-critical" size={22} />
            </div>

            <div>
              <h2 className="font-semibold text-text">
                Incident Details
              </h2>

              <p className="mt-1 text-xs text-muted">
                Incident #{incident.id}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="rounded-lg p-2 text-muted hover:bg-page hover:text-text"
            aria-label="Close incident details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="space-y-6 p-6">
          <div>
            <p className="text-xs uppercase tracking-wider text-muted">
              Incident Title
            </p>

            <h3 className="mt-2 text-lg font-semibold text-text">
              {incident.title}
            </h3>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl border border-panel-border bg-page p-4">
              <div className="flex items-center gap-2 text-xs text-muted">
                <Hash size={15} />
                Incident ID
              </div>

              <p className="mt-2 font-mono text-sm text-text">
                #{incident.id}
              </p>
            </div>

            <div className="rounded-xl border border-panel-border bg-page p-4">
              <div className="flex items-center gap-2 text-xs text-muted">
                <Server size={15} />
                Application ID
              </div>

              <p className="mt-2 font-mono text-sm text-text">
                #{incident.application_id}
              </p>
            </div>

            <div className="rounded-xl border border-panel-border bg-page p-4">
              <p className="text-xs text-muted">
                Severity
              </p>

              <div className="mt-3">
                <SeverityBadge severity={incident.severity} />
              </div>
            </div>

            <div className="rounded-xl border border-panel-border bg-page p-4">
              <p className="text-xs text-muted">
                Current Status
              </p>

              <div className="mt-3">
                <IncidentStatus status={incident.status} />
              </div>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2 text-xs uppercase tracking-wider text-muted">
              <FileText size={15} />
              Description
            </div>

            <p className="mt-2 rounded-xl border border-panel-border bg-page p-4 text-sm leading-6 text-text">
              {incident.description || "No description available."}
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted">
                <Calendar size={15} />
                Opened At
              </div>

              <p className="mt-2 text-sm text-text">
                {formatDate(incident.opened_at)}
              </p>
            </div>

            <div>
              <div className="flex items-center gap-2 text-xs text-muted">
                <Clock3 size={15} />
                Resolved At
              </div>

              <p className="mt-2 text-sm text-text">
                {formatDate(incident.resolved_at)}
              </p>
            </div>
          </div>
        </div>

        <div className="flex justify-end border-t border-panel-border px-6 py-4">
          <button
            onClick={onClose}
            className="rounded-button border border-panel-border bg-page px-5 py-2.5 text-sm font-medium text-text hover:border-active-border"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}


export default function Incidents() {
  const [incidents, setIncidents] = useState([]);
  const [total, setTotal] = useState(0);

  const [statusFilter, setStatusFilter] = useState("");
  const [severityFilter, setSeverityFilter] = useState("");

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  const [selectedIncident, setSelectedIncident] = useState(null);
  const [editingIncident, setEditingIncident] = useState(null);
  const [deletingIncident, setDeletingIncident] = useState(null);


  // Manual refresh, retry and post-update fetching.
  const fetchIncidents = useCallback(async (isRefresh = false) => {
    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await getIncidents({
        status: statusFilter,
        severity: severityFilter,
      });

      setIncidents(response.incidents || []);
      setTotal(response.total || 0);
      setError("");

    } catch {
      setError(
        "Unable to load incidents. Please check your backend."
      );

    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [statusFilter, severityFilter]);


  // Initial loading and automatic filter-based fetching.
  // State updates happen in asynchronous callbacks, not directly
  // inside the effect body.
  useEffect(() => {
    let isActive = true;

    getIncidents({
      status: statusFilter,
      severity: severityFilter,
    })
      .then((response) => {
        if (!isActive) return;

        setIncidents(response.incidents || []);
        setTotal(response.total || 0);
        setError("");
      })
      .catch(() => {
        if (!isActive) return;

        setError(
          "Unable to load incidents. Please check your backend."
        );
      })
      .finally(() => {
        if (!isActive) return;

        setLoading(false);
      });

    return () => {
      isActive = false;
    };
  }, [statusFilter, severityFilter]);


  const formatDate = (date) => {
    if (!date) return "--";

    return new Date(date).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };


  const openCount = incidents.filter(
    (incident) => incident.status === "open"
  ).length;

  const resolvedCount = incidents.filter(
    (incident) => incident.status === "resolved"
  ).length;

  const criticalCount = incidents.filter(
    (incident) => incident.severity === "critical"
  ).length;


  return (
    <div className="space-y-8">

      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <ShieldAlert size={16} className="text-cyan" />

            <span className="text-xs font-semibold uppercase tracking-widest text-cyan">
              Operations
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-text">
            Incident Management
          </h1>

          <p className="mt-2 text-sm text-muted">
            Track, investigate and manage application incidents.
          </p>
        </div>

        <button
          onClick={() => fetchIncidents(true)}
          disabled={refreshing}
          className="flex items-center gap-2 rounded-button border border-panel-border bg-panel px-4 py-2.5 text-sm text-text hover:border-active-border disabled:opacity-50"
        >
          <RefreshCw
            size={15}
            className={refreshing ? "animate-spin" : ""}
          />

          Refresh
        </button>
      </div>


      {/* Incident Statistics */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">

        <div className="rounded-card border border-panel-border bg-panel p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              Total Incidents
            </p>

            <ShieldAlert size={20} className="text-cyan" />
          </div>

          <h2 className="mt-4 font-mono text-3xl font-semibold text-text">
            {total}
          </h2>

          <p className="mt-2 text-xs text-muted">
            Matching current filters
          </p>
        </div>


        <div className="rounded-card border border-panel-border bg-panel p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              Open Incidents
            </p>

            <AlertTriangle size={20} className="text-critical" />
          </div>

          <h2 className="mt-4 font-mono text-3xl font-semibold text-critical">
            {openCount}
          </h2>

          <p className="mt-2 text-xs text-muted">
            Awaiting resolution
          </p>
        </div>


        <div className="rounded-card border border-panel-border bg-panel p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              Resolved Incidents
            </p>

            <CheckCircle2 size={20} className="text-healthy" />
          </div>

          <h2 className="mt-4 font-mono text-3xl font-semibold text-healthy">
            {resolvedCount}
          </h2>

          <p className="mt-2 text-xs text-muted">
            Successfully resolved
          </p>
        </div>


        <div className="rounded-card border border-panel-border bg-panel p-5">
          <div className="flex items-center justify-between">
            <p className="text-sm text-muted">
              Critical Incidents
            </p>

            <Clock3 size={20} className="text-warning" />
          </div>

          <h2 className="mt-4 font-mono text-3xl font-semibold text-warning">
            {criticalCount}
          </h2>

          <p className="mt-2 text-xs text-muted">
            In loaded results
          </p>
        </div>

      </div>


      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3 rounded-card border border-panel-border bg-panel p-4">

        <div className="flex items-center gap-2 text-sm text-muted">
          <Filter size={16} />
          Filters
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-button border border-panel-border bg-page px-4 py-2.5 text-sm text-text outline-none focus:border-cyan"
        >
          <option value="">All Statuses</option>
          <option value="open">Open</option>
          <option value="resolved">Resolved</option>
        </select>

        <select
          value={severityFilter}
          onChange={(event) => setSeverityFilter(event.target.value)}
          className="rounded-button border border-panel-border bg-page px-4 py-2.5 text-sm text-text outline-none focus:border-cyan"
        >
          <option value="">All Severities</option>
          <option value="critical">Critical</option>
          <option value="high">High</option>
          <option value="medium">Medium</option>
          <option value="low">Low</option>
        </select>

        <button
          onClick={() => {
            setStatusFilter("");
            setSeverityFilter("");
          }}
          className="text-xs text-cyan hover:underline"
        >
          Clear Filters
        </button>

      </div>


      {/* Incident Table */}
      <div className="overflow-hidden rounded-card border border-panel-border bg-panel">

        <div className="flex items-center justify-between border-b border-panel-border px-5 py-4">
          <div>
            <h2 className="font-semibold text-text">
              Incident History
            </h2>

            <p className="mt-1 text-xs text-muted">
              Live incident records from FastAPI
            </p>
          </div>

          <span className="rounded-full bg-info-bg px-3 py-1 text-xs font-medium text-cyan">
            {total} Incidents
          </span>
        </div>


        {loading ? (
          <div className="p-10 text-center text-sm text-muted">
            Loading incidents...
          </div>

        ) : error ? (
          <div className="p-10 text-center text-sm text-critical">
            {error}

            <button
              onClick={() => fetchIncidents()}
              className="ml-2 underline"
            >
              Try again
            </button>
          </div>

        ) : incidents.length === 0 ? (
          <div className="p-10 text-center">
            <CheckCircle2
              size={30}
              className="mx-auto text-healthy"
            />

            <p className="mt-3 font-medium text-text">
              No incidents found
            </p>

            <p className="mt-1 text-sm text-muted">
              No incidents match your selected filters.
            </p>
          </div>

        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1150px] text-left">

              <thead className="bg-page/60 text-xs uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-4 font-medium">Incident</th>
                  <th className="px-5 py-4 font-medium">Application ID</th>
                  <th className="px-5 py-4 font-medium">Severity</th>
                  <th className="px-5 py-4 font-medium">Status</th>
                  <th className="px-5 py-4 font-medium">Opened At</th>
                  <th className="px-5 py-4 font-medium">Resolved At</th>
                  <th className="px-5 py-4 font-medium">Actions</th>
                </tr>
              </thead>


              <tbody className="divide-y divide-panel-border">
                {incidents.map((incident) => (
                  <tr
                    key={incident.id}
                    className="transition-colors hover:bg-page/40"
                  >

                    <td className="max-w-[300px] px-5 py-4">
                      <p className="text-sm font-semibold text-text">
                        {incident.title}
                      </p>

                      <p className="mt-1 text-xs text-muted">
                        #{incident.id} · {incident.description}
                      </p>
                    </td>


                    <td className="px-5 py-4 font-mono text-sm text-muted">
                      #{incident.application_id}
                    </td>


                    <td className="px-5 py-4">
                      <SeverityBadge severity={incident.severity} />
                    </td>


                    <td className="px-5 py-4">
                      <IncidentStatus status={incident.status} />
                    </td>


                    <td className="px-5 py-4 text-xs text-muted">
                      {formatDate(incident.opened_at)}
                    </td>


                    <td className="px-5 py-4 text-xs text-muted">
                      {formatDate(incident.resolved_at)}
                    </td>


                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2">

                        {/* View */}
                        <button
                          onClick={() => setSelectedIncident(incident)}
                          title="View incident"
                          className="inline-flex items-center gap-2 rounded-lg border border-panel-border bg-page px-3 py-2 text-xs font-medium text-cyan hover:border-cyan/50"
                        >
                          <Eye size={14} />
                          View
                        </button>


                        {/* Edit */}
                        <button
                          onClick={() => setEditingIncident(incident)}
                          title="Edit incident"
                          className="inline-flex items-center gap-2 rounded-lg border border-panel-border bg-page px-3 py-2 text-xs font-medium text-warning hover:border-warning/50"
                        >
                          <Pencil size={14} />
                          Edit
                        </button>


                        {/* Delete */}
                        <button
                          onClick={() => setDeletingIncident(incident)}
                          title="Delete incident"
                          className="inline-flex items-center gap-2 rounded-lg border border-panel-border bg-page px-3 py-2 text-xs font-medium text-critical hover:border-critical/50"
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


      {/* View Details Modal */}
      <IncidentDetailsModal
        incident={selectedIncident}
        onClose={() => setSelectedIncident(null)}
        formatDate={formatDate}
      />


      {/* Edit Modal */}
      {editingIncident && (
        <EditIncidentModal
          key={editingIncident.id}
          incident={editingIncident}
          onClose={() => setEditingIncident(null)}
          onUpdated={() => fetchIncidents(true)}
        />
      )}


      {/* Delete Confirmation Modal */}
      <DeleteIncidentModal
        incident={deletingIncident}
        onClose={() => setDeletingIncident(null)}
        onDeleted={() => fetchIncidents(true)}
      />

    </div>
  );
}

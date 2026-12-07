
import { useState } from "react";
import { AlertTriangle, X, Trash2, Loader2 } from "lucide-react";
import { deleteIncident } from "../../api/incidents";

export default function DeleteIncidentModal({
  incident,
  onClose,
  onDeleted,
}) {
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  if (!incident) return null;

  const handleDelete = async () => {
    try {
      setDeleting(true);
      setError("");

      await deleteIncident(incident.id);

      onDeleted();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to delete incident. Please try again."
      );
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-card border border-panel-border bg-panel shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-panel-border px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-critical-bg p-3">
              <AlertTriangle size={22} className="text-critical" />
            </div>

            <div>
              <h2 className="font-semibold text-text">Delete Incident</h2>
              <p className="mt-1 text-xs text-muted">
                Incident #{incident.id}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={deleting}
            className="rounded-lg p-2 text-muted hover:bg-page hover:text-text"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-4 p-6">
          <p className="text-sm leading-6 text-text">
            Are you sure you want to delete this incident?
          </p>

          <div className="rounded-xl border border-panel-border bg-page p-4">
            <p className="text-sm font-semibold text-text">
              {incident.title}
            </p>
            <p className="mt-2 text-xs text-muted">
              Incident ID: #{incident.id}
            </p>
            <p className="mt-1 text-xs text-muted">
              Severity: {incident.severity?.toUpperCase()}
            </p>
          </div>

          <p className="text-xs text-critical">
            Warning: This action permanently deletes the incident record.
          </p>

          {error && (
            <p className="rounded-lg border border-critical/20 bg-critical-bg p-3 text-sm text-critical">
              {error}
            </p>
          )}
        </div>

        <div className="flex justify-end gap-3 border-t border-panel-border px-6 py-4">
          <button
            onClick={onClose}
            disabled={deleting}
            className="rounded-button border border-panel-border bg-page px-4 py-2.5 text-sm text-text hover:border-active-border disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-2 rounded-button bg-critical px-5 py-2.5 text-sm font-semibold text-white hover:bg-red-500 disabled:opacity-50"
          >
            {deleting ? (
              <>
                <Loader2 size={15} className="animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 size={15} />
                Delete Incident
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

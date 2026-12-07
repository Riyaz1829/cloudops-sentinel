
import { useState } from "react";
import { AlertTriangle, X, Loader2, Trash2 } from "lucide-react";
import { deleteApplication } from "../../api/applications";

export default function DeleteApplicationModal({
  application,
  onClose,
  onDeleted,
}) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleDelete = async () => {
    setLoading(true);
    setError("");

    try {
      await deleteApplication(application.id);
      onDeleted();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to delete application. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-md rounded-card border border-panel-border bg-panel shadow-2xl">
        <div className="flex items-center justify-between border-b border-panel-border p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-critical-bg p-2.5 text-critical">
              <AlertTriangle size={20} />
            </div>

            <div>
              <h2 className="font-semibold text-text">
                Delete Application
              </h2>
              <p className="mt-1 text-xs text-muted">
                Confirm application removal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-muted hover:bg-page hover:text-text"
          >
            <X size={19} />
          </button>
        </div>

        <div className="space-y-4 p-5">
          <p className="text-sm leading-6 text-muted">
            Are you sure you want to delete this application?
            This action cannot be undone from this screen.
          </p>

          <div className="rounded-xl border border-panel-border bg-page p-4">
            <p className="font-semibold text-text">
              {application.name}
            </p>
            <p className="mt-1 text-xs text-muted">
              Application ID: {application.id}
            </p>
            <p className="mt-2 break-all text-xs text-cyan">
              {application.endpoint}
            </p>
          </div>

          {error && (
            <div className="rounded-lg border border-critical/30 bg-critical-bg p-3 text-sm text-critical">
              {error}
            </div>
          )}

          <div className="flex justify-end gap-3 border-t border-panel-border pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-button border border-panel-border px-4 py-2.5 text-sm text-muted hover:bg-page"
            >
              Cancel
            </button>

            <button
              type="button"
              onClick={handleDelete}
              disabled={loading}
              className="flex items-center gap-2 rounded-button bg-critical px-5 py-2.5 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
            >
              {loading ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Trash2 size={16} />
              )}

              {loading ? "Deleting..." : "Delete Application"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}


import { useEffect, useState } from "react";
import { X, ShieldAlert, Save, Loader2 } from "lucide-react";
import { updateIncident } from "../../api/incidents";

export default function EditIncidentModal({
  incident,
  onClose,
  onUpdated,
}) {
  const [severity, setSeverity] = useState("low");
  const [status, setStatus] = useState("open");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (incident) {
      setSeverity(incident.severity || "low");
      setStatus(incident.status || "open");
      setError("");
    }
  }, [incident]);

  if (!incident) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();

    try {
      setSaving(true);
      setError("");

      await updateIncident(incident.id, {
        severity,
        status,
      });

      onUpdated();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to update incident. Please try again."
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-card border border-panel-border bg-panel shadow-2xl"
        onClick={(event) => event.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-panel-border px-6 py-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-info-bg p-3">
              <ShieldAlert size={21} className="text-cyan" />
            </div>

            <div>
              <h2 className="font-semibold text-text">
                Edit Incident
              </h2>
              <p className="mt-1 text-xs text-muted">
                Incident #{incident.id}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={saving}
            className="rounded-lg p-2 text-muted hover:bg-page hover:text-text"
          >
            <X size={19} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6 p-6">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              Incident Title
            </label>
            <div className="rounded-button border border-panel-border bg-page px-4 py-3 text-sm text-muted">
              {incident.title}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              Severity
            </label>

            <select
              value={severity}
              onChange={(event) => setSeverity(event.target.value)}
              className="w-full rounded-button border border-panel-border bg-page px-4 py-3 text-sm text-text outline-none focus:border-cyan"
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              Incident Status
            </label>

            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="w-full rounded-button border border-panel-border bg-page px-4 py-3 text-sm text-text outline-none focus:border-cyan"
            >
              <option value="open">Open</option>
              <option value="resolved">Resolved</option>
            </select>
          </div>

          {error && (
            <p className="rounded-lg border border-critical/20 bg-critical-bg p-3 text-sm text-critical">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-3 border-t border-panel-border pt-5">
            <button
              type="button"
              onClick={onClose}
              disabled={saving}
              className="rounded-button border border-panel-border bg-page px-4 py-2.5 text-sm text-text hover:border-active-border disabled:opacity-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-button bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-50"
            >
              {saving ? (
                <>
                  <Loader2 size={15} className="animate-spin" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={15} />
                  Save Changes
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

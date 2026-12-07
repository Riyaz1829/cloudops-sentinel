

import { useState } from "react";
import { X, Server, Loader2 } from "lucide-react";
import { createApplication } from "../../api/applications";

export default function AddApplicationModal({ onClose, onCreated }) {
  const [formData, setFormData] = useState({
    name: "",
    endpoint: "",
    environment: "development",
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (event) => {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");

    try {
      await createApplication(formData);
      onCreated();
      onClose();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
        "Unable to register application. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-card border border-panel-border bg-panel shadow-2xl">
        <div className="flex items-center justify-between border-b border-panel-border p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-info-bg p-2.5 text-cyan">
              <Server size={20} />
            </div>
            <div>
              <h2 className="font-semibold text-text">
                Register Application
              </h2>
              <p className="mt-1 text-xs text-muted">
                Add an application to health monitoring.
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

        <form onSubmit={handleSubmit} className="space-y-5 p-5">
          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              Application Name
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="e.g. Payment Gateway API"
              required
              className="w-full rounded-button border border-panel-border bg-page px-4 py-3 text-sm text-text outline-none transition focus:border-cyan"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              Endpoint URL
            </label>
            <input
              type="url"
              name="endpoint"
              value={formData.endpoint}
              onChange={handleChange}
              placeholder="https://api.example.com/health"
              required
              className="w-full rounded-button border border-panel-border bg-page px-4 py-3 text-sm text-text outline-none transition focus:border-cyan"
            />
            <p className="mt-2 text-xs text-muted">
              Enter the URL that CloudOps Sentinel should monitor.
            </p>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-text">
              Environment
            </label>
            <select
              name="environment"
              value={formData.environment}
              onChange={handleChange}
              className="w-full rounded-button border border-panel-border bg-page px-4 py-3 text-sm text-text outline-none focus:border-cyan"
            >
              <option value="development">Development</option>
              <option value="testing">Testing</option>
              <option value="production">Production</option>
            </select>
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
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 rounded-button bg-primary px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-primary-hover disabled:opacity-60"
            >
              {loading && <Loader2 size={16} className="animate-spin" />}
              {loading ? "Registering..." : "Register Application"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

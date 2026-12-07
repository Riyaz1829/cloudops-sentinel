
import { useEffect, useState } from "react";
import {
  Settings as SettingsIcon,
  Building2,
  Activity,
  ShieldAlert,
  Bell,
  Save,
  RefreshCw,
  Loader2,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

import { getSettings, updateSettings } from "../api/settings";

const DEFAULT_SETTINGS = {
  workspace_name: "CloudOps Sentinel",
  monitoring_enabled: true,
  monitoring_interval_seconds: 60,
  request_timeout_seconds: 5,
  slow_response_threshold_ms: 1000,
  failure_threshold: 2,
  email_notifications: false,
  incident_notifications: true,
};

function SettingsCard({ icon: Icon, title, description, children }) {
  return (
    <section className="overflow-hidden rounded-card border border-panel-border bg-panel">
      <div className="flex items-start gap-3 border-b border-panel-border p-5">
        <div className="rounded-xl bg-page p-3">
          <Icon size={20} className="text-cyan" />
        </div>

        <div>
          <h2 className="font-semibold text-text">{title}</h2>
          <p className="mt-1 text-xs text-muted">{description}</p>
        </div>
      </div>

      <div className="space-y-5 p-5">{children}</div>
    </section>
  );
}

function SettingField({ label, description, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-4">
      <div className="max-w-lg">
        <p className="text-sm font-medium text-text">{label}</p>
        <p className="mt-1 text-xs leading-5 text-muted">
          {description}
        </p>
      </div>

      <div className="w-full sm:w-auto">{children}</div>
    </div>
  );
}

function Toggle({ checked, onChange, disabled }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`relative h-6 w-11 rounded-full transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? "bg-primary" : "bg-slate-600"
      }`}
    >
      <span
        className={`absolute top-1 h-4 w-4 rounded-full bg-white transition-all ${
          checked ? "left-6" : "left-1"
        }`}
      />
    </button>
  );
}

function NumberInput({ value, onChange, min, max, suffix, disabled }) {
  return (
    <div className="flex items-center gap-2">
      <input
        type="number"
        min={min}
        max={max}
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value)}
        className="w-28 rounded-button border border-panel-border bg-page px-3 py-2 text-sm text-text outline-none focus:border-active-border disabled:opacity-50"
      />

      {suffix && (
        <span className="text-xs text-muted">{suffix}</span>
      )}
    </div>
  );
}

export default function Settings() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  useEffect(() => {
    loadSettings();
  }, []);

  async function loadSettings() {
    try {
      setLoading(true);
      setError("");

      const data = await getSettings();
      setSettings({ ...DEFAULT_SETTINGS, ...data });
    } catch (err) {
      console.error("Settings loading error:", err);
      setError("Unable to load settings from the backend.");
    } finally {
      setLoading(false);
    }
  }

  function updateField(key, value) {
    setSettings((previous) => ({
      ...previous,
      [key]: value,
    }));

    setMessage("");
  }

  async function handleSave(event) {
    event.preventDefault();

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const payload = {
        workspace_name: settings.workspace_name.trim(),
        monitoring_enabled: settings.monitoring_enabled,
        monitoring_interval_seconds: Number(
          settings.monitoring_interval_seconds
        ),
        request_timeout_seconds: Number(
          settings.request_timeout_seconds
        ),
        slow_response_threshold_ms: Number(
          settings.slow_response_threshold_ms
        ),
        failure_threshold: Number(settings.failure_threshold),
        email_notifications: settings.email_notifications,
        incident_notifications: settings.incident_notifications,
      };

      if (!payload.workspace_name) {
        throw new Error("Workspace name cannot be empty.");
      }

      if (
        !Number.isInteger(payload.monitoring_interval_seconds) ||
        payload.monitoring_interval_seconds < 15 ||
        payload.monitoring_interval_seconds > 3600
      ) {
        throw new Error(
          "Monitoring interval must be between 15 and 3600 seconds."
        );
      }

      if (
        !Number.isInteger(payload.request_timeout_seconds) ||
        payload.request_timeout_seconds < 1 ||
        payload.request_timeout_seconds > 30
      ) {
        throw new Error(
          "Request timeout must be between 1 and 30 seconds."
        );
      }

      if (
        !Number.isInteger(payload.slow_response_threshold_ms) ||
        payload.slow_response_threshold_ms < 100 ||
        payload.slow_response_threshold_ms > 30000
      ) {
        throw new Error(
          "Response threshold must be between 100 and 30000 ms."
        );
      }

      if (
        !Number.isInteger(payload.failure_threshold) ||
        payload.failure_threshold < 1 ||
        payload.failure_threshold > 10
      ) {
        throw new Error(
          "Failure threshold must be between 1 and 10."
        );
      }

      const response = await updateSettings(payload);

      setSettings({
        ...DEFAULT_SETTINGS,
        ...response.settings,
      });

      setMessage("Settings saved successfully!");
    } catch (err) {
      console.error("Settings save error:", err);

      setError(
        err.response?.data?.detail ||
          err.message ||
          "Unable to save settings."
      );
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setSettings({ ...DEFAULT_SETTINGS });
    setMessage("");
    setError("");
  }

  if (loading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center gap-3 text-muted">
        <Loader2 size={20} className="animate-spin" />
        Loading workspace settings...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <SettingsIcon size={17} className="text-cyan" />

            <span className="text-xs font-semibold uppercase tracking-widest text-cyan">
              Configuration Center
            </span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-text">
            Workspace Settings
          </h1>

          <p className="mt-2 text-sm text-muted">
            Manage monitoring, alerts and workspace preferences.
          </p>
        </div>

        <button
          type="button"
          onClick={loadSettings}
          disabled={loading || saving}
          className="flex items-center gap-2 rounded-button border border-panel-border bg-panel px-4 py-2.5 text-sm text-text hover:border-active-border disabled:opacity-50"
        >
          <RefreshCw size={15} />
          Reload Settings
        </button>
      </div>

      {/* Feedback */}
      {message && (
        <div className="flex items-center gap-2 rounded-lg border border-healthy/20 bg-healthy-bg/30 p-3 text-sm text-healthy">
          <CheckCircle2 size={17} />
          {message}
        </div>
      )}

      {error && (
        <div className="flex items-center gap-2 rounded-lg border border-critical/20 bg-critical-bg p-3 text-sm text-critical">
          <AlertTriangle size={17} />
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* General */}
        <SettingsCard
          icon={Building2}
          title="General Settings"
          description="Configure your CloudOps Sentinel workspace."
        >
          <SettingField
            label="Workspace Name"
            description="Name displayed for your monitoring workspace."
          >
            <input
              type="text"
              maxLength={100}
              value={settings.workspace_name}
              onChange={(event) =>
                updateField("workspace_name", event.target.value)
              }
              className="w-full rounded-button border border-panel-border bg-page px-3 py-2 text-sm text-text outline-none focus:border-active-border sm:w-72"
            />
          </SettingField>
        </SettingsCard>

        {/* Monitoring */}
        <SettingsCard
          icon={Activity}
          title="Monitoring Configuration"
          description="Control automatic health monitoring behaviour."
        >
          <SettingField
            label="Automatic Monitoring"
            description="Enable or pause scheduled application health checks."
          >
            <Toggle
              checked={settings.monitoring_enabled}
              onChange={(value) =>
                updateField("monitoring_enabled", value)
              }
              disabled={saving}
            />
          </SettingField>

          <div className="border-t border-panel-border" />

          <SettingField
            label="Monitoring Interval"
            description="How frequently the scheduler checks all registered applications."
          >
            <NumberInput
              value={settings.monitoring_interval_seconds}
              min={15}
              max={3600}
              suffix="seconds"
              disabled={saving || !settings.monitoring_enabled}
              onChange={(value) =>
                updateField("monitoring_interval_seconds", value)
              }
            />
          </SettingField>

          <div className="border-t border-panel-border" />

          <SettingField
            label="Request Timeout"
            description="Maximum time allowed for an application health-check request."
          >
            <NumberInput
              value={settings.request_timeout_seconds}
              min={1}
              max={30}
              suffix="seconds"
              disabled={saving}
              onChange={(value) =>
                updateField("request_timeout_seconds", value)
              }
            />
          </SettingField>
        </SettingsCard>

        {/* Alerts */}
        <SettingsCard
          icon={ShieldAlert}
          title="Alert Thresholds"
          description="Define when application performance and reliability need attention."
        >
          <SettingField
            label="Slow Response Threshold"
            description="Response times above this value should be considered slow."
          >
            <NumberInput
              value={settings.slow_response_threshold_ms}
              min={100}
              max={30000}
              suffix="ms"
              disabled={saving}
              onChange={(value) =>
                updateField("slow_response_threshold_ms", value)
              }
            />
          </SettingField>

          <div className="border-t border-panel-border" />

          <SettingField
            label="Consecutive Failure Threshold"
            description="Number of consecutive failed health checks required before creating an incident."
          >
            <NumberInput
              value={settings.failure_threshold}
              min={1}
              max={10}
              suffix="failures"
              disabled={saving}
              onChange={(value) =>
                updateField("failure_threshold", value)
              }
            />
          </SettingField>
        </SettingsCard>

        {/* Notifications */}
        <SettingsCard
          icon={Bell}
          title="Notification Preferences"
          description="Configure notification preferences for monitoring events."
        >
          <SettingField
            label="Incident Notifications"
            description="Enable or disable the incident notification preference."
          >
            <Toggle
              checked={settings.incident_notifications}
              onChange={(value) =>
                updateField("incident_notifications", value)
              }
              disabled={saving}
            />
          </SettingField>

          <div className="border-t border-panel-border" />

          <SettingField
            label="Email Notifications"
            description="Email delivery is not yet configured. Enabling this saves your preference only."
          >
            <Toggle
              checked={settings.email_notifications}
              onChange={(value) =>
                updateField("email_notifications", value)
              }
              disabled={saving}
            />
          </SettingField>
        </SettingsCard>

        {/* Save actions */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-panel-border bg-panel p-5">
          <div>
            <p className="text-sm font-semibold text-text">
              Save Configuration
            </p>

            <p className="mt-1 text-xs text-muted">
              Changes are saved to the CloudOps Sentinel backend.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={handleReset}
              disabled={saving}
              className="rounded-button border border-panel-border px-4 py-2.5 text-sm text-muted hover:text-text disabled:opacity-50"
            >
              Reset Form
            </button>

            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-button bg-primary px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-blue-600 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 size={16} className="animate-spin" />
              ) : (
                <Save size={16} />
              )}

              {saving ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}


import {
  Activity,
  LayoutDashboard,
  Server,
  HeartPulse,
  ShieldAlert,
  ChartNoAxesCombined,
  Settings,
  ChevronRight,
  Cloud,
} from "lucide-react";

import { NavLink } from "react-router-dom";

const navigation = [
  { name: "Overview", icon: LayoutDashboard, path: "/" },
  { name: "Applications", icon: Server, path: "/applications" },
  { name: "Health Monitoring", icon: HeartPulse, path: "/health-monitoring" },
  { name: "Incidents", icon: ShieldAlert, path: "/incidents" },
  { name: "Analytics", icon: ChartNoAxesCombined, path: "/analytics" },
  { name: "Settings", icon: Settings, path: "/settings" },
];

export default function Sidebar() {
  return (
    <aside className="flex h-screen w-sidebar shrink-0 flex-col border-r border-panel-border bg-sidebar">

      {/* Brand */}
      <div className="flex h-20 items-center gap-3 border-b border-panel-border px-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400">
          <Cloud className="h-6 w-6 text-white" />
        </div>

        <div>
          <h1 className="text-sm font-bold tracking-wide text-text">
            CLOUDOPS
          </h1>
          <p className="text-xs font-medium tracking-widest text-cyan">
            SENTINEL
          </p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-2 px-3 py-7">
        <p className="mb-4 px-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted">
          Workspace
        </p>

        {navigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              end={item.path === "/"}
              className={({ isActive }) =>
                `group flex w-full items-center gap-3 rounded-button border px-3 py-3 text-left text-sm transition-all duration-200 ${
                  isActive
                    ? "border-active-border bg-active text-text shadow-panel"
                    : "border-transparent text-muted hover:border-panel-border hover:bg-panel hover:text-text"
                }`
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    size={18}
                    className={
                      isActive
                        ? "text-cyan"
                        : "text-muted group-hover:text-cyan"
                    }
                  />

                  <span className="flex-1 font-medium">
                    {item.name}
                  </span>

                  {isActive && (
                    <ChevronRight size={15} className="text-cyan" />
                  )}
                </>
              )}
            </NavLink>
          );
        })}
      </nav>

      {/* System Status */}
      <div className="border-t border-panel-border p-4">
        <div className="rounded-xl border border-panel-border bg-panel p-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-healthy opacity-50" />
              <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-healthy" />
            </span>

            <span className="text-xs font-semibold text-healthy">
              System Monitoring
            </span>
          </div>

          <p className="mt-2 pl-4 text-[10px] text-muted">
            Automatic health checks enabled
          </p>
        </div>

        <div className="mt-4 flex items-center justify-between px-2">
          <span className="text-[10px] text-muted">
            CLOUDOPS SENTINEL
          </span>
          <Activity size={14} className="text-cyan" />
        </div>
      </div>
    </aside>
  );
}

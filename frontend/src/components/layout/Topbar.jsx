
import { useLocation } from "react-router-dom";
import {
  Search,
  Bell,
  ChevronDown,
  Command,
  CalendarDays,
} from "lucide-react";

const pageDetails = {
  "/": {
    breadcrumb: "Overview",
    title: "Operations Center",
  },
  "/applications": {
    breadcrumb: "Applications",
    title: "Application Management",
  },
  "/health-monitoring": {
    breadcrumb: "Health Monitoring",
    title: "Health Monitoring Center",
  },
  "/incidents": {
    breadcrumb: "Incidents",
    title: "Incident Management",
  },
  "/analytics": {
    breadcrumb: "Analytics",
    title: "Performance Insights",
  },
  "/settings": {
    breadcrumb: "Settings",
    title: "Workspace Settings",
  },
};

export default function Topbar() {
  const location = useLocation();

  const currentPage = pageDetails[location.pathname] || {
    breadcrumb: "Workspace",
    title: "Operations Center",
  };

  return (
    <header className="flex h-20 items-center justify-between border-b border-panel-border bg-page px-8">
      {/* Page information */}
      <div>
        <div className="mb-1 flex items-center gap-2 text-xs text-muted">
          <span>Workspace</span>
          <span>/</span>
          <span className="text-cyan">
            {currentPage.breadcrumb}
          </span>
        </div>

        <h2 className="text-xl font-semibold tracking-tight text-text">
          {currentPage.title}
        </h2>
      </div>

      {/* Right-side actions */}
      <div className="flex items-center gap-5">
        <div className="hidden items-center gap-2 text-xs text-muted lg:flex">
          <CalendarDays size={15} />
          <span>Live Operations</span>
        </div>

        <div className="flex h-10 w-64 items-center gap-2 rounded-button border border-panel-border bg-panel px-3 transition-colors focus-within:border-active-border">
          <Search size={16} className="text-muted" />

          <input
            type="text"
            placeholder="Search anything..."
            className="w-full bg-transparent text-xs text-text outline-none placeholder:text-muted"
          />

          <div className="flex items-center gap-1 rounded border border-panel-border px-1.5 py-1 text-[10px] text-muted">
            <Command size={10} />
            K
          </div>
        </div>

        <button className="relative rounded-button border border-panel-border bg-panel p-2.5 text-muted transition-colors hover:text-cyan">
          <Bell size={18} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-warning" />
        </button>

        <button className="flex items-center gap-2 border-l border-panel-border pl-4">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-blue-500 to-cyan-400 text-sm font-bold text-white">
            R
          </div>

          <div className="hidden text-left sm:block">
            <p className="text-xs font-semibold text-text">
              Administrator
            </p>
            <p className="text-[10px] text-muted">
              Cloud Operations
            </p>
          </div>

          <ChevronDown size={14} className="text-muted" />
        </button>
      </div>
    </header>
  );
}

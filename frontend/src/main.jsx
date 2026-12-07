
import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import DashboardLayout from "./components/layout/DashboardLayout";

import Dashboard from "./pages/Dashboard";
import Applications from "./pages/Applications";
import HealthMonitoring from "./pages/HealthMonitoring";
import Incidents from "./pages/Incidents";
import Analytics from "./pages/Analytics";
import Settings from "./pages/Settings";

import "./index.css";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Overview Dashboard */}
        <Route
          path="/"
          element={
            <DashboardLayout>
              <Dashboard />
            </DashboardLayout>
          }
        />

        {/* Application Management */}
        <Route
          path="/applications"
          element={
            <DashboardLayout>
              <Applications />
            </DashboardLayout>
          }
        />

        {/* Health Monitoring */}
        <Route
          path="/health-monitoring"
          element={
            <DashboardLayout>
              <HealthMonitoring />
            </DashboardLayout>
          }
        />

        {/* Incident Management */}
        <Route
          path="/incidents"
          element={
            <DashboardLayout>
              <Incidents />
            </DashboardLayout>
          }
        />

        {/* Analytics */}
        <Route
          path="/analytics"
          element={
            <DashboardLayout>
              <Analytics />
            </DashboardLayout>
          }
        />

        {/* Workspace Settings */}
        <Route
          path="/settings"
          element={
            <DashboardLayout>
              <Settings />
            </DashboardLayout>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

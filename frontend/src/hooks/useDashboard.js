
import { useEffect, useState } from "react";
import apiClient from "../api/client";

export default function useDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;

    const fetchDashboard = async () => {
      try {
        const response = await apiClient.get("/dashboard/summary");

        if (active) {
          setData(response.data);
          setError(null);
        }
      } catch {
        if (active) {
          setError("Unable to connect to CloudOps Sentinel API.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    fetchDashboard();

    const interval = setInterval(fetchDashboard, 60000);

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, []);

  return { data, loading, error };
}

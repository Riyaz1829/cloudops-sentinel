
import apiClient from "./client";

// Fetch health-check history for an application
export const getHealthCheckHistory = async (applicationId) => {
  const response = await apiClient.get(
    `/health-checks/${applicationId}`
  );

  return response.data;
};

// Trigger a manual health check
export const runHealthCheck = async (applicationId) => {
  const response = await apiClient.post(
    `/health-checks/${applicationId}`
  );

  return response.data;
};

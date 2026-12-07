
import apiClient from "./client";

// Fetch incidents with optional filters
export const getIncidents = async (filters = {}) => {
  const params = {};

  if (filters.status) params.status = filters.status;
  if (filters.severity) params.severity = filters.severity;

  const response = await apiClient.get("/incidents/", { params });

  return response.data;
};

// Fetch a single incident
export const getIncidentById = async (incidentId) => {
  const response = await apiClient.get(`/incidents/${incidentId}`);

  return response.data;
};

// Update incident severity or status
export const updateIncident = async (incidentId, incidentData) => {
  const response = await apiClient.put(
    `/incidents/${incidentId}`,
    incidentData
  );

  return response.data;
};

// Delete an incident
export const deleteIncident = async (incidentId) => {
  const response = await apiClient.delete(`/incidents/${incidentId}`);

  return response.data;
};

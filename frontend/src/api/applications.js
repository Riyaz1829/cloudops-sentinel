
import apiClient from "./client";

// Fetch all registered applications
export const getApplications = async () => {
  const response = await apiClient.get("/applications/");
  return response.data;
};

// Register a new application
export const createApplication = async (applicationData) => {
  const response = await apiClient.post(
    "/applications/",
    applicationData
  );
  return response.data;
};

// Update an existing application
export const updateApplication = async (id, applicationData) => {
  const response = await apiClient.put(
    `/applications/${id}`,
    applicationData
  );
  return response.data;
};

// Delete an application
export const deleteApplication = async (id) => {
  const response = await apiClient.delete(`/applications/${id}`);
  return response.data;
};

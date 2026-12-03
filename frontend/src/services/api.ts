// Simple API service for EchoRevive frontend
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api/v1";

export const api = {
  async healthCheck() {
    try {
      const response = await fetch(`${API_BASE_URL.replace('/api/v1', '')}/health`);
      return await response.json();
    } catch (error) {
      console.error("Health check failed:", error);
      return { status: "unhealthy", error: "Cannot connect to backend" };
    }
  },

  async testConnection() {
    try {
      const response = await fetch(`${API_BASE_URL.replace('/api/v1', '')}/test`);
      return await response.json();
    } catch (error) {
      console.error("Test connection failed:", error);
      return { test: "failed", error: "Cannot connect to backend" };
    }
  }
};

export default api;

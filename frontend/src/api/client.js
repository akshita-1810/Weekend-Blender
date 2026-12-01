import axios from 'axios';

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: 8000,
});

export async function fetchBackendHealth() {
  const response = await apiClient.get('/health');
  return response.data;
}

export default apiClient;

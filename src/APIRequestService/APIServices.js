import axios from 'axios';

const BASE_URL = process.env.REACT_APP_API_URL ;

const apiService = axios.create({
  baseURL: BASE_URL,
  timeout: 30000,
});

// Request interceptor for auth token
apiService.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor
apiService.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('authToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Add downloadFile method
apiService.downloadFile = async (url, data) => {
  try {
    const response = await apiService.post(url, data, {
      responseType: 'blob',
    });
    return response.data;
  } catch (error) {
    throw error;
  }
};

export default apiService;
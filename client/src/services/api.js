import axios from "axios";

const API_BASE_URL = "http://localhost:4000/api/v1";

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("accessToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor - simplified without refresh logic
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  register: (userData) => api.post("/auth/register", userData),
  login: (credentials) => api.post("/auth/login", credentials),
  logout: () => {
    // No-op function - no API call to avoid console errors
    return Promise.resolve();
  },
  refresh: () => api.post("/auth/refresh"),
};

// User API
export const userAPI = {
  getProfile: () => api.get("/users/me"),
};

// Document API
export const documentAPI = {
  create: (documentData) => api.post("/documents", documentData),
  upload: (id, file) => {
    const formData = new FormData();
    formData.append("pdf", file);
    return api.post(`/documents/upload/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  assign: (id, assignmentData) =>
    api.post(`/documents/${id}/assign`, assignmentData),
  getAll: (params) => api.get("/documents", { params }),
  getById: (id) => api.get(`/documents/${id}`),
  getPdf: (id) => {
    // Create a separate axios instance without credentials for PDF requests
    const pdfApi = axios.create({
      baseURL: API_BASE_URL,
      withCredentials: false, // Don't send credentials for PDF requests
    });

    // Add auth token to headers
    const token = localStorage.getItem("accessToken");
    if (token) {
      pdfApi.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }

    return pdfApi.get(`/documents/${id}/pdf`, {
      responseType: "blob",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
  getSignedPdf: (id) => {
    // Create a separate axios instance without credentials for PDF requests
    const pdfApi = axios.create({
      baseURL: API_BASE_URL,
      withCredentials: false, // Don't send credentials for PDF requests
    });

    // Add auth token to headers
    const token = localStorage.getItem("accessToken");
    if (token) {
      pdfApi.defaults.headers.common["Authorization"] = `Bearer ${token}`;
    }

    return pdfApi.get(`/documents/${id}/signed-pdf`, {
      responseType: "blob",
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
  },
  verify: (id, verificationData) =>
    api.post(`/documents/${id}/verify`, verificationData),
  getSignedDocuments: (params) => api.get("/documents/signed", { params }),
  getRejectedDocuments: (params) => api.get("/documents/rejected", { params }),

  // Document signing functionality
  signDocument: (documentId, signatureData) => {
    const formData = new FormData();
    formData.append("signatureData", JSON.stringify(signatureData));
    return api.post(`/documents/${documentId}/sign`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
  },
  deleteDocument: (documentId) => api.delete(`/documents/${documentId}`),
};

// Assignment API
export const assignmentAPI = {
  getMy: () => api.get("/assignments/my"),
  submit: (id, signatureData) =>
    api.post(`/assignments/${id}/submit`, signatureData),
};

// Signature API
export const signatureAPI = {
  getAll: (params) => api.get("/signatures", { params }),
};

// Audit API
export const auditAPI = {
  getAll: (params) => api.get("/audit", { params }),
};

export default api;

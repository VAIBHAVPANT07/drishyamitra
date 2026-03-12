import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "/api",
  timeout: 30000,
});

// Attach JWT token to every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── Photos ──────────────────────────────────────────────────
export const uploadPhotos  = (formData, onProgress) =>
  api.post("/photos/upload", formData, {
    headers: { "Content-Type": "multipart/form-data" },
    onUploadProgress: e => onProgress && onProgress(Math.round((e.loaded * 100) / e.total)),
  });
export const listPhotos    = (params = {}) => api.get("/photos/", { params });
export const getPhoto      = (id)          => api.get(`/photos/${id}`);
export const deletePhoto   = (id)          => api.delete(`/photos/${id}`);
export const listFolders   = ()            => api.get("/photos/folders");
// ── Faces ───────────────────────────────────────────────────
export const unlabeledFaces = ()               => api.get("/faces/unlabeled");
export const labelFace      = (id, name)       => api.post(`/faces/${id}/label`, { name });
export const listPeople     = ()               => api.get("/faces/people");
export const personPhotos   = (id)             => api.get(`/faces/people/${id}/photos`);
// ── Chat ────────────────────────────────────────────────────
export const sendChatQuery  = (message)        => api.post("/chat/query", { message });
// ── Delivery ────────────────────────────────────────────────
export const sendPhotos     = (payload)        => api.post("/delivery/send", payload);
export const deliveryHistory= ()               => api.get("/delivery/history");

export default api;
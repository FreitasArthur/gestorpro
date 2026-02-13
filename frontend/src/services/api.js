import axios from 'axios';

const BACKEND_URL = process.env.REACT_APP_BACKEND_URL;
const API = `${BACKEND_URL}/api`;

const getAuthHeader = () => {
  const token = localStorage.getItem('token');
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// Categories
export const getCategories = async () => {
  const response = await axios.get(`${API}/categories`, { headers: getAuthHeader() });
  return response.data;
};

export const createCategory = async (data) => {
  const response = await axios.post(`${API}/categories`, data, { headers: getAuthHeader() });
  return response.data;
};

export const deleteCategory = async (id) => {
  const response = await axios.delete(`${API}/categories/${id}`, { headers: getAuthHeader() });
  return response.data;
};

// Suppliers
export const getSuppliers = async () => {
  const response = await axios.get(`${API}/suppliers`, { headers: getAuthHeader() });
  return response.data;
};

export const createSupplier = async (data) => {
  const response = await axios.post(`${API}/suppliers`, data, { headers: getAuthHeader() });
  return response.data;
};

export const deleteSupplier = async (id) => {
  const response = await axios.delete(`${API}/suppliers/${id}`, { headers: getAuthHeader() });
  return response.data;
};

// Assets
export const getAssets = async () => {
  const response = await axios.get(`${API}/assets`, { headers: getAuthHeader() });
  return response.data;
};

export const getAsset = async (id) => {
  const response = await axios.get(`${API}/assets/${id}`, { headers: getAuthHeader() });
  return response.data;
};

export const createAsset = async (data) => {
  const response = await axios.post(`${API}/assets`, data, { headers: getAuthHeader() });
  return response.data;
};

export const updateAsset = async (id, data) => {
  const response = await axios.put(`${API}/assets/${id}`, data, { headers: getAuthHeader() });
  return response.data;
};

export const deleteAsset = async (id) => {
  const response = await axios.delete(`${API}/assets/${id}`, { headers: getAuthHeader() });
  return response.data;
};

export const getQRCode = (assetId) => {
  const token = localStorage.getItem('token');
  return `${API}/assets/${assetId}/qrcode?token=${token}`;
};

// Movements
export const getMovements = async (limit = 100) => {
  const response = await axios.get(`${API}/movements?limit=${limit}`, { headers: getAuthHeader() });
  return response.data;
};

export const getAssetMovements = async (assetId) => {
  const response = await axios.get(`${API}/movements/asset/${assetId}`, { headers: getAuthHeader() });
  return response.data;
};

export const createMovement = async (data) => {
  const response = await axios.post(`${API}/movements`, data, { headers: getAuthHeader() });
  return response.data;
};

// Dashboard
export const getDashboardStats = async () => {
  const response = await axios.get(`${API}/reports/dashboard`, { headers: getAuthHeader() });
  return response.data;
};
import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token');
  if (token) cfg.headers.Authorization = `Bearer ${token}`;
  return cfg;
});

api.interceptors.response.use(
  r => r,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('username');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
};
export const productAPI = {
  getAll:  (params) => api.get('/products', { params }),
  getOne:  (id)     => api.get(`/products/${id}`),
  create:  (data)   => api.post('/products', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update:  (id, d)  => api.put(`/products/${id}`, d, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete:  (id)     => api.delete(`/products/${id}`),
};
export const supplierAPI = {
  getAll:  (params) => api.get('/suppliers', { params }),
  getOne:  (id)     => api.get(`/suppliers/${id}`),
  create:  (data)   => api.post('/suppliers', data),
  update:  (id, d)  => api.put(`/suppliers/${id}`, d),
  delete:  (id)     => api.delete(`/suppliers/${id}`),
};
export const customerAPI = {
  getAll:  (params) => api.get('/customers', { params }),
  getOne:  (id)     => api.get(`/customers/${id}`),
  create:  (data)   => api.post('/customers', data),
  update:  (id, d)  => api.put(`/customers/${id}`, d),
  delete:  (id)     => api.delete(`/customers/${id}`),
};
export const orderAPI = {
  getAll:  (params) => api.get('/orders', { params }),
  getOne:  (id)     => api.get(`/orders/${id}`),
  create:  (data)   => api.post('/orders', data),
  update:  (id, d)  => api.put(`/orders/${id}`, d),
  delete:  (id)     => api.delete(`/orders/${id}`),
};
export const dashboardAPI = {
  get: () => api.get('/dashboard'),
};

export default api;

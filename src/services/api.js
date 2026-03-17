import axios from 'axios';

const api = axios.create({
  baseURL: 'https://cmsback.sampaarsh.cloud',
});

// Attach auth token on outgoing requests.
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Redirect to login on expired or invalid auth.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);


export const authService = {
  login: async (identifier, password) => {
    const response = await api.post('/auth/login', { email: identifier, username: identifier, password });
    return response.data;
  },
};

export const adminService = {
  getClinic: () => api.get('/admin/clinic'),
  getUsers: (params = {}) => api.get('/admin/users', { params }),
  createUser: async (userData) => {
    const role = (userData?.role || '').toLowerCase();
    const name = (userData?.name || '').trim();
    const email = (userData?.email || '').trim();
    const password = userData?.password || '';
    const username = email.includes('@') ? email.split('@')[0] : email;

    const attempts = [
      { name, email, password, role },
      { name, email, password, role, phone: '' },
      { fullName: name, email, password, role },
      { fullName: name, email, password, userType: role },
      { name, email, password, username, role },
      { fullName: name, email, password, username, role }
    ];

    let lastError;
    for (const payload of attempts) {
      try {
        return await api.post('/admin/users', payload);
      } catch (error) {
        lastError = error;
        if (error?.response?.status !== 400) {
          throw error;
        }
      }
    }

    throw lastError;
  },
  deleteUser: async (id) => {
    const attempts = [
      () => api.delete(`/admin/users/${id}`),
      () => api.delete('/admin/users', { params: { id } }),
      () => api.delete(`/users/${id}`)
    ];

    let lastError;
    for (const attempt of attempts) {
      try {
        return await attempt();
      } catch (error) {
        lastError = error;
        const status = error?.response?.status;
        if (status && ![400, 404, 405].includes(status)) {
          throw error;
        }
      }
    }

    const unsupportedError = new Error('Delete user is not supported by this backend.');
    unsupportedError.response = {
      status: 405,
      data: { message: 'Delete user is not supported by this backend.' }
    };
    throw lastError || unsupportedError;
  },
};

export const patientService = {
  bookAppointment: (data) => api.post('/appointments', data),
  getMyAppointments: () => api.get('/appointments/my'),
  getAppointmentDetail: (id) => api.get(`/appointments/${id}`),
  getMyPrescriptions: () => api.get('/prescriptions/my'),
  getMyReports: () => api.get('/reports/my'),
};

export const receptionistService = {
  getQueue: (date) => api.get(`/queue?date=${date}`),
  updateStatus: (id, status) => api.patch(`/queue/${id}`, { status }),
};

export const doctorService = {
  getTodayQueue: () => api.get('/doctor/queue'),
  addPrescription: (appointmentId, data) => api.post(`/prescriptions/${appointmentId}`, data),
  addReport: (appointmentId, data) => api.post(`/reports/${appointmentId}`, data),
};

export default api;
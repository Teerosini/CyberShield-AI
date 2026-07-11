const API_BASE = 'http://localhost:5000/api';

export const getAuthHeaders = () => {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {})
  };
};

export const api = {
  // Authentication
  login: async (email, password) => {
    const res = await fetch(`${API_BASE}/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Login failed');
    return data;
  },
  
  register: async (username, email, password, role = 'user') => {
    const res = await fetch(`${API_BASE}/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email, password, role })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Registration failed');
    return data;
  },
  
  getMe: async () => {
    const res = await fetch(`${API_BASE}/auth/me`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Session expired');
    return await res.json();
  },
  
  updatePassword: async (oldPassword, newPassword) => {
    const res = await fetch(`${API_BASE}/auth/update-profile`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ oldPassword, newPassword })
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to update password');
    return data;
  },

  // Stats & Threats
  getStats: async () => {
    const res = await fetch(`${API_BASE}/threats/stats`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to load stats');
    return await res.json();
  },

  getThreats: async (filters = {}) => {
    const query = new URLSearchParams(filters).toString();
    const res = await fetch(`${API_BASE}/threats?${query}`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to load threats');
    return await res.json();
  },
  
  updateThreatStatus: async (id, status) => {
    const res = await fetch(`${API_BASE}/threats/${id}/status`, {
      method: 'PUT',
      headers: getAuthHeaders(),
      body: JSON.stringify({ status })
    });
    if (!res.ok) throw new Error('Failed to update status');
    return await res.json();
  },
  
  // Alerts
  getAlerts: async () => {
    const res = await fetch(`${API_BASE}/threats/alerts`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to load alerts');
    return await res.json();
  },
  
  resolveAlert: async (id) => {
    const res = await fetch(`${API_BASE}/threats/alerts/${id}/resolve`, {
      method: 'POST',
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to resolve alert');
    return await res.json();
  },
  
  // Upload CSV Dataset
  uploadCSV: async (file) => {
    const formData = new FormData();
    formData.append('file', file);
    
    const token = localStorage.getItem('token');
    const res = await fetch(`${API_BASE}/threats/upload`, {
      method: 'POST',
      headers: {
        ...(token ? { 'Authorization': `Bearer ${token}` } : {})
      },
      body: formData
    });
    
    const data = await res.json();
    if (!res.ok) throw new Error(data.message || 'Failed to upload file');
    return data;
  },
  
  // Admin Audit Logs & Users
  getDatasets: async () => {
    const res = await fetch(`${API_BASE}/threats/datasets`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to load upload history');
    return await res.json();
  },
  
  getActivityLogs: async () => {
    const res = await fetch(`${API_BASE}/threats/activity-logs`, {
      headers: getAuthHeaders()
    });
    if (!res.ok) throw new Error('Failed to load audit trail');
    return await res.json();
  },
  
  getSystemHealth: async () => {
    try {
      const res = await fetch(`http://localhost:5000/api/system-health`, {
        headers: getAuthHeaders()
      });
      if (res.ok) return await res.json();
    } catch (e) {
      // Offline
    }
    return {
      status: 'offline',
      services: {
        backend: 'offline',
        database: 'offline',
        mlPredictor: 'offline'
      }
    };
  }
};

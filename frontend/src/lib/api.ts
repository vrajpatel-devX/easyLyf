export const API_BASE = "http://localhost:8000";

export async function apiFetch(endpoint: string, options: RequestInit = {}) {
  const token = localStorage.getItem('token');
  
  // Build headers - don't force Content-Type for FormData (browser sets it automatically with boundary)
  const isFormData = options.body instanceof FormData;
  
  const headers: Record<string, string> = {};
  
  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }
  
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  // Merge any custom headers from options
  if (options.headers) {
    const customHeaders = options.headers as Record<string, string>;
    Object.keys(customHeaders).forEach(key => {
      headers[key] = customHeaders[key];
    });
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE}${endpoint}`;

  const response = await fetch(url, {
    ...options,
    headers,
  });

  if (response.status === 401) {
    // Don't redirect if already on auth page
    if (!window.location.pathname.includes('/auth')) {
      localStorage.removeItem('token');
      window.location.href = '/auth';
    }
  }

  return response;
}

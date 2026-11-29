const API_URL = 'http://localhost:3333';

export function getImageUrl(imagemUrl) {
  if (!imagemUrl) {
    return 'https://images.unsplash.com/photo-1587202372634-32705e3bf49c?auto=format&fit=crop&w=600&q=80';
  }
  if (imagemUrl.startsWith('http')) {
    return imagemUrl;
  }
  return `${API_URL}${imagemUrl.startsWith('/') ? '' : '/'}${imagemUrl}`;
}

export async function apiRequest(endpoint, { method = 'GET', body, isFormData = false } = {}) {
  const token = localStorage.getItem('pixelvault_token');
  const headers = {};

  if (!isFormData) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body ? (isFormData ? body : JSON.stringify(body)) : undefined,
  });

  const contentType = response.headers.get('content-type') || '';
  if (contentType.includes('application/pdf')) {
    if (!response.ok) {
      throw new Error('Falha ao baixar o relatório PDF.');
    }
    return response.blob();
  }

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.erro || 'Erro na requisição.');
  }

  return data;
}
import api, { TOKEN_STORAGE_KEY } from './api';

export const register = async (payload) => {
  const { data } = await api.post('/auth/register', payload);
  if (data?.data?.token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, data.data.token);
  }
  return data;
};

export const login = async (payload) => {
  const { data } = await api.post('/auth/login', payload);
  if (data?.data?.token) {
    sessionStorage.setItem(TOKEN_STORAGE_KEY, data.data.token);
  }
  return data;
};

export const logout = async () => {
  try {
    const { data } = await api.post('/auth/logout');
    return data;
  } finally {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  }
};

export const getMe = async () => {
  const { data } = await api.get('/auth/me');
  return data;
};

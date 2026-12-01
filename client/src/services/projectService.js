import api from './api';

export const getProjects = async () => {
  const { data } = await api.get('/projects');
  return data;
};

export const getProjectById = async (id) => {
  const { data } = await api.get(`/projects/${id}`);
  return data;
};

export const createProject = async (payload) => {
  const { data } = await api.post('/projects', payload);
  return data;
};

export const updateProject = async (id, payload) => {
  const { data } = await api.put(`/projects/${id}`, payload);
  return data;
};

export const deleteProject = async (id) => {
  const { data } = await api.delete(`/projects/${id}`);
  return data;
};

export const addMember = async (id, email) => {
  const { data } = await api.post(`/projects/${id}/members`, { email });
  return data;
};

export const removeMember = async (id, userId) => {
  const { data } = await api.delete(`/projects/${id}/members/${userId}`);
  return data;
};

export const enableSharing = async (id) => {
  const { data } = await api.post(`/projects/${id}/share`);
  return data;
};

export const disableSharing = async (id) => {
  const { data } = await api.delete(`/projects/${id}/share`);
  return data;
};

export const getPublicProject = async (token) => {
  const { data } = await api.get(`/public/projects/${token}`);
  return data;
};

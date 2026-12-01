import api from './api';

export const getProjectFiles = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/files`);
  return data;
};

export const uploadFile = async (projectId, file) => {
  const formData = new FormData();
  formData.append('file', file);

  const { data } = await api.post(`/projects/${projectId}/files`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });
  return data;
};

export const getFilePreview = async (fileId) => {
  const { data } = await api.get(`/files/${fileId}/preview`);
  return data;
};

export const deleteFile = async (fileId) => {
  const { data } = await api.delete(`/files/${fileId}`);
  return data;
};

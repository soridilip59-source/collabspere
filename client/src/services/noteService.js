import api from './api';

export const getProjectNotes = async (projectId) => {
  const { data } = await api.get(`/projects/${projectId}/notes`);
  return data;
};

export const createNote = async (projectId, payload) => {
  const { data } = await api.post(`/projects/${projectId}/notes`, payload);
  return data;
};

export const getNoteById = async (noteId) => {
  const { data } = await api.get(`/notes/${noteId}`);
  return data;
};

export const updateNote = async (noteId, payload) => {
  const { data } = await api.put(`/notes/${noteId}`, payload);
  return data;
};

export const deleteNote = async (noteId) => {
  const { data } = await api.delete(`/notes/${noteId}`);
  return data;
};

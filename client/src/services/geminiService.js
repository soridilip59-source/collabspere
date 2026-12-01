import api from './api';

export const explainContent = async (payload) => {
  const { data } = await api.post('/gemini/explain', payload);
  return data;
};

export const improveNote = async (payload) => {
  const { data } = await api.post('/gemini/improve', payload);
  return data;
};

export const generateDocs = async (payload) => {
  const { data } = await api.post('/gemini/docs', payload);
  return data;
};

export const generateReadme = async (payload) => {
  const { data } = await api.post('/gemini/readme', payload);
  return data;
};

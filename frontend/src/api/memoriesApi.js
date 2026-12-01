import apiClient from './client';

export async function fetchMemories() {
  const response = await apiClient.get('/memories');
  return response.data;
}

export async function createMemory({ file, caption, date, location, tags }) {
  const formData = new FormData();
  formData.append('image', file);
  formData.append('caption', caption);
  formData.append('date', date);
  formData.append('location', location);
  formData.append('tags', tags);

  const response = await apiClient.post('/memories', formData, {
    timeout: 20000,
  });
  return response.data;
}

export async function updateMemory(id, { caption, date, location, tags }) {
  const response = await apiClient.patch(`/memories/${id}`, {
    caption,
    date,
    location,
    tags,
  });
  return response.data;
}

export async function deleteMemory(id) {
  const response = await apiClient.delete(`/memories/${id}`);
  return response.data;
}

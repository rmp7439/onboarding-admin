import { apiClient } from '../api/axios';

export const getUpdateRequests = async (params: any) => {
  const { data } = await apiClient.get('/update-requests', { params });
  return data.data;
};

export const getUpdateRequestById = async (id: string) => {
  const { data } = await apiClient.get(`/update-requests/${id}`);
  return data.data;
};

export const downloadUpdateDocument = async (docId: string): Promise<Blob> => {
  const response = await apiClient.get(`/update-requests/document/${docId}/download`, { responseType: 'blob' });
  return response.data;
};
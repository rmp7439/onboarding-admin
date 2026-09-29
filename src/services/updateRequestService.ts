import { apiClient } from '../api/axios';

export const getUpdateRequests = async (params: any) => {
  const { data } = await apiClient.get('/employee/update-requests', { params });
  return data.data;
};

export const getUpdateRequestById = async (id: string) => {
  const { data } = await apiClient.get(`/employee/update-requests/${id}`);
  return data.data;
};

export const downloadUpdateDocument = async (docId: string): Promise<Blob> => {
  const response = await apiClient.get(`/employee/update-requests/document/${docId}/download`, { responseType: 'blob' });
  return response.data;
};

export const acceptUpdateRequest = async (id: string) => {
  const { data } = await apiClient.patch(`/employee/update-requests/${id}/accept`);
  return data.data;
};

export const rejectUpdateRequest = async (id: string, reason: string) => {
  const { data } = await apiClient.patch(`/employee/update-requests/${id}/reject`, { reason });
  return data.data;
};

export const returnUpdateRequest = async (id: string, remark: string) => {
  const { data } = await apiClient.patch(`/employee/update-requests/${id}/return`, { remark });
  return data.data;
};
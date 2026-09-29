import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { getUpdateRequests, getUpdateRequestById, downloadUpdateDocument, acceptUpdateRequest, rejectUpdateRequest, returnUpdateRequest } from '../services/updateRequestService';
import { useToast } from './useToast';
import { triggerDownload } from './useReports';

export const useUpdateRequests = (filters: any) => {
  return useQuery({
    queryKey: ['updateRequests', filters],
    queryFn: () => getUpdateRequests(filters),
    retry: 1, // Prevents infinite skeleton loads
  });
};

export const useUpdateRequestDetail = (id: string | null) => {
  return useQuery({
    queryKey: ['updateRequest', id],
    queryFn: () => getUpdateRequestById(id!),
    enabled: !!id,
    retry: 1,
  });
};

export const useDownloadUpdateDocument = () => {
  const { toast } = useToast();
  return useMutation({
    mutationFn: ({ docId }: { docId: string; filename?: string }) => downloadUpdateDocument(docId),
    onSuccess: (blob, { filename }) => {
      triggerDownload(blob, filename || 'update_document.pdf');
      toast("Document downloaded successfully.", "success");
    },
    onError: () => toast("Failed to download document.", "error")
  });
};

export const useMutateUpdateRequest = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const onSuccess = (message: string) => {
    toast(message, "success");
    queryClient.invalidateQueries({ queryKey: ['updateRequests'] });
    queryClient.invalidateQueries({ queryKey: ['updateRequest'] });
  };

  const onError = (error: any) => {
    toast(error.response?.data?.error || error.message || "Operation failed", "error");
  };

  const accept = useMutation({ mutationFn: acceptUpdateRequest, onSuccess: () => onSuccess("Update Request Approved"), onError });
  const reject = useMutation({ mutationFn: ({ id, reason }: { id: string; reason: string }) => rejectUpdateRequest(id, reason), onSuccess: () => onSuccess("Update Request Rejected"), onError });
  const returnReq = useMutation({ mutationFn: ({ id, remark }: { id: string; remark: string }) => returnUpdateRequest(id, remark), onSuccess: () => onSuccess("Update Request Returned"), onError });

  return { accept, reject, returnReq };
};
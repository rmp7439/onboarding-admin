import { useQuery, useMutation } from '@tanstack/react-query';
import { getUpdateRequests, getUpdateRequestById, downloadUpdateDocument } from '../services/updateRequestService';
import { useToast } from './useToast';
import { triggerDownload } from './useReports';

export const useUpdateRequests = (filters: any) => {
  return useQuery({
    queryKey: ['updateRequests', filters],
    queryFn: () => getUpdateRequests(filters),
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
    onError: () => {
      toast("Failed to download document.", "error");
    }
  });
};
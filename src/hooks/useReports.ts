import { formatLocalDisplayDate } from "../utils/dataFormatter";
import { useMutation } from '@tanstack/react-query';
import { exportEmployeeExcel, downloadEmployeePdf, exportBulkPdf, type ReportFilters } from '../services/reportService';import { useToast } from './useToast';
import { apiClient } from '../api/axios';

// Helper utility to trigger browser download
export const triggerDownload = (blob: Blob, filename: string) => {
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.parentNode?.removeChild(link);
  window.URL.revokeObjectURL(url);
};

export const useExportExcel = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: (filters: ReportFilters) => exportEmployeeExcel(filters),
    onSuccess: (blob) => {
      triggerDownload(blob, `Employee_Report_${formatLocalDisplayDate(new Date().toISOString())}.xlsx`);
      toast("Excel report downloaded successfully.", "success");
    },
    onError: (error: unknown) => {
      const isAxiosError = (err: any): err is { response?: { data?: { message?: string } } } => !!err.isAxiosError;
      const msg = (isAxiosError(error) && error.response?.data?.message) 
        || (error instanceof Error ? error.message : "Failed to generate Excel report.");
      toast(msg, "error");
    }
  });
};

export const useDownloadPdf = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: (employeeId: string) => downloadEmployeePdf(employeeId),
    onSuccess: (blob) => {
      triggerDownload(blob, `Employee_Profile_${new Date().getTime()}.pdf`);
      toast("PDF report downloaded successfully.", "success");
    },
    onError: (error: any) => {
      const msg = error?.response?.data?.message || error?.message || "Failed to generate PDF report.";
      toast(msg, "error");
    }
  });
};

export const useExportBulkPdf = () => {
  const { toast } = useToast();

  return useMutation({
    mutationFn: (filters: ReportFilters) => exportBulkPdf(filters),
    onSuccess: (blob) => {
      triggerDownload(blob, "Employee_Bulk_Report.pdf");
      toast("Bulk PDF report downloaded successfully.", "success");
    },
    onError: () => {
      toast("Failed to generate Bulk PDF report.", "error");
    }
  });
};

export const useExportUpdatesExcel = () => {
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (filters: ReportFilters) => {
      const response = await apiClient.get('/export/excel/updates', { params: filters, responseType: 'blob' });
      return response.data;
    },
    onSuccess: (blob) => {
      triggerDownload(blob, `Update_Requests_Report_${formatLocalDisplayDate(new Date().toISOString())}.xlsx`);
      toast("Excel report downloaded successfully.", "success");
    },
    onError: () => toast("Failed to generate Excel report.", "error")
  });
};

export const downloadUpdatePdfApi = async (id: string): Promise<Blob> => {
  const response = await apiClient.get(`/reports/updates/${id}/pdf`, { responseType: 'blob' });
  return response.data;
};

export const useExportUpdatesBulkPdf = () => {
  const { toast } = useToast();
  return useMutation({
    mutationFn: async (filters: ReportFilters) => {
      const response = await apiClient.get('/export/pdf/updates/bulk', { params: filters, responseType: 'blob' });
      return response.data;
    },
    onSuccess: (blob) => {
      triggerDownload(blob, "Update_Requests_Bulk_Report.pdf");
      toast("Bulk PDF report downloaded successfully.", "success");
    },
    onError: () => toast("Failed to generate Bulk PDF report.", "error")
  });
};
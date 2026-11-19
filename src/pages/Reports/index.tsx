import { useState } from "react";
import { ReportCard } from "./components/ReportCard";
import { DownloadButton } from "./components/DownloadButton";
import { ReportEmptyState } from "./components/ReportEmptyState";
import { FilterPanel } from "./components/FilterPanel";
import { useReportEmployees } from "../../hooks/useReportEmployees";
import {
  useExportExcel,
  triggerDownload,
  useExportBulkPdf,
  useExportUpdatesExcel,
  useExportUpdatesBulkPdf,
  downloadUpdatePdfApi,
} from "../../hooks/useReports";
import { useReportUpdates } from "../../hooks/useReportUpdates";
import {
  type ReportFilters,
  downloadEmployeePdf,
} from "../../services/reportService";
import { useToast } from "../../hooks/useToast";

const initialFilters: ReportFilters = {
  day: "",
  month: "",
  year: "",
  unit: "",
  userId: "",
};

export default function Reports() {
  const [filters, setFilters] = useState<ReportFilters>(initialFilters);
  const [appliedFilters, setAppliedFilters] =
    useState<ReportFilters>(initialFilters);
  const [isDownloadingPdfs, setIsDownloadingPdfs] = useState(false);
  const [isDownloadingUpdatesPdfs, setIsDownloadingUpdatesPdfs] =
    useState(false);

  const hasValidFilter = !!(
    appliedFilters.year ||
    appliedFilters.month ||
    appliedFilters.day ||
    appliedFilters.unit ||
    appliedFilters.userId
  );

  // Existing Employee Mutations
  const { data: reportEmployees = [], isLoading } =
    useReportEmployees(appliedFilters);
  const exportExcelMutation = useExportExcel();
  const exportBulkPdfMutation = useExportBulkPdf();

  // New Update Request Mutations
  const { data: reportUpdates = [], isLoading: isLoadingUpdates } =
    useReportUpdates(appliedFilters);
  const exportUpdatesExcelMutation = useExportUpdatesExcel();
  const exportUpdatesBulkPdfMutation = useExportUpdatesBulkPdf();

  const { toast } = useToast();

  const handleReset = () => {
    setFilters(initialFilters);
    setAppliedFilters(initialFilters);
  };

  // --- Employee Handlers ---
  const handleDownloadAllPdfs = async () => {
    if (!hasValidFilter) {
      toast(
        "Please apply a filter before exporting individual reports.",
        "info",
      );
      return;
    }
    if (!reportEmployees.length) return;

    setIsDownloadingPdfs(true);
    try {
      for (const emp of reportEmployees) {
        const blob = await downloadEmployeePdf(emp.id);
        const rawName = `${emp.firstName || ""} ${emp.surname || ""}`.trim();
        const sanitizedName = rawName
          .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
          .replace(/\s+/g, "_");
        const sanitizedUnit = (emp.unit || "UNIT")
          .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
          .replace(/\s+/g, "_");
        const filename = `${sanitizedName}_${sanitizedUnit}_${emp.id.slice(-6)}_Report.pdf`;

        triggerDownload(blob, filename);
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      toast(
        `Successfully downloaded ${reportEmployees.length} PDFs.`,
        "success",
      );
    } catch (error) {
      toast("Failed to download one or more PDFs.", "error");
    } finally {
      setIsDownloadingPdfs(false);
    }
  };

  const handleBulkPdf = () => {
    if (!hasValidFilter) {
      toast("Please apply a filter before generating a Bulk PDF.", "info");
      return;
    }
    if (reportEmployees.length === 0) {
      toast("No employees found for the selected filter.", "info");
      return;
    }
    if (reportEmployees.length === 1) {
      toast(
        "Bulk PDF is available only when multiple employees are returned. Use Individual PDF instead.",
        "info",
      );
      return;
    }
    exportBulkPdfMutation.mutate(appliedFilters);
  };

  // --- Update Request Handlers ---
  const handleDownloadAllUpdatesPdfs = async () => {
    if (!hasValidFilter) {
      toast(
        "Please apply a filter before exporting individual reports.",
        "info",
      );
      return;
    }
    if (!reportUpdates.length) {
      toast("No update requests found for the selected filters.", "info");
      return;
    }

    setIsDownloadingUpdatesPdfs(true);
    try {
      for (const req of reportUpdates) {
        const blob = await downloadUpdatePdfApi(req.id);
        const rawName = `${req.firstName || ""} ${req.surname || ""}`.trim();
        const sanitizedName = rawName
          .replace(/[<>:"/\\|?*\x00-\x1F]/g, "")
          .replace(/\s+/g, "_");
        const filename = `${sanitizedName}_Update_${req.id}.pdf`;

        triggerDownload(blob, filename);
        await new Promise((resolve) => setTimeout(resolve, 300));
      }
      toast(`Successfully downloaded ${reportUpdates.length} PDFs.`, "success");
    } catch (error) {
      toast("Failed to download one or more PDFs.", "error");
    } finally {
      setIsDownloadingUpdatesPdfs(false);
    }
  };

  const handleBulkUpdatesPdf = () => {
    if (!hasValidFilter) {
      toast("Please apply a filter before generating a Bulk PDF.", "info");
      return;
    }
    if (reportUpdates.length === 0) {
      toast("No update requests found for the selected filters.", "info");
      return;
    }
    exportUpdatesBulkPdfMutation.mutate(appliedFilters);
  };

  return (
    <div className="space-y-6 pb-8">
      <FilterPanel
        filters={filters}
        setFilters={setFilters}
        onApply={() => setAppliedFilters(filters)}
        onReset={handleReset}
      />

      {/* --- Existing Employee Reports --- */}
      <div className="mt-8 mb-4 border-b border-gray-100 dark:border-slate-800 pb-2">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Employee Onboarding Reports
        </h2>
      </div>

      {!isLoading && hasValidFilter && reportEmployees.length === 0 ? (
        <ReportEmptyState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ReportCard
            title="Excel Report"
            action={
              <DownloadButton
                label="Download Excel"
                onClick={() => exportExcelMutation.mutate(appliedFilters)}
                isLoading={exportExcelMutation.isPending}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              />
            }
          />
          <ReportCard
            title="PDF Report"
            action={
              <DownloadButton
                label="Download Individual Reports"
                onClick={handleDownloadAllPdfs}
                isLoading={isDownloadingPdfs}
                disabled={!hasValidFilter}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              />
            }
          />
          <ReportCard
            title="Bulk PDF Report"
            action={
              <DownloadButton
                label="Download Bulk PDF"
                onClick={handleBulkPdf}
                isLoading={exportBulkPdfMutation.isPending}
                disabled={!hasValidFilter || reportEmployees.length <= 1}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              />
            }
          />
        </div>
      )}

      {/* --- New Update Request Reports --- */}
      <div className="mt-10 mb-4 pb-2 border-b border-gray-100 dark:border-slate-800">
        <h2 className="text-xl font-bold text-gray-900 dark:text-white">
          Update Request Reports
        </h2>
      </div>

      {!isLoadingUpdates && hasValidFilter && reportUpdates.length === 0 ? (
        <ReportEmptyState />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <ReportCard
            title="Excel Report - Updates"
            action={
              <DownloadButton
                label="Download Excel"
                onClick={() =>
                  exportUpdatesExcelMutation.mutate(appliedFilters)
                }
                isLoading={exportUpdatesExcelMutation.isPending}
                className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
              />
            }
          />
          <ReportCard
            title="PDF Report - Updates"
            action={
              <DownloadButton
                label="Download Individual Reports"
                onClick={handleDownloadAllUpdatesPdfs}
                isLoading={isDownloadingUpdatesPdfs}
                disabled={!hasValidFilter || reportUpdates.length === 0}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white"
              />
            }
          />
          <ReportCard
            title="Bulk PDF Report - Updates"
            action={
              <DownloadButton
                label="Download Bulk PDF"
                onClick={handleBulkUpdatesPdf}
                isLoading={exportUpdatesBulkPdfMutation.isPending}
                disabled={!hasValidFilter || reportUpdates.length === 0}
                className="w-full bg-purple-600 hover:bg-purple-700 text-white"
              />
            }
          />
        </div>
      )}
    </div>
  );
}
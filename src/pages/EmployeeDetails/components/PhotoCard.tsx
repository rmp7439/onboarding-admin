import { useState } from "react";
import { Image as ImageIcon, Download, Loader2, ShieldCheck, Eye } from "lucide-react";
import { Button } from "../../../components/ui/Button";
import { downloadEmployeeSelfie } from "../../../services/documentService";
import { useToast } from "../../../hooks/useToast";
import { triggerDownload } from "../../../hooks/useReports";
import { convertCircularBlobToSquarePassport } from "../../../utils/imageProcessing";

interface PhotoCardProps {
  employeeId: string;
  employeeName: string;
}

export function PhotoCard({ employeeId, employeeName }: PhotoCardProps) {
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);
  const [isPreviewing, setIsPreviewing] = useState(false);

  const getFileName = () => {
    const safeName = employeeName.trim().toUpperCase().replace(/\s+/g, "_") || "EMP";
    return `${safeName}_PHOTO.jpg`;
  };

  const handlePreview = async () => {
    try {
      setIsPreviewing(true);
      const blob = await downloadEmployeeSelfie(employeeId);
      const url = window.URL.createObjectURL(blob);
      window.open(url, "_blank");
    } catch (error) {
      toast("Failed to preview photo.", "error");
    } finally {
      setIsPreviewing(false);
    }
  };

  const handleDownload = async () => {
    try {
      setIsDownloading(true);
      const originalBlob = await downloadEmployeeSelfie(employeeId);
      const passportBlob = await convertCircularBlobToSquarePassport(originalBlob);
      triggerDownload(passportBlob, getFileName());
    } catch (error) {
      toast("Failed to download photo.", "error");
    } finally {
      setIsDownloading(false);
    }
  };

  const isProcessing = isDownloading || isPreviewing;

  return (
    <div className="flex items-center justify-between p-4 border border-gray-200 dark:border-slate-700 rounded-lg bg-gray-50/50 dark:bg-slate-800/50 hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors">
      <div className="flex items-center space-x-3 overflow-hidden">
        <div className="p-2 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-md shrink-0">
          <ImageIcon className="h-5 w-5" />
        </div>
        <div className="min-w-0">
          <div className="flex items-center space-x-2">
            <h4 className="text-sm font-semibold text-gray-900 dark:text-slate-100 truncate uppercase">
              PHOTO
            </h4>
            <span title="Verified System Image" className="flex items-center shrink-0">
              <ShieldCheck className="h-4 w-4 text-emerald-500" />
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-slate-400 truncate max-w-[200px]">
            Passport Photo
          </p>
        </div>
      </div>

      <div className="flex items-center space-x-2 shrink-0">
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800"
          onClick={handlePreview}
          disabled={isProcessing}
        >
          {isPreviewing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Eye className="h-4 w-4" />
          )}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          className="h-8 w-8 p-0 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800"
          onClick={handleDownload}
          disabled={isProcessing}
        >
          {isDownloading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Download className="h-4 w-4" />
          )}
        </Button>
      </div>
    </div>
  );
}
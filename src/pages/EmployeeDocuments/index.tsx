import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ArrowLeft, Loader2, Download } from "lucide-react";
import { downloadMergedDocument } from "../../services/documentService";
import { ErrorState } from "../../components/ui/ErrorState";
import { Button } from "../../components/ui/Button";
import { triggerDownload } from "../../hooks/useReports";

export default function EmployeeDocuments() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);
  const [pdfUrl, setPdfUrl] = useState<string | null>(null);
  const [pdfBlob, setPdfBlob] = useState<Blob | null>(null);

  useEffect(() => {
    if (!id) return;

    let isMounted = true;
    
    const loadDocument = async () => {
      try {
        // Uses the exact same existing API call from the Employee Profile -> Uploaded Documents -> ALL -> view icon
        const blob = await downloadMergedDocument(id, "ALL");
        if (!isMounted) return;
        
        setPdfBlob(blob);
        const url = window.URL.createObjectURL(blob);
        setPdfUrl(url);
      } catch (err: any) {
        if (!isMounted) return;
        setError(err?.response?.data?.error || err.message || "Failed to load document.");
      }
    };

    loadDocument();
    
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleDownload = () => {
    if (pdfBlob) {
      triggerDownload(pdfBlob, `Employee_${id}_Documents.pdf`);
    }
  };

  if (error) {
    return (
      <div className="pt-8">
        <ErrorState 
          title="Failed to Load Document" 
          message={error} 
          onRetry={() => window.location.reload()} 
        />
        <div className="mt-4 flex justify-center">
          <Button variant="outline" onClick={() => navigate(-1)}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-4 pb-2">
      <div className="flex justify-between items-center shrink-0">
        <div className="flex items-center gap-4">
          <Button variant="ghost" size="icon" onClick={() => navigate(-1)} className="text-gray-500 hover:text-gray-900 dark:text-slate-400 dark:hover:text-slate-100">
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className="text-2xl font-bold text-gray-950 dark:text-slate-100 transition-colors">All Documents</h1>
        </div>
        {pdfBlob && (
          <Button onClick={handleDownload} className="bg-blue-600 hover:bg-blue-700 text-white">
            <Download className="h-4 w-4 mr-2" /> Download PDF
          </Button>
        )}
      </div>

      <div className="flex-1 w-full bg-white dark:bg-slate-900 rounded-xl shadow-sm border border-gray-200 dark:border-slate-700 overflow-hidden min-h-[60vh]">
        {!pdfUrl ? (
          <div className="flex flex-col items-center justify-center h-full space-y-4 min-h-[60vh]">
            <Loader2 className="h-10 w-10 animate-spin text-blue-600 dark:text-blue-400" />
            <p className="text-gray-600 dark:text-slate-400 font-medium">Retrieving secure document...</p>
          </div>
        ) : (
          <iframe src={pdfUrl} className="w-full h-full min-h-[60vh] border-0" title="Employee Documents" />
        )}
      </div>
    </div>
  );
}
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { apiClient } from "../../api/axios";
import { Button } from "../../components/ui/Button";
import { triggerDownload } from "../../hooks/useReports";

export default function ReportDocumentViewer({ all = false }: { all?: boolean }) {
  const { docId } = useParams<{ docId: string }>();
  const [result, setResult] = useState<{ url: string; blob: Blob } | null>(null);
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let objectUrl: string | undefined;
    setResult(null);
    setError("");
    if (!docId) {
      setError("Invalid document link.");
      return;
    }

    apiClient.get<Blob>(`/reports/document/${encodeURIComponent(docId)}${all ? "/all" : ""}/download`, {
      responseType: "blob",
      params: { format: "pdf" },
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return;
      if (data.type !== "application/pdf") {
        setError("The server did not return a PDF.");
        return;
      }
      objectUrl = URL.createObjectURL(data);
      setResult({ url: objectUrl, blob: data });
    }).catch((err: unknown) => {
      if (controller.signal.aborted) return;
      const status = (err as { response?: { status?: number } })?.response?.status;
      setError(status === 404 ? "This document is no longer available." :
        status === 403 ? "You do not have permission to view this document." :
        "Unable to retrieve the document. Please try again.");
    });

    return () => {
      controller.abort();
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [docId, all, attempt]);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-xl font-bold">{all ? "All Employee Documents" : "Employee Document"}</h1>
        {result && <Button onClick={() => triggerDownload(result.blob, all ? "Employee_Documents.pdf" : "Employee_Document.pdf")}>Download PDF</Button>}
      </div>
      {error ? <div role="alert" className="space-y-3">
        <p>{error}</p>
        <Button onClick={() => setAttempt(n => n + 1)}>Retry</Button>
      </div> : result ? <iframe title="Employee document PDF" src={result.url} className="w-full min-h-[75vh] border-0" /> :
        <p role="status">Retrieving secure document...</p>}
    </div>
  );
}

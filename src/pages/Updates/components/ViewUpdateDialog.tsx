import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../../components/ui/Dialog";
import { Button } from "../../../components/ui/Button";
import { Badge } from "../../../components/ui/Badge";
import { Skeleton } from "../../../components/ui/Skeleton";
import { Download, AlertCircle } from "lucide-react";
import {
  useUpdateRequestDetail,
  useDownloadUpdateDocument,
} from "../../../hooks/useUpdateRequests";

const DetailRow = ({
  label,
  value,
}: {
  label: string;
  value: string | React.ReactNode;
}) => (
  <div className="flex flex-col space-y-1">
    <span className="text-sm font-medium text-gray-500 dark:text-slate-400">
      {label}
    </span>
    <span className="text-sm text-gray-900 dark:text-slate-100 font-medium whitespace-pre-wrap">
      {value || "-"}
    </span>
  </div>
);

export function ViewUpdateDialog({
  id,
  open,
  onOpenChange,
}: {
  id: string | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const { data: request, isLoading, isError } = useUpdateRequestDetail(id);
  const downloadMutation = useDownloadUpdateDocument();

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED":
        return <Badge variant="success">APPROVED</Badge>;
      case "PENDING":
        return <Badge variant="warning">PENDING</Badge>;
      case "REJECTED":
        return <Badge variant="destructive">REJECTED</Badge>;
      case "RETURNED_FOR_CORRECTION":
        return (
          <Badge className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50">
            RETURNED
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const renderChanges = () => {
    if (!request) return null;
    const { updateCategory, updateData } = request;

    if (updateCategory === "BANK_DETAILS") {
      return (
        <div className="grid grid-cols-2 gap-4">
          <DetailRow
            label="Account Holder Name"
            value={updateData.accountHolderName}
          />
          <DetailRow label="Bank Name" value={updateData.bankName} />
          <DetailRow label="Account Number" value={updateData.accountNumber} />
          <DetailRow label="IFSC Code" value={updateData.ifsc} />
          <DetailRow label="MICR Code" value={updateData.micr} />
        </div>
      );
    }
    if (updateCategory === "MOBILE_NUMBER") {
      return <DetailRow label="New Mobile Number" value={updateData.mobile} />;
    }
    if (updateCategory === "AADHAR_DETAILS") {
      return (
        <DetailRow label="New Aadhaar Number" value={updateData.aadhaar} />
      );
    }
    if (updateCategory === "OTHER_UPDATES") {
      return (
        <DetailRow label="Update Description" value={updateData.description} />
      );
    }
    return (
      <DetailRow label="Requested Data" value={JSON.stringify(updateData)} />
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>Update Request Details</DialogTitle>
      </DialogHeader>
      <DialogContent className="max-h-[75vh] overflow-y-auto space-y-6 pr-2">
        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-6 w-1/3" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : isError || !request ? (
          <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-4 rounded-md">
            <AlertCircle className="h-5 w-5" />
            <span>Failed to load request details.</span>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-800 pb-2">
                Employee Information
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <DetailRow
                  label="Name"
                  value={`${request.firstName} ${request.surname}`}
                />
                <DetailRow
                  label="Employee Code"
                  value={request.employeeCode || "Pending"}
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-800 pb-2">
                Request Details
              </h3>
              <div className="grid grid-cols-2 gap-4">
                <DetailRow
                  label="Update Type"
                  value={request.updateCategory.replace(/_/g, " ")}
                />
                <DetailRow
                  label="Status"
                  value={getStatusBadge(request.status)}
                />
                <DetailRow
                  label="Submitted Date"
                  value={new Date(request.createdAt).toLocaleString()}
                />
                <DetailRow
                  label="Last Updated"
                  value={new Date(request.updatedAt).toLocaleString()}
                />
              </div>
              {request.correctionRemark && (
                <div className="mt-2 bg-amber-50 dark:bg-amber-900/20 p-3 rounded border border-amber-200 dark:border-amber-800/50">
                  <span className="block text-xs font-bold text-amber-700 dark:text-amber-400 mb-1 uppercase">
                    Correction Remark
                  </span>
                  <span className="text-sm text-amber-900 dark:text-amber-200">
                    {request.correctionRemark}
                  </span>
                </div>
              )}
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-800 pb-2">
                Requested Changes
              </h3>
              <div className="bg-slate-50 dark:bg-slate-800/50 p-4 rounded-md border border-slate-100 dark:border-slate-700">
                {renderChanges()}
              </div>
            </div>

            {request.UpdateDocument && request.UpdateDocument.length > 0 && (
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-slate-100 border-b border-gray-100 dark:border-slate-800 pb-2">
                  Supporting Documents
                </h3>
                <div className="space-y-2">
                  {/* ADDED: Explicit 'any' type to doc */}
                  {request.UpdateDocument.map((doc: any) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 border border-gray-200 dark:border-slate-700 rounded-lg bg-gray-50/50 dark:bg-slate-800/50"
                    >
                      <div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-slate-100 uppercase">
                          {doc.type.replace(/_/g, " ")}{" "}
                          {doc.slotId
                            ? `(${doc.slotId.replace(/_/g, " ")})`
                            : ""}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-slate-400">
                          {doc.originalFilename}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800"
                        isLoading={
                          downloadMutation.isPending &&
                          downloadMutation.variables?.docId === doc.id
                        }
                        onClick={() =>
                          downloadMutation.mutate({
                            docId: doc.id,
                            filename: doc.originalFilename,
                          })
                        }
                      >
                        <Download className="h-4 w-4 mr-2" /> Download
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)}>
          Close
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
import { useState } from "react";
import { Link } from "react-router-dom";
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
import { Download, AlertCircle, Check, X, RotateCcw, ExternalLink } from "lucide-react";
import {
  useUpdateRequestDetail,
  useDownloadUpdateDocument,
  useMutateUpdateRequest,
} from "../../../hooks/useUpdateRequests";
import { formatDisplayDate, formatDisplayDateTime } from "../../../utils/dataFormatter";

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
  const { accept, reject, returnReq } = useMutateUpdateRequest();

  const [confirmAccept, setConfirmAccept] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showReject, setShowReject] = useState(false);
  const [correctionRemark, setCorrectionRemark] = useState("");
  const [showReturn, setShowReturn] = useState(false);

  const handleCloseAll = () => {
    setConfirmAccept(false);
    setShowReject(false);
    setShowReturn(false);
    setRejectReason("");
    setCorrectionRemark("");
    onOpenChange(false);
  };

  const executeAccept = () =>
    accept.mutate(request.id, { onSuccess: handleCloseAll });
  const executeReject = () =>
    reject.mutate(
      { id: request.id, reason: rejectReason },
      { onSuccess: handleCloseAll },
    );
  const executeReturn = () =>
    returnReq.mutate(
      { id: request.id, remark: correctionRemark },
      { onSuccess: handleCloseAll },
    );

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
        <div className="grid grid-cols-2 gap-4">
          <DetailRow label="New Aadhaar Number" value={updateData.aadhaar} />
          <DetailRow
            label="Name as per Aadhaar"
            value={updateData.nameAsPerAadhaar}
          />
          <DetailRow label="Date of Birth" value={formatDisplayDate(updateData.dob)} />
          <DetailRow label="Address" value={updateData.address} />
        </div>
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

  const getSlotLabel = (slotId: string | null, docType: string) => {
    if (!slotId) return docType.replace(/_/g, " ");
    const map: Record<string, string> = {
      aadhaar_front: "Aadhar Front Photo",
      aadhaar_back: "Aadhar Back Photo",
      other_1: "Other 1",
      other_2: "Other 2",
      other_3: "Other 3",
      other_4: "Other 4",
      other_5: "Other 5",
    };
    return map[slotId] || slotId.replace(/_/g, " ").toUpperCase();
  };

  return (
    <Dialog
      open={open}
      onOpenChange={(val) => {
        if (!val) handleCloseAll();
      }}
    >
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
              <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-2">
                <h3 className="font-semibold text-gray-900 dark:text-slate-100">
                  Target Application Information
                </h3>
                <Link
                  to={`/employees/${request.employeeId}`}
                  className="inline-flex items-center text-xs font-medium text-blue-600 dark:text-blue-400 hover:underline"
                  onClick={handleCloseAll}
                >
                  Open Employee Record <ExternalLink className="ml-1 h-3.5 w-3.5" />
                </Link>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
                <DetailRow
                  label="Name as per Aadhaar"
                  value={request.firstName || "-"}
                />
                <DetailRow label="Surname" value={request.surname || "-"} />
                <DetailRow
                  label="Employee Code"
                  value={request.employeeCode || "Pending"}
                />
                <DetailRow
                  label="Unit / Site"
                  value={request.Employee?.unit || "-"}
                />
                <DetailRow
                  label="Joining Date"
                  value={formatDisplayDate(request.Employee?.joiningDate)}
                />
                <DetailRow
                  label="Application ID"
                  value={<span className="font-mono text-xs">{request.employeeId}</span>}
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
                  value={formatDisplayDateTime(request.createdAt)}
                />
                <DetailRow
                  label="Last Updated"
                  value={formatDisplayDateTime(request.updatedAt)}
                />
              </div>

              {request.status === "REJECTED" && request.rejectReason && (
                <div className="mt-2 bg-red-50 dark:bg-red-900/20 p-3 rounded border border-red-300 dark:border-red-800/50">
                  <span className="block text-xs font-bold text-red-800 dark:text-red-400 mb-1 uppercase">
                    Rejection Reason
                  </span>
                  <span className="text-sm text-red-900 dark:text-red-300 font-medium">
                    {request.rejectReason}
                  </span>
                </div>
              )}
              {request.status === "RETURNED_FOR_CORRECTION" &&
                request.correctionRemark && (
                  <div className="mt-2 bg-amber-50 dark:bg-amber-900/20 p-3 rounded border border-amber-300 dark:border-amber-800/50">
                    <span className="block text-xs font-bold text-amber-800 dark:text-amber-400 mb-1 uppercase">
                      Correction Remark
                    </span>
                    <span className="text-sm text-amber-900 dark:text-amber-300 font-medium">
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
                  {request.UpdateDocument.map((doc: any) => (
                    <div
                      key={doc.id}
                      className="flex items-center justify-between p-3 border border-gray-200 dark:border-slate-700 rounded-lg bg-gray-50/50 dark:bg-slate-800/50"
                    >
                      <div>
                        <div className="text-sm font-semibold text-gray-900 dark:text-slate-100 uppercase">
                          {getSlotLabel(doc.slotId, doc.type)}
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

            {/* Inline Confirmation Contexts */}
            {confirmAccept && (
              <div className="p-4 mt-4 bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800/50 rounded-lg">
                <p className="text-sm text-emerald-900 dark:text-emerald-200 mb-3 font-medium">
                  Approve Update Request? This will apply the requested changes
                  to the official employee record permanently.
                </p>
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setConfirmAccept(false)}
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    isLoading={accept.isPending}
                    onClick={executeAccept}
                  >
                    Confirm Accept
                  </Button>
                </div>
              </div>
            )}

            {showReject && (
              <div className="p-4 mt-4 bg-red-50 dark:bg-red-900/20 border border-red-300 dark:border-red-800/50 rounded-lg">
                <p className="text-sm font-semibold text-red-800 dark:text-red-300 mb-2">
                  Reject Update Request
                </p>
                <textarea
                  className="w-full p-2 text-sm border border-red-300 dark:border-red-700 rounded mb-3 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-red-500/50"
                  placeholder="Enter reason for rejection..."
                  rows={3}
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                />
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowReject(false)}
                    className="dark:border-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="bg-red-600 hover:bg-red-700 text-white dark:bg-red-600 dark:hover:bg-red-700"
                    disabled={!rejectReason.trim()}
                    isLoading={reject.isPending}
                    onClick={executeReject}
                  >
                    Confirm Reject
                  </Button>
                </div>
              </div>
            )}

            {showReturn && (
              <div className="p-4 mt-4 bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-800/50 rounded-lg">
                <p className="text-sm font-semibold text-amber-800 dark:text-amber-300 mb-2">
                  Return for Correction
                </p>
                <textarea
                  className="w-full p-2 text-sm border border-amber-300 dark:border-amber-700 rounded mb-3 bg-white dark:bg-slate-900 text-gray-900 dark:text-slate-100 placeholder:text-gray-400 dark:placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500/50"
                  placeholder="Enter what the employee needs to correct..."
                  rows={3}
                  value={correctionRemark}
                  onChange={(e) => setCorrectionRemark(e.target.value)}
                />
                <div className="flex gap-2 justify-end">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowReturn(false)}
                    className="dark:border-slate-700 dark:text-slate-300"
                  >
                    Cancel
                  </Button>
                  <Button
                    size="sm"
                    className="bg-amber-600 hover:bg-amber-700 text-white dark:bg-amber-600 dark:hover:bg-amber-700"
                    disabled={!correctionRemark.trim()}
                    isLoading={returnReq.isPending}
                    onClick={executeReturn}
                  >
                    Confirm Return
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </DialogContent>

      {!isLoading &&
        !isError &&
        request?.status === "PENDING" &&
        !confirmAccept &&
        !showReject &&
        !showReturn && (
          <DialogFooter className="bg-slate-50 dark:bg-slate-900/50 -mx-6 -mb-4 px-6 py-4 border-t border-gray-100 dark:border-slate-800 flex items-center justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => setShowReturn(true)}
              className="font-medium text-amber-700 dark:text-amber-400 border-amber-300 dark:border-amber-900/50 hover:bg-amber-50 dark:hover:bg-amber-900/30"
            >
              <RotateCcw className="h-4 w-4 mr-2" /> Return
            </Button>
            <Button
              variant="outline"
              onClick={() => setShowReject(true)}
              className="font-medium text-red-700 dark:text-red-400 border-red-300 dark:border-red-900/50 hover:bg-red-50 dark:hover:bg-red-900/30"
            >
              <X className="h-4 w-4 mr-2" /> Reject
            </Button>
            <Button
              onClick={() => setConfirmAccept(true)}
              className="bg-emerald-600 hover:bg-emerald-700 dark:bg-emerald-600 text-white font-medium"
            >
              <Check className="h-4 w-4 mr-2" /> Accept
            </Button>
          </DialogFooter>
        )}
    </Dialog>
  );
}
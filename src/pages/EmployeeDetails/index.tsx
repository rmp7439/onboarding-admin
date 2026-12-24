import { useState, useMemo } from "react";
import { useParams } from "react-router-dom";
import { User, Download } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Badge } from "../../components/ui/Badge";
import { downloadEmployeeSelfie } from "../../services/documentService";
import { useToast } from "../../hooks/useToast";
import { InfoCard } from "./components/InfoCard";
import { DetailRow } from "./components/DetailRow";
import { DocumentCard } from "./components/DocumentCard";
import { PhotoCard } from "./components/PhotoCard";
import { ActionPanel } from "./components/ActionPanel";
import { EmployeeDetailsSkeleton } from "./components/EmployeeDetailsSkeleton";
import { ErrorState } from "../../components/ui/ErrorState";
import { useEmployee } from "../../hooks/useEmployee";
import { triggerDownload } from "../../hooks/useReports";
import { EditEmployeeDialog } from "./components/EditEmployeeDialog";
import { useAdminUpdateEmployee } from "../../hooks/useEmployeeMutations";
import { formatDisplayDate, formatLocalDisplayDate } from "../../utils/dataFormatter";
import { convertCircularBlobToSquarePassport } from "../../utils/imageProcessing";

const PREFERRED_DOC_ORDER = [
  "AADHAAR",
  "PAN",
  "BANK_PASSBOOK",
  "FORM",
  "DRIVING_LICENSE",
  "EDUCATION",
  "VOTER_ID",
  "DISCHARGE_BOOK",
  "OTHER",
];

export default function EmployeeDetails() {
  const { id } = useParams<{ id: string }>();
  const { data: employee, isLoading, isError, refetch } = useEmployee(id);
  const { toast } = useToast();

  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editError, setEditError] = useState<string | null>(null);

  const updateMutation = useAdminUpdateEmployee();

  const handleEditSubmit = (payload: any) => {
    setEditError(null);
    updateMutation.mutate(
      { id: employee!.id, payload },
      {
        onSuccess: () => {
          toast("Employee details updated successfully.", "success");
          setIsEditOpen(false);
        },
        onError: (err: any) => {
          setEditError(
            err?.response?.data?.error ||
              err.message ||
              "Failed to update employee.",
          );
        },
      },
    );
  };

  const groupedDocuments = useMemo(() => {
    if (!employee?.documents) return {};
    return employee.documents.reduce((acc: any, doc: any) => {
      if (!acc[doc.type]) acc[doc.type] = [];
      acc[doc.type].push(doc);
      return acc;
    }, {});
  }, [employee?.documents]);

  const sortedDocTypes = useMemo(() => {
    return Object.keys(groupedDocuments).sort((a, b) => {
      const indexA = PREFERRED_DOC_ORDER.indexOf(a);
      const indexB = PREFERRED_DOC_ORDER.indexOf(b);
      if (indexA !== -1 && indexB !== -1) return indexA - indexB;
      if (indexA !== -1) return -1;
      if (indexB !== -1) return 1;
      return a.localeCompare(b);
    });
  }, [groupedDocuments]);

  const handleDownloadSelfie = async () => {
    if (!employee?.id) return;
    try {
      const originalBlob = await downloadEmployeeSelfie(employee.id);
      const passportBlob =
        await convertCircularBlobToSquarePassport(originalBlob);

      triggerDownload(
        passportBlob,
        `selfie-${employee.personalInfo?.firstName || "employee"}.jpg`,
      );
    } catch (error) {
      toast("Failed to download selfie", "error");
    }
  };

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
          <Badge className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 hover:bg-amber-200 border border-amber-200 dark:border-amber-800/50">
            RETURNED
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  if (isLoading) return <EmployeeDetailsSkeleton />;
  if (isError || !employee)
    return (
      <div className="pt-8">
        <ErrorState
          title="Employee Not Found"
          message="The employee record you are looking for does not exist or failed to load."
          onRetry={refetch}
        />
      </div>
    );

  const {
    employmentInfo,
    personalInfo,
    identityInfo,
    addressInfo,
    bankInfo,
    emergencyContact,
    nomineeInfo,
  } = employee;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex flex-col lg:flex-row items-start gap-6">
        <div className="w-full lg:w-[70%] space-y-6">
          {employmentInfo?.status === "REJECTED" && (
            <InfoCard title="Application Rejected">
              <div className="p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800/50 rounded-md">
                <p className="text-sm font-medium text-red-800 dark:text-red-400">
                  {employmentInfo?.rejectReason ||
                    "No rejection reason provided."}
                </p>
              </div>
            </InfoCard>
          )}

          <InfoCard title="Overview">
            <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
              <div className="flex flex-col items-center gap-3">
                <div className="w-32 h-32 rounded-full bg-gray-100 dark:bg-slate-800 border-4 border-white dark:border-slate-900 shadow-md flex items-center justify-center overflow-hidden shrink-0">
                  {employee.selfieUrl ? (
                    <img
                      src={employee.selfieUrl}
                      alt="Employee"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <User className="h-12 w-12 text-gray-400 dark:text-slate-500" />
                  )}
                </div>
                {employee.selfieUrl && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={handleDownloadSelfie}
                    className="w-full text-xs"
                  >
                    <Download className="mr-2 h-3 w-3" /> Download
                  </Button>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 xl:gap-6 flex-1 w-full">
                {/* Row 1 */}
                <DetailRow
                  label="Employee Code"
                  value={employmentInfo?.code || "-"}
                />
                <DetailRow
                  label={
                    <span className="whitespace-normal md:whitespace-nowrap">
                      Name as per Aadhaar
                    </span>
                  }
                  value={personalInfo?.firstName || "-"}
                />
                <DetailRow
                  label="Surname"
                  value={personalInfo?.surname || "-"}
                />
                <DetailRow
                  label="Phone Number"
                  value={personalInfo?.phone || "-"}
                />

                {/* Row 2 */}
                <DetailRow label="Unit" value={employmentInfo?.unit || "-"} />
                <DetailRow
                  label="DOJ"
                  value={formatDisplayDate(employmentInfo?.joiningDate)}
                />
                <DetailRow
                  label="Application Date"
                  value={formatLocalDisplayDate(employmentInfo?.applicationDate)}
                />
                <DetailRow
                  label="Status"
                  value={getStatusBadge(employmentInfo?.status || "UNKNOWN")}
                />

                {/* Row 3 */}
                <div className="sm:col-span-2 lg:col-span-4 pt-2 border-t border-gray-100 dark:border-slate-800">
                  <DetailRow
                    label="Application ID"
                    value={<span className="font-mono text-xs">{employee.id}</span>}
                  />
                </div>
              </div>
            </div>
          </InfoCard>

          <InfoCard title="Personal Information">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <DetailRow
                label="Father's Name"
                value={personalInfo?.fatherName || "-"}
              />
              <DetailRow
                label="Mother's Name"
                value={personalInfo?.motherName || "-"}
              />
              {personalInfo?.gender === "Female" && (
                <DetailRow
                  label="Husband's Name"
                  value={personalInfo?.husbandName || "-"}
                />
              )}
              <DetailRow
                label="Date of Birth"
                value={formatDisplayDate(personalInfo?.dob)}
              />
              <DetailRow label="Gender" value={personalInfo?.gender || "-"} />
              <DetailRow
                label="Blood Group"
                value={personalInfo?.bloodGroup || "-"}
              />
              <DetailRow
                label="Marital Status"
                value={personalInfo?.maritalStatus || "-"}
              />
            </div>
          </InfoCard>

          <InfoCard title="Government IDs">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-6">
              <DetailRow label="Aadhaar" value={identityInfo?.aadhaar || "-"} />
              <DetailRow label="PAN" value={identityInfo?.pan || "-"} />
              <DetailRow label="UAN" value={identityInfo?.uan || "-"} />
              <DetailRow label="ESIC" value={identityInfo?.esic || "-"} />
              <DetailRow
                label="Driving Licence"
                value={identityInfo?.drivingLicence || "-"}
              />
            </div>
          </InfoCard>

          <InfoCard title="Address">
            <div className="mb-8">
              <h4 className="text-md font-semibold text-gray-700 dark:text-slate-300 mb-4 border-b border-gray-100 dark:border-slate-800 pb-2">
                Permanent Address
              </h4>
              <div className="grid grid-cols-1 mb-4">
                <DetailRow
                  label="Address"
                  value={addressInfo?.permanent || "-"}
                />
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                <DetailRow
                  label="Police Station"
                  value={addressInfo?.permanentPoliceStation || "-"}
                />
                <DetailRow label="City" value={addressInfo?.city || "-"} />
                <DetailRow label="State" value={addressInfo?.state || "-"} />
                <DetailRow
                  label="PIN Code"
                  value={addressInfo?.pinCode || "-"}
                />
              </div>
            </div>
            <div>
              <h4 className="text-md font-semibold text-gray-700 dark:text-slate-300 mb-4 border-b border-gray-100 dark:border-slate-800 pb-2">
                Current Address
              </h4>
              <div className="grid grid-cols-1 mb-4">
                <DetailRow
                  label="Address"
                  value={addressInfo?.current || "-"}
                />
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-6">
                <DetailRow
                  label="City"
                  value={addressInfo?.currentCity || "-"}
                />
                <DetailRow
                  label="State"
                  value={addressInfo?.currentState || "-"}
                />
                <DetailRow
                  label="PIN Code"
                  value={addressInfo?.currentPinCode || "-"}
                />
              </div>
            </div>
          </InfoCard>

          <InfoCard title="Bank Details">
            <div className="grid grid-cols-1 md:grid-cols-[1.25fr_1fr_1fr_1fr_1fr] gap-4 xl:gap-6">
              <DetailRow
                label={
                  <span className="whitespace-normal md:whitespace-nowrap">
                    Account Holder Name
                  </span>
                }
                value={bankInfo?.accountHolderName || "-"}
              />
              <DetailRow label="Bank Name" value={bankInfo?.bankName || "-"} />
              <DetailRow
                label={
                  <span className="whitespace-normal xl:whitespace-nowrap">
                    Account Number
                  </span>
                }
                value={bankInfo?.accountNumber || "-"}
              />
              <DetailRow label="IFSC Code" value={bankInfo?.ifsc || "-"} />
              <DetailRow label="MICR Code" value={bankInfo?.micr || "-"} />
            </div>
          </InfoCard>

          <InfoCard title="Emergency Contact">
            <div className="grid grid-cols-3 gap-6">
              <DetailRow
                label="Contact Name"
                value={emergencyContact?.name || "-"}
              />
              <DetailRow
                label="Relationship"
                value={emergencyContact?.relationship || "-"}
              />
              <DetailRow
                label="Phone Number"
                value={emergencyContact?.phone || "-"}
              />
            </div>
          </InfoCard>

          <InfoCard title="Nominee Details">
            <div className="grid grid-cols-3 gap-6">
              <DetailRow
                label="Nominee Name"
                value={nomineeInfo?.name || "-"}
              />
              <DetailRow
                label="Relationship"
                value={nomineeInfo?.relationship || "-"}
              />
              <DetailRow
                label="Phone Number"
                value={nomineeInfo?.phone || "-"}
              />
            </div>
          </InfoCard>

          <InfoCard title="Uploaded Documents">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              {employee.documents && employee.documents.length > 0 && (
                <DocumentCard
                  type="ALL"
                  name="ALL"
                  documents={employee.documents}
                  employeeCode={employmentInfo?.code || "EMP"}
                  employeeId={employee.id}
                  employeeName={`${personalInfo?.firstName || ""} ${personalInfo?.surname || ""}`}
                />
              )}
              {employee.selfieUrl && (
                <PhotoCard
                  employeeId={employee.id}
                  employeeName={`${personalInfo?.firstName || ""} ${personalInfo?.surname || ""}`}
                />
              )}
              {sortedDocTypes.length > 0 &&
                sortedDocTypes.map((type: string) => (
                  <DocumentCard
                    key={type}
                    type={type}
                    name={type.replace(/_/g, " ")}
                    documents={groupedDocuments[type]}
                    employeeCode={employmentInfo?.code || "EMP"}
                    employeeId={employee.id}
                    employeeName={`${personalInfo?.firstName || ""} ${personalInfo?.surname || ""}`}
                  />
                ))}
              {sortedDocTypes.length === 0 && !employee.selfieUrl && (
                <p className="text-sm text-gray-500 dark:text-slate-400 py-4 col-span-1 lg:col-span-2">
                  No documents or photo have been uploaded for this employee.
                </p>
              )}
            </div>
          </InfoCard>
        </div>

        <div className="w-full lg:w-[30%] space-y-6 sticky top-6">
          <ActionPanel
            employeeId={employee.id}
            status={employmentInfo?.status || "UNKNOWN"}
            onEditClick={() => setIsEditOpen(true)}
          />
        </div>
      </div>

      <EditEmployeeDialog
        open={isEditOpen}
        onOpenChange={setIsEditOpen}
        employee={employee}
        onSave={handleEditSubmit}
        isLoading={updateMutation.isPending}
        error={editError}
      />
    </div>
  );
}
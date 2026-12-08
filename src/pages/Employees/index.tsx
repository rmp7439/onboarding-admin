import { useState, useEffect } from "react";
import { Eye, Check, X, RotateCcw, Tag } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { Card } from "../../components/ui/Card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../components/ui/Table";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ErrorState } from "../../components/ui/ErrorState";
import { EmployeeFilters } from "./components/EmployeeFilters";
import { Pagination } from "../../components/ui/Pagination";
import { LoadingSkeleton } from "./components/LoadingSkeleton";
import {
  RejectDialog,
  ReturnForCorrectionDialog,
  EmployeeCodeDialog,
} from "../EmployeeDetails/components/Dialogs";
import { useEmployees } from "../../hooks/useEmployees";
import {
  useUpdateEmployeeStatus,
  useReturnEmployeeForCorrection,
  useAssignEmployeeCode,
} from "../../hooks/useEmployeeMutations";
import { useToast } from "../../hooks/useToast";
import { type EmployeeStatus } from "../../types/employee";
import { formatDisplayDate } from "../../utils/dataFormatter";

const ITEMS_PER_PAGE = 10;

export default function Employees() {
  const navigate = useNavigate();
  const updateStatusMutation = useUpdateEmployeeStatus();
  const returnMutation = useReturnEmployeeForCorrection();
  const assignCodeMutation = useAssignEmployeeCode();
  const { toast } = useToast();

  const [searchParams, setSearchParams] = useSearchParams();

  const searchQuery = searchParams.get("search") || "";
  const joiningDate = searchParams.get("date") || "";
  const statusFilter = searchParams.get("status") || "ALL";
  const unitFilter = searchParams.get("unit") || "ALL";
  const currentPage = parseInt(searchParams.get("page") || "1", 10);

  const [debouncedSearch, setDebouncedSearch] = useState(searchQuery);
  const [rejectingId, setRejectingId] = useState<string | null>(null);
  const [returningId, setReturningId] = useState<string | null>(null);
  const [assigningEmployee, setAssigningEmployee] = useState<{ id: string; name: string; code: string } | null>(null);

  const updateParams = (key: string, value: string) => {
    setSearchParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value && value !== "ALL") {
          next.set(key, value);
        } else {
          next.delete(key);
        }
        if (key !== "page") {
          next.delete("page");
        }
        return next;
      },
      { replace: true },
    );
  };

  const setSearchQuery = (val: string) => updateParams("search", val);
  const setJoiningDate = (val: string) => updateParams("date", val);
  const setStatusFilter = (val: string) => updateParams("status", val);
  const setUnitFilter = (val: string) => updateParams("unit", val);
  const setCurrentPage = (val: number) => updateParams("page", val.toString());

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  const {
    data: employees,
    isLoading,
    isError,
    refetch,
  } = useEmployees(debouncedSearch);

  const getStatusBadge = (status: EmployeeStatus) => {
    switch (status) {
      case "APPROVED":
        return <Badge variant="success">APPROVED</Badge>;
      case "PENDING":
        return <Badge variant="warning">PENDING</Badge>;
      case "REJECTED":
        return <Badge variant="destructive">REJECTED</Badge>;
      case "RETURNED_FOR_CORRECTION":
        return (
          <Badge className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 hover:bg-amber-200 dark:hover:bg-amber-900/60 border border-amber-200 dark:border-amber-800/50">
            RETURNED
          </Badge>
        );
      default:
        return <Badge>{status}</Badge>;
    }
  };

  const handleStatusUpdate = (id: string, status: EmployeeStatus) => {
    updateStatusMutation.mutate(
      { id, status },
      {
        onSuccess: () => {
          toast(
            `Employee ${status === "APPROVED" ? "Approved" : "Rejected"} successfully.`,
            "success",
          );
        },
        onError: (err: any) => {
          toast(err.message || "Failed to update status", "error");
        },
      },
    );
  };

  const handleRejectSubmit = (reason: string) => {
    if (!rejectingId) return;
    updateStatusMutation.mutate(
      { id: rejectingId, status: "REJECTED", rejectReason: reason },
      {
        onSuccess: () => {
          toast("Employee Rejected successfully.", "success");
          setRejectingId(null);
        },
        onError: (err: any) => {
          toast(err.message || "Failed to update status", "error");
        },
      },
    );
  };

  const handleReturnSubmit = (remark: string) => {
    if (!returningId) return;
    returnMutation.mutate(
      { id: returningId, remark },
      {
        onSuccess: () => {
          toast("Employee returned for correction successfully.", "success");
          setReturningId(null);
        },
        onError: (err: any) => {
          toast(err.message || "Failed to return application", "error");
        },
      },
    );
  };

  const handleAssignCode = (code: string) => {
    if (!assigningEmployee || assignCodeMutation.isPending) return;
    assignCodeMutation.mutate({ id: assigningEmployee.id, employeeCode: code }, {
      onSuccess: () => {
        toast("Employee Code Assigned successfully.", "success");
        setAssigningEmployee(null);
      },
    });
  };

  const filteredEmployees =
    employees?.filter((emp) => {
      const matchesDate = !joiningDate || emp.joiningDate === joiningDate;
      const matchesStatus =
        statusFilter === "ALL" || emp.status === statusFilter;
      const matchesUnit = unitFilter === "ALL" || emp.unit === unitFilter;
      return matchesDate && matchesStatus && matchesUnit;
    }) || [];

  const totalPages = Math.ceil(filteredEmployees.length / ITEMS_PER_PAGE) || 1;

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(1);
    }
  }, [totalPages, currentPage]);

  const paginatedEmployees = filteredEmployees.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const handleRefresh = () => {
    setSearchParams({}, { replace: true });
    setDebouncedSearch("");
    refetch();
  };

  return (
    <div className="flex flex-col space-y-4 pb-8">
      <EmployeeFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        joiningDate={joiningDate}
        setJoiningDate={setJoiningDate}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
        unitFilter={unitFilter}
        setUnitFilter={setUnitFilter}
        onRefresh={handleRefresh}
      />

      <Card className="flex flex-col shadow-sm bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700">
        <div className="overflow-x-auto">
          {isLoading ? (
            <LoadingSkeleton />
          ) : isError ? (
            <ErrorState onRetry={refetch} />
          ) : filteredEmployees.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="text-gray-400 dark:text-slate-500 mb-2 font-medium">
                No employees found.
              </div>
              <p className="text-sm text-gray-500 dark:text-slate-400">
                Try adjusting your filters or search query.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/80 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700 shadow-sm">
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">
                    Employee Code
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center">
                    Name
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center">
                    Unit
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center">
                    From
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">
                    DOJ
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">
                    Phone Number
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">
                    Status
                  </TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">
                    Actions
                  </TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {paginatedEmployees.map((employee) => (
                  <TableRow
                    key={employee.id}
                    className="hover:bg-gray-50/60 dark:hover:bg-slate-800/60 transition-colors border-gray-200 dark:border-slate-700"
                  >
                    <TableCell className="py-3 align-middle text-center whitespace-nowrap">
                      {employee.code || "-"}
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center font-semibold text-gray-900 dark:text-slate-100">
                      {employee.name || "-"}
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center text-gray-500 dark:text-slate-400">
                      {employee.unit || "-"}
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center text-gray-500 dark:text-slate-400">
                      {employee.submittedByName?.trim() || "—"}
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center text-gray-500 dark:text-slate-400 whitespace-nowrap">
                      {formatDisplayDate(employee.joiningDate)}
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center text-gray-500 dark:text-slate-400 whitespace-nowrap">
                      {employee.phone || "-"}
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center whitespace-nowrap">
                      <div className="flex justify-center">
                        {employee.status
                          ? getStatusBadge(employee.status)
                          : "-"}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center whitespace-nowrap">
                      <div className="flex justify-center items-center gap-1.5">
                        <Button
                          variant="ghost"
                          className="h-8 px-2.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors"
                          onClick={() => navigate(`/employees/${employee.id}`)}
                        >
                          <Eye className="mr-1.5 h-4 w-4" /> View
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={
                            employee.status === "APPROVED" ||
                            updateStatusMutation.isPending
                          }
                          className="h-8 px-2.5 text-emerald-600 dark:text-emerald-400 hover:text-emerald-700 dark:hover:text-emerald-300 hover:bg-emerald-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                          onClick={() =>
                            handleStatusUpdate(employee.id, "APPROVED")
                          }
                        >
                          <Check className="mr-1.5 h-4 w-4" /> Approve
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={
                            employee.status === "REJECTED" ||
                            updateStatusMutation.isPending
                          }
                          className="h-8 px-2.5 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                          onClick={() => setRejectingId(employee.id)}
                        >
                          <X className="mr-1.5 h-4 w-4" /> Reject
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={
                            employee.status === "APPROVED" ||
                            employee.status === "RETURNED_FOR_CORRECTION" ||
                            returnMutation.isPending
                          }
                          className="h-8 px-2.5 text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:hover:bg-transparent"
                          onClick={() => setReturningId(employee.id)}
                        >
                          <RotateCcw className="mr-1.5 h-4 w-4" /> Return
                        </Button>
                        <Button
                          variant="ghost"
                          disabled={assignCodeMutation.isPending}
                          className="h-8 px-2.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40"
                          onClick={() => {
                            assignCodeMutation.reset();
                            setAssigningEmployee({ id: employee.id, name: employee.name, code: employee.code === "Pending Assignment" ? "" : employee.code });
                          }}
                        >
                          <Tag className="mr-1.5 h-4 w-4" /> {employee.code && employee.code !== "Pending Assignment" ? "Edit Code" : "Assign Code"}
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        {!isLoading &&
          !isError &&
          filteredEmployees.length > ITEMS_PER_PAGE && (
            <Pagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
      </Card>

      {assigningEmployee && (
        <EmployeeCodeDialog
          key={assigningEmployee.id}
          open
          employeeName={assigningEmployee.name}
          initialCode={assigningEmployee.code}
          onOpenChange={(open) => {
            if (!open && !assignCodeMutation.isPending) {
              setAssigningEmployee(null);
              assignCodeMutation.reset();
            }
          }}
          onSave={handleAssignCode}
          isLoading={assignCodeMutation.isPending}
          error={assignCodeMutation.isError ? (assignCodeMutation.error as any)?.response?.data?.error || assignCodeMutation.error.message || "Failed to assign employee code." : null}
        />
      )}
      <RejectDialog
        open={!!rejectingId}
        onOpenChange={(open) => !open && setRejectingId(null)}
        onConfirm={handleRejectSubmit}
        isLoading={updateStatusMutation.isPending}
      />
      <ReturnForCorrectionDialog
        open={!!returningId}
        onOpenChange={(open) => !open && setReturningId(null)}
        onConfirm={handleReturnSubmit}
        isLoading={returnMutation.isPending}
        error={
          returnMutation.isError
            ? (returnMutation.error as any)?.response?.data?.error ||
              returnMutation.error.message ||
              "Failed to return application."
            : null
        }
      />
    </div>
  );
}
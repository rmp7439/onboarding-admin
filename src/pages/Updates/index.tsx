import { useState, useEffect } from "react";
import { Eye } from "lucide-react";
import { Card } from "../../components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/Table";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { ErrorState } from "../../components/ui/ErrorState";
import { Skeleton } from "../../components/ui/Skeleton";
import { Pagination } from "../../components/ui/Pagination";
import { UpdateFilters } from "./components/UpdateFilters";
import { ViewUpdateDialog } from "./components/ViewUpdateDialog";
import { useUpdateRequests } from "../../hooks/useUpdateRequests";
import { formatDisplayDate, formatLocalDisplayDate } from "../../utils/dataFormatter";

export default function Updates() {
  const [filters, setFilters] = useState({ page: 1, limit: 10, search: "", status: "ALL", category: "ALL" });
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [viewId, setViewId] = useState<string | null>(null);

  useEffect(() => {
    const handler = setTimeout(() => { setDebouncedSearch(filters.search); }, 400);
    return () => clearTimeout(handler);
  }, [filters.search]);

  const { data, isLoading, isError, refetch } = useUpdateRequests({ ...filters, search: debouncedSearch });

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "APPROVED": return <Badge variant="success">APPROVED</Badge>;
      case "PENDING": return <Badge variant="warning">PENDING</Badge>;
      case "REJECTED": return <Badge variant="destructive">REJECTED</Badge>;
      case "RETURNED_FOR_CORRECTION": return <Badge className="bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-400 border border-amber-200 dark:border-amber-800/50">RETURNED</Badge>;
      default: return <Badge>{status}</Badge>;
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4 pb-2">
      <div className="flex justify-between items-center shrink-0">
        <h1 className="text-2xl font-bold text-gray-950 dark:text-slate-100 transition-colors">Update Requests</h1>
      </div>

      <UpdateFilters filters={filters} setFilters={setFilters} onRefresh={refetch} />

      <Card className="flex flex-col flex-1 min-h-0 shadow-sm border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-900">
        <div className="flex-1 overflow-auto">
          {isLoading ? (
            <div className="p-6 space-y-4">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>
          ) : isError ? (
            <ErrorState title="Failed to load updates" onRetry={refetch} />
          ) : data?.requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-24 text-center">
              <div className="text-gray-400 dark:text-slate-500 mb-2 font-medium">No update requests found.</div>
              <p className="text-sm text-gray-500 dark:text-slate-400">Try adjusting your filters.</p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-gray-50/80 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700 shadow-sm">
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center">Employee</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center">Code / App ID</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center">Unit / DOJ</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center">Update Type</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Submitted On</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Status</TableHead>
                  <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {data?.requests.map((req: any) => (
                  <TableRow key={req.id} className="hover:bg-gray-50/60 dark:hover:bg-slate-800/60 transition-colors border-gray-200 dark:border-slate-700">
                    <TableCell className="py-3 align-middle text-center font-semibold text-gray-900 dark:text-slate-100">{req.firstName} {req.surname}</TableCell>
                    <TableCell className="py-3 align-middle text-center whitespace-nowrap">
                      <div className="text-gray-700 dark:text-slate-300 font-medium">{req.employeeCode || "-"}</div>
                      <div className="text-[11px] font-mono text-gray-400 dark:text-slate-500" title={req.employeeId}>
                        ID: {req.employeeId.slice(-8)}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center whitespace-nowrap">
                      <div className="text-gray-700 dark:text-slate-300">{req.Employee?.unit || "-"}</div>
                      <div className="text-xs text-gray-400 dark:text-slate-500">
                        DOJ: {formatDisplayDate(req.Employee?.joiningDate)}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center font-medium text-gray-700 dark:text-slate-300 whitespace-nowrap">{req.updateCategory.replace(/_/g, ' ')}</TableCell>
                    <TableCell className="py-3 align-middle text-center text-gray-500 dark:text-slate-400 whitespace-nowrap">{formatLocalDisplayDate(req.createdAt)}</TableCell>
                    <TableCell className="py-3 align-middle text-center whitespace-nowrap">
                      <div className="flex justify-center">{getStatusBadge(req.status)}</div>
                    </TableCell>
                    <TableCell className="py-3 align-middle text-center whitespace-nowrap">
                      <div className="flex justify-center items-center">
                        <Button variant="ghost" className="h-8 px-2.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors" onClick={() => setViewId(req.id)}>
                          <Eye className="mr-1.5 h-4 w-4" /> View
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </div>
        {!isLoading && !isError && (data?.pages || 1) > 1 && (
          <Pagination currentPage={data.currentPage} totalPages={data.pages} onPageChange={(page) => setFilters({ ...filters, page })} />
        )}
      </Card>

      <ViewUpdateDialog id={viewId} open={!!viewId} onOpenChange={(open) => !open && setViewId(null)} />
    </div>
  );
}
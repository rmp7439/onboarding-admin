import { Search, RefreshCw } from "lucide-react";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import { Select } from "../../../components/ui/Select";
import { Label } from "../../../components/ui/Label";

export function UpdateFilters({ filters, setFilters, onRefresh }: any) {
  return (
    <div className="bg-white dark:bg-slate-900 p-4 border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm flex items-end justify-between gap-4 transition-colors shrink-0">
      <div className="flex flex-1 items-end gap-4 flex-wrap">
        <div className="space-y-2 min-w-[200px] flex-1 max-w-sm">
          <Label>Search</Label>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500 dark:text-slate-400" />
            <Input
              placeholder="Search Code or Name..."
              className="pl-9"
              value={filters.search}
              onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            />
          </div>
        </div>
        <div className="space-y-2 w-48">
          <Label>Status</Label>
          <Select value={filters.status} onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}>
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approved</option>
            <option value="REJECTED">Rejected</option>
            <option value="RETURNED_FOR_CORRECTION">Returned</option>
          </Select>
        </div>
        <div className="space-y-2 w-48">
          <Label>Update Type</Label>
          <Select value={filters.category} onChange={(e) => setFilters({ ...filters, category: e.target.value, page: 1 })}>
            <option value="ALL">All Categories</option>
            <option value="BANK_DETAILS">Bank Details</option>
            <option value="MOBILE_NUMBER">Mobile Number</option>
            <option value="AADHAR_DETAILS">Aadhaar Details</option>
            <option value="OTHER_UPDATES">Other Updates</option>
          </Select>
        </div>
      </div>
      <Button variant="outline" onClick={onRefresh} className="shrink-0 text-gray-700 dark:text-slate-300">
        <RefreshCw className="mr-2 h-4 w-4 text-gray-500" />
        Refresh
      </Button>
    </div>
  );
}
import { formatDisplayDate, parseDisplayDate } from "../../../utils/dataFormatter";
import { useState } from "react";
import { DateInput } from "../../../components/ui/DateInput";
import { RefreshCw, Search } from "lucide-react";
import { Input } from "../../../components/ui/Input";
import { Button } from "../../../components/ui/Button";
import { Label } from "../../../components/ui/Label";
import { Select } from "../../../components/ui/Select";
import { useUnits } from "../../../hooks/useUnits";

interface EmployeeFiltersProps {
  searchQuery: string;
  setSearchQuery: (val: string) => void;
  joiningDate: string;
  setJoiningDate: (val: string) => void;
  statusFilter: string;
  setStatusFilter: (val: string) => void;
  unitFilter: string;
  setUnitFilter: (val: string) => void;
  onRefresh: () => void;
}

function JoiningDateFilter({ iso, onApply }: { iso: string; onApply: (value: string) => void }) {
  const [display, setDisplay] = useState(iso ? formatDisplayDate(iso) : "");
  const [error, setError] = useState(false);
  const [previousIso, setPreviousIso] = useState(iso);
  // Sync URL/filter changes without remounting the native calendar input.
  if (previousIso !== iso) {
    setPreviousIso(iso);
    setDisplay(iso ? formatDisplayDate(iso) : "");
    setError(false);
  }

  function apply(value: string) {
    const parsed = parseDisplayDate(value);
    if (value && !parsed) { setError(true); return; }
    setError(false);
    if ((parsed || "") !== iso) onApply(parsed || "");
  }

  return (
    <>
      <DateInput
        id="date"
        value={display}
        onChange={value => { setDisplay(value); setError(false); }}
        onBlur={() => apply(display)}
        onCalendarChange={value => { setDisplay(value); apply(value); }}
        commitOnEnter
        invalid={error}
        describedBy={error ? "joining-date-error" : undefined}
      />
      {error && <p id="joining-date-error" role="alert" className="text-xs text-red-600">Invalid date; previous filter still applied.</p>}
    </>
  );
}

export function EmployeeFilters({
  searchQuery,
  setSearchQuery,
  joiningDate,
  setJoiningDate,
  statusFilter,
  setStatusFilter,
  unitFilter,
  setUnitFilter,
  onRefresh,
}: EmployeeFiltersProps) {
  const { data: units, isLoading: isUnitsLoading } = useUnits();

  return (
    <div className="bg-white dark:bg-slate-900 p-4 border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm flex items-end justify-between gap-4 transition-colors shrink-0">
      <div className="flex flex-1 items-end gap-4 flex-wrap">
        
        <div className="space-y-2 min-w-[150px] flex-1 max-w-[250px]">
          <Label htmlFor="search">Search</Label>
          <div className="relative">
            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500 dark:text-slate-400" />
            <Input
              id="search"
              placeholder="Code, name, or mobile..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2 w-40">
          <Label htmlFor="date">Date of Joining</Label>
          <JoiningDateFilter iso={joiningDate} onApply={setJoiningDate} />
        </div>

        <div className="space-y-2 w-40">
          <Label htmlFor="status">Filter</Label>
          <Select
            id="status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
          >
            <option value="ALL">All Status</option>
            <option value="PENDING">Pending</option>
            <option value="APPROVED">Approve</option>
            <option value="REJECTED">Reject</option>
            <option value="RETURNED_FOR_CORRECTION">Return</option>
          </Select>
        </div>

        <div className="space-y-2 w-48">
          <Label htmlFor="unit">Unit</Label>
          <Select
            id="unit"
            value={unitFilter}
            onChange={(e) => setUnitFilter(e.target.value)}
            disabled={isUnitsLoading || !units}
          >
            <option value="ALL">All Units</option>
            {isUnitsLoading ? (
              <option value="LOADING" disabled>Loading units...</option>
            ) : (
              units?.map((unit) => (
                <option key={unit.id} value={unit.name}>
                  {unit.name}
                </option>
              ))
            )}
          </Select>
        </div>

      </div>

      <div className="flex items-center gap-3 shrink-0">
        <Button 
          variant="outline" 
          onClick={onRefresh} 
          className="text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100"
        >
          <RefreshCw className="mr-2 h-4 w-4 text-gray-500 dark:text-slate-400" />
          Refresh
        </Button>
      </div>
    </div>
  );
}
import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "../../../components/ui/Dialog";
import { Button } from "../../../components/ui/Button";
import { Input } from "../../../components/ui/Input";
import { Label } from "../../../components/ui/Label";
import { AlertCircle } from "lucide-react";

export function ConfirmationDialog({ 
  open, onOpenChange, title, actionText, isDestructive, onConfirm, isLoading, error 
}: { 
  open: boolean; onOpenChange: (open: boolean) => void; title: string; actionText: string; isDestructive?: boolean; onConfirm: () => void; isLoading?: boolean; error?: string | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>{title}</DialogTitle>
      </DialogHeader>
      <DialogContent className="space-y-4">
        <p className="text-sm text-gray-500 dark:text-slate-400">This action cannot be easily undone. Are you sure you want to proceed?</p>
        {error && (
          <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 p-3 rounded-md">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </DialogContent>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
        <Button 
          isLoading={isLoading}
          onClick={onConfirm}
          className={isDestructive ? "bg-red-600 text-white hover:bg-red-700" : ""}
        >
          {actionText}
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

export function EmployeeCodeDialog({ 
  open, onOpenChange, onSave, isLoading, error, employeeName, initialCode = ""
}: { 
  open: boolean; onOpenChange: (open: boolean) => void; onSave: (code: string) => void; isLoading?: boolean; error?: string | null; employeeName?: string; initialCode?: string;
}) {
  const [code, setCode] = useState(initialCode);
  const [validationError, setValidationError] = useState("");

  const handleSave = () => {
    if (isLoading) return;
    const trimmed = code.trim().toUpperCase();
    if (!trimmed) { setValidationError("Employee Code is required."); return; }
    if (!/^[A-Z0-9-]+$/.test(trimmed)) {
      setValidationError("Only letters, numbers, and hyphens are allowed.");
      return;
    }
    if (trimmed.length > 30) { setValidationError("Code cannot exceed 30 characters."); return; }
    setValidationError("");
    onSave(trimmed);
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val && isLoading) return;
      if (!val) { setCode(initialCode); setValidationError(""); }
      onOpenChange(val);
    }}>
      <DialogHeader>
        <DialogTitle>Assign Employee Code</DialogTitle>
        {employeeName && <p className="text-sm text-gray-500 dark:text-slate-400">{employeeName}</p>}
      </DialogHeader>
      <DialogContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="empCode">Employee Code</Label>
          <Input 
            id="empCode" 
            placeholder="e.g., 1100 or EMP-1050" 
            value={code}
            onChange={(e) => {
              setCode(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, ""));
              setValidationError("");
            }}
            disabled={isLoading}
          />
          <p className="text-xs text-gray-500 dark:text-slate-400">
            Employee codes may be reused across sites or multiple applications.
          </p>
          {validationError && <p className="text-sm text-red-600 dark:text-red-400">{validationError}</p>}
        </div>
        {error && (
          <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 p-3 rounded-md">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </DialogContent>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
        <Button isLoading={isLoading} onClick={handleSave}>Save Code</Button>
      </DialogFooter>
    </Dialog>
  );
}

export function RejectDialog({ 
  open, onOpenChange, onConfirm, isLoading, error 
}: { 
  open: boolean; onOpenChange: (open: boolean) => void; onConfirm: (reason: string) => void; isLoading?: boolean; error?: string | null;
}) {
  const [reason, setReason] = useState("");

  const handleConfirm = () => {
    if (!reason.trim()) return;
    onConfirm(reason.trim());
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val) setReason("");
      onOpenChange(val);
    }}>
      <DialogHeader>
        <DialogTitle>Reject Employee</DialogTitle>
      </DialogHeader>
      <DialogContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="reason">Reason for rejection</Label>
          <textarea
            id="reason"
            className="flex min-h-[100px] w-full rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50 text-gray-900 dark:text-slate-100"
            placeholder="Reason for rejection"
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            disabled={isLoading}
            maxLength={250}
          />
        </div>
        {error && (
          <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 p-3 rounded-md">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </DialogContent>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
        <Button 
          isLoading={isLoading} 
          onClick={handleConfirm}
          disabled={!reason.trim()}
          className="bg-red-600 text-white hover:bg-red-700"
        >
          Reject
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

export function ReturnForCorrectionDialog({ 
  open, onOpenChange, onConfirm, isLoading, error 
}: { 
  open: boolean; onOpenChange: (open: boolean) => void; onConfirm: (remark: string) => void; isLoading?: boolean; error?: string | null;
}) {
  const [remark, setRemark] = useState("");

  const handleConfirm = () => {
    if (!remark.trim()) return;
    onConfirm(remark.trim());
  };

  return (
    <Dialog open={open} onOpenChange={(val) => {
      if (!val) setRemark("");
      onOpenChange(val);
    }}>
      <DialogHeader>
        <DialogTitle>Return for Correction</DialogTitle>
      </DialogHeader>
      <DialogContent className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="remark">Correction Remark</Label>
          <textarea
            id="remark"
            className="flex min-h-[100px] w-full rounded-md border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-950 px-3 py-2 text-sm shadow-sm placeholder:text-gray-500 dark:placeholder:text-slate-500 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-blue-600 disabled:cursor-not-allowed disabled:opacity-50 text-gray-900 dark:text-slate-100"
            placeholder="Describe what needs to be corrected..."
            value={remark}
            onChange={(e) => setRemark(e.target.value)}
            disabled={isLoading}
            maxLength={500}
          />
        </div>
        {error && (
          <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 p-3 rounded-md">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </DialogContent>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
        <Button 
          isLoading={isLoading} 
          onClick={handleConfirm}
          disabled={!remark.trim()}
          className="bg-amber-600 text-white hover:bg-amber-700"
        >
          Return for Correction
        </Button>
      </DialogFooter>
    </Dialog>
  );
}

export function DeleteEmployeeDialog({
  open, onOpenChange, onConfirm, isLoading, error
}: {
  open: boolean; onOpenChange: (open: boolean) => void; onConfirm: () => void; isLoading?: boolean; error?: string | null;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogHeader>
        <DialogTitle>Permanent Deletion</DialogTitle>
      </DialogHeader>
      <DialogContent className="space-y-4">
        <p className="text-sm text-gray-500 dark:text-slate-400">
          This permanently deletes the employee, uploaded documents and all related records. This action cannot be undone.
        </p>
        {error && (
          <div className="flex items-center space-x-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 p-3 rounded-md">
            <AlertCircle className="h-4 w-4" />
            <span>{error}</span>
          </div>
        )}
      </DialogContent>
      <DialogFooter>
        <Button variant="outline" onClick={() => onOpenChange(false)} disabled={isLoading}>Cancel</Button>
        <Button 
          isLoading={isLoading} 
          onClick={onConfirm}
          className="bg-red-600 text-white hover:bg-red-700"
        >
          Confirm Delete
        </Button>
      </DialogFooter>
    </Dialog>
  );
}
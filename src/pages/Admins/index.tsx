import { formatLocalDisplayDate } from "../../utils/dataFormatter";
import { useState } from "react";
import { Navigate } from "react-router-dom";
import { Edit, Trash2, Plus, Key } from "lucide-react";
import { Card, CardContent } from "../../components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/Table";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorState } from "../../components/ui/ErrorState";
import { useToast } from "../../hooks/useToast";
import { useAuth } from "../../hooks/useAuth";
import { useAdmins, useCreateAdmin, useUpdateAdmin, useDeleteAdmin, useResetAdminPassword } from "../../hooks/useAdmins";
import { AdminFormDialog, DeleteAdminDialog, ResetAdminPasswordDialog, type AdminFormValues } from "./components/Dialogs";

export default function Admins() {
  const { user } = useAuth();
  const { data: admins, isLoading, isError, refetch } = useAdmins();
  const { toast } = useToast();

  const createMutation = useCreateAdmin();
  const updateMutation = useUpdateAdmin();
  const deleteMutation = useDeleteAdmin();
  const resetPasswordMutation = useResetAdminPassword();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<any>(null);
  const [apiError, setApiError] = useState<string | null>(null);

  if (user?.role !== "DEV" && user?.role !== "SUPER_ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  const extractError = (err: any) => err?.response?.data?.error || err.message || "An unexpected error occurred.";

  const handleOpenForm = (admin?: any) => { setSelectedAdmin(admin || null); setApiError(null); setFormOpen(true); };
  
  const handleDeleteAdmin = () => { 
    if (selectedAdmin) deleteMutation.mutate(selectedAdmin.id, { 
      onSuccess: () => { toast("Admin deleted successfully", "success"); setDeleteOpen(false); }, 
      onError: (err) => toast(extractError(err), "error") 
    }); 
  };

  const handleSaveAdmin = (data: AdminFormValues) => {
    setApiError(null);
    if (!selectedAdmin && !data.password) { setApiError("Password is required to create a new admin."); return; }
    
    // Removed `active` from the payload
    const payload = { name: data.name, username: data.username, password: data.password };
    if (!payload.password) delete payload.password;

    if (selectedAdmin) {
      updateMutation.mutate({ id: selectedAdmin.id, payload }, { 
        onSuccess: () => { toast("Admin updated successfully", "success"); setFormOpen(false); }, 
        onError: (err) => setApiError(extractError(err)) 
      });
    } else {
      createMutation.mutate(payload, { 
        onSuccess: () => { toast("Admin created successfully", "success"); setFormOpen(false); }, 
        onError: (err) => setApiError(extractError(err)) 
      });
    }
  };

  const handleResetPassword = (password: string) => {
    if (!selectedAdmin) return;
    setApiError(null);
    resetPasswordMutation.mutate({ id: selectedAdmin.id, password }, { 
      onSuccess: () => { toast("Password reset successfully.", "success"); setResetPasswordOpen(false); }, 
      onError: (err) => setApiError(extractError(err)) 
    });
  };

  if (isLoading) return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <Skeleton className="h-10 w-48" />
        <Skeleton className="h-10 w-32" />
      </div>
      <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700">
        <CardContent className="p-6">
          <Skeleton className="h-64 w-full" />
        </CardContent>
      </Card>
    </div>
  );
  
  if (isError) return <ErrorState title="Failed to load Admins" onRetry={refetch} />;

  return (
    <div className="space-y-6 pb-8">
      <div className="flex justify-between items-center">
        <div><h1 className="text-2xl font-bold text-gray-900 dark:text-slate-100 transition-colors">Admins</h1></div>
        <Button onClick={() => handleOpenForm()} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="h-4 w-4 mr-2" /> Add Admin
        </Button>
      </div>

      <Card className="flex flex-col shadow-sm bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700">
        <div className="flex-1 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-gray-50/80 dark:bg-slate-800/50 border-b border-gray-200 dark:border-slate-700 shadow-sm">
                <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Username</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Name</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Role</TableHead>
                {/* Removed Status TableHead here */}
                <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Created On</TableHead>
                <TableHead className="font-semibold text-gray-700 dark:text-slate-300 h-12 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {!admins || admins.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-10 text-gray-500 dark:text-slate-400">No admins found.</TableCell>
                </TableRow>
              ) : (
                admins.map((admin: any) => {
                  const isProtected = admin.role === "DEV" || admin.role === "SUPER_ADMIN";
                  
                  return (
                    <TableRow key={admin.id} className="hover:bg-gray-50/60 dark:hover:bg-slate-800/60 transition-colors border-gray-200 dark:border-slate-700">
                      <TableCell className="py-5 align-middle text-center font-medium text-gray-900 dark:text-slate-100 whitespace-nowrap">{admin.username}</TableCell>
                      <TableCell className="py-5 align-middle text-center text-gray-600 dark:text-slate-400 whitespace-nowrap">
                        {admin.name}
                      </TableCell>
                      <TableCell className="py-5 align-middle text-center whitespace-nowrap">
                        <div className="flex justify-center">
                          <Badge 
                            variant={admin.role === "DEV" ? "default" : admin.role === "SUPER_ADMIN" ? "warning" : "success"} 
                            className={admin.role === "DEV" ? "bg-purple-100 dark:bg-purple-950/50 text-purple-800 dark:text-purple-400 border border-purple-200 dark:border-purple-800" : ""}
                          >
                            {admin.role === "DEV" ? "DEVELOPER" : admin.role === "SUPER_ADMIN" ? "SUPER ADMIN" : "ADMIN"}
                          </Badge>
                        </div>
                      </TableCell>
                      {/* Removed Status TableCell here */}
                      <TableCell className="py-5 align-middle text-center text-gray-600 dark:text-slate-400 whitespace-nowrap">{formatLocalDisplayDate(admin.createdAt)}</TableCell>
                      <TableCell className="py-5 align-middle text-center whitespace-nowrap">
                        <div className="flex justify-center items-center gap-2">
                          <Button variant="ghost" className="h-9 px-3 text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed" disabled={isProtected} onClick={() => { setSelectedAdmin(admin); setResetPasswordOpen(true); }}>
                            <Key className="mr-1.5 h-4 w-4" /> Reset Pwd
                          </Button>
                          <Button variant="ghost" className="h-9 px-3 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed" disabled={isProtected} onClick={() => handleOpenForm(admin)}>
                            <Edit className="mr-1.5 h-4 w-4" /> Edit
                          </Button>
                          <Button variant="ghost" className="h-9 px-3 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:hover:bg-transparent disabled:cursor-not-allowed" disabled={isProtected} onClick={() => { setSelectedAdmin(admin); setDeleteOpen(true); }}>
                            <Trash2 className="mr-1.5 h-4 w-4" /> Delete
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </div>
      </Card>

      <AdminFormDialog open={formOpen} onOpenChange={setFormOpen} admin={selectedAdmin} onSave={handleSaveAdmin} isLoading={createMutation.isPending || updateMutation.isPending} error={apiError} />
      <DeleteAdminDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={handleDeleteAdmin} isLoading={deleteMutation.isPending} />
      <ResetAdminPasswordDialog open={resetPasswordOpen} onOpenChange={setResetPasswordOpen} admin={selectedAdmin} onConfirm={handleResetPassword} isLoading={resetPasswordMutation.isPending} error={apiError} />
    </div>
  );
}
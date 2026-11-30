import { useState, useEffect, useRef } from "react";
import { Edit, Trash2, Plus, Key, Search, RotateCcw } from "lucide-react";
import { Card, CardContent } from "../../components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/Table";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorState } from "../../components/ui/ErrorState";
import { Pagination } from "../../components/ui/Pagination";
import { UserFormDialog, DeleteUserDialog, ResetPasswordDialog, ViewUnitsDialog, type UserFormValues } from "./components/Dialogs";
import { useUsers, useCreateUser, useUpdateUser, useDeleteUser, useAssignUnits, useResetPassword } from "../../hooks/useUsers";
import { useUnits } from "../../hooks/useUnits";
import { useToast } from "../../hooks/useToast";
import { type User } from "../../types/user";
import { Select } from "../../components/ui/Select";
import { Label } from "../../components/ui/Label";

const ITEMS_PER_PAGE = 5;

// Component to handle responsive assigned units display
function AssignedUnitsCell({ user, onViewClick }: { user: User; onViewClick: () => void }) {
  const count = user.units?.length || 0;
  const containerRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [fits, setFits] = useState<boolean | null>(null);

  useEffect(() => {
    if (count === 0 || count >= 4) return;
    
    const container = containerRef.current;
    const textNode = textRef.current;
    if (!container || !textNode) return;

    const observer = new ResizeObserver(() => {
      const availableWidth = container.clientWidth;
      const requiredWidth = textNode.scrollWidth + 4; // Adding a 4px safety buffer
      setFits(requiredWidth <= availableWidth);
    });

    observer.observe(container);
    return () => observer.disconnect();
  }, [count, user.units]);

  if (count === 0) {
    return <span className="text-sm text-gray-500 dark:text-slate-400">No units</span>;
  }

  const InteractiveButton = () => (
    <button
      onClick={onViewClick}
      className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-900/30 px-2.5 py-0.5 text-sm font-semibold text-blue-700 dark:text-blue-400 hover:bg-blue-100 dark:hover:bg-blue-900/50 transition-colors border border-blue-200 dark:border-blue-800 focus:outline-none focus:ring-2 focus:ring-blue-400 focus:ring-offset-2"
    >
      {count} {count === 1 ? "Unit" : "Units"}
    </button>
  );

  if (count >= 4) {
    return <InteractiveButton />;
  }

  const text = user.units!.map(u => u.unit.name).join(", ");
  
  return (
    <div ref={containerRef} className="relative w-full flex items-center justify-center min-h-[28px]">
      <span 
        ref={textRef} 
        className="absolute invisible whitespace-nowrap text-sm font-medium"
        aria-hidden="true"
      >
        {text}
      </span>
      
      {fits === null ? (
        <InteractiveButton />
      ) : fits ? (
        <span className="text-sm font-medium text-gray-700 dark:text-slate-300">
          {text}
        </span>
      ) : (
        <InteractiveButton />
      )}
    </div>
  );
}

export default function Users() {
  const { data: users, isLoading, isError, refetch } = useUsers();
  const { data: units, isLoading: unitsLoading, isError: unitsError } = useUnits();
  const { toast } = useToast();

  const createMutation = useCreateUser();
  const updateMutation = useUpdateUser();
  const deleteMutation = useDeleteUser();
  const assignUnitsMutation = useAssignUnits();
  const resetPasswordMutation = useResetPassword();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [resetPasswordOpen, setResetPasswordOpen] = useState(false);
  const [viewUnitsOpen, setViewUnitsOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedUnitId, setSelectedUnitId] = useState<string>("all");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const handler = setTimeout(() => { setDebouncedSearch(searchQuery.trim()); }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, selectedUnitId]);

  const handleOpenForm = (user?: User) => { setSelectedUser(user || null); setApiError(null); setFormOpen(true); };
  const handleOpenDelete = (user: User) => { setSelectedUser(user); setDeleteOpen(true); };
  const handleOpenResetPassword = (user: User) => { setSelectedUser(user); setApiError(null); setResetPasswordOpen(true); };
  const handleOpenViewUnits = (user: User) => { setSelectedUser(user); setViewUnitsOpen(true); };

  const handleResetFilters = () => {
    setSearchQuery("");
    setDebouncedSearch("");
    setSelectedUnitId("all");
    setCurrentPage(1);
  };

  const isFiltersActive = searchQuery !== "" || debouncedSearch !== "" || selectedUnitId !== "all";

  const extractError = (err: any) => err?.response?.data?.error || err.message || "An unexpected error occurred.";

  const handleSaveUser = (data: UserFormValues) => {
    setApiError(null);
    if (!selectedUser && !data.password) { setApiError("Password is required to create a new user."); return; }

    const { unitIds, confirmPassword, ...userData } = data;
    if (!userData.password) delete userData.password;

    if (selectedUser) {
      updateMutation.mutate({ id: selectedUser.id, payload: userData }, {
        onSuccess: () => {
          assignUnitsMutation.mutate({ id: selectedUser.id, unitIds }, {
            onSuccess: () => { toast("User and units updated successfully", "success"); setFormOpen(false); },
            onError: (err) => setApiError(extractError(err))
          });
        },
        onError: (err) => setApiError(extractError(err))
      });
    } else {
      createMutation.mutate(userData as any, {
        onSuccess: (newUser) => {
          assignUnitsMutation.mutate({ id: newUser.id, unitIds }, {
            onSuccess: () => { toast("User created and units assigned successfully", "success"); setFormOpen(false); },
            onError: (err) => setApiError(extractError(err))
          });
        },
        onError: (err) => setApiError(extractError(err))
      });
    }
  };

  const handleDeleteUser = () => {
    if (!selectedUser) return;
    deleteMutation.mutate(selectedUser.id, {
      onSuccess: () => { toast("User deleted successfully", "success"); setDeleteOpen(false); },
      onError: (err) => toast(extractError(err), "error")
    });
  };

  const handleResetPassword = (password: string) => {
    if (!selectedUser) return;
    setApiError(null);
    resetPasswordMutation.mutate({ id: selectedUser.id, password }, {
      onSuccess: () => { toast("Password reset successfully.", "success"); setResetPasswordOpen(false); },
      onError: (err) => setApiError(extractError(err))
    });
  };

  const filteredUsers = users?.filter(user => user.name !== "Developer") || [];
  const searchedUsers = filteredUsers.filter((user) => 
    user.userId.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    user.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
    user.mobile.includes(debouncedSearch)
  );
  
  const unitFilteredUsers = selectedUnitId === "all" 
    ? searchedUsers 
    : searchedUsers.filter(user => 
        user.units?.some(assignment => assignment.unit.id === selectedUnitId)
      );

  const totalPages = Math.ceil(unitFilteredUsers.length / ITEMS_PER_PAGE) || 1;

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [unitFilteredUsers.length, currentPage, totalPages]);

  const paginatedUsers = unitFilteredUsers.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  if (isLoading) return (
    <div className="space-y-6">
      <div className="flex justify-between items-center"><Skeleton className="h-10 w-48"/><Skeleton className="h-10 w-32"/></div>
      <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700"><CardContent className="p-6"><Skeleton className="h-64 w-full"/></CardContent></Card>
    </div>
  );

  if (isError || !users) return <ErrorState onRetry={refetch} title="Failed to load users"/>;

  return (
    <div className="flex flex-col h-full space-y-4 pb-2">
      <div className="flex justify-between items-center shrink-0">
        <h1 className="text-2xl font-bold text-gray-950 dark:text-slate-100 transition-colors">Users</h1>
        <Button onClick={() => handleOpenForm()} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="h-4 w-4 mr-2"/> Add User
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-4 border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm flex items-end justify-between gap-4 transition-colors shrink-0">
        <div className="flex flex-1 items-end gap-4 flex-wrap">
          
          <div className="space-y-2 min-w-[150px] flex-1 max-w-[250px]">
            <Label htmlFor="search">Search</Label>
            <div className="relative">
              <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500 dark:text-slate-400"/>
              <Input 
                id="search"
                className="pl-9" 
                onChange={(e) => setSearchQuery(e.target.value)} 
                placeholder="Search users by ID, name or contact..." 
                value={searchQuery}
              />
            </div>
          </div>

          <div className="space-y-2 w-48">
            <Label htmlFor="unit-filter">Unit</Label>
            <Select
              id="unit-filter"
              value={selectedUnitId}
              onChange={(e) => setSelectedUnitId(e.target.value)}
              disabled={unitsLoading || unitsError}
            >
              <option value="all">All Units</option>
              {unitsError ? (
                <option disabled>Failed to load units</option>
              ) : unitsLoading ? (
                <option disabled>Loading units...</option>
              ) : (
                [...(units || [])]
                  .sort((a, b) => a.name.localeCompare(b.name))
                  .map((unit) => (
                    <option key={unit.id} value={unit.id}>
                      {unit.name}
                    </option>
                  ))
              )}
            </Select>
          </div>

        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Button 
            type="button"
            variant="outline" 
            onClick={handleResetFilters}
            disabled={!isFiltersActive}
            className="text-gray-700 dark:text-slate-300 hover:text-gray-900 dark:hover:text-slate-100"
          >
            <RotateCcw className="mr-2 h-4 w-4 text-gray-500 dark:text-slate-400" />
            Reset Filters
          </Button>
        </div>
      </div>

      <Card className="flex flex-col flex-1 min-h-0 shadow-sm border-gray-200 dark:border-slate-700">
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 shadow-sm">
                <TableHead className="font-semibold text-slate-700 dark:text-slate-300 h-10 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap w-[15%]">User ID</TableHead>
                <TableHead className="font-semibold text-slate-700 dark:text-slate-300 h-10 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap w-[20%]">Name</TableHead>
                <TableHead className="font-semibold text-slate-700 dark:text-slate-300 h-10 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap w-[20%]">Contact</TableHead>
                <TableHead className="font-semibold text-slate-700 dark:text-slate-300 h-10 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap w-[25%]">Assigned Units</TableHead>
                <TableHead className="font-semibold text-slate-700 dark:text-slate-300 h-10 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap w-[20%]">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {unitFilteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell className="text-center py-10 text-gray-500 dark:text-slate-400" colSpan={5}>
                    {selectedUnitId !== "all" && debouncedSearch 
                      ? "No users match the selected filters."
                      : selectedUnitId !== "all"
                      ? "No users are assigned to this unit."
                      : "No users found."}
                  </TableCell>
                </TableRow>
              ) : (
                paginatedUsers.map((user) => (
                  <TableRow className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60 transition-colors border-gray-200 dark:border-slate-700" key={user.id}>
                    <TableCell className="py-3 text-center align-middle text-sm font-medium text-gray-700 dark:text-slate-300 whitespace-nowrap">{user.userId}</TableCell>
                    <TableCell className="py-3 text-center align-middle whitespace-nowrap">
                      <div className="flex items-center justify-center space-x-2">
                        <span className="font-medium text-sm text-gray-900 dark:text-slate-100">{user.name}</span>
                        {user.isProtected && (
                          <Badge className="bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 text-[9px] px-1.5 py-0 border border-slate-200 dark:border-slate-700" variant="default">Protected</Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="py-3 text-center align-middle text-sm text-gray-600 dark:text-slate-400 whitespace-nowrap">{user.mobile}</TableCell>
                    <TableCell className="py-3 text-center align-middle px-4">
                      <AssignedUnitsCell user={user} onViewClick={() => handleOpenViewUnits(user)} />
                    </TableCell>
                    <TableCell className="py-3 text-center align-middle whitespace-nowrap">
                      <div className="flex justify-center items-center gap-1.5">
                        <Button className="h-8 px-2.5 text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 hover:bg-amber-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:hover:bg-transparent" disabled={user.isProtected} onClick={() => handleOpenResetPassword(user)} size="sm" variant="ghost">
                          <Key className="mr-1.5 h-4 w-4"/> Reset Pwd
                        </Button>
                        <Button className="h-8 px-2.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors" onClick={() => handleOpenForm(user)} size="sm" variant="ghost">
                          <Edit className="mr-1.5 h-4 w-4"/> Edit
                        </Button>
                        <Button className="h-8 px-2.5 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-slate-800 transition-colors disabled:opacity-40 disabled:hover:bg-transparent" disabled={user.isProtected} onClick={() => handleOpenDelete(user)} size="sm" variant="ghost">
                          <Trash2 className="mr-1.5 h-4 w-4"/> Delete
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
        {!isLoading && !isError && totalPages > 1 && (
          <div className="shrink-0">
            <Pagination currentPage={currentPage} onPageChange={setCurrentPage} totalPages={totalPages}/>
          </div>
        )}
      </Card>

      <UserFormDialog error={apiError} isLoading={createMutation.isPending || updateMutation.isPending || assignUnitsMutation.isPending} onOpenChange={setFormOpen} onSave={handleSaveUser} open={formOpen} user={selectedUser}/>
      <DeleteUserDialog isLoading={deleteMutation.isPending} onConfirm={handleDeleteUser} onOpenChange={setDeleteOpen} open={deleteOpen}/>
      <ResetPasswordDialog error={apiError} isLoading={resetPasswordMutation.isPending} onConfirm={handleResetPassword} onOpenChange={setResetPasswordOpen} open={resetPasswordOpen} user={selectedUser}/>
      <ViewUnitsDialog open={viewUnitsOpen} onOpenChange={setViewUnitsOpen} user={selectedUser} />
    </div>
  );
}
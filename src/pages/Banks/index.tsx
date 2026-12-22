import { formatLocalDisplayDate } from "../../utils/dataFormatter";
import { useState, useEffect } from "react";
import { Edit, Trash2, Plus, Search } from "lucide-react";
import { Card, CardContent } from "../../components/ui/Card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "../../components/ui/Table";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Skeleton } from "../../components/ui/Skeleton";
import { ErrorState } from "../../components/ui/ErrorState";
import { Pagination } from "../../components/ui/Pagination";
import { BankFormDialog, DeleteBankDialog } from "./components/Dialogs";
import { useBanks, useCreateBank, useUpdateBank, useDeleteBank } from "../../hooks/useBanks";
import { useToast } from "../../hooks/useToast";

const ITEMS_PER_PAGE = 5;

export default function Banks() {
  const { data: banks, isLoading, isError, refetch } = useBanks();
  const { toast } = useToast();

  const createMutation = useCreateBank();
  const updateMutation = useUpdateBank();
  const deleteMutation = useDeleteBank();

  const [formOpen, setFormOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedBank, setSelectedBank] = useState<{ id: string; name: string } | null>(null);
  const [apiError, setApiError] = useState<string | null>(null);
  
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    const handler = setTimeout(() => { setDebouncedSearch(searchQuery.trim()); }, 300);
    return () => clearTimeout(handler);
  }, [searchQuery]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch]);

  const handleOpenForm = (bank?: any) => { setSelectedBank(bank || null); setApiError(null); setFormOpen(true); };
  const handleOpenDelete = (bank: any) => { setSelectedBank(bank); setDeleteOpen(true); };
  const extractError = (err: any) => err?.response?.data?.error || err.message || "An unexpected error occurred.";

  const handleSaveBank = (payload: { name: string }) => {
    setApiError(null);
    if (selectedBank) {
      updateMutation.mutate({ id: selectedBank.id, payload }, {
        onSuccess: () => { toast("Bank updated successfully", "success"); setFormOpen(false); },
        onError: (err) => setApiError(extractError(err)),
      });
    } else {
      createMutation.mutate(payload, {
        onSuccess: () => { toast("Bank created successfully", "success"); setFormOpen(false); },
        onError: (err) => setApiError(extractError(err)),
      });
    }
  };

  const handleDeleteBank = () => {
    if (!selectedBank) return;
    deleteMutation.mutate(selectedBank.id, {
      onSuccess: () => { toast("Bank deleted successfully", "success"); setDeleteOpen(false); },
      onError: (err) => toast(extractError(err), "error"),
    });
  };

  const banksList = banks || [];
  const searchedBanks = banksList.filter(bank => 
    bank.name.toLowerCase().includes(debouncedSearch.toLowerCase())
  );

  const totalPages = Math.ceil(searchedBanks.length / ITEMS_PER_PAGE) || 1;

  useEffect(() => {
    if (currentPage > totalPages) setCurrentPage(totalPages);
  }, [searchedBanks.length, currentPage, totalPages]);

  const paginatedBanks = searchedBanks.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  if (isLoading) return (
    <div className="space-y-6">
      <div className="flex justify-between items-center"><Skeleton className="h-10 w-48"/><Skeleton className="h-10 w-32"/></div>
      <Card className="bg-white dark:bg-slate-900 border-gray-200 dark:border-slate-700"><CardContent className="p-6"><Skeleton className="h-64 w-full"/></CardContent></Card>
    </div>
  );
  
  if (isError || !banks) return <ErrorState title="Failed to load banks" onRetry={refetch} />;

  return (
    <div className="flex flex-col h-full space-y-4 pb-2">
      <div className="flex justify-between items-center shrink-0">
        <h1 className="text-2xl font-bold text-gray-950 dark:text-slate-100 transition-colors">Banks</h1>
        <Button onClick={() => handleOpenForm()} className="bg-blue-600 hover:bg-blue-700 text-white">
          <Plus className="h-4 w-4 mr-2"/> Add Bank
        </Button>
      </div>

      <div className="bg-white dark:bg-slate-900 p-3 border border-gray-200 dark:border-slate-700 rounded-xl shadow-sm flex items-center gap-4 transition-colors shrink-0">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500 dark:text-slate-400"/>
          <Input 
            placeholder="Search banks..." 
            className="pl-9 h-9" 
            value={searchQuery} 
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <Card className="flex flex-col flex-1 min-h-0 shadow-sm border-gray-200 dark:border-slate-700">
        <div className="flex-1 overflow-auto">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 shadow-sm">
                <TableHead className="font-semibold text-slate-700 dark:text-slate-300 h-10 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap">Bank Name</TableHead>
                <TableHead className="font-semibold text-slate-700 dark:text-slate-300 h-10 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap w-48">Created Date</TableHead>
                <TableHead className="font-semibold text-slate-700 dark:text-slate-300 h-10 uppercase text-xs tracking-wider align-middle !text-center whitespace-nowrap w-48">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {searchedBanks.length === 0 ? (
                <TableRow>
                  <TableCell className="text-center py-10 text-gray-500 dark:text-slate-400" colSpan={3}>No banks found.</TableCell>
                </TableRow>
              ) : (
                paginatedBanks.map((bank) => (
                  <TableRow className="hover:bg-slate-50/60 dark:hover:bg-slate-800/60 transition-colors border-gray-200 dark:border-slate-700" key={bank.id}>
                    <TableCell className="py-3 text-center align-middle font-medium text-sm text-gray-900 dark:text-slate-100 whitespace-normal break-words">{bank.name}</TableCell>
                    <TableCell className="py-3 text-center align-middle text-sm text-gray-600 dark:text-slate-400 whitespace-nowrap w-48">{formatLocalDisplayDate(bank.createdAt)}</TableCell>
                    <TableCell className="py-3 text-center align-middle whitespace-nowrap w-48">
                      <div className="flex justify-center items-center gap-1.5">
                        <Button variant="ghost" size="sm" className="h-8 px-2.5 text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors" onClick={() => handleOpenForm(bank)}>
                          <Edit className="mr-1.5 h-4 w-4"/> Edit
                        </Button>
                        <Button variant="ghost" size="sm" className="h-8 px-2.5 text-red-600 dark:text-red-400 hover:text-red-700 dark:hover:text-red-300 hover:bg-red-50 dark:hover:bg-slate-800 transition-colors" onClick={() => handleOpenDelete(bank)}>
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

      <BankFormDialog open={formOpen} onOpenChange={setFormOpen} bank={selectedBank} onSave={handleSaveBank} isLoading={createMutation.isPending || updateMutation.isPending} error={apiError} />
      <DeleteBankDialog open={deleteOpen} onOpenChange={setDeleteOpen} onConfirm={handleDeleteBank} isLoading={deleteMutation.isPending} />
    </div>
  );
}
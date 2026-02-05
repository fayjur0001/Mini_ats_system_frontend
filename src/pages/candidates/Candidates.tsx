import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { 
  fetchCandidates, 
  deleteCandidate, 
  updateCandidateStatus 
} from '@/features/candidates/candidateSlice';
import CandidateTable from '@/components/candidates/CandidateTable';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import type { CandidateStatus } from '@/types';
import Meta from '@/components/shared/Meta';

interface CandidatesProps {
  initialFilter?: string;
}

const Candidates = ({ initialFilter = 'all' }: CandidatesProps) => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { candidates, loading, total, page: currentPage, totalPages } = useAppSelector(
    (state) => state.candidates
  );
  console.log(total, "totalPages", currentPage)
  const { user } = useAppSelector((state) => state.auth);
  const isStaff = user?.role === 'staff';
  
  const [selectedRows, setSelectedRows] = useState<string[]>([]);
  const [search, setSearch] = useState('');
  const [activeTab, setActiveTab] = useState(initialFilter);
  const [page, setPage] = useState(1);

  const [rangeStart, setRangeStart] = useState('');
  const [rangeEnd, setRangeEnd] = useState('');

  useEffect(() => {
    const params: any = { page, search };
    
    if (activeTab === 'hired') {
      params.status = 'hired';
    } else if (activeTab === 'rejected') {
      params.status = { in: ['rejected', 'rejected_first'] };
    } else if (activeTab === 'passed') {
      params.status = { in: ['passed_first', 'passed_second'] };
    }
    
    dispatch(fetchCandidates(params));
  }, [dispatch, search, activeTab, page]);

  useEffect(() => {
    if (initialFilter !== activeTab) {
      setActiveTab(initialFilter);
      setPage(1);
    }
  }, [initialFilter]);

  const handleTabChange = (value: string) => {
    setActiveTab(value);
    setPage(1);
    setSelectedRows([]);
  };

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
    setPage(1);
  };

  const handleRangeSelect = () => {
    const start = parseInt(rangeStart);
    const end = parseInt(rangeEnd);
    if (isNaN(start) || isNaN(end) || start > end) return;
    
    // Select candidates by index (0-based in array, but user uses 1-based)
    // Adjusting for 1-based index from user perspective
    const selected = filteredCandidates.slice(start - 1, end).map(c => c._id);
    setSelectedRows(prev => [...new Set([...prev, ...selected])]);
  };

  const handleBulkSchedule = () => {
    if (selectedRows.length === 0) return;
    navigate(`/interviews/schedule?candidateIds=${selectedRows.join(',')}`);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this candidate?')) {
      await dispatch(deleteCandidate(id));
    }
  };

  const handleStatusChange = async (id: string, status: CandidateStatus) => {
    if (status === 'scheduled_first') {
      navigate(`/interviews/schedule?candidateId=${id}&type=first`);
      return;
    }
    if (status === 'scheduled_second') {
      navigate(`/interviews/schedule?candidateId=${id}&type=second`);
      return;
    }
    await dispatch(updateCandidateStatus({ id, status }));
  };

  const handleScheduleInterview = (id: string) => {
    const candidate = candidates.find(c => c._id === id);
    let type = 'first';
    if (candidate?.status === 'passed_first' || candidate?.status === 'scheduled_second') {
        type = 'second';
    }
    navigate(`/interviews/schedule?candidateId=${id}&type=${type}`);
  };

  const filteredCandidates = candidates || [];

  return (
    <div className="space-y-6">
      <Meta title="Candidates" />
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-gray-900">Candidates</h1>
          <p className="text-sm text-gray-500">
            Manage your candidates and track their application status.
          </p>
        </div>
        <div className="flex gap-2">
            <Button variant="outline" asChild>
              <Link to="/candidates/import">
                <Upload className="mr-2 h-4 w-4" />
                Import
              </Link>
            </Button>
          {/* Add candidate button could go here if we had a manual add form */}
        </div>
      </div>

      <div className="flex items-center space-x-2 flex-wrap gap-2">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-gray-500" />
          <Input
            placeholder="Search candidates..."
            className="pl-9"
            value={search}
            onChange={handleSearchChange}
          />
        </div>
        
        {!isStaff && (
          <div className="flex items-center gap-2">
             <div className="flex items-center gap-1">
               <Input 
                 placeholder="Start" 
                 className="w-16" 
                 value={rangeStart}
                 onChange={(e) => setRangeStart(e.target.value)}
                 type="number"
                 min="1"
               />
               <span className="text-gray-500">-</span>
               <Input 
                 placeholder="End" 
                 className="w-16" 
                 value={rangeEnd}
                 onChange={(e) => setRangeEnd(e.target.value)}
                 type="number"
                 min="1"
               />
               <Button variant="secondary" onClick={handleRangeSelect} size="sm">
                 Select Range
               </Button>
             </div>
             
             {selectedRows.length > 0 && (
               <Button onClick={handleBulkSchedule} size="sm">
                 Schedule Selected ({selectedRows.length})
               </Button>
             )}
          </div>
        )}
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={handleTabChange} className="w-full">
        <TabsList>
          <TabsTrigger value="all">All Candidates</TabsTrigger>
          <TabsTrigger value="hired">Hired</TabsTrigger>
          <TabsTrigger value="rejected">Rejected</TabsTrigger>
        </TabsList>

        {loading && candidates?.length === 0 ? (
          <div className="flex justify-center items-center h-96">
            <LoadingSpinner size="lg" />
          </div>
        ) : (
          <>
            <TabsContent value="all" className="mt-4">
          <CandidateTable
            candidates={filteredCandidates}
            selectedRows={selectedRows}
            onSelectRows={setSelectedRows}
            onDelete={!isStaff ? handleDelete : undefined}
            onStatusChange={!isStaff ? handleStatusChange : undefined}
            onScheduleInterview={!isStaff ? handleScheduleInterview : undefined}
          />
        </TabsContent>
        <TabsContent value="hired" className="mt-4">
           <CandidateTable
            candidates={filteredCandidates}
            selectedRows={selectedRows}
            onSelectRows={setSelectedRows}
            onDelete={!isStaff ? handleDelete : undefined}
            onStatusChange={!isStaff ? handleStatusChange : undefined}
            onScheduleInterview={!isStaff ? handleScheduleInterview : undefined}
          />
        </TabsContent>
        <TabsContent value="rejected" className="mt-4">
           <CandidateTable
            candidates={filteredCandidates}
            selectedRows={selectedRows}
            onSelectRows={setSelectedRows}
            onDelete={!isStaff ? handleDelete : undefined}
            onStatusChange={!isStaff ? handleStatusChange : undefined}
            onScheduleInterview={!isStaff ? handleScheduleInterview : undefined}
          />
        </TabsContent>
        </>
      )}
      </Tabs>
      
      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between border-t border-gray-200 px-4 py-3 sm:px-6">
          <div className="hidden sm:flex sm:flex-1 sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{((page - 1) * 10) + 1}</span> to{' '}
                <span className="font-medium">{Math.min(page * 10, total)}</span> of{' '}
                <span className="font-medium">{total}</span> results
              </p>
            </div>
            <div>
              <nav className="isolate inline-flex -space-x-px rounded-md shadow-sm" aria-label="Pagination">
                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-l-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                  onClick={() => setPage(p => Math.max(1, p - 1))}
                  disabled={page === 1}
                >
                  <span className="sr-only">Previous</span>
                  <ChevronLeft className="h-5 w-5" aria-hidden="true" />
                </Button>
                
                {/* Simple page counter for now */}
                <div className="relative inline-flex items-center px-4 py-2 text-sm font-semibold text-gray-900 ring-1 ring-inset ring-gray-300 focus:outline-offset-0">
                  Page {page} of {totalPages}
                </div>

                <Button
                  variant="outline"
                  size="sm"
                  className="rounded-r-md px-2 py-2 text-gray-400 ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:z-20 focus:outline-offset-0 disabled:opacity-50"
                  onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                >
                  <span className="sr-only">Next</span>
                  <ChevronRight className="h-5 w-5" aria-hidden="true" />
                </Button>
              </nav>
            </div>
          </div>
          {/* Mobile View */}
          <div className="flex flex-1 justify-between sm:hidden">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.max(1, p - 1))}
              disabled={page === 1}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-700 self-center">
               {page} / {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setPage(p => Math.min(totalPages, p + 1))}
              disabled={page === totalPages}
            >
              Next
            </Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Candidates;

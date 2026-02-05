import { useEffect } from 'react';
import toast from 'react-hot-toast';
import * as XLSX from 'xlsx';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { fetchUpcomingInterviews, deleteInterview, updateInterview } from '@/features/interviews/interviewSlice';
import { fetchCandidates, updateCandidateStatus } from '@/features/candidates/candidateSlice';
import type { CandidateStatus } from '@/types';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Download, Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Meta from '@/components/shared/Meta';

const UpcomingInterviews = () => {
  const dispatch = useAppDispatch();
  const { upcomingInterviews, loading } = useAppSelector((state) => state.interviews);
  const { candidates } = useAppSelector((state) => state.candidates);
  const { user } = useAppSelector((state) => state.auth);
  const isStaff = user?.role === 'staff';

  useEffect(() => {
    dispatch(fetchUpcomingInterviews(7)); // Fetch next 7 days
    dispatch(fetchCandidates({ limit: 1000 })); // Fetch candidates to populate details
  }, [dispatch]);

  const handleDelete = async (id: string) => {
    const interview = upcomingInterviews.find(i => i._id === id);
    if (!interview) return;

    if (confirm('Are you sure you want to delete this interview?')) {
      try {
        // 1. Revert candidate status
        const candidateId = typeof interview.candidate === 'object' ? interview.candidate._id : interview.candidate;
        if (candidateId) {
            let revertStatus = 'applied';
            if (interview.type === 'second') {
                revertStatus = 'passed_first';
            }
            
            await dispatch(updateCandidateStatus({ 
                id: candidateId, 
                status: revertStatus as any,
                suppressToast: true 
            })).unwrap();
        }

        // 2. Delete interview
        await dispatch(deleteInterview(id)).unwrap();
        
        // 3. Refresh data
        dispatch(fetchUpcomingInterviews(7));
        dispatch(fetchCandidates({ limit: 1000 }));
        toast.success('Interview deleted');
      } catch (error: any) {
        console.error('Failed to delete interview:', error);
        toast.error('Failed to delete interview');
      }
    }
  };

  const handleStatusUpdate = async (interview: any, result: 'passed' | 'failed') => {
    if (!confirm(`Are you sure you want to mark this interview as ${result}?`)) return;

    try {
      // 1. Update Interview
      await dispatch(updateInterview({ 
        id: interview._id, 
        data: { 
          result, 
          status: 'completed' 
        },
        suppressToast: true
      })).unwrap();

      // 2. Update Candidate Status
      const candidateId = interview.candidate?._id || interview.candidate;
      if (candidateId) {
        let newStatus: CandidateStatus;
        if (result === 'passed') {
             newStatus = interview.type === 'second' ? 'passed_second' : 'passed_first';
        } else {
             newStatus = 'rejected';
        }
        
        await dispatch(updateCandidateStatus({ 
          id: candidateId, 
          status: newStatus,
          suppressToast: true
        })).unwrap();
      }

      toast.success(`Interview marked as ${result}`);

      // 3. Refresh data
      dispatch(fetchUpcomingInterviews(7));
      dispatch(fetchCandidates({ limit: 1000 }));
      
    } catch (error: any) {
      console.error('Failed to update status:', error);
      toast.error(error?.message || 'Failed to update status');
    }
  };

  const getCandidateDetails = (candidateId: string | any) => {
    if (typeof candidateId === 'object' && candidateId !== null) return candidateId;
    return candidates.find(c => c._id === candidateId) || {};
  };

  // Filter out passed/completed interviews
  const filteredInterviews = upcomingInterviews.filter(interview => 
    interview.status === 'scheduled' && interview.result === 'pending'
  );

  const downloadPhoneNumbers = () => {
    const data = filteredInterviews
      .map(interview => {
        const candidate = getCandidateDetails(interview.candidate);
        // Fallback to finding by ID if candidate object is partial or missing
        const fullCandidate = candidates.find(c => c._id === (candidate?._id || interview.candidate)) || candidate;
        
        if (!fullCandidate?.phone) {
             console.warn('Missing phone for candidate:', fullCandidate);
             return null;
        }
        return {
          'Name': fullCandidate.name || 'Unknown',
          'Phone': fullCandidate.phone
        };
      })
      .filter((item): item is { Name: string; Phone: string } => item !== null);

    if (data.length === 0) {
      toast.error('No phone numbers found to download');
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Phone Numbers");
    
    // Auto-width columns
    const maxNameLength = Math.max(...data.map(d => d.Name.length), 10);
    const maxPhoneLength = Math.max(...data.map(d => d.Phone.length), 15);
    worksheet['!cols'] = [
      { wch: maxNameLength + 2 },
      { wch: maxPhoneLength + 2 }
    ];

    XLSX.writeFile(workbook, `interview_candidates_${new Date().toISOString().split('T')[0]}.xlsx`);
  };

  if (loading && upcomingInterviews.length === 0) {
    // Keep rendering structure, just show loading in table body
  }

  return (
    <div className="space-y-6">
      <Meta title="Upcoming Interviews" />
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">Upcoming Interviews</h1>
            <p className="text-gray-500">{filteredInterviews.length} interview(s) scheduled</p>
        </div>
        <Button variant="default" className="bg-gray-900 text-white hover:bg-gray-800" onClick={downloadPhoneNumbers} disabled={filteredInterviews.length === 0}>
          <Download className="mr-2 h-4 w-4" />
          Download Phone Numbers
        </Button>
      </div>

      <div className="border rounded-lg bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Experience</TableHead>
              <TableHead>Age</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Status</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && upcomingInterviews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10">
                  <div className="flex justify-center items-center h-32">
                    <LoadingSpinner size="lg" />
                  </div>
                </TableCell>
              </TableRow>
            ) : filteredInterviews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10 text-gray-500">
                  No upcoming interviews found.
                </TableCell>
              </TableRow>
            ) : (
              filteredInterviews.map((interview) => {
                  const candidate = getCandidateDetails(interview.candidate);
                  const candidateData = candidates.find(c => c?._id === (candidate?._id || interview?.candidate)) || candidate;
                  
                  return (
                    <TableRow key={interview?._id}>
                      <TableCell className="font-medium">
                        <Link 
                          to={`/candidates/${candidateData?._id}`}
                          className="text-blue-600 hover:text-blue-800 hover:underline"
                        >
                          {candidateData?.name || 'Unknown'}
                        </Link>
                      </TableCell>
                      <TableCell>{candidateData?.email || 'N/A'}</TableCell>
                      <TableCell>{candidateData?.phone || 'N/A'}</TableCell>
                      <TableCell>{candidateData?.experience_years || candidateData?.yearsOfExperience || 'N/A'}</TableCell>
                      <TableCell>{candidateData?.age || 'N/A'}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {interview.type === 'first' ? '1st Round' : interview.type === 'second' ? '2nd Round' : interview.type}
                        </Badge>
                      </TableCell>
                      <TableCell>
                         <Badge variant={
                            interview.status === 'scheduled' ? 'default' : 'secondary'
                         }>
                            {interview.status}
                         </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {!isStaff && (
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Pass"
                              onClick={() => handleStatusUpdate(interview, 'passed')}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Fail"
                              onClick={() => handleStatusUpdate(interview, 'failed')}
                              className="text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => handleDelete(interview._id)}
                              className="text-gray-500 hover:text-red-600 hover:bg-red-50"
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </div>
                        )}
                      </TableCell>
                    </TableRow>
                  );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

export default UpcomingInterviews;

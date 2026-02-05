import { useEffect } from 'react';
import toast from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { fetchInterviews, deleteInterview, updateInterview } from '@/features/interviews/interviewSlice';
import { fetchCandidates, updateCandidateStatus } from '@/features/candidates/candidateSlice';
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
import { Trash2, CheckCircle, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';
import Meta from '@/components/shared/Meta';

const SecondInterviews = () => {
  const dispatch = useAppDispatch();
  const { interviews, loading } = useAppSelector((state) => state.interviews);
  const { candidates } = useAppSelector((state) => state.candidates);
  const { user } = useAppSelector((state) => state.auth);
  const isStaff = user?.role === 'staff';

  console.log(candidates, "second interviews")
  useEffect(() => {
    // Fetch all interviews
    dispatch(fetchInterviews({})); 
    dispatch(fetchCandidates({ limit: 1000 }));
  }, [dispatch]);

  const handleDelete = async (id: string) => {
    const interview = interviews.find(i => i._id === id);
    if (!interview) return;

    if (confirm('Are you sure you want to delete this interview?')) {
      try {
        // 1. Revert candidate status (for 2nd round, revert to passed_first)
        const candidateId = typeof interview.candidate === 'object' ? interview.candidate._id : interview.candidate;
        if (candidateId) {
            await dispatch(updateCandidateStatus({ 
                id: candidateId, 
                status: 'passed_first',
                suppressToast: true 
            })).unwrap();
        }

        // 2. Delete interview
        await dispatch(deleteInterview(id)).unwrap();

        // 3. Refresh
        dispatch(fetchInterviews({}));
        dispatch(fetchCandidates({ limit: 1000 }));
        toast.success('Interview deleted');
      } catch (error: any) {
        console.error('Failed to delete interview:', error);
        toast.error('Failed to delete interview');
      }
    }
  };

  const handleStatusUpdate = async (interviewId: string, candidateId: string, result: 'passed' | 'failed') => {
    if (!confirm(`Are you sure you want to mark this interview as ${result}?`)) return;

    try {
      // 1. Update Interview
      await dispatch(updateInterview({ 
        id: interviewId, 
        data: { 
          result, 
          status: 'completed' 
        },
        suppressToast: true
      })).unwrap();

      // 2. Update Candidate Status
      if (candidateId) {
        const newStatus = result === 'passed' ? 'passed_second' : 'rejected';
        await dispatch(updateCandidateStatus({ 
          id: candidateId, 
          status: newStatus,
          suppressToast: true
        })).unwrap();
      }

      toast.success(`Interview marked as ${result}`);

      // 3. Refresh data
      dispatch(fetchInterviews({}));
      dispatch(fetchCandidates({ limit: 1000 }));
      
    } catch (error: any) {
      console.error('Failed to update status:', error);
      toast.error(error?.message || 'Failed to update status');
    }
  };

  const getCandidateDetails = (candidateId: string | any) => {
    if (typeof candidateId === 'object') return candidateId;
    return candidates.find(c => c._id === candidateId) || {};
  };

  if (loading && interviews.length === 0) {
    // Keep rendering structure
  }

  // Filter: type second AND status scheduled AND result pending
  const secondInterviews = interviews.filter(i => 
    i.type === 'second' && 
    i.status === 'scheduled' && 
    i.result === 'pending'
  );

  return (
    <div className="space-y-6">
      <Meta title="Second Interviews" />
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">Second Round Interviews</h1>
            <p className="text-gray-500">{secondInterviews.length} interview(s) scheduled</p>
        </div>
      </div>

      <div className="border rounded-lg bg-white shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Phone</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Result</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading && interviews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10">
                  <div className="flex justify-center items-center h-32">
                    <LoadingSpinner size="lg" />
                  </div>
                </TableCell>
              </TableRow>
            ) : secondInterviews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-10 text-gray-500">
                  No upcoming second round interviews found.
                </TableCell>
              </TableRow>
            ) : (
              secondInterviews.map((interview) => {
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
                      <TableCell>
                        {new Date(interview.scheduledAt).toLocaleDateString()}
                      </TableCell>
                      <TableCell>
                         <Badge variant={
                            interview.status === 'completed' ? 'secondary' : 
                            interview.status === 'scheduled' ? 'default' : 'outline'
                         }>
                            {interview.status}
                         </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge variant={
                          interview.result === 'passed' ? 'success' : 
                          interview.result === 'failed' ? 'destructive' : 'secondary'
                        }>
                          {interview.result}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        {!isStaff && (
                          <div className="flex justify-end gap-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Pass"
                              onClick={() => handleStatusUpdate(interview._id, candidateData?._id, 'passed')}
                              className="text-green-600 hover:text-green-700 hover:bg-green-50"
                            >
                              <CheckCircle className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="icon"
                              title="Fail"
                              onClick={() => handleStatusUpdate(interview._id, candidateData?._id, 'failed')}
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

export default SecondInterviews;

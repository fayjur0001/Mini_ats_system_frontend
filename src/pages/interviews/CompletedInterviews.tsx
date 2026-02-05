import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { fetchInterviews } from '@/features/interviews/interviewSlice';
import { fetchCandidates } from '@/features/candidates/candidateSlice';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Link } from 'react-router-dom';
import Meta from '@/components/shared/Meta';

const CompletedInterviews = () => {
  const dispatch = useAppDispatch();
  const { interviews, loading } = useAppSelector((state) => state.interviews);
  const { candidates } = useAppSelector((state) => state.candidates);

  useEffect(() => {
    // Fetch all interviews since backend filtering is limited, and we filter client-side
    dispatch(fetchInterviews({})); 
    dispatch(fetchCandidates({ limit: 1000 }));
  }, [dispatch]);

  const getCandidateDetails = (candidateId: string | any) => {
    if (typeof candidateId === 'object') return candidateId;
    return candidates.find(c => c._id === candidateId) || {};
  };

  if (loading && interviews.length === 0) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Filter client-side: status completed OR result passed/failed (implies completed)
  const completedInterviews = interviews.filter(i => 
    i.status === 'completed' || 
    i.result === 'passed' || 
    i.result === 'failed'
  );

  return (
    <div className="space-y-6">
      <Meta title="Completed Interviews" />
      <div className="flex items-center justify-between">
        <div>
            <h1 className="text-2xl font-bold tracking-tight">Completed Interviews</h1>
            <p className="text-gray-500">{completedInterviews.length} interview(s) completed</p>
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
              <TableHead>Type</TableHead>
              <TableHead>Result</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {completedInterviews.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="text-center py-10 text-gray-500">
                  No completed interviews found.
                </TableCell>
              </TableRow>
            ) : (
              completedInterviews.map((interview) => {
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
                      <TableCell className="capitalize">{interview.type}</TableCell>
                      <TableCell>
                        <Badge variant={
                          interview.result === 'passed' ? 'success' :
                          interview.result === 'failed' ? 'destructive' : 'secondary'
                        }>
                          {interview.result}
                        </Badge>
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

export default CompletedInterviews;

import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { fetchCandidates } from '@/features/candidates/candidateSlice';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import Meta from '@/components/shared/Meta';

const CandidateStatus = () => {
  const dispatch = useAppDispatch();
  const { user } = useAppSelector((state) => state.auth);
  const { candidates, loading } = useAppSelector((state) => state.candidates);

  useEffect(() => {
    if (user?.email) {
      dispatch(fetchCandidates({ search: user.email }));
    }
  }, [dispatch, user]);

  const candidateInfo = candidates.find(c => c.email === user?.email);

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'applied': 'bg-blue-100 text-blue-800 hover:bg-blue-100',
      'scheduled_first': 'bg-purple-100 text-purple-800 hover:bg-purple-100',
      'passed_first': 'bg-green-100 text-green-800 hover:bg-green-100',
      'rejected_first': 'bg-red-100 text-red-800 hover:bg-red-100',
      'scheduled_second': 'bg-indigo-100 text-indigo-800 hover:bg-indigo-100',
      'passed_second': 'bg-emerald-100 text-emerald-800 hover:bg-emerald-100',
      'hired': 'bg-teal-100 text-teal-800 hover:bg-teal-100',
      'rejected': 'bg-rose-100 text-rose-800 hover:bg-rose-100',
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getStatusMessage = (status: string) => {
    const messages: Record<string, string> = {
      'applied': 'Your application has been received and is under review.',
      'scheduled_first': 'You have been scheduled for a first round interview. Please check your email for details.',
      'passed_first': 'Congratulations! You have passed the first round interview.',
      'rejected_first': 'Thank you for your interest. Unfortunately, we will not be proceeding with your application at this time.',
      'scheduled_second': 'You have been scheduled for a second round interview.',
      'passed_second': 'Congratulations! You have passed the second round interview.',
      'hired': 'Congratulations! You have been selected for the position.',
      'rejected': 'Thank you for your interest. Unfortunately, we will not be proceeding with your application.',
    };
    return messages[status] || 'Status update available.';
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto mt-8">
      <Meta title="Application Status" />
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Application Status</h1>
        <p className="text-sm text-gray-500">Track the progress of your application.</p>
      </div>

      {candidateInfo ? (
        <Card className="border-t-4 border-t-blue-500 shadow-sm">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Current Status</span>
              <Badge className={getStatusColor(candidateInfo.status) + " text-sm px-3 py-1"}>
                {candidateInfo.status.replace(/_/g, ' ').toUpperCase()}
              </Badge>
            </CardTitle>
            <CardDescription>
                Last updated: {candidateInfo.updatedAt && !isNaN(new Date(candidateInfo.updatedAt).getTime()) ? new Date(candidateInfo.updatedAt).toLocaleDateString() : 'N/A'}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="p-4 bg-gray-50 rounded-lg border border-gray-100">
                <p className="text-gray-700 font-medium">
                    {getStatusMessage(candidateInfo.status)}
                </p>
            </div>
            
            {candidateInfo.notes && (
              <div className="mt-4">
                <span className="text-sm font-medium text-gray-500 block mb-1">Additional Notes:</span>
                <p className="text-sm text-gray-900 bg-white p-3 rounded border">{candidateInfo.notes}</p>
              </div>
            )}
            
            <div className="grid grid-cols-2 gap-4 mt-6 text-sm">
                <div>
                    <span className="text-gray-500 block">Candidate Name</span>
                    <span className="font-medium">{candidateInfo.name}</span>
                </div>
                <div>
                    <span className="text-gray-500 block">Email</span>
                    <span className="font-medium">{candidateInfo.email}</span>
                </div>
                <div>
                    <span className="text-gray-500 block">Phone</span>
                    <span className="font-medium">{candidateInfo.phone}</span>
                </div>
                 <div>
                    <span className="text-gray-500 block">Experience</span>
                    <span className="font-medium">{candidateInfo.yearsOfExperience} Years</span>
                </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card>
            <CardContent className="flex flex-col items-center justify-center h-64 text-center">
                <div className="bg-gray-100 p-4 rounded-full mb-4">
                    <span className="text-4xl">?</span>
                </div>
                <h3 className="text-lg font-medium text-gray-900">No Application Found</h3>
                <p className="text-gray-500 mt-2 max-w-sm">
                    We couldn't find an application associated with {user?.email}. 
                    If you haven't applied yet, please contact the recruitment team.
                </p>
            </CardContent>
        </Card>
      )}
    </div>
  );
};

export default CandidateStatus;

import { useEffect, useState } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { fetchInterviews, updateInterview } from '@/features/interviews/interviewSlice';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Link, useNavigate } from 'react-router-dom';
import { Plus, Video, Calendar as CalendarIcon, Check, X } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { format, isPast } from 'date-fns';
import { Badge } from '@/components/ui/badge';
import Meta from '@/components/shared/Meta';

const Interviews = () => {
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const { interviews, loading } = useAppSelector((state) => state.interviews);
  const { user } = useAppSelector((state) => state.auth);
  const isStaff = user?.role === 'staff';
  const [activeTab, setActiveTab] = useState('all');
console.log(interviews, "interviews")
  useEffect(() => {
    dispatch(fetchInterviews({}));
  }, [dispatch]);

  const handleUpdateResult = async (id: string, result: 'passed' | 'failed') => {
      await dispatch(updateInterview({ 
          id, 
          data: { 
              result,
              status: 'completed'
          }
      }));
  };

  const handleScheduleSecond = (candidateId: string) => {
      navigate(`/interviews/schedule?candidateId=${candidateId}&type=second`);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const filteredInterviews = interviews.filter(interview => {
      if (activeTab === 'second_round') {
          return interview.type === 'second';
      }
      if (activeTab === 'completed') {
          return interview.status === 'completed' || (interview.status === 'scheduled' && isPast(new Date(interview.scheduledAt)));
      }
      if (activeTab === 'passed') return interview.result === 'passed';
      if (activeTab === 'rejected') return interview.result === 'failed'; // 'failed' maps to 'rejected'
      return true;
  });

  const renderInterviewCard = (interview: any) => {
      const isExpired = isPast(new Date(interview.scheduledAt));
      const showActions = !isStaff && (interview.status === 'completed' || isExpired) && interview.result === 'pending';

      return (
        <Card key={interview._id}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div className="space-y-1">
                <h3 className="font-semibold text-lg">
                  {typeof interview?.candidate === 'object' ? interview?.candidate?.name : 'Unknown Candidate'}
                </h3>
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <CalendarIcon className="h-4 w-4" />
                  {format(new Date(interview.scheduledAt), 'PPP p')}
                </div>
                {interview.result !== 'pending' && (
                    <div className="text-sm font-medium">
                        Result: <span className={interview.result === 'passed' ? 'text-green-600' : 'text-red-600'}>
                            {interview.result.toUpperCase()}
                        </span>
                    </div>
                )}
              </div>
              <div className="flex items-center gap-4">
                <Badge className={getStatusColor(interview.status)}>
                  {interview.status}
                </Badge>
                
                {showActions && (
                    <div className="flex gap-2">
                        <Button size="sm" variant="default" className="bg-green-600 hover:bg-green-700" onClick={() => handleUpdateResult(interview._id, 'passed')}>
                            <Check className="w-4 h-4 mr-1" /> Pass
                        </Button>
                        <Button size="sm" variant="destructive" onClick={() => handleUpdateResult(interview._id, 'failed')}>
                            <X className="w-4 h-4 mr-1" /> Reject
                        </Button>
                    </div>
                )}

                {!isStaff && interview.result === 'passed' && interview.type === 'first' && (
                     <Button size="sm" variant="outline" onClick={() => handleScheduleSecond(interview.candidate?._id || interview.candidate)}>
                         Schedule 2nd Round
                     </Button>
                )}

                {!isStaff && interview.result === 'passed' && interview.type === 'second' && (
                     <div className="text-sm text-green-600 font-medium flex items-center">
                         <Check className="w-4 h-4 mr-1" /> Passed 2nd Round
                     </div>
                )}

                {interview.meetingLink && interview.status === 'scheduled' && !isExpired && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={interview.meetingLink} target="_blank" rel="noopener noreferrer">
                      <Video className="mr-2 h-4 w-4" />
                      Join
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </CardContent>
        </Card>
      );
  };

  if (loading && interviews.length === 0) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Meta title="Interviews" />
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Interviews</h1>
          <p className="text-sm text-gray-500">Manage scheduled interviews</p>
        </div>
        {!isStaff && (
          <Button asChild>
            <Link to="/interviews/schedule">
              <Plus className="mr-2 h-4 w-4" />
              Schedule Interview
            </Link>
          </Button>
        )}
      </div>

      <Tabs defaultValue="all" value={activeTab} onValueChange={setActiveTab}>
          <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="second_round">2nd Round</TabsTrigger>
              <TabsTrigger value="completed">Completed/Pending Action</TabsTrigger>
              <TabsTrigger value="passed">Passed</TabsTrigger>
              <TabsTrigger value="rejected">Rejected</TabsTrigger>
          </TabsList>
          
          <div className="mt-4 grid gap-4">
            {filteredInterviews.length === 0 ? (
              <div className="text-center py-12 bg-white rounded-lg border border-dashed">
                <CalendarIcon className="mx-auto h-12 w-12 text-gray-400" />
                <h3 className="mt-2 text-sm font-semibold text-gray-900">No interviews found</h3>
              </div>
            ) : (
              filteredInterviews.map(renderInterviewCard)
            )}
          </div>
      </Tabs>
    </div>
  );
};

export default Interviews;

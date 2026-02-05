import { useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { scheduleInterview } from '@/features/interviews/interviewSlice';
import { fetchCandidates } from '@/features/candidates/candidateSlice';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import Meta from '@/components/shared/Meta';

const scheduleSchema = z.object({
  candidateId: z.string().min(1, 'Candidate is required'),
  type: z.enum(['first', 'second']),
  scheduledAt: z.string().min(1, 'Date and time is required'),
  duration: z.coerce.number().min(15, 'Duration must be at least 15 minutes'),
  meetingPlatform: z.enum(['zoom', 'google_meet', 'teams', 'other']),
  meetingLink: z.string().url('Invalid URL').optional().or(z.literal('')),
});

type ScheduleFormValues = z.infer<typeof scheduleSchema>;

const ScheduleInterview = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { candidates } = useAppSelector((state) => state.candidates);
  const { loading } = useAppSelector((state) => state.interviews);
  
  const preselectedCandidateId = searchParams.get('candidateId');
  const candidateIdsParam = searchParams.get('candidateIds');
  const candidateIds = candidateIdsParam ? candidateIdsParam.split(',') : [];
  const isBulk = candidateIds.length > 0;

  useEffect(() => {
    if (candidates.length === 0) {
      dispatch(fetchCandidates({ limit: 100 }));
    }
  }, [dispatch, candidates.length]);

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm<ScheduleFormValues>({
    resolver: zodResolver(scheduleSchema) as any,
    defaultValues: {
      candidateId: preselectedCandidateId || (isBulk ? candidateIds[0] : ''),
      type: (searchParams.get('type') as 'first' | 'second') || 'first',
      duration: 30,
      meetingPlatform: 'google_meet',
    },
  });

  const meetingPlatform = watch('meetingPlatform');

  const onSubmit = async (data: ScheduleFormValues) => {
    console.log('Form submitted with data:', data);
    
    if (isBulk) {
        // Bulk schedule
        console.log('Processing bulk schedule for IDs:', candidateIds);
        const promises = candidateIds.map(id => {
            console.log('Dispatching schedule for candidate:', id);
            return dispatch(scheduleInterview({
                 candidate: id,
                 candidateId: id, // Send both to handle different backend expectations
                 type: data.type,
                 scheduledAt: data.scheduledAt,
                duration: data.duration,
                meetingPlatform: data.meetingPlatform,
                meetingLink: data.meetingLink,
            }));
        });
        
        await Promise.all(promises);
        navigate('/interviews');
    } else {
        console.log('Dispatching single schedule for candidate:', data.candidateId);
        const result = await dispatch(scheduleInterview({
            candidate: data.candidateId,
            candidateId: data.candidateId, // Send both to handle different backend expectations
            type: data.type,
            scheduledAt: data.scheduledAt,
            duration: data.duration,
            meetingPlatform: data.meetingPlatform,
            meetingLink: data.meetingLink,
        }));

        if (scheduleInterview.fulfilled.match(result)) {
            navigate('/interviews');
        }
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Meta title="Schedule Interview" />
      <Card>
        <CardHeader>
          <CardTitle>Schedule Interview</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="candidateId">Candidate</Label>
              {isBulk ? (
                 <div className="p-2 bg-gray-100 rounded text-sm text-gray-700">
                    Scheduling for <strong>{candidateIds.length}</strong> selected candidates
                    <input type="hidden" {...register('candidateId')} />
                 </div>
              ) : (
                  <>
                  <select
                    id="candidateId"
                    className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                    {...register('candidateId')}
                    disabled={!!preselectedCandidateId}
                  >
                    <option value="">Select a candidate</option>
                    {candidates.map((candidate) => (
                      <option key={candidate._id} value={candidate._id}>
                        {candidate.name}
                      </option>
                    ))}
                  </select>
                  {errors.candidateId && (
                    <p className="text-sm text-red-500">{errors.candidateId.message}</p>
                  )}
                  </>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="type">Interview Type</Label>
                <select
                  id="type"
                  className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  {...register('type')}
                >
                  <option value="first">First Round</option>
                  <option value="second">Second Round</option>
                </select>
                {errors.type && (
                  <p className="text-sm text-red-500">{errors.type.message}</p>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="duration">Duration (minutes)</Label>
                <Input
                  id="duration"
                  type="number"
                  {...register('duration')}
                />
                {errors.duration && (
                  <p className="text-sm text-red-500">{errors.duration.message}</p>
                )}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="scheduledAt">Date & Time</Label>
              <Input
                id="scheduledAt"
                type="datetime-local"
                {...register('scheduledAt')}
                onClick={(e) => {
                    try {
                        // Explicitly cast to any to avoid TS errors if showPicker isn't in the types yet
                        // or HTMLInputElement if the environment supports it
                        const input = e.target as HTMLInputElement;
                        if (typeof input.showPicker === 'function') {
                            input.showPicker();
                        }
                    } catch (error) {
                        // Ignore errors if showPicker is not supported or fails
                        console.debug('showPicker not supported', error);
                    }
                }}
                className="cursor-pointer" 
              />
              {errors.scheduledAt && (
                <p className="text-sm text-red-500">{errors.scheduledAt.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="meetingPlatform">Platform</Label>
              <select
                id="meetingPlatform"
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                {...register('meetingPlatform')}
              >
                <option value="google_meet">Google Meet</option>
                <option value="zoom">Zoom</option>
                <option value="teams">Microsoft Teams</option>
                <option value="other">Other</option>
              </select>
              {errors.meetingPlatform && (
                <p className="text-sm text-red-500">{errors.meetingPlatform.message}</p>
              )}
            </div>

            {meetingPlatform !== 'other' && (
              <div className="space-y-2">
                <Label htmlFor="meetingLink">Meeting Link</Label>
                <Input
                  id="meetingLink"
                  type="url"
                  placeholder="https://..."
                  {...register('meetingLink')}
                />
                {errors.meetingLink && (
                  <p className="text-sm text-red-500">{errors.meetingLink.message}</p>
                )}
              </div>
            )}

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline" onClick={() => navigate('/interviews')}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? (
                  <>
                    <LoadingSpinner size="sm" className="mr-2" />
                    Scheduling...
                  </>
                ) : (
                  'Schedule Interview'
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default ScheduleInterview;

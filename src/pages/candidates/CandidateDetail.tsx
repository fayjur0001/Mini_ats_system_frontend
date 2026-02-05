import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { getCandidateById } from '@/features/candidates/candidateSlice';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowLeft, Mail, Phone, Calendar, Briefcase, GraduationCap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import Meta from '@/components/shared/Meta';

const CandidateDetail = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { selectedCandidate: candidate, loading, error } = useAppSelector(
    (state) => state.candidates
  );
  const { user } = useAppSelector((state) => state.auth);
  const isStaff = user?.role === 'staff';
console.log(candidate, "candidate details")
  useEffect(() => {
    if (id) {
      dispatch(getCandidateById(id));
    }
  }, [dispatch, id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (error || !candidate) {
    return (
      <div className="flex flex-col items-center justify-center h-96 gap-4">
        <p className="text-red-500">{error || 'Candidate not found'}</p>
        <Button onClick={() => navigate('/candidates')}>Back to Candidates</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Meta title={candidate.name} />
      <Button variant="ghost" onClick={() => navigate('/candidates')} className="pl-0">
        <ArrowLeft className="mr-2 h-4 w-4" />
        Back to Candidates
      </Button>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">{candidate.name}</h1>
          <div className="flex items-center gap-2 mt-2">
            <Badge variant="outline">{candidate.status.replace(/_/g, ' ')}</Badge>
            <span className="text-sm text-gray-500">
              Applied on {format(new Date(candidate.createdAt), 'PPP')}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          {!isStaff && (
            <Button onClick={() => navigate(`/interviews/schedule?candidateId=${candidate._id}`)}>
              Schedule Interview
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <CardHeader>
            <CardTitle>Professional Experience</CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="flex items-start gap-4">
              <Briefcase className="h-5 w-5 text-gray-500 mt-1" />
              <div>
                <h3 className="font-medium">Total Experience</h3>
                <p className="text-gray-600">{candidate?.yearsOfExperience} years</p>
              </div>
            </div>
            
            <div className="space-y-4">
              <h3 className="font-medium flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-gray-500" />
                Education & Experience
              </h3>
              {candidate?.institutes?.map((inst, index) => (
                <div key={index} className="border-l-2 border-gray-200 pl-4 ml-2">
                  <h4 className="font-medium">{inst.name}</h4>
                  <p className="text-sm text-gray-600">{inst.position}</p>
                  <p className="text-xs text-gray-500">{inst.duration}</p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="font-medium mb-2">Skills</h3>
              <div className="flex flex-wrap gap-2">
                {candidate?.skills.map((skill, index) => (
                  <Badge key={index} variant="secondary">
                    {skill}
                  </Badge>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              <Mail className="h-4 w-4 text-gray-500" />
              <a href={`mailto:${candidate.email}`} className="text-blue-600 hover:underline">
                {candidate.email}
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Phone className="h-4 w-4 text-gray-500" />
              <a href={`tel:${candidate.phone}`} className="text-blue-600 hover:underline">
                {candidate.phone}
              </a>
            </div>
            <div className="flex items-center gap-3">
              <Calendar className="h-4 w-4 text-gray-500" />
              <span>{candidate.age} years old</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CandidateDetail;

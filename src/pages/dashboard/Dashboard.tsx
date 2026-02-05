import { useEffect, useMemo } from 'react';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { fetchDashboardStats } from '@/features/dashboard/dashboardSlice';
import { fetchCandidates } from '@/features/candidates/candidateSlice';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Users, Calendar, UserCheck, Briefcase } from 'lucide-react';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import Meta from '@/components/shared/Meta';

const Dashboard = () => {
  const dispatch = useAppDispatch();
  const { stats, loading: statsLoading } = useAppSelector((state) => state.dashboard);
  const { candidates } = useAppSelector((state) => state.candidates);

  useEffect(() => {
    dispatch(fetchDashboardStats());
    // Fetch candidates to calculate average age (fetching 100 to get a good sample)
    dispatch(fetchCandidates({ limit: 100 }));
  }, [dispatch]);

  const calculations = useMemo(() => {
    if (!stats?.statusDistribution) return null;

    const dist = stats.statusDistribution;
    const getCount = (status: string) => dist.find((d: any) => d.status === status)?.count || 0;

    const passed = getCount('passed_first') + getCount('passed_second');
    const rejected = getCount('rejected') + getCount('rejected_first');
    const hired = getCount('hired');
    const newApps = getCount('applied');
    const scheduled = getCount('scheduled_first') + getCount('scheduled_second');
    
    // For chart data
    const chartData = [
      { name: 'New', value: newApps, color: '#9CA3AF' }, // Gray
      { name: 'Scheduled', value: getCount('scheduled_first'), color: '#3B82F6' }, // Blue
      { name: 'Interviewed', value: getCount('interviewed') || 0, color: '#F59E0B' }, // Orange (Assuming 'interviewed' status exists or using placeholder)
      { name: 'Passed', value: passed, color: '#10B981' }, // Green
      { name: 'Rejected', value: rejected, color: '#EF4444' }, // Red
      { name: '2nd Interview', value: getCount('scheduled_second'), color: '#A8A29E' }, // Taupe/Grayish
      { name: 'Hired', value: hired, color: '#22C55E' }, // Bright Green
    ].filter(item => item.value > 0);

    return { passed, rejected, hired, newApps, scheduled, chartData };
  }, [stats]);

  const averageAge = useMemo(() => {
    if (!candidates || candidates.length === 0) return 0;
    const totalAge = candidates.reduce((sum, c) => sum + (c.age || 0), 0);
    return (totalAge / candidates.length).toFixed(1); // One decimal place
  }, [candidates]);

  if (statsLoading && !stats) {
    return (
      <div className="flex justify-center items-center h-96">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  // Animation classes
  const fadeIn = "animate-in fade-in duration-700 ease-in-out";
  const slideUp = "animate-in slide-in-from-bottom-4 duration-700 ease-out";
  const staggeredDelay = (index: number) => ({ animationDelay: `${index * 150}ms`, animationFillMode: 'both' });

  // Custom Doughnut Chart Component
  const DoughnutChart = ({ data }: { data: any[] }) => {
    const total = data.reduce((sum, item) => sum + item.value, 0);
    let cumulativePercent = 0;

    if (total === 0) {
      return (
        <div className="flex items-center justify-center h-64 text-gray-400">
          No data available
        </div>
      );
    }

    const slices = data.map((item, index) => {
      const startPercent = cumulativePercent;
      const percent = item.value / total;
      cumulativePercent += percent;
      
      const x1 = Math.cos(2 * Math.PI * startPercent);
      const y1 = Math.sin(2 * Math.PI * startPercent);
      const x2 = Math.cos(2 * Math.PI * cumulativePercent);
      const y2 = Math.sin(2 * Math.PI * cumulativePercent);
      
      const largeArcFlag = percent > 0.5 ? 1 : 0;
      
      const pathData = [
        `M ${x1} ${y1}`, // Move
        `A 1 1 0 ${largeArcFlag} 1 ${x2} ${y2}`, // Arc
        `L 0 0`, // Line to center
      ].join(' ');

      return (
        <path
          key={index}
          d={pathData}
          fill={item.color}
          className="hover:opacity-80 transition-opacity cursor-pointer"
        />
      );
    });

    return (
      <div className="relative h-64 w-64 mx-auto">
        <svg viewBox="-1.2 -1.2 2.4 2.4" className="transform -rotate-90 w-full h-full">
          {slices}
          {/* Inner circle to make it a doughnut */}
          <circle cx="0" cy="0" r="0.6" fill="white" />
        </svg>
      </div>
    );
  };

  return (
    <div className={`space-y-6 ${fadeIn}`}>
      <Meta title="Dashboard" />
      <div>
        <h1 className="text-3xl font-bold tracking-tight text-gray-900">Dashboard</h1>
        <p className="text-gray-500">Overview of your recruitment pipeline</p>
      </div>

      {/* Top Stats Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Total Candidates */}
        <Card className={`hover:shadow-md transition-all hover:-translate-y-1 ${slideUp}`} style={staggeredDelay(0)}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-500">Total Candidates</CardTitle>
            <Users className="h-4 w-4 text-gray-400" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats?.totalCandidates || 0}</div>
            <p className="text-xs text-gray-500">All applications</p>
          </CardContent>
        </Card>

        {/* Upcoming Interviews */}
        <Card className={`bg-blue-50/50 border-blue-100 hover:shadow-md transition-all hover:-translate-y-1 ${slideUp}`} style={staggeredDelay(1)}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Upcoming Interviews</CardTitle>
            <Calendar className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{stats?.interviewScheduled || 0}</div>
            <p className="text-xs text-gray-500">Scheduled for interview</p>
          </CardContent>
        </Card>

        {/* Passed Candidates */}
        <Card className={`bg-green-50/50 border-green-100 hover:shadow-md transition-all hover:-translate-y-1 ${slideUp}`} style={staggeredDelay(2)}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Passed Candidates</CardTitle>
            <UserCheck className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{calculations?.passed || 0}</div>
            <p className="text-xs text-gray-500">Ready for next round</p>
          </CardContent>
        </Card>

        {/* Hired */}
        <Card className={`bg-emerald-50/50 border-emerald-100 hover:shadow-md transition-all hover:-translate-y-1 ${slideUp}`} style={staggeredDelay(3)}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-gray-600">Hired</CardTitle>
            <Briefcase className="h-4 w-4 text-emerald-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-gray-900">{calculations?.hired || 0}</div>
            <p className="text-xs text-gray-500">Successfully hired</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Candidate Pipeline Chart */}
        <Card className={`${slideUp}`} style={staggeredDelay(4)}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-lg">📈</span> Candidate Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col items-center justify-center py-4">
              <DoughnutChart data={calculations?.chartData || []} />
              
              {/* Legend */}
              <div className="mt-6 flex flex-wrap justify-center gap-x-4 gap-y-2 text-sm">
                {calculations?.chartData.map((item, index) => (
                  <div key={index} className="flex items-center">
                    <span 
                      className="w-3 h-3 mr-2 inline-block rounded-sm" 
                      style={{ backgroundColor: item.color }}
                    ></span>
                    <span className="text-gray-600">{item.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Stats Panel */}
        <Card className={`${slideUp}`} style={staggeredDelay(5)}>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <span className="text-lg">🕒</span> Quick Stats
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center hover:bg-gray-100 transition-colors">
              <span className="text-gray-600">Average Experience</span>
              <span className="font-semibold">{stats?.averageExperience || 0} years</span>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center hover:bg-gray-100 transition-colors">
              <span className="text-gray-600">Average Age</span>
              <span className="font-semibold">{averageAge} years</span>
            </div>
            
            <div className="bg-gray-50 p-4 rounded-lg flex justify-between items-center hover:bg-gray-100 transition-colors">
              <span className="text-gray-600">New Applications</span>
              <span className="font-semibold">{calculations?.newApps || 0}</span>
            </div>
            
            <div className="bg-red-50 p-4 rounded-lg flex justify-between items-center hover:bg-red-100 transition-colors">
              <span className="text-gray-600">Rejected</span>
              <span className="font-semibold text-red-600">{calculations?.rejected || 0}</span>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;

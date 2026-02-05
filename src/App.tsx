// src/App.tsx
import { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { useAppDispatch, useAppSelector } from '@/app/store';
import { getCurrentUser } from '@/features/auth/authSlice';
import Layout from '@/components/layout/Layout';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import LoadingSpinner from '@/components/shared/LoadingSpinner';
import Cookies from 'js-cookie';

// Auth Pages
import Login from '@/pages/auth/Login';
import Register from '@/pages/auth/Register';

// Dashboard Pages
import Dashboard from '@/pages/dashboard/Dashboard';

// Candidate Pages
import Candidates from '@/pages/candidates/Candidates';
import CandidateDetail from '@/pages/candidates/CandidateDetail';
import ImportCandidates from '@/pages/candidates/ImportCandidates';
import CandidateStatus from '@/pages/candidates/CandidateStatus';

// Interview Pages
import Interviews from '@/pages/interviews/Interviews';
import ScheduleInterview from '@/pages/interviews/ScheduleInterview';
import UpcomingInterviews from '@/pages/interviews/UpcomingInterviews';
import CompletedInterviews from '@/pages/interviews/CompletedInterviews';
import SecondInterviews from '@/pages/interviews/SecondInterviews';

// Profile Page
import Profile from '@/pages/profile/Profile';

function App() {
  const dispatch = useAppDispatch();
  const { isAuthenticated, loading } = useAppSelector((state) => state.auth);

  useEffect(() => {
    const token = Cookies.get('token');
    if (token) {
      dispatch(getCurrentUser());
    }
  }, [dispatch]);

  if (loading && Cookies.get('token')) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route
          path="/login"
          element={
            !isAuthenticated ? <Login /> : <Navigate to="/dashboard" />
          }
        />
        <Route
          path="/register"
          element={
            !isAuthenticated ? <Register /> : <Navigate to="/dashboard" />
          }
        />

        {/* Protected Routes for Admin and Staff */}
        <Route element={<ProtectedRoute allowedRoles={['admin', 'staff']} />}>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" />} />
            <Route path="dashboard" element={<Dashboard />} />
            
            {/* Candidate Routes */}
        <Route path="candidates">
          <Route index element={<Candidates />} />
          <Route path="passed" element={<Candidates initialFilter="passed" />} />
          <Route path="rejected" element={<Candidates initialFilter="rejected" />} />
          <Route path="hired" element={<Candidates initialFilter="hired" />} />
          <Route element={<ProtectedRoute allowedRoles={['admin', 'staff']} />}>
            <Route path="import" element={<ImportCandidates />} />
          </Route>
          <Route path=":id" element={<CandidateDetail />} />
        </Route>
            
            {/* Interview Routes */}
            <Route path="interviews">
              <Route index element={<Interviews />} />
              <Route element={<ProtectedRoute allowedRoles={['admin']} />}>
                <Route path="schedule" element={<ScheduleInterview />} />
              </Route>
              <Route path="upcoming" element={<UpcomingInterviews />} />
              <Route path="completed" element={<CompletedInterviews />} />
              <Route path="second" element={<SecondInterviews />} />
            </Route>
          </Route>
        </Route>

        {/* Protected Routes for All Authenticated Users */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Layout />}>
             {/* Profile */}
            <Route path="profile" element={<Profile />} />
            {/* Candidate Status */}
            <Route path="status" element={<CandidateStatus />} />
          </Route>
        </Route>

        {/* 404 Route */}
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
      
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#363636',
            color: '#fff',
          },
          success: {
            duration: 3000,
            iconTheme: {
              primary: '#10b981',
              secondary: '#fff',
            },
          },
          error: {
            duration: 4000,
            iconTheme: {
              primary: '#ef4444',
              secondary: '#fff',
            },
          },
        }}
      />
    </>
  );
}

export default App;
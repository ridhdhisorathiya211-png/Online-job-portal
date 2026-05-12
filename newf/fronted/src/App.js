import React, { useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Layout/Navbar';

// Pages
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import BrowseJobs from './pages/BrowseJobs';
import JobDetails from './pages/JobDetails';
import ApplyJob from './pages/ApplyJob';
import Profile from './pages/Profile';
import EmployerDashboard from './pages/EmployerDashboard';
import MyApplications from './pages/MyApplications';
import AdminDashboard from './pages/AdminDashboard';
import SavedJobs from './pages/SavedJobs';
import PostJob from './pages/PostJob';
import MyJobs from './pages/MyJobs';
import EditJob from './pages/EditJob';
import ManageUsers from './pages/ManageUsers';
import ManageEmployers from './pages/ManageEmployers';
import AllJobs from './pages/AllJobs';
import JobModeration from './pages/JobModeration';
import Reports from './pages/Reports';
import ManageCandidates from './pages/ManageCandidates';
import Applicants from './pages/Applicants';
import HiringHistory from './pages/HiringHistory';
import AdminLogin from './pages/AdminLogin';
import { getDefaultRoute } from './utils/roleRoutes';

// Private Route
function PrivateRoute({ children, allowedRoles }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }

  return children;
}

function PublicRoute({ children }) {
  const { user } = useAuth();

  if (user) {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }

  return children;
}

function GuestOrJobSeekerRoute({ children }) {
  const { user } = useAuth();

  if (user && user.role !== 'jobseeker') {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }

  return children;
}

function RootRoute() {
  const { user } = useAuth();

  if (user) {
    return <Navigate to={getDefaultRoute(user.role)} replace />;
  }

  return <Home />;
}

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [pathname]);

  return null;
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <ScrollToTop />
        <Navbar />

        <div className="relative isolate overflow-x-hidden">
          <Routes>
            {/* PUBLIC */}
            <Route path="/" element={<RootRoute />} />
            <Route
              path="/login"
              element={
                <PublicRoute>
                  <Login />
                </PublicRoute>
              }
            />
            <Route
              path="/admin-login"
              element={
                <PublicRoute>
                  <AdminLogin />
                </PublicRoute>
              }
            />
            <Route
              path="/register"
              element={
                <PublicRoute>
                  <Register />
                </PublicRoute>
              }
            />
            <Route
              path="/jobs"
              element={
                <GuestOrJobSeekerRoute>
                  <BrowseJobs />
                </GuestOrJobSeekerRoute>
              }
            />
            <Route
              path="/jobs/:id"
              element={
                <GuestOrJobSeekerRoute>
                  <JobDetails />
                </GuestOrJobSeekerRoute>
              }
            />
            <Route
              path="/apply/:id"
              element={
                <PrivateRoute allowedRoles={['jobseeker']}>
                  <ApplyJob />
                </PrivateRoute>
              }
            />

            {/* JOB SEEKER */}
            <Route
              path="/jobseeker/dashboard"
              element={
                <PrivateRoute allowedRoles={['jobseeker']}>
                  <Home />
                </PrivateRoute>
              }
            />
            <Route
              path="/jobseeker/applications"
              element={
                <PrivateRoute allowedRoles={['jobseeker']}>
                  <MyApplications />
                </PrivateRoute>
              }
            />
            <Route
              path="/jobseeker/profile"
              element={
                <PrivateRoute allowedRoles={['jobseeker']}>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="/jobseeker/saved-jobs"
              element={
                <PrivateRoute allowedRoles={['jobseeker']}>
                  <SavedJobs />
                </PrivateRoute>
              }
            />
            <Route path="/jobseeker" element={<Navigate to="/jobseeker/dashboard" replace />} />

            {/* EMPLOYER */}
            <Route
              path="/employer/dashboard"
              element={
                <PrivateRoute allowedRoles={['employer']}>
                  <EmployerDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/employer/post-job"
              element={
                <PrivateRoute allowedRoles={['employer']}>
                  <PostJob />
                </PrivateRoute>
              }
            />
            <Route
              path="/employer/manage-jobs"
              element={
                <PrivateRoute allowedRoles={['employer']}>
                  <MyJobs />
                </PrivateRoute>
              }
            />
            <Route
              path="/employer/edit-job/:jobId"
              element={
                <PrivateRoute allowedRoles={['employer']}>
                  <EditJob />
                </PrivateRoute>
              }
            />
            <Route
              path="/employer/profile"
              element={
                <PrivateRoute allowedRoles={['employer']}>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="/employer/candidates"
              element={
                <PrivateRoute allowedRoles={['employer']}>
                  <ManageCandidates />
                </PrivateRoute>
              }
            />
            <Route
              path="/employer/jobs/:jobId/applicants"
              element={
                <PrivateRoute allowedRoles={['employer']}>
                  <Applicants />
                </PrivateRoute>
              }
            />
            <Route
              path="/employer/hiring-history"
              element={
                <PrivateRoute allowedRoles={['employer']}>
                  <HiringHistory />
                </PrivateRoute>
              }
            />
            <Route path="/employer" element={<Navigate to="/employer/dashboard" replace />} />

            {/* ADMIN */}
            <Route
              path="/admin/dashboard"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AdminDashboard />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/profile"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <Profile />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/manage-users"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <ManageUsers />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/manage-employers"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <ManageEmployers />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/all-jobs"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <AllJobs />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/jobs/edit/:jobId"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <EditJob />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/job-moderation"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <JobModeration />
                </PrivateRoute>
              }
            />
            <Route
              path="/admin/reports"
              element={
                <PrivateRoute allowedRoles={['admin']}>
                  <Reports />
                </PrivateRoute>
              }
            />
            <Route path="/admin" element={<Navigate to="/admin/dashboard" replace />} />

            <Route path="/dashboard" element={<RoleRedirect />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </div>

        <ToastContainer
          position="top-right"
          autoClose={3200}
          closeOnClick
          pauseOnHover
          newestOnTop
          theme="colored"
        />
      </AuthProvider>
    </Router>
  );
}

// Redirect
function RoleRedirect() {
  const { user } = useAuth();

  if (user) return <Navigate to={getDefaultRoute(user.role)} replace />;

  return <Navigate to="/login" replace />;
}

export default App;

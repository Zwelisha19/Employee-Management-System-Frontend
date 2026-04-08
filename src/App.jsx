import { Routes, Route, Navigate, useLocation } from 'react-router-dom'; // ← Add useLocation
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Import pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import EmployeeDashboard from './pages/EmployeeDashboard';
import Employees from './pages/Employees';
import EmployeeForm from './pages/EmployeeForm'; 
import LeaveRequests from './pages/LeaveRequests';
import Reports from './pages/Reports';
import EmployeeProfile from './pages/EmployeeProfile';

function AppContent() {
  const { user, loading } = useAuth();
  const location = useLocation(); // ← Add this

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<Login />} />
      
      {/* Admin Routes */}
      <Route 
        path="/admin/dashboard" 
        element={
          user?.role === 'admin' ? 
          <AdminDashboard /> : 
          <Navigate to="/login" state={{ from: location }} replace />
        } 
      />
      
      <Route 
        path="/admin/employees" 
        element={
          user?.role === 'admin' ? 
          <Employees /> : 
          <Navigate to="/login" state={{ from: location }} replace />
        } 
      />
      
      <Route 
        path="/admin/employees/add" 
        element={
          user?.role === 'admin' ? 
          <EmployeeForm /> : 
          <Navigate to="/login" state={{ from: location }} replace />
        } 
      />
      
      <Route 
        path="/admin/employees/edit/:id" 
        element={
          user?.role === 'admin' ? 
          <EmployeeForm /> : 
          <Navigate to="/login" state={{ from: location }} replace />
        } 
      />
      
      <Route 
        path="/admin/leave-requests" 
        element={
          user?.role === 'admin' ? 
          <LeaveRequests /> : 
          <Navigate to="/login" state={{ from: location }} replace />
        } 
      />
      
      <Route 
        path="/admin/reports" 
        element={
          user?.role === 'admin' ? 
          <Reports /> : 
          <Navigate to="/login" state={{ from: location }} replace />
        } 
      />
      
      {/* Employee Routes */}
      <Route 
        path="/employee/dashboard" 
        element={
          user?.role === 'employee' ? 
          <EmployeeDashboard /> : 
          <Navigate to="/login" state={{ from: location }} replace />
        } 
      />
      
      <Route 
        path="/employee/profile" 
        element={
          user?.role === 'employee' ? 
          <EmployeeProfile /> : 
          <Navigate to="/login" state={{ from: location }} replace />
        } 
      />
      
      {/* Default redirects */}
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <AuthProvider>
      <Toaster position="top-right" />
      <AppContent />
    </AuthProvider>
  );
}

export default App;
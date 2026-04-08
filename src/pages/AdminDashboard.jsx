import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { 
  Users, 
  UserCheck, 
  UserX, 
  Clock, 
  Calendar,
  Briefcase,
  LogOut,
  Menu,
  X,
  Sun,
  Moon
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [todayReport, setTodayReport] = useState(null);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);
  const [regularEmployees, setRegularEmployees] = useState(0);

  useEffect(() => {
    fetchDashboardData();
    fetchRegularEmployeeCount();
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  const fetchRegularEmployeeCount = async () => {
    try {
      const response = await API.get('/employees');
      const employeeCount = response.data.filter(emp => emp.role === 'employee').length;
      setRegularEmployees(employeeCount);
    } catch (error) {
      console.error('Error fetching employee count:', error);
    }
  };

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const todayRes = await API.get('/reports/today');
      setTodayReport(todayRes.data);
      const leaveRes = await API.get('/leave/all?status=pending');
      setRecentActivity(leaveRes.data.leaveRequests.slice(0, 5));
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const toggleDarkMode = () => {
    setDarkMode(!darkMode);
    if (!darkMode) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  };

  const COLORS = ['#10b981', '#f59e0b', '#ef4444', '#6b7280'];

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gray-50 dark:bg-gray-900 flex ${darkMode ? 'dark' : ''}`}>
      
      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 transition duration-200 ease-in-out z-30 w-64 bg-white dark:bg-gray-800 shadow-lg md:static md:inset-0`}>
        <div className="h-full flex flex-col">
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-2xl font-bold text-blue-600">EMS Admin</h2>
            <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Welcome, {user?.name}</p>
          </div>
          
          <nav className="flex-1 p-4 space-y-2">
            <Link to="/admin/dashboard" className="flex items-center space-x-3 px-4 py-3 bg-blue-50 dark:bg-blue-900/20 text-blue-600 rounded-lg">
              <Users size={20} />
              <span>Dashboard</span>
            </Link>
            <Link to="/admin/employees" className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <Briefcase size={20} />
              <span>Employees</span>
            </Link>
            <Link to="/admin/leave-requests" className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <Calendar size={20} />
              <span>Leave Requests</span>
            </Link>
            <Link to="/admin/reports" className="flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
              <Clock size={20} />
              <span>Reports</span>
            </Link>
          </nav>

          <div className="p-4 border-t border-gray-200 dark:border-gray-700">
            <button 
              onClick={handleLogout}
              className="flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg w-full"
            >
              <LogOut size={20} />
              <span>Logout</span>
            </button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Header */}
        <header className="bg-white dark:bg-gray-800 shadow-sm h-16 flex items-center px-6">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="md:hidden text-gray-600 dark:text-gray-300"
          >
            {sidebarOpen ? <X size={24} /> : <Menu size={24} />}
          </button>
          <div className="flex items-center justify-between flex-1 ml-4 md:ml-0">
            <h1 className="text-xl font-semibold text-gray-800 dark:text-white">Dashboard</h1>
            <button
              onClick={toggleDarkMode}
              className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
            >
              {darkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-6">
          {/* Stats Cards */}
          {todayReport && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-lg">
                    <Users className="text-blue-600 dark:text-blue-400" size={24} />
                  </div>
                  <span className="text-3xl font-bold text-gray-800 dark:text-white">{regularEmployees}</span>
                </div>
                <h3 className="text-gray-600 dark:text-gray-400 font-medium">Total Employees</h3>
                <p className="text-xs text-blue-600 dark:text-blue-400 mt-1">(excluding admins)</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-green-100 dark:bg-green-900/30 p-3 rounded-lg">
                    <UserCheck className="text-green-600 dark:text-green-400" size={24} />
                  </div>
                  <span className="text-3xl font-bold text-gray-800 dark:text-white">{todayReport.summary.checkedIn}</span>
                </div>
                <h3 className="text-gray-600 dark:text-gray-400 font-medium">Checked In Today</h3>
                <p className="text-sm text-green-600 dark:text-green-400 mt-2">{todayReport.summary.present} present, {todayReport.summary.late} late</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-yellow-100 dark:bg-yellow-900/30 p-3 rounded-lg">
                    <Clock className="text-yellow-600 dark:text-yellow-400" size={24} />
                  </div>
                  <span className="text-3xl font-bold text-gray-800 dark:text-white">{todayReport.summary.onLeave}</span>
                </div>
                <h3 className="text-gray-600 dark:text-gray-400 font-medium">On Leave Today</h3>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="bg-red-100 dark:bg-red-900/30 p-3 rounded-lg">
                    <UserX className="text-red-600 dark:text-red-400" size={24} />
                  </div>
                  <span className="text-3xl font-bold text-gray-800 dark:text-white">{todayReport.summary.absent}</span>
                </div>
                <h3 className="text-gray-600 dark:text-gray-400 font-medium">Absent Today</h3>
              </div>
            </div>
          )}

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            {/* Attendance Pie Chart */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Today's Attendance Breakdown</h3>
              <div className="h-64">
                {todayReport && (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={[
                          { name: 'Present', value: todayReport.summary.present },
                          { name: 'Late', value: todayReport.summary.late },
                          { name: 'Absent', value: todayReport.summary.absent },
                          { name: 'On Leave', value: todayReport.summary.onLeave }
                        ]}
                        cx="50%"
                        cy="50%"
                        labelLine={false}
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        outerRadius={80}
                        fill="#8884d8"
                        dataKey="value"
                      >
                        {[0,1,2,3].map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                )}
              </div>
            </div>

            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow p-6">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Quick Actions</h3>
              <div className="grid grid-cols-2 gap-4">
                <Link to="/admin/employees" className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg text-center hover:bg-blue-100 dark:hover:bg-blue-900/30 transition">
                  <Briefcase className="mx-auto text-blue-600 dark:text-blue-400 mb-2" size={24} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Manage Employees</span>
                </Link>
                <Link to="/admin/leave-requests" className="p-4 bg-green-50 dark:bg-green-900/20 rounded-lg text-center hover:bg-green-100 dark:hover:bg-green-900/30 transition">
                  <Calendar className="mx-auto text-green-600 dark:text-green-400 mb-2" size={24} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Leave Requests</span>
                </Link>
                <Link to="/admin/reports" className="p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg text-center hover:bg-purple-100 dark:hover:bg-purple-900/30 transition">
                  <Clock className="mx-auto text-purple-600 dark:text-purple-400 mb-2" size={24} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">View Reports</span>
                </Link>
                <Link to="/admin/employees/add" className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg text-center hover:bg-yellow-100 dark:hover:bg-yellow-900/30 transition">
                  <Users className="mx-auto text-yellow-600 dark:text-yellow-400 mb-2" size={24} />
                  <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Add Employee</span>
                </Link>
              </div>
            </div>
          </div>

          {/* Recent Activity */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <h3 className="text-lg font-semibold text-gray-800 dark:text-white">Recent Leave Requests</h3>
            </div>
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {recentActivity.length > 0 ? (
                recentActivity.map((request) => (
                  <div key={request.id} className="p-4 flex items-center justify-between hover:bg-gray-50 dark:hover:bg-gray-700/50">
                    <div>
                      <p className="font-medium text-gray-800 dark:text-white">{request.employee?.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">
                        {request.leaveType} leave • {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                      </p>
                    </div>
                    <span className="px-3 py-1 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-800 dark:text-yellow-400 rounded-full text-sm">
                      Pending
                    </span>
                  </div>
                ))
              ) : (
                <div className="p-8 text-center text-gray-500 dark:text-gray-400">
                  No pending leave requests
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import API from '../utils/api';
import { 
  Clock, 
  LogOut,
  Calendar,
  FileText,
  CheckCircle,
  XCircle,
  AlertCircle,
  Sun,
  Moon,
  Briefcase,
  TrendingUp,
  CalendarDays,
  Clock3,
  X,
  Menu,
  Home,
  PieChart,
  Settings,
  ChevronRight,
  Loader2,
  Info,
  User
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import toast from 'react-hot-toast';

export default function EmployeeDashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [attendance, setAttendance] = useState(null);
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [darkMode, setDarkMode] = useState(false);
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'annual',
    startDate: '',
    endDate: '',
    reason: '',
    document: null
  });
  const [errorMessage, setErrorMessage] = useState('');

  // Leave statistics
  const [leaveStats, setLeaveStats] = useState({
    total: 0,
    pending: 0,
    approved: 0,
    rejected: 0
  });

  // Leave balance state
  const [leaveBalance, setLeaveBalance] = useState({
    annual: { used: 0, total: 20, remaining: 20 },
    sick: { used: 0, total: 10, remaining: 10 },
    family: { used: 0, total: 5, remaining: 5 },
    maternity: { used: 0, total: 120, remaining: 120 },
    paternity: { used: 0, total: 10, remaining: 10 },
    unpaid: { used: 0, total: 0, remaining: 0 }
  });

  // Navigation handlers
  const navigateTo = (path) => {
    navigate(path);
    setSidebarOpen(false);
  };

  useEffect(() => {
    fetchEmployeeData();
    fetchLeaveBalance();
    // Check for saved theme preference
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme === 'dark') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    }
  }, []);

  useEffect(() => {
    if (leaveRequests.length > 0) {
      const stats = {
        total: leaveRequests.length,
        pending: leaveRequests.filter(r => r.status === 'pending').length,
        approved: leaveRequests.filter(r => r.status === 'approved').length,
        rejected: leaveRequests.filter(r => r.status === 'rejected').length
      };
      setLeaveStats(stats);
    }
  }, [leaveRequests]);

  const fetchLeaveBalance = async () => {
    try {
      const response = await API.get('/leave/balance');
      const data = response.data;
      
      setLeaveBalance({
        annual: { 
          used: data.balance.annual.taken, 
          total: data.balance.annual.allocated, 
          remaining: data.balance.annual.remaining 
        },
        sick: { 
          used: data.balance.sick.taken, 
          total: data.balance.sick.allocated, 
          remaining: data.balance.sick.remaining 
        },
        family: { 
          used: data.balance.family.taken, 
          total: data.balance.family.allocated, 
          remaining: data.balance.family.remaining 
        },
        maternity: { 
          used: data.balance.maternity.taken, 
          total: data.balance.maternity.allocated, 
          remaining: data.balance.maternity.remaining 
        },
        paternity: { 
          used: data.balance.paternity.taken, 
          total: data.balance.paternity.allocated, 
          remaining: data.balance.paternity.remaining 
        },
        unpaid: { used: 0, total: 0, remaining: 0 }
      });
      
      console.log('✅ Leave balance loaded:', data);
    } catch (error) {
      console.error('❌ Error fetching leave balance:', error);
      toast.error('Failed to load leave balance');
    }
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

 

  const fetchEmployeeData = async () => {
  try {
    setLoading(true);

    const today = new Date().toISOString().split('T')[0];
    const attendanceRes = await API.get('/attendance/my-attendance');
    
    // Today's record
    const todayRecord = attendanceRes.data.attendance.find(
      a => a.date === today
    );
    setAttendance(todayRecord || null);

    // ✅ All records for history (excluding today)
    const history = attendanceRes.data.attendance.filter(
      a => a.date !== today
    );
    setAttendanceHistory(history);

    const leaveRes = await API.get('/leave/my-requests');
    setLeaveRequests(leaveRes.data.leaveRequests);

  } catch (error) {
    console.error('Error fetching data:', error);
    toast.error('Failed to load data');
  } finally {
    setLoading(false);
  }
};

  const handleCheckIn = async () => {
    try {
      const response = await API.post('/attendance/checkin');
      toast.success(response.data.message || '✓ Checked in successfully');
      fetchEmployeeData();
    } catch (error) {
      console.error('Check-in failed:', error);
      toast.error(error.response?.data?.message || 'Check-in failed');
    }
  };

  const handleCheckOut = async () => {
    try {
      const response = await API.post('/attendance/checkout');
      toast.success(response.data.message || '✓ Checked out successfully');
      fetchEmployeeData();
    } catch (error) {
      console.error('Check-out failed:', error);
      toast.error(error.response?.data?.message || 'Check-out failed');
    }
  };

  const handleLeaveSubmit = async (e) => {
    e.preventDefault();
    setErrorMessage('');
    
    try {
      const leaveData = {
        leaveType: leaveForm.leaveType,
        startDate: leaveForm.startDate,
        endDate: leaveForm.endDate,
        reason: leaveForm.reason
      };

      console.log('📤 Sending leave request:', leaveData);

      const response = await API.post('/leave/request', leaveData);

      console.log('✅ Success:', response.data);
      toast.success('Leave request submitted successfully');
      
      setShowLeaveModal(false);
      setLeaveForm({ leaveType: 'annual', startDate: '', endDate: '', reason: '', document: null });
      fetchEmployeeData();
      fetchLeaveBalance(); // Refresh balance after new request
      
    } catch (error) {
      console.error('❌ Error:', error);
      const errorMsg = error.response?.data?.message || 'Failed to submit leave request';
      setErrorMessage(errorMsg);
      toast.error(errorMsg);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const getStatusBadge = (status) => {
    switch(status) {
      case 'pending':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border border-yellow-200 dark:border-yellow-800">
            <Clock3 size={12} className="mr-1" />
            Pending
          </span>
        );
      case 'approved':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border border-green-200 dark:border-green-800">
            <CheckCircle size={12} className="mr-1" />
            Approved
          </span>
        );
      case 'rejected':
        return (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 border border-red-200 dark:border-red-800">
            <XCircle size={12} className="mr-1" />
            Rejected
          </span>
        );
      default:
        return null;
    }
  };

  const getLeaveTypeIcon = (type) => {
    const icons = {
      annual: <Calendar className="text-blue-500" size={18} />,
      sick: <AlertCircle className="text-purple-500" size={18} />,
      family: <Briefcase className="text-orange-500" size={18} />,
      maternity: <CheckCircle className="text-pink-500" size={18} />,
      paternity: <CheckCircle className="text-indigo-500" size={18} />,
      unpaid: <Clock className="text-gray-500" size={18} />
    };
    return icons[type] || <Calendar size={18} />;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-500 border-t-transparent mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'dark' : ''}`}>
      <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
        {/* Sidebar Overlay */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 z-20 bg-black bg-opacity-50 lg:hidden"
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* Sidebar */}
        <div className={`fixed inset-y-0 left-0 z-30 w-64 bg-white dark:bg-gray-800 shadow-lg transform ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} lg:translate-x-0 transition duration-300 ease-in-out lg:static lg:inset-0`}>
          <div className="h-full flex flex-col">
            {/* Sidebar Header */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl flex items-center justify-center">
                  <Briefcase className="h-5 w-5 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">EMS</h2>
                  <p className="text-xs text-gray-500 dark:text-gray-400">Employee Portal</p>
                </div>
              </div>
            </div>

            {/* User Info - UPDATED with profile picture */}
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center overflow-hidden">
                  {user?.profilePic ? (
                    <img src={user.profilePic} alt={user.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white font-bold text-lg">{user?.name?.charAt(0) || 'U'}</span>
                  )}
                </div>
                <div>
                  <p className="font-semibold text-gray-900 dark:text-white">{user?.name}</p>
                  <p className="text-sm text-gray-500 dark:text-gray-400">{user?.position}</p>
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 mt-1">
                    {user?.department}
                  </span>
                </div>
              </div>
            </div>

            {/* Navigation - Simple for Employee */}
            <nav className="flex-1 p-4 space-y-1">
              <button 
                onClick={() => {
                  navigate('/employee/dashboard');
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center space-x-3 px-4 py-3 text-blue-600 bg-blue-50 dark:bg-blue-900/20 rounded-xl"
              >
                <Home size={20} />
                <span className="font-medium">Dashboard</span>
              </button>
              
              <button 
                onClick={() => {
                  navigate('/employee/profile');
                  setSidebarOpen(false);
                }}
                className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-xl transition-colors"
              >
                <User size={20} />
                <span>My Profile</span>
              </button>
            </nav>

            {/* Logout Button */}
            <div className="p-4 border-t border-gray-200 dark:border-gray-700">
              <button
                onClick={handleLogout}
                className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-900/20 rounded-xl transition-colors"
              >
                <LogOut size={20} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 overflow-auto">
          {/* Top Bar - UPDATED with profile picture */}
          <header className="bg-white dark:bg-gray-800 shadow-sm sticky top-0 z-10">
            <div className="px-6 py-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-4">
                  <button
                    onClick={() => setSidebarOpen(true)}
                    className="lg:hidden text-gray-600 dark:text-gray-300"
                  >
                    <Menu size={24} />
                  </button>
                  <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Dashboard</h1>
                </div>
              <div className="flex items-center space-x-4">
  <button
    onClick={toggleDarkMode}
    className="p-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg"
    title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
  >
    {darkMode ? <Sun size={20} /> : <Moon size={20} />}
  </button>
  <div className="flex items-center space-x-3 pl-4 border-l border-gray-200 dark:border-gray-700">
    <div className="text-right">
      <p className="text-sm font-medium text-gray-900 dark:text-white">{user?.name}</p>
      <p className="text-xs text-gray-500 dark:text-gray-400">{user?.position}</p>
    </div>
    <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-indigo-500 flex items-center justify-center overflow-hidden">
      {user?.profilePic ? (
        <img src={user.profilePic} alt={user.name} className="w-full h-full object-cover" />
      ) : (
        <span className="text-white font-bold">{user?.name?.charAt(0) || 'U'}</span>
      )}
    </div>
  </div>
</div>
              </div>
            </div>
          </header>

          <main className="p-6">
            {/* Welcome Banner */}
            <div className="mb-8 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 text-white">
              <h2 className="text-2xl font-bold mb-2">Welcome back, {user?.name?.split(' ')[0]}! 👋</h2>
              <p className="text-blue-100">Here's what's happening with your attendance today.</p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                    <Clock className="text-blue-600 dark:text-blue-400" size={24} />
                  </div>
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">
                    {attendance?.checkIn ? '✓' : '—'}
                  </span>
                </div>
                <h3 className="text-gray-600 dark:text-gray-400 text-sm">Today's Status</h3>
                <p className="text-gray-900 dark:text-white font-medium">
                  {attendance?.checkIn ? `Checked in at ${attendance.checkIn}` : 'Not checked in'}
                </p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-green-100 dark:bg-green-900/30 rounded-xl flex items-center justify-center">
                    <CheckCircle className="text-green-600 dark:text-green-400" size={24} />
                  </div>
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">{leaveStats.approved}</span>
                </div>
                <h3 className="text-gray-600 dark:text-gray-400 text-sm">Approved Leaves</h3>
                <p className="text-gray-900 dark:text-white font-medium">This month</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-yellow-100 dark:bg-yellow-900/30 rounded-xl flex items-center justify-center">
                    <Clock3 className="text-yellow-600 dark:text-yellow-400" size={24} />
                  </div>
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">{leaveStats.pending}</span>
                </div>
                <h3 className="text-gray-600 dark:text-gray-400 text-sm">Pending Requests</h3>
                <p className="text-gray-900 dark:text-white font-medium">Awaiting approval</p>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 hover:shadow-md transition-shadow">
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                    <CalendarDays className="text-purple-600 dark:text-purple-400" size={24} />
                  </div>
                  <span className="text-3xl font-bold text-gray-900 dark:text-white">{leaveStats.total}</span>
                </div>
                <h3 className="text-gray-600 dark:text-gray-400 text-sm">Total Leaves</h3>
                <p className="text-gray-900 dark:text-white font-medium">All time</p>
              </div>
            </div>

            {/* Leave Balance Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">Your Leave Balance</h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">Remaining leave days for {new Date().getFullYear()}</p>
                </div>
                <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl">
                  <TrendingUp className="text-blue-600 dark:text-blue-400" size={24} />
                </div>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Annual Leave */}
                <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl p-4 border border-blue-200 dark:border-blue-800">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Calendar className="text-blue-600 dark:text-blue-400" size={20} />
                      <span className="font-semibold text-gray-900 dark:text-white">Annual Leave</span>
                    </div>
                    <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">{leaveBalance.annual.remaining}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Used: {leaveBalance.annual.used} days</span>
                      <span className="text-gray-600 dark:text-gray-400">Total: {leaveBalance.annual.total} days</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full" 
                        style={{ width: `${(leaveBalance.annual.used / leaveBalance.annual.total) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Sick Leave */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 rounded-xl p-4 border border-purple-200 dark:border-purple-800">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <AlertCircle className="text-purple-600 dark:text-purple-400" size={20} />
                      <span className="font-semibold text-gray-900 dark:text-white">Sick Leave</span>
                    </div>
                    <span className="text-2xl font-bold text-purple-600 dark:text-purple-400">{leaveBalance.sick.remaining}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Used: {leaveBalance.sick.used} days</span>
                      <span className="text-gray-600 dark:text-gray-400">Total: {leaveBalance.sick.total} days</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-purple-600 h-2 rounded-full" 
                        style={{ width: `${(leaveBalance.sick.used / leaveBalance.sick.total) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>

                {/* Family Responsibility */}
                <div className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 rounded-xl p-4 border border-orange-200 dark:border-orange-800">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <Briefcase className="text-orange-600 dark:text-orange-400" size={20} />
                      <span className="font-semibold text-gray-900 dark:text-white">Family Leave</span>
                    </div>
                    <span className="text-2xl font-bold text-orange-600 dark:text-orange-400">{leaveBalance.family.remaining}</span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Used: {leaveBalance.family.used} days</span>
                      <span className="text-gray-600 dark:text-gray-400">Total: {leaveBalance.family.total} days</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-orange-600 h-2 rounded-full" 
                        style={{ width: `${(leaveBalance.family.used / leaveBalance.family.total) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Additional Leave Types */}
              <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Maternity Leave */}
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="text-pink-500" size={18} />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Maternity Leave</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Used: {leaveBalance.maternity.used} days</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{leaveBalance.maternity.total} days</span>
                  </div>
                </div>

                {/* Paternity Leave */}
                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                  <div className="flex items-center space-x-3">
                    <CheckCircle className="text-indigo-500" size={18} />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">Paternity Leave</span>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600 dark:text-gray-400">Used: {leaveBalance.paternity.used} days</span>
                    <span className="font-semibold text-gray-900 dark:text-white">{leaveBalance.paternity.total} days</span>
                  </div>
                </div>
              </div>

              {/* Summary Note */}
              <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl text-sm text-blue-700 dark:text-blue-300 flex items-center">
                <Info size={16} className="mr-2 flex-shrink-0" />
                <span>Leave balance resets at the beginning of each year. Unused leave days do not roll over.</span>
              </div>
            </div>

            {/* Check In/Out Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 mb-8">
              <div className="flex items-center justify-between flex-wrap gap-4">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">Today's Attendance</h2>
                  <p className="text-gray-600 dark:text-gray-400">
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'long', 
                      year: 'numeric', 
                      month: 'long', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>
                <div className="flex space-x-4">
                  {!attendance?.checkIn && (
                    <button
                      onClick={handleCheckIn}
                      className="px-8 py-3 bg-gradient-to-r from-green-600 to-green-500 text-white rounded-xl font-semibold hover:from-green-700 hover:to-green-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                    >
                      <Clock size={20} />
                      <span>Check In</span>
                    </button>
                  )}
                  {attendance?.checkIn && !attendance?.checkOut && (
                    <button
                      onClick={handleCheckOut}
                      className="px-8 py-3 bg-gradient-to-r from-red-600 to-red-500 text-white rounded-xl font-semibold hover:from-red-700 hover:to-red-600 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                    >
                      <Clock size={20} />
                      <span>Check Out</span>
                    </button>
                  )}
                  {attendance?.checkIn && attendance?.checkOut && (
                    <div className="px-8 py-3 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded-xl">
                      ✓ Completed for today
                    </div>
                  )}
                </div>
              </div>
              {attendance?.checkIn && (
                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                  <p className="text-blue-800 dark:text-blue-300">
                    <span className="font-semibold">Checked in:</span> {attendance.checkIn}
                    {attendance.checkOut && (
                      <> • <span className="font-semibold">Checked out:</span> {attendance.checkOut}</>
                    )}
                  </p>
                </div>
              )}
            </div>

              {/* Attendance History Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6 mb-8">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Attendance History</h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">Your attendance records</p>
                </div>
                <div className="bg-blue-100 dark:bg-blue-900/30 p-3 rounded-xl">
                  <Clock className="text-blue-600 dark:text-blue-400" size={24} />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Date</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Check In</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Check Out</th>
                      <th className="text-left py-3 px-4 text-sm font-semibold text-gray-600 dark:text-gray-400">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {attendanceHistory.length > 0 ? (
                      attendanceHistory.map((record, index) => (
                        <tr key={index} className="border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50">
                          <td className="py-3 px-4 text-sm text-gray-900 dark:text-white">
                            {new Date(record.date).toLocaleDateString('en-US', { 
                              weekday: 'short', 
                              year: 'numeric', 
                              month: 'short', 
                              day: 'numeric' 
                            })}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                            {record.checkIn || '—'}
                          </td>
                          <td className="py-3 px-4 text-sm text-gray-600 dark:text-gray-400">
                            {record.checkOut || '—'}
                          </td>
                          <td className="py-3 px-4">
                            <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                              record.status === 'present' 
                                ? 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                                : record.status === 'late'
                                ? 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400'
                                : 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                            }`}>
                              {record.status === 'present' ? '✓ Present' : record.status === 'late' ? '⚠ Late' : '✗ Absent'}
                            </span>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="4" className="py-8 text-center text-gray-500 dark:text-gray-400">
                          No attendance records found
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>


            {/* Leave Requests Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">My Leave Requests</h2>
                  <p className="text-gray-600 dark:text-gray-400 mt-1">Manage your time off requests</p>
                </div>
                <button
                  onClick={() => setShowLeaveModal(true)}
                  className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-all transform hover:scale-105 shadow-lg hover:shadow-xl flex items-center space-x-2"
                >
                  <Calendar size={20} />
                  <span>Request Leave</span>
                </button>
              </div>
              
              <div className="space-y-4">
                {leaveRequests.length > 0 ? (
                  leaveRequests.map((request) => (
                    <div key={request.id} className="group bg-gray-50 dark:bg-gray-700/50 rounded-xl p-4 hover:shadow-md transition-all">
                      <div className="flex items-start justify-between">
                        <div className="flex items-start space-x-4">
                          <div className="w-10 h-10 rounded-lg bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm">
                            {getLeaveTypeIcon(request.leaveType)}
                          </div>
                          <div>
                            <div className="flex items-center space-x-3 mb-2">
                              <h3 className="font-semibold text-gray-900 dark:text-white capitalize">
                                {request.leaveType} Leave
                              </h3>
                              {getStatusBadge(request.status)}
                            </div>
                            <div className="flex items-center space-x-4 text-sm">
                              <span className="text-gray-600 dark:text-gray-400 flex items-center">
                                <Calendar size={14} className="mr-1" />
                                {new Date(request.startDate).toLocaleDateString()} - {new Date(request.endDate).toLocaleDateString()}
                              </span>
                              {request.reason && (
                                <span className="text-gray-500 dark:text-gray-500">• {request.reason}</span>
                              )}
                            </div>
                          </div>
                        </div>
                        <ChevronRight size={20} className="text-gray-400 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12">
                    <div className="w-20 h-20 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Calendar className="text-gray-400 dark:text-gray-500" size={32} />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">No leave requests yet</h3>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">Ready to take some time off? Request your first leave.</p>
                    <button
                      onClick={() => setShowLeaveModal(true)}
                      className="px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition-colors inline-flex items-center space-x-2"
                    >
                      <Calendar size={20} />
                      <span>Request Leave</span>
                    </button>
                  </div>
                )}
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Leave Request Modal */}
      {showLeaveModal && (
        <div className="fixed inset-0 z-50 overflow-y-auto">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75 backdrop-blur-sm" onClick={() => setShowLeaveModal(false)}></div>

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

            <div className="inline-block align-bottom bg-white dark:bg-gray-800 rounded-2xl text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="p-6">
                <div className="flex justify-between items-center mb-6">
                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white">Request Leave</h3>
                  <button
                    onClick={() => setShowLeaveModal(false)}
                    className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                  >
                    <X size={24} />
                  </button>
                </div>

                {errorMessage && (
                  <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-xl flex items-start gap-3">
                    <AlertCircle className="text-red-500 dark:text-red-400 mt-0.5" size={18} />
                    <p className="text-sm text-red-700 dark:text-red-400">{errorMessage}</p>
                  </div>
                )}

                <form onSubmit={handleLeaveSubmit}>
                  <div className="space-y-5">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Leave Type
                      </label>
                      <select
                        value={leaveForm.leaveType}
                        onChange={(e) => setLeaveForm({...leaveForm, leaveType: e.target.value})}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      >
                        <option value="annual">Annual Leave</option>
                        <option value="sick">Sick Leave</option>
                        <option value="family">Family Responsibility</option>
                        <option value="maternity">Maternity Leave</option>
                        <option value="paternity">Paternity Leave</option>
                        <option value="unpaid">Unpaid Leave</option>
                      </select>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={leaveForm.startDate}
                          onChange={(e) => setLeaveForm({...leaveForm, startDate: e.target.value})}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                          End Date
                        </label>
                        <input
                          type="date"
                          value={leaveForm.endDate}
                          onChange={(e) => setLeaveForm({...leaveForm, endDate: e.target.value})}
                          className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                          required
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Reason
                      </label>
                      <textarea
                        value={leaveForm.reason}
                        onChange={(e) => setLeaveForm({...leaveForm, reason: e.target.value})}
                        rows={3}
                        className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-xl focus:ring-2 focus:ring-blue-500 dark:bg-gray-700 dark:text-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="mt-6 flex space-x-3">
                    <button
                      type="submit"
                      className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl font-semibold hover:from-blue-700 hover:to-indigo-700 transition-colors"
                    >
                      Submit Request
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setShowLeaveModal(false);
                        setErrorMessage('');
                      }}
                      className="flex-1 px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-xl font-semibold hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
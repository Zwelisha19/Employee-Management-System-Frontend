import { createContext, useState, useContext, useEffect } from 'react';
import API from '../utils/api';
import toast from 'react-hot-toast';
import { useLocation, useNavigate } from 'react-router-dom';

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const location = useLocation();
  const navigate = useNavigate();

  // List of public routes that don't need authentication
  const publicRoutes = ['/login', '/forgot-password', '/reset-password'];

  useEffect(() => {
    const checkAuth = async () => {
      const token = localStorage.getItem('token');
      const currentPath = location.pathname;
      
      // If on public route, don't check auth
      if (publicRoutes.includes(currentPath)) {
        setLoading(false);
        return;
      }

      // If on protected route but no token, redirect to login
      if (!token) {
        console.log('No token, redirecting to login');
        localStorage.removeItem('token');
        setUser(null);
        setLoading(false);
        navigate('/login', { replace: true });
        return;
      }

      // Has token, verify it with backend
      try {
        const { data } = await API.get('/employees/me');
        setUser(data);
      } catch (error) {
        console.error('Token invalid:', error);
        localStorage.removeItem('token');
        setUser(null);
        navigate('/login', { replace: true });
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [location.pathname, navigate]); // Re-run when route changes

  const login = async (email, password) => {
    try {
      const { data } = await API.post('/employees/login', { email, password });
      localStorage.setItem('token', data.token);
      setUser(data);
      toast.success('Login successful!');
      return data;
    } catch (error) {
      throw error;
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
    toast.success('Logged out successfully');
    navigate('/login', { replace: true });
  };

  return (
    <AuthContext.Provider value={{ user, login, logout, loading }}>
      {children}
    </AuthContext.Provider>
  );
};
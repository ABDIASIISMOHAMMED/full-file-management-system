import { useAuth } from '../context/AuthContext';
import Dashboard from './Dashboard';
import StaffDashboard from './StaffDashboard';

function DashboardHome() {
  const { user } = useAuth();
  return user?.role === 'staff' ? <StaffDashboard /> : <Dashboard />;
}

export default DashboardHome;
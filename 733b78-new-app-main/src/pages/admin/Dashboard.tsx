import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Calendar, 
  FileText, 
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  DollarSign,
  Activity,
  Cloud,
  Pill,
  Settings,
  LogOut,
  Home,
  Menu,
  X
} from 'lucide-react';
import { clinicDataService } from '@/lib/clinic-data';
import { authService } from '@/lib/auth';
import { cloudIntegrationService } from '@/lib/cloud-integration';

interface DashboardStats {
  totalStaff: number;
  totalAppointments: number;
  todayAppointments: number;
  totalPatients: number;
  revenue: number;
  pendingTasks: number;
}

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats>({
    totalStaff: 0,
    totalAppointments: 0,
    todayAppointments: 0,
    totalPatients: 0,
    revenue: 0,
    pendingTasks: 0
  });
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [cloudStats, setCloudStats] = useState(cloudIntegrationService.getSyncStats());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = authService.getCurrentUser();
  const navigate = useNavigate();

  // Redirect if not authenticated or not admin
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }
    if (user.role !== 'admin') {
      navigate(`/${user.role}/dashboard`);
      return;
    }
  }, [user, navigate]);

  useEffect(() => {
    loadDashboardData();
    
    // Refresh cloud stats periodically
    const interval = setInterval(() => {
      setCloudStats(cloudIntegrationService.getSyncStats());
    }, 30000); // Every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const loadDashboardData = () => {
    // Load staff data
    const staffData = localStorage.getItem('clinic_staff');
    const staff = staffData ? JSON.parse(staffData) : [];

    // Load appointments data
    const appointmentsData = localStorage.getItem('clinic_appointments');
    const appointments = appointmentsData ? JSON.parse(appointmentsData) : [];

    // Load patients data
    const patientsData = localStorage.getItem('clinic_patients');
    const patients = patientsData ? JSON.parse(patientsData) : [];

    // Load local appointments from cloud integration
    const localAppointments = cloudIntegrationService.getLocalAppointments();

    // Calculate today's appointments
    const today = new Date().toISOString().split('T')[0];
    const todayAppointments = [...appointments, ...localAppointments].filter((apt: any) => 
      apt.appointmentDate === today || apt.date === today
    ).length;

    // Calculate revenue (mock data)
    const totalAppointments = appointments.length + localAppointments.length;
    const revenue = totalAppointments * 150; // Average $150 per appointment

    setStats({
      totalStaff: staff.length,
      totalAppointments: totalAppointments,
      todayAppointments,
      totalPatients: patients.length,
      revenue,
      pendingTasks: cloudStats.pendingItems + 2 // Cloud pending + other tasks
    });

    // Set recent activities
    setRecentActivities([
      {
        id: 1,
        type: 'appointment',
        message: 'New appointment booked through cloud integration',
        time: '2 hours ago',
        status: 'success'
      },
      {
        id: 2,
        type: 'cloud',
        message: 'Cloud sync completed successfully',
        time: '3 hours ago',
        status: 'success'
      },
      {
        id: 3,
        type: 'staff',
        message: 'New staff member added to the system',
        time: '4 hours ago',
        status: 'info'
      },
      {
        id: 4,
        type: 'patient',
        message: 'Patient record updated',
        time: '6 hours ago',
        status: 'success'
      },
      {
        id: 5,
        type: 'prescription',
        message: 'New prescription template created',
        time: '8 hours ago',
        status: 'info'
      }
    ]);
  };

  const getActivityIcon = (type: string) => {
    switch (type) {
      case 'appointment': return Calendar;
      case 'staff': return Users;
      case 'patient': return FileText;
      case 'cloud': return Cloud;
      case 'prescription': return Pill;
      default: return AlertCircle;
    }
  };

  const getActivityColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-green-600';
      case 'warning': return 'text-yellow-600';
      case 'error': return 'text-red-600';
      default: return 'text-blue-600';
    }
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'appointments':
        navigate('/admin/appointments');
        break;
      case 'staff':
        navigate('/admin/staff');
        break;
      case 'analytics':
        navigate('/admin/analytics');
        break;
      case 'cloud':
        navigate('/admin/cloud-settings');
        break;
      case 'prescriptions':
        navigate('/admin/prescription-settings');
        break;
      case 'settings':
        navigate('/admin/settings');
        break;
      default:
        break;
    }
  };

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  const navigationItems = [
    { title: 'Dashboard', href: '/admin/dashboard', icon: Settings, active: true },
    { title: 'Staff', href: '/admin/staff', icon: Users },
    { title: 'Patients', href: '/admin/patients', icon: FileText },
    { title: 'Appointments', href: '/admin/appointments', icon: Calendar },
    { title: 'Prescriptions', href: '/admin/prescriptions', icon: Pill },
    { title: 'Analytics', href: '/admin/analytics', icon: TrendingUp },
    { title: 'Settings', href: '/admin/settings', icon: Settings },
  ];

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gray-50 flex">
      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 shadow-lg transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        md:relative md:translate-x-0
      `}>
        {/* Sidebar Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-semibold text-gray-900">Admin Panel</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(false)}
              className="md:hidden"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
          <p className="text-sm text-gray-600 mt-1">Welcome, {user.name}</p>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            {navigationItems.map((item) => (
              <li key={item.href}>
                <Button
                  variant={item.active ? 'default' : 'ghost'}
                  className="w-full justify-start"
                  onClick={() => {
                    navigate(item.href);
                    setSidebarOpen(false);
                  }}
                >
                  <item.icon className="mr-3 h-4 w-4" />
                  {item.title}
                </Button>
              </li>
            ))}
          </ul>
        </nav>

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-gray-200">
          <div className="space-y-2">
            <Button
              variant="outline"
              size="sm"
              className="w-full justify-start"
              onClick={() => navigate('/')}
            >
              <Home className="mr-2 h-4 w-4" />
              View Clinic
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              onClick={handleLogout}
            >
              <LogOut className="mr-2 h-4 w-4" />
              Logout
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Top Bar */}
        <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSidebarOpen(true)}
                className="md:hidden"
              >
                <Menu className="h-4 w-4" />
              </Button>
              <div>
                <h1 className="text-2xl font-semibold text-gray-900">Admin Dashboard</h1>
                <p className="text-sm text-gray-600">Welcome back, {user.name}</p>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <main className="flex-1 p-4 md:p-6">
          <div className="space-y-6">
            {/* Welcome Header */}
            <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 text-white">
              <h1 className="text-3xl font-bold mb-2">Welcome back, {user?.name}!</h1>
              <p className="text-blue-100">
                Here's what's happening at your clinic today.
              </p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Staff</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalStaff}</div>
                  <p className="text-xs text-muted-foreground">
                    Active clinic staff members
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.todayAppointments}</div>
                  <p className="text-xs text-muted-foreground">
                    Scheduled for today
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
                  <FileText className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalPatients}</div>
                  <p className="text-xs text-muted-foreground">
                    Registered patients
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Cloud Sync Rate</CardTitle>
                  <Cloud className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{cloudStats.successRate}%</div>
                  <p className="text-xs text-muted-foreground">
                    {cloudStats.pendingItems} items pending
                  </p>
                </CardContent>
              </Card>
            </div>

            {/* Main Content Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Recent Activities */}
              <Card className="lg:col-span-2">
                <CardHeader>
                  <CardTitle>Recent Activities</CardTitle>
                  <CardDescription>
                    Latest updates and activities in your clinic
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {recentActivities.map((activity) => {
                      const IconComponent = getActivityIcon(activity.type);
                      return (
                        <div key={activity.id} className="flex items-center space-x-4">
                          <div className={`p-2 rounded-full bg-gray-100 ${getActivityColor(activity.status)}`}>
                            <IconComponent className="h-4 w-4" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">
                              {activity.message}
                            </p>
                            <p className="text-xs text-gray-500">{activity.time}</p>
                          </div>
                          <Badge variant="outline" className="text-xs">
                            {activity.type}
                          </Badge>
                        </div>
                      );
                    })}
                  </div>
                </CardContent>
              </Card>

              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>
                    Common administrative tasks
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-3">
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => handleQuickAction('appointments')}
                  >
                    <Calendar className="mr-2 h-4 w-4" />
                    Manage Appointments
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => handleQuickAction('staff')}
                  >
                    <Users className="mr-2 h-4 w-4" />
                    Staff Management
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => handleQuickAction('prescriptions')}
                  >
                    <Pill className="mr-2 h-4 w-4" />
                    Prescription Settings
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => handleQuickAction('cloud')}
                  >
                    <Cloud className="mr-2 h-4 w-4" />
                    Cloud Integration
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => handleQuickAction('analytics')}
                  >
                    <TrendingUp className="mr-2 h-4 w-4" />
                    View Analytics
                  </Button>
                  <Button 
                    className="w-full justify-start" 
                    variant="outline"
                    onClick={() => handleQuickAction('settings')}
                  >
                    <Settings className="mr-2 h-4 w-4" />
                    Clinic Settings
                  </Button>
                </CardContent>
              </Card>
            </div>

            {/* System Status */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Cloud Integration Status */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <Cloud className="mr-2 h-5 w-5" />
                    Cloud Integration Status
                  </CardTitle>
                  <CardDescription>
                    n8n and Google Sheets integration monitoring
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Success Rate</span>
                      <Badge variant={cloudStats.successRate >= 90 ? 'default' : 'destructive'}>
                        {cloudStats.successRate}%
                      </Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Total Syncs</span>
                      <span className="text-sm text-gray-600">{cloudStats.totalSyncs}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Pending Items</span>
                      <Badge variant={cloudStats.pendingItems > 0 ? 'secondary' : 'default'}>
                        {cloudStats.pendingItems}
                      </Badge>
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => handleQuickAction('cloud')}
                    >
                      View Cloud Settings
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Today's Schedule */}
              <Card>
                <CardHeader>
                  <CardTitle>Today's Schedule</CardTitle>
                  <CardDescription>
                    Appointments and tasks scheduled for today
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {stats.todayAppointments > 0 ? (
                      <div className="text-center py-4">
                        <Calendar className="h-12 w-12 text-blue-400 mx-auto mb-4" />
                        <p className="text-gray-700 font-medium">
                          {stats.todayAppointments} appointments scheduled for today
                        </p>
                        <Button 
                          className="mt-4" 
                          variant="outline"
                          onClick={() => handleQuickAction('appointments')}
                        >
                          View All Appointments
                        </Button>
                      </div>
                    ) : (
                      <div className="text-center py-4">
                        <CheckCircle className="h-12 w-12 text-green-400 mx-auto mb-4" />
                        <p className="text-gray-500">No appointments scheduled for today</p>
                        <Button 
                          className="mt-4" 
                          variant="outline"
                          onClick={() => handleQuickAction('appointments')}
                        >
                          Schedule New Appointment
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
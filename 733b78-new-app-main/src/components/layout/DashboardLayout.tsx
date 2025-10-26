import { useEffect, useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { FloatingDashboardNav } from '@/components/layout/FloatingDashboardNav';
import { 
  LayoutDashboard, 
  Users, 
  Calendar, 
  FileText, 
  BarChart3, 
  Settings,
  LogOut,
  User,
  Clock,
  CheckSquare,
  Stethoscope,
  UserCheck,
  Cloud,
  Pill,
  CalendarCheck,
  Palette,
  Menu,
  X
} from 'lucide-react';
import { authService, type User } from '@/lib/auth';
import { clinicDataService } from '@/lib/clinic-data';
import { cn } from '@/lib/utils';

interface DashboardLayoutProps {
  role: 'admin' | 'doctor' | 'receptionist';
}

export function DashboardLayout({ role }: DashboardLayoutProps) {
  const [user, setUser] = useState<User | null>(authService.getCurrentUser());
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const [clinicSettings, setClinicSettings] = useState(clinicDataService.getClinicSettings());

  console.log('🏥 DashboardLayout rendering:', { role, location: location.pathname, user: user?.name });

  useEffect(() => {
    const currentUser = authService.getCurrentUser();
    console.log('🔐 DashboardLayout auth check:', { currentUser: currentUser?.name, requiredRole: role });
    
    if (!currentUser) {
      console.log('❌ No user found, redirecting to login');
      navigate('/login');
      return;
    }

    if (currentUser.role !== role) {
      console.log(`🔄 Role mismatch: user is ${currentUser.role}, required ${role}, redirecting`);
      navigate(`/${currentUser.role}/dashboard`);
      return;
    }

    console.log('✅ User authenticated and role matches');
    setUser(currentUser);
  }, [role, navigate]);

  // Load clinic settings on mount and when they change
  useEffect(() => {
    const loadSettings = () => {
      setClinicSettings(clinicDataService.getClinicSettings());
    };

    loadSettings();

    const handleStorageChange = () => {
      loadSettings();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('clinicSettingsUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('clinicSettingsUpdated', handleStorageChange);
    };
  }, []);

  const handleLogout = () => {
    authService.logout();
    navigate('/');
  };

  const handleNavigation = (href: string) => {
    navigate(href);
    setSidebarOpen(false);
  };

  const getNavigationItems = () => {
    const baseItems = [
      {
        title: 'Dashboard',
        icon: LayoutDashboard,
        href: `/${role}/dashboard`,
        active: location.pathname === `/${role}/dashboard` || location.pathname === `/${role}`
      }
    ];

    switch (role) {
      case 'admin':
        return [
          ...baseItems,
          {
            title: 'Staff Management',
            icon: Users,
            href: `/${role}/staff`,
            active: location.pathname.includes('/staff')
          },
          {
            title: 'Patients',
            icon: User,
            href: `/${role}/patients`,
            active: location.pathname.includes('/patients')
          },
          {
            title: 'Appointments',
            icon: Calendar,
            href: `/${role}/appointments`,
            active: location.pathname.includes('/appointments')
          },
          {
            title: 'Prescriptions',
            icon: FileText,
            href: `/${role}/prescriptions`,
            active: location.pathname === `/${role}/prescriptions`
          },
          {
            title: 'Appointment Settings',
            icon: CalendarCheck,
            href: `/${role}/appointment-settings`,
            active: location.pathname.includes('/appointment-settings')
          },
          {
            title: 'Booking Customization',
            icon: Palette,
            href: `/${role}/booking-customization`,
            active: location.pathname.includes('/booking-customization')
          },
          {
            title: 'Prescription Settings',
            icon: Pill,
            href: `/${role}/prescription-settings`,
            active: location.pathname.includes('/prescription-settings')
          },
          {
            title: 'Cloud Integration',
            icon: Cloud,
            href: `/${role}/cloud-settings`,
            active: location.pathname.includes('/cloud-settings')
          },
          {
            title: 'Analytics',
            icon: BarChart3,
            href: `/${role}/analytics`,
            active: location.pathname.includes('/analytics')
          },
          {
            title: 'Clinic Settings',
            icon: Settings,
            href: `/${role}/settings`,
            active: location.pathname === `/${role}/settings`
          }
        ];

      case 'doctor':
        return [
          ...baseItems,
          {
            title: 'My Appointments',
            icon: Calendar,
            href: `/${role}/appointments`,
            active: location.pathname.includes('/appointments')
          },
          {
            title: 'My Patients',
            icon: Users,
            href: `/${role}/patients`,
            active: location.pathname.includes('/patients')
          },
          {
            title: 'Prescriptions',
            icon: FileText,
            href: `/${role}/prescriptions`,
            active: location.pathname.includes('/prescriptions')
          },
          {
            title: 'My Schedule',
            icon: Clock,
            href: `/${role}/schedule`,
            active: location.pathname.includes('/schedule')
          }
        ];

      case 'receptionist':
        return [
          ...baseItems,
          {
            title: 'Appointments',
            icon: Calendar,
            href: `/${role}/appointments`,
            active: location.pathname.includes('/appointments')
          },
          {
            title: 'Patients',
            icon: Users,
            href: `/${role}/patients`,
            active: location.pathname.includes('/patients')
          },
          {
            title: 'Check-in',
            icon: UserCheck,
            href: `/${role}/checkin`,
            active: location.pathname.includes('/checkin')
          }
        ];

      default:
        return baseItems;
    }
  };

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  const navigationItems = getNavigationItems();

  return (
    <div className="min-h-screen flex w-full bg-gray-50">
      {/* Desktop Sidebar */}
      <div className={cn(
        "hidden md:flex flex-col w-64 bg-white border-r border-gray-200 shadow-sm",
        "fixed inset-y-0 left-0 z-50 transform transition-transform duration-300 ease-in-out",
        "md:relative md:translate-x-0"
      )}>
        {/* Header */}
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            {clinicSettings.logo && (
              <img 
                src={clinicSettings.logo} 
                alt={clinicSettings.name}
                className="h-8 w-8 object-contain"
              />
            )}
            <div>
              <h2 className="text-lg font-semibold text-gray-900">
                {clinicSettings.name}
              </h2>
              <p className="text-sm text-gray-600 capitalize">
                {role} Panel
              </p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {navigationItems.map((item) => (
              <li key={item.href}>
                <Button
                  variant={item.active ? 'default' : 'ghost'}
                  className={cn(
                    'w-full justify-start',
                    item.active && 'bg-blue-600 text-white hover:bg-blue-700'
                  )}
                  onClick={() => handleNavigation(item.href)}
                >
                  <item.icon className="mr-3 h-4 w-4" />
                  {item.title}
                </Button>
              </li>
            ))}
          </ul>
        </nav>

        {/* User Profile */}
        <div className="p-4 border-t border-gray-200">
          <div className="flex items-center space-x-3 mb-3">
            <Avatar className="h-10 w-10">
              <AvatarImage src={user.avatar} alt={user.name} />
              <AvatarFallback>
                {user.name.split(' ').map(n => n[0]).join('').toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium text-gray-900 truncate">
                {user.name}
              </p>
              <p className="text-xs text-gray-600 capitalize">
                {user.role}
              </p>
            </div>
          </div>
          
          <div className="space-y-1">
            <Button
              variant="ghost"
              size="sm"
              className="w-full justify-start text-gray-600 hover:text-gray-900"
              onClick={() => handleNavigation(`/${role}/profile`)}
            >
              <User className="mr-2 h-4 w-4" />
              Profile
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

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Mobile Sidebar */}
      <div className={cn(
        "md:hidden fixed inset-y-0 left-0 z-50 w-64 bg-white border-r border-gray-200 shadow-lg transform transition-transform duration-300 ease-in-out",
        sidebarOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        {/* Mobile Header */}
        <div className="p-4 border-b border-gray-200 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            {clinicSettings.logo && (
              <img 
                src={clinicSettings.logo} 
                alt={clinicSettings.name}
                className="h-6 w-6 object-contain"
              />
            )}
            <h2 className="text-lg font-semibold text-gray-900">
              {clinicSettings.name}
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        {/* Mobile Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto">
          <ul className="space-y-2">
            {navigationItems.map((item) => (
              <li key={item.href}>
                <Button
                  variant={item.active ? 'default' : 'ghost'}
                  className={cn(
                    'w-full justify-start',
                    item.active && 'bg-blue-600 text-white hover:bg-blue-700'
                  )}
                  onClick={() => handleNavigation(item.href)}
                >
                  <item.icon className="mr-3 h-4 w-4" />
                  {item.title}
                </Button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-h-screen">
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
                <h1 className="text-xl md:text-2xl font-semibold text-gray-900 capitalize">
                  {role} Dashboard
                </h1>
                <p className="text-sm text-gray-600">
                  Welcome back, {user.name}
                </p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/')}
              >
                View Clinic
              </Button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 md:p-6 pb-24 md:pb-6">
          <Outlet />
        </main>
      </div>

      {/* Floating Dashboard Navigation for Mobile */}
      <FloatingDashboardNav role={role} user={user} />
    </div>
  );
}
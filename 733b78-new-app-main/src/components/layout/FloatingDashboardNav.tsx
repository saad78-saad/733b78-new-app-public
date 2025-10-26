import { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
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
  X,
  Home
} from 'lucide-react';
import { authService, type User } from '@/lib/auth';
import { clinicDataService } from '@/lib/clinic-data';
import { cn } from '@/lib/utils';

interface FloatingDashboardNavProps {
  role: 'admin' | 'doctor' | 'receptionist';
  user: User;
}

export function FloatingDashboardNav({ role, user }: FloatingDashboardNavProps) {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const clinicSettings = clinicDataService.getClinicSettings();

  const handleLogout = () => {
    authService.logout();
    navigate('/');
    setIsOpen(false);
  };

  const handleNavigation = (href: string) => {
    navigate(href);
    setIsOpen(false);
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
            title: 'Staff',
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
            title: 'Analytics',
            icon: BarChart3,
            href: `/${role}/analytics`,
            active: location.pathname.includes('/analytics')
          },
          {
            title: 'Settings',
            icon: Settings,
            href: `/${role}/settings`,
            active: location.pathname === `/${role}/settings`
          }
        ];

      case 'doctor':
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
            title: 'Prescriptions',
            icon: FileText,
            href: `/${role}/prescriptions`,
            active: location.pathname.includes('/prescriptions')
          },
          {
            title: 'Schedule',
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

  const navigationItems = getNavigationItems();
  const quickActions = navigationItems.slice(0, 4); // Show first 4 items as quick actions

  return (
    <>
      {/* Floating Navigation */}
      <div className="fixed bottom-4 left-4 right-4 z-50 md:hidden">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg">
          {/* Quick Actions Bar */}
          <div className="flex items-center justify-between px-4 py-3">
            {/* Quick Action Buttons */}
            <div className="flex items-center space-x-2 flex-1">
              {quickActions.map((item) => (
                <Button
                  key={item.href}
                  variant={item.active ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => handleNavigation(item.href)}
                  className={cn(
                    'flex-1 flex flex-col items-center gap-1 h-auto py-2 px-2',
                    item.active && 'bg-blue-600 text-white hover:bg-blue-700'
                  )}
                  title={item.title}
                >
                  <item.icon className="h-4 w-4" />
                  <span className="text-xs truncate">{item.title}</span>
                </Button>
              ))}
            </div>

            {/* Menu Toggle */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 ml-2"
              title="More options"
            >
              {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </Button>
          </div>

          {/* Expanded Menu */}
          {isOpen && (
            <div className="border-t border-gray-200 p-4">
              {/* User Profile */}
              <div className="flex items-center space-x-3 mb-4 p-3 bg-gray-50 rounded-lg">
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

              {/* Additional Navigation Items */}
              {role === 'admin' && (
                <div className="grid grid-cols-2 gap-2 mb-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleNavigation(`/${role}/appointment-settings`)}
                    className="flex items-center gap-2 text-xs"
                  >
                    <CalendarCheck className="h-3 w-3" />
                    Appointment Settings
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleNavigation(`/${role}/booking-customization`)}
                    className="flex items-center gap-2 text-xs"
                  >
                    <Palette className="h-3 w-3" />
                    Booking Custom
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleNavigation(`/${role}/prescription-settings`)}
                    className="flex items-center gap-2 text-xs"
                  >
                    <Pill className="h-3 w-3" />
                    Prescription Settings
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleNavigation(`/${role}/cloud-settings`)}
                    className="flex items-center gap-2 text-xs"
                  >
                    <Cloud className="h-3 w-3" />
                    Cloud Integration
                  </Button>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleNavigation('/')}
                  className="flex-1 flex items-center gap-2"
                >
                  <Home className="h-4 w-4" />
                  View Clinic
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  className="flex-1 flex items-center gap-2 text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  <LogOut className="h-4 w-4" />
                  Logout
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Desktop Floating Action Button */}
      <div className="hidden md:block fixed bottom-6 right-6 z-50">
        <div className="bg-white rounded-full shadow-lg border border-gray-200 p-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsOpen(!isOpen)}
            className="rounded-full p-3"
            title="Dashboard Menu"
          >
            {isOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>

        {/* Desktop Expanded Menu */}
        {isOpen && (
          <div className="absolute bottom-16 right-0 w-64 bg-white rounded-lg shadow-lg border border-gray-200 p-4">
            {/* User Profile */}
            <div className="flex items-center space-x-3 mb-4 p-3 bg-gray-50 rounded-lg">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user.avatar} alt={user.name} />
                <AvatarFallback className="text-xs">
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

            {/* Quick Navigation */}
            <div className="space-y-1 mb-4">
              {navigationItems.slice(0, 6).map((item) => (
                <Button
                  key={item.href}
                  variant={item.active ? 'default' : 'ghost'}
                  size="sm"
                  onClick={() => handleNavigation(item.href)}
                  className={cn(
                    'w-full justify-start text-sm',
                    item.active && 'bg-blue-600 text-white hover:bg-blue-700'
                  )}
                >
                  <item.icon className="mr-2 h-4 w-4" />
                  {item.title}
                </Button>
              ))}
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2 border-t border-gray-200">
              <Button
                variant="outline"
                size="sm"
                onClick={() => handleNavigation('/')}
                className="w-full justify-start"
              >
                <Home className="mr-2 h-4 w-4" />
                View Clinic
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={handleLogout}
                className="w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <LogOut className="mr-2 h-4 w-4" />
                Logout
              </Button>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
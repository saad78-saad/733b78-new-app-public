import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { 
  Menu, 
  X, 
  Home, 
  FileText, 
  Info, 
  Phone, 
  LogIn,
  User,
  LogOut,
  Settings
} from 'lucide-react';
import { authService } from '@/lib/auth';
import { clinicDataService } from '@/lib/clinic-data';
import { cn } from '@/lib/utils';

interface NavbarProps {
  className?: string;
}

export function Navbar({ className }: NavbarProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(authService.getCurrentUser());
  const [clinicSettings, setClinicSettings] = useState(clinicDataService.getClinicSettings());
  const navigate = useNavigate();

  useEffect(() => {
    const loadData = () => {
      setUser(authService.getCurrentUser());
      setClinicSettings(clinicDataService.getClinicSettings());
    };

    loadData();

    const handleStorageChange = () => {
      loadData();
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
    setUser(null);
    navigate('/');
    setIsOpen(false);
  };

  const handleLogin = () => {
    navigate('/login');
    setIsOpen(false);
  };

  const handleDashboard = () => {
    if (user) {
      navigate(`/${user.role}/dashboard`);
      setIsOpen(false);
    }
  };

  const scrollToSection = (sectionId: string) => {
    const element = document.getElementById(sectionId);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
    setIsOpen(false);
  };

  const navItems = [
    { label: 'Home', href: '#hero', icon: Home },
    { label: 'Services', href: '#services', icon: FileText },
    { label: 'About', href: '#about', icon: Info },
    { label: 'Contact', href: '#contact', icon: Phone },
  ];

  return (
    <>
      {/* Desktop Navbar - Fixed with proper z-index */}
      <nav className={cn(
        'hidden md:flex fixed top-0 left-0 right-0 z-40 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm',
        className
      )}>
        <div className="w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              {clinicSettings.logo && (
                <img 
                  src={clinicSettings.logo} 
                  alt={clinicSettings.name}
                  className="h-8 w-8 object-contain"
                />
              )}
              <span className="text-xl font-bold text-gray-900">
                {clinicSettings.name}
              </span>
            </div>

            {/* Navigation Links */}
            <div className="flex items-center space-x-8">
              {navItems.map((item) => (
                <button
                  key={item.label}
                  onClick={() => scrollToSection(item.href.substring(1))}
                  className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
                >
                  {item.label}
                </button>
              ))}
              
              {user ? (
                <div className="flex items-center space-x-4">
                  <Button
                    variant="default"
                    onClick={handleDashboard}
                    className="flex items-center space-x-2 bg-blue-600 hover:bg-blue-700 text-white"
                  >
                    <Settings className="h-4 w-4" />
                    <span>Dashboard</span>
                  </Button>
                  <Button
                    variant="outline"
                    onClick={handleDashboard}
                    className="flex items-center space-x-2"
                  >
                    <User className="h-4 w-4" />
                    <span>{user.name}</span>
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="flex items-center space-x-2"
                  >
                    <LogOut className="h-4 w-4" />
                    <span>Logout</span>
                  </Button>
                </div>
              ) : (
                <Button
                  onClick={handleLogin}
                  className="flex items-center space-x-2"
                >
                  <LogIn className="h-4 w-4" />
                  <span>Login</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Floating Bottom Navigation - Higher z-index */}
      <div className="md:hidden fixed bottom-4 left-4 right-4 z-50">
        <div className="bg-white/95 backdrop-blur-sm rounded-2xl border border-gray-200 shadow-lg px-4 py-3">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <div className="flex items-center space-x-2">
              {clinicSettings.logo && (
                <img 
                  src={clinicSettings.logo} 
                  alt={clinicSettings.name}
                  className="h-6 w-6 object-contain"
                />
              )}
              <span className="text-sm font-bold text-gray-900 truncate">
                {clinicSettings.name}
              </span>
            </div>

            {/* Navigation Buttons */}
            <div className="flex items-center space-x-2">
              {user ? (
                <>
                  <Button
                    variant="default"
                    size="sm"
                    onClick={handleDashboard}
                    className="px-3 py-1 text-xs bg-blue-600 hover:bg-blue-700 text-white"
                    title={`${user.name} Dashboard`}
                  >
                    Dashboard
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleDashboard}
                    className="p-2"
                    title={`${user.name} Profile`}
                  >
                    <User className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLogout}
                    className="p-2"
                    title="Logout"
                  >
                    <LogOut className="h-4 w-4" />
                  </Button>
                </>
              ) : (
                <Button
                  size="sm"
                  onClick={handleLogin}
                  className="px-3 py-1 text-xs"
                >
                  Login
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsOpen(!isOpen)}
                className="p-2"
                title="Menu"
              >
                {isOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          {/* Mobile Menu */}
          {isOpen && (
            <div className="mt-3 pt-3 border-t border-gray-200">
              <div className="grid grid-cols-2 gap-2">
                {navItems.map((item) => (
                  <button
                    key={item.label}
                    onClick={() => scrollToSection(item.href.substring(1))}
                    className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-100 transition-colors"
                  >
                    <item.icon className="h-4 w-4 text-gray-600" />
                    <span className="text-sm text-gray-700">{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* NO SPACER - Hero section will handle its own spacing */}
    </>
  );
}
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { LogIn, Eye, EyeOff, Info } from 'lucide-react';
import { authService } from '@/lib/auth';
import { clinicDataService } from '@/lib/clinic-data';
import { staffService } from '@/lib/staff-service';

export default function Login() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [debugInfo, setDebugInfo] = useState('');
  const navigate = useNavigate();
  const clinicSettings = clinicDataService.getClinicSettings();

  const staffMembers = staffService.getStaff();
  const activeStaff = staffMembers.filter(s => s.isActive);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');
    setDebugInfo('');

    try {
      console.log('🚀 Starting login process...');
      setDebugInfo('Attempting authentication...');
      
      const result = await authService.login({ email: username, password });
      
      if (result.success) {
        const user = authService.getCurrentUser();
        if (user) {
          console.log('✅ Login successful, redirecting to dashboard');
          setDebugInfo(`Login successful! Redirecting to ${user.role} dashboard...`);
          
          navigate(`/${user.role}/dashboard`);
          
          const notification = document.createElement('div');
          notification.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
          notification.textContent = `Welcome back, ${user.name}!`;
          document.body.appendChild(notification);
          
          setTimeout(() => {
            if (document.body.contains(notification)) {
              document.body.removeChild(notification);
            }
          }, 3000);
        }
      } else {
        setError(result.error || 'Login failed. Please try again.');
      }
    } catch (error: any) {
      console.error('❌ Login failed:', error);
      setError(error.message || 'Login failed. Please try again.');
      
      if (process.env.NODE_ENV === 'development') {
        setDebugInfo(`Debug: ${activeStaff.length} active staff members found. Check console for details.`);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 px-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1 text-center">
          {clinicSettings.logo && (
            <div className="flex justify-center mb-4">
              <img 
                src={clinicSettings.logo} 
                alt={clinicSettings.name}
                className="h-16 w-16 object-contain"
              />
            </div>
          )}
          <CardTitle className="text-2xl font-bold">Welcome Back</CardTitle>
          <CardDescription>
            Sign in to {clinicSettings.name} dashboard
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {error && (
              <Alert variant="destructive">
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}

            {debugInfo && process.env.NODE_ENV === 'development' && (
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription>{debugInfo}</AlertDescription>
              </Alert>
            )}
            
            <div className="space-y-2">
              <Label htmlFor="username">Username / Email</Label>
              <Input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Enter your username or email"
                required
                disabled={isLoading}
              />
            </div>
            
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  disabled={isLoading}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                  onClick={() => setShowPassword(!showPassword)}
                  disabled={isLoading}
                >
                  {showPassword ? (
                    <EyeOff className="h-4 w-4" />
                  ) : (
                    <Eye className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Signing in...
                </div>
              ) : (
                <>
                  <LogIn className="mr-2 h-4 w-4" />
                  Sign In
                </>
              )}
            </Button>
          </form>
          
          <div className="mt-6 text-center">
            <div className="text-sm text-gray-600">
              <p className="mb-2">Demo Accounts:</p>
              <div className="space-y-1 text-xs">
                <p><strong>Admin:</strong> admin@clinic.com / admin123</p>
                <p><strong>Doctor:</strong> doctor@clinic.com / doctor123</p>
                <p><strong>Receptionist:</strong> receptionist@clinic.com / receptionist123</p>
                <p className="text-blue-600 mt-2">
                  Use any password with 3+ characters for demo accounts
                </p>
              </div>
            </div>
          </div>

          {process.env.NODE_ENV === 'development' && (
            <div className="mt-4 p-3 bg-gray-50 rounded-lg text-xs">
              <p className="font-medium mb-1">Debug Info:</p>
              <p>Total staff: {staffMembers.length}</p>
              <p>Active staff: {activeStaff.length}</p>
              <p>Check browser console for detailed authentication logs</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  Users, 
  Calendar, 
  FileText, 
  BarChart3, 
  Clock,
  TrendingUp,
  Activity,
  DollarSign
} from 'lucide-react';
import { clinicDataService } from '@/lib/clinic-data';
import { EnhancedStaffManagement } from '@/components/admin/EnhancedStaffManagement';

export default function AdminStaff() {
  const [showStaffManagement, setShowStaffManagement] = useState(false);
  const [staff, setStaff] = useState([]);
  const [stats, setStats] = useState({
    totalStaff: 0,
    activeStaff: 0,
    totalSalary: 0,
    doctors: 0,
    nurses: 0,
    support: 0
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    try {
      const staffData = clinicDataService.getStaff();
      setStaff(staffData);
      
      const activeStaff = staffData.filter(s => s.status === 'active');
      const totalSalary = staffData.reduce((sum, s) => sum + (s.salary || 0), 0);
      const doctors = staffData.filter(s => s.role.toLowerCase().includes('doctor')).length;
      const nurses = staffData.filter(s => s.role.toLowerCase().includes('nurse')).length;
      const support = staffData.filter(s => !s.role.toLowerCase().includes('doctor') && !s.role.toLowerCase().includes('nurse')).length;
      
      setStats({
        totalStaff: staffData.length,
        activeStaff: activeStaff.length,
        totalSalary,
        doctors,
        nurses,
        support
      });
    } catch (error) {
      console.error('Error loading staff data:', error);
    }
  };

  if (showStaffManagement) {
    return <EnhancedStaffManagement />;
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Staff Management</h1>
          <p className="text-gray-600">Manage clinic staff, roles, and salaries</p>
        </div>
        <Button onClick={() => setShowStaffManagement(true)}>
          <Users className="h-4 w-4 mr-2" />
          Manage Staff
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Total Staff</p>
                <p className="text-2xl font-bold text-gray-900">{stats.totalStaff}</p>
                <p className="text-xs text-green-600">
                  {stats.activeStaff} active
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <DollarSign className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Monthly Payroll</p>
                <p className="text-2xl font-bold text-gray-900">Rs. {stats.totalSalary.toLocaleString()}</p>
                <p className="text-xs text-gray-500">
                  Total salaries
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Activity className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Medical Staff</p>
                <p className="text-2xl font-bold text-gray-900">{stats.doctors + stats.nurses}</p>
                <p className="text-xs text-gray-500">
                  {stats.doctors} doctors, {stats.nurses} nurses
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <Users className="h-8 w-8 text-orange-600" />
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600">Support Staff</p>
                <p className="text-2xl font-bold text-gray-900">{stats.support}</p>
                <p className="text-xs text-gray-500">
                  Administrative & support
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Staff Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Staff Activity</CardTitle>
            <CardDescription>Latest staff updates and changes</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {staff.slice(0, 5).map((member) => (
                <div key={member.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <div className="bg-blue-100 rounded-full p-2">
                      <Users className="h-4 w-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium">{member.name}</p>
                      <p className="text-sm text-gray-600">{member.role}</p>
                    </div>
                  </div>
                  <Badge variant={member.status === 'active' ? 'default' : 'secondary'}>
                    {member.status}
                  </Badge>
                </div>
              ))}
              
              {staff.length === 0 && (
                <div className="text-center py-8">
                  <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">No staff members found</p>
                  <Button 
                    variant="outline" 
                    className="mt-2"
                    onClick={() => setShowStaffManagement(true)}
                  >
                    Add First Staff Member
                  </Button>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Staff Distribution</CardTitle>
            <CardDescription>Staff breakdown by role and department</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                  <span className="text-sm">Doctors</span>
                </div>
                <span className="font-medium">{stats.doctors}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                  <span className="text-sm">Nurses</span>
                </div>
                <span className="font-medium">{stats.nurses}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                  <span className="text-sm">Support Staff</span>
                </div>
                <span className="font-medium">{stats.support}</span>
              </div>
              
              <div className="pt-4 border-t">
                <div className="flex items-center justify-between font-medium">
                  <span>Total Active Staff</span>
                  <span>{stats.activeStaff}</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Quick Actions</CardTitle>
          <CardDescription>Common staff management tasks</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => setShowStaffManagement(true)}
            >
              <Users className="h-6 w-6 mb-2" />
              Add New Staff
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => setShowStaffManagement(true)}
            >
              <DollarSign className="h-6 w-6 mb-2" />
              Manage Salaries
            </Button>
            
            <Button 
              variant="outline" 
              className="h-20 flex flex-col items-center justify-center"
              onClick={() => setShowStaffManagement(true)}
            >
              <BarChart3 className="h-6 w-6 mb-2" />
              View Reports
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
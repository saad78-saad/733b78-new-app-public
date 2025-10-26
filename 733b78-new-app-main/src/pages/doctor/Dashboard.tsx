import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { 
  Calendar, 
  Users, 
  FileText, 
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Search,
  Plus,
  Eye,
  Edit3,
  Stethoscope,
  Activity,
  Heart
} from 'lucide-react';
import { authService } from '@/lib/auth';
import { clinicDataService } from '@/lib/clinic-data';

export default function DoctorDashboard() {
  const [stats, setStats] = useState({
    todayAppointments: 0,
    totalPatients: 0,
    pendingPrescriptions: 0,
    completedToday: 0
  });
  const [todaySchedule, setTodaySchedule] = useState<any[]>([]);
  const [recentPatients, setRecentPatients] = useState<any[]>([]);
  const [recentPrescriptions, setRecentPrescriptions] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const user = authService.getCurrentUser();
  const navigate = useNavigate();

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = () => {
    const appointmentsData = localStorage.getItem('clinic_appointments');
    const appointments = appointmentsData ? JSON.parse(appointmentsData) : [];

    const today = new Date().toISOString().split('T')[0];
    const doctorAppointments = appointments.filter((apt: any) => 
      apt.date === today && (apt.doctorName.includes(user?.name || '') || apt.doctorId === user?.id)
    );

    const patientsData = localStorage.getItem('clinic_patients');
    const patients = patientsData ? JSON.parse(patientsData) : [];

    const prescriptionsData = localStorage.getItem('clinic_prescriptions');
    const prescriptions = prescriptionsData ? JSON.parse(prescriptionsData) : [];
    
    const doctorPrescriptions = prescriptions.filter((presc: any) => 
      presc.doctorName.includes(user?.name || '') || presc.doctorId === user?.id
    );

    setStats({
      todayAppointments: doctorAppointments.length,
      totalPatients: patients.length,
      pendingPrescriptions: doctorPrescriptions.filter((p: any) => p.status === 'pending').length,
      completedToday: doctorAppointments.filter((apt: any) => apt.status === 'completed').length
    });

    setTodaySchedule(doctorAppointments.slice(0, 5));
    setRecentPatients(patients.slice(-5).reverse());
    setRecentPrescriptions(doctorPrescriptions.slice(-5).reverse());
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'bg-blue-100 text-blue-800';
      case 'confirmed': return 'bg-green-100 text-green-800';
      case 'completed': return 'bg-gray-100 text-gray-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const handleQuickAction = (action: string) => {
    switch (action) {
      case 'prescription':
        navigate('/doctor/prescriptions');
        break;
      case 'patients':
        navigate('/doctor/patients');
        break;
      case 'appointments':
        navigate('/doctor/appointments');
        break;
      case 'reports':
        navigate('/doctor/reports');
        break;
      default:
        break;
    }
  };

  const filteredPatients = recentPatients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone.includes(searchTerm) ||
    patient.cnic.includes(searchTerm)
  );

  return (
    <div className="space-y-6">
      <div className="bg-gradient-to-r from-blue-600 to-blue-800 rounded-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold mb-2">Good morning, Dr. {user?.name?.split(' ').pop()}!</h1>
            <p className="text-blue-100">
              You have {stats.todayAppointments} appointments scheduled for today.
            </p>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.completedToday}</div>
              <div className="text-sm text-blue-200">Completed</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{stats.todayAppointments - stats.completedToday}</div>
              <div className="text-sm text-blue-200">Remaining</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleQuickAction('appointments')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.todayAppointments}</div>
            <p className="text-xs text-muted-foreground">
              {stats.completedToday} completed, {stats.todayAppointments - stats.completedToday} pending
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleQuickAction('patients')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Patients</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.totalPatients}</div>
            <p className="text-xs text-muted-foreground">
              Total registered patients
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleQuickAction('prescription')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Prescriptions</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.pendingPrescriptions}</div>
            <p className="text-xs text-muted-foreground">
              Awaiting review
            </p>
          </CardContent>
        </Card>

        <Card className="hover:shadow-lg transition-shadow cursor-pointer" onClick={() => handleQuickAction('reports')}>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Performance</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{Math.round((stats.completedToday / Math.max(stats.todayAppointments, 1)) * 100)}%</div>
            <p className="text-xs text-muted-foreground">
              Completion rate today
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Today's Schedule</CardTitle>
                <CardDescription>
                  Your appointments for {new Date().toLocaleDateString()}
                </CardDescription>
              </div>
              <Button size="sm" onClick={() => handleQuickAction('appointments')}>
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {todaySchedule.length > 0 ? (
              <div className="space-y-4">
                {todaySchedule.map((appointment) => (
                  <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50 transition-colors">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-full">
                        <Clock className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">{appointment.patientName}</p>
                        <p className="text-sm text-gray-600">{appointment.type}</p>
                        <p className="text-xs text-gray-500">{appointment.time}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(appointment.status)}>
                        {appointment.status}
                      </Badge>
                      <Button size="sm" variant="outline">
                        <Eye className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No appointments scheduled for today</p>
                <Button className="mt-4" onClick={() => handleQuickAction('appointments')}>
                  View All Appointments
                </Button>
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
            <CardDescription>
              Common tasks and shortcuts
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => handleQuickAction('prescription')}
            >
              <FileText className="mr-2 h-4 w-4" />
              Write Prescription
            </Button>
            <Button 
              className="w-full justify-start" 
              variant="outline"
              onClick={() => handleQuickAction('patients')}
            >
              <Users className="mr-2 h-4 w-4" />
              View Patient Records
            </Button>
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
              onClick={() => handleQuickAction('reports')}
            >
              <TrendingUp className="mr-2 h-4 w-4" />
              View Reports
            </Button>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Patient Search</CardTitle>
            <CardDescription>
              Quick access to patient records
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by name, phone, or CNIC..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              {searchTerm && (
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {filteredPatients.length > 0 ? (
                    filteredPatients.map((patient) => (
                      <div key={patient.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                        <div>
                          <p className="font-medium">{patient.name}</p>
                          <p className="text-sm text-gray-600">{patient.phone}</p>
                        </div>
                        <Button size="sm" variant="outline">
                          <Eye className="h-3 w-3" />
                        </Button>
                      </div>
                    ))
                  ) : (
                    <p className="text-gray-500 text-center py-4">No patients found</p>
                  )}
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Recent Prescriptions</CardTitle>
                <CardDescription>
                  Your latest prescriptions
                </CardDescription>
              </div>
              <Button size="sm" onClick={() => handleQuickAction('prescription')}>
                <Plus className="h-3 w-3 mr-1" />
                New
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {recentPrescriptions.length > 0 ? (
              <div className="space-y-3">
                {recentPrescriptions.map((prescription) => (
                  <div key={prescription.id} className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50">
                    <div>
                      <p className="font-medium">{prescription.patientName}</p>
                      <p className="text-sm text-gray-600">{prescription.diagnosis}</p>
                      <p className="text-xs text-gray-500">{new Date(prescription.date).toLocaleDateString()}</p>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Badge variant="outline">
                        {prescription.medications.length} meds
                      </Badge>
                      <Button size="sm" variant="outline">
                        <Edit3 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <FileText className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No recent prescriptions</p>
                <Button className="mt-4" onClick={() => handleQuickAction('prescription')}>
                  Create First Prescription
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Recent Activity</CardTitle>
          <CardDescription>
            Your recent patient interactions and updates
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="flex items-center space-x-4">
              <div className="p-2 rounded-full bg-green-100 text-green-600">
                <CheckCircle className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Completed consultation with {recentPatients[0]?.name || 'Patient'}</p>
                <p className="text-xs text-gray-500">2 hours ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="p-2 rounded-full bg-blue-100 text-blue-600">
                <FileText className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Prescribed medication for {recentPrescriptions[0]?.patientName || 'Patient'}</p>
                <p className="text-xs text-gray-500">4 hours ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="p-2 rounded-full bg-yellow-100 text-yellow-600">
                <AlertCircle className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Follow-up required for patient with chronic condition</p>
                <p className="text-xs text-gray-500">1 day ago</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="p-2 rounded-full bg-purple-100 text-purple-600">
                <Heart className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium">Updated treatment plan for cardiac patient</p>
                <p className="text-xs text-gray-500">2 days ago</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
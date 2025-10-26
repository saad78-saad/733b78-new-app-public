import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useState, useEffect } from 'react';
import { 
  UserCheck, 
  Clock, 
  CheckCircle,
  User,
  Calendar
} from 'lucide-react';

export default function ReceptionistCheckin() {
  const [todayAppointments, setTodayAppointments] = useState<any[]>([]);

  useEffect(() => {
    loadTodayAppointments();
  }, []);

  const loadTodayAppointments = () => {
    const appointmentsData = localStorage.getItem('clinic_appointments');
    const appointments = appointmentsData ? JSON.parse(appointmentsData) : [];
    
    const today = new Date().toISOString().split('T')[0];
    const todayAppts = appointments.filter((apt: any) => apt.date === today);
    
    setTodayAppointments(todayAppts);
  };

  const handleCheckin = (appointmentId: string) => {
    const appointmentsData = localStorage.getItem('clinic_appointments');
    const appointments = appointmentsData ? JSON.parse(appointmentsData) : [];
    
    const updatedAppointments = appointments.map((apt: any) => 
      apt.id === appointmentId ? { ...apt, status: 'confirmed' } : apt
    );
    
    localStorage.setItem('clinic_appointments', JSON.stringify(updatedAppointments));
    loadTodayAppointments();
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Patient Check-in</h1>
        <p className="text-gray-600">Manage patient arrivals and check-in process</p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Today's Check-ins</CardTitle>
          <CardDescription>
            Patients scheduled for today - {new Date().toLocaleDateString()}
          </CardDescription>
        </CardHeader>
        <CardContent>
          {todayAppointments.length > 0 ? (
            <div className="space-y-4">
              {todayAppointments.map((appointment) => (
                <div key={appointment.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-12 h-12 bg-blue-100 rounded-full">
                      <User className="h-6 w-6 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-lg">{appointment.patientName}</p>
                      <p className="text-sm text-gray-600">Dr. {appointment.doctorName}</p>
                      <div className="flex items-center text-sm text-gray-500 mt-1">
                        <Clock className="h-4 w-4 mr-1" />
                        {appointment.time} - {appointment.type}
                      </div>
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <Badge className={getStatusColor(appointment.status)}>
                      {appointment.status.charAt(0).toUpperCase() + appointment.status.slice(1)}
                    </Badge>
                    
                    {appointment.status === 'scheduled' && (
                      <Button
                        onClick={() => handleCheckin(appointment.id)}
                        className="flex items-center gap-2"
                      >
                        <UserCheck className="h-4 w-4" />
                        Check In
                      </Button>
                    )}
                    
                    {appointment.status === 'confirmed' && (
                      <div className="flex items-center text-green-600">
                        <CheckCircle className="h-5 w-5 mr-2" />
                        <span className="text-sm font-medium">Checked In</span>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <Calendar className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No appointments today</h3>
              <p className="text-gray-600">
                There are no appointments scheduled for today.
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Clock className="h-5 w-5 mr-2" />
              Waiting
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {todayAppointments.filter(apt => apt.status === 'confirmed').length}
            </div>
            <p className="text-sm text-gray-600">Patients waiting</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <UserCheck className="h-5 w-5 mr-2" />
              Checked In
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {todayAppointments.filter(apt => apt.status === 'confirmed').length}
            </div>
            <p className="text-sm text-gray-600">Successfully checked in</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <CheckCircle className="h-5 w-5 mr-2" />
              Completed
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {todayAppointments.filter(apt => apt.status === 'completed').length}
            </div>
            <p className="text-sm text-gray-600">Appointments completed</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
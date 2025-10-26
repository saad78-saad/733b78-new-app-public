import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, User, Phone, Search, Filter, Plus, Edit3, Eye, Trash2, Cloud } from 'lucide-react';
import { clinicDataService, type Appointment } from '@/lib/clinic-data';
import { cloudIntegrationService } from '@/lib/cloud-integration';
import { AppointmentCalendar } from '@/components/appointments/AppointmentCalendar';
import { AppointmentForm } from '@/components/appointments/AppointmentForm';

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [cloudAppointments, setCloudAppointments] = useState<any[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [showForm, setShowForm] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState<Appointment | null>(null);
  const [selectedAppointment, setSelectedAppointment] = useState<Appointment | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadAppointments();
    loadCloudAppointments();
  }, []);

  const loadAppointments = () => {
    const appointmentData = clinicDataService.getAppointments();
    setAppointments(appointmentData);
  };

  const loadCloudAppointments = () => {
    const cloudData = cloudIntegrationService.getLocalAppointments();
    setCloudAppointments(cloudData);
  };

  const handleSaveAppointment = async (appointmentData: Omit<Appointment, 'id' | 'createdAt'>) => {
    setIsLoading(true);
    try {
      if (editingAppointment) {
        clinicDataService.updateAppointment(editingAppointment.id, appointmentData);
      } else {
        clinicDataService.addAppointment(appointmentData);
      }
      
      loadAppointments();
      setShowForm(false);
      setEditingAppointment(null);
      
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = editingAppointment ? 'Appointment updated successfully!' : 'Appointment created successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving appointment:', error);
      alert('Failed to save appointment. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditAppointment = (appointment: Appointment) => {
    setEditingAppointment(appointment);
    setShowForm(true);
  };

  const handleDeleteAppointment = (appointmentId: string) => {
    const appointment = appointments.find(a => a.id === appointmentId);
    if (confirm(`Are you sure you want to delete the appointment for ${appointment?.patientName}?`)) {
      const updatedAppointments = appointments.filter(a => a.id !== appointmentId);
      localStorage.setItem('clinic_appointments', JSON.stringify(updatedAppointments));
      loadAppointments();
    }
  };

  const handleStatusUpdate = (appointmentId: string, newStatus: string) => {
    clinicDataService.updateAppointment(appointmentId, { status: newStatus as any });
    loadAppointments();
  };

  // Combine local and cloud appointments
  const allAppointments = [
    ...appointments,
    ...cloudAppointments.map(apt => ({
      ...apt,
      id: apt.referenceNumber || apt.id,
      patientName: apt.patientName,
      doctorName: apt.doctorName,
      date: apt.appointmentDate,
      time: apt.appointmentTime,
      patientPhone: apt.patientPhone,
      patientEmail: apt.patientEmail,
      patientCnic: apt.patientCNIC,
      serviceType: apt.serviceType,
      notes: apt.notes,
      status: apt.status || 'scheduled',
      source: apt.source || 'cloud'
    }))
  ];

  const filteredAppointments = allAppointments.filter(appointment => {
    const matchesSearch = (appointment.patientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (appointment.doctorName || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || appointment.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'scheduled': return 'default';
      case 'completed': return 'secondary';
      case 'cancelled': return 'destructive';
      case 'no-show': return 'outline';
      default: return 'default';
    }
  };

  const todayAppointments = allAppointments.filter(apt => 
    apt.date === new Date().toISOString().split('T')[0]
  ).length;

  const completedAppointments = allAppointments.filter(apt => apt.status === 'completed').length;
  const cancelledAppointments = allAppointments.filter(apt => apt.status === 'cancelled').length;
  const scheduledAppointments = allAppointments.filter(apt => apt.status === 'scheduled').length;
  const cloudAppointmentsCount = cloudAppointments.length;

  if (showForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => {
            setShowForm(false);
            setEditingAppointment(null);
          }}>
            ← Back to Appointments
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            {editingAppointment ? 'Edit Appointment' : 'New Appointment'}
          </h1>
        </div>
        
        <AppointmentForm
          onSuccess={() => {
            setShowForm(false);
            setEditingAppointment(null);
            loadAppointments();
            loadCloudAppointments();
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingAppointment(null);
          }}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Appointments</h1>
          <p className="text-gray-600">Manage all clinic appointments and schedules</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Appointment
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today's Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayAppointments}</div>
            <p className="text-xs text-muted-foreground">Scheduled for today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Scheduled</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{scheduledAppointments}</div>
            <p className="text-xs text-muted-foreground">Upcoming appointments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedAppointments}</div>
            <p className="text-xs text-muted-foreground">Successfully completed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cancelled</CardTitle>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cancelledAppointments}</div>
            <p className="text-xs text-muted-foreground">Cancelled appointments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Cloud Bookings</CardTitle>
            <Cloud className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{cloudAppointmentsCount}</div>
            <p className="text-xs text-muted-foreground">Via n8n integration</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for different views */}
      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="calendar">Calendar View</TabsTrigger>
        </TabsList>

        <TabsContent value="list">
          <Card>
            <CardHeader>
              <CardTitle>All Appointments</CardTitle>
              <CardDescription>View and manage appointment bookings from all sources</CardDescription>
            </CardHeader>
            <CardContent>
              {/* Search and Filter */}
              <div className="flex items-center space-x-4 mb-4">
                <div className="flex items-center space-x-2">
                  <Search className="h-4 w-4 text-gray-400" />
                  <Input
                    placeholder="Search by patient or doctor name..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="max-w-sm"
                  />
                </div>
                <div className="flex items-center space-x-2">
                  <Filter className="h-4 w-4 text-gray-400" />
                  <select
                    value={filterStatus}
                    onChange={(e) => setFilterStatus(e.target.value)}
                    className="border rounded px-3 py-2 text-sm"
                  >
                    <option value="all">All Status</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="completed">Completed</option>
                    <option value="cancelled">Cancelled</option>
                    <option value="no-show">No Show</option>
                  </select>
                </div>
              </div>

              <div className="rounded-md border">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Patient</TableHead>
                      <TableHead>Doctor</TableHead>
                      <TableHead>Date</TableHead>
                      <TableHead>Time</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Service</TableHead>
                      <TableHead>Source</TableHead>
                      <TableHead>Status</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredAppointments.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={9} className="text-center py-8 text-gray-500">
                          {allAppointments.length === 0 ? 'No appointments found.' : 'No appointments match your search criteria.'}
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredAppointments.map((appointment) => (
                        <TableRow key={appointment.id}>
                          <TableCell className="font-medium">{appointment.patientName}</TableCell>
                          <TableCell>{appointment.doctorName}</TableCell>
                          <TableCell>{new Date(appointment.date).toLocaleDateString()}</TableCell>
                          <TableCell>{appointment.time}</TableCell>
                          <TableCell>{appointment.patientPhone}</TableCell>
                          <TableCell>{appointment.serviceType || 'General'}</TableCell>
                          <TableCell>
                            <Badge 
                              variant={appointment.source === 'cloud' ? 'default' : 'outline'} 
                              className="capitalize"
                            >
                              {appointment.source === 'cloud' && <Cloud className="h-3 w-3 mr-1" />}
                              {appointment.source}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {appointment.source === 'cloud' ? (
                              <Badge variant={getStatusColor(appointment.status)}>
                                {appointment.status}
                              </Badge>
                            ) : (
                              <select
                                value={appointment.status}
                                onChange={(e) => handleStatusUpdate(appointment.id, e.target.value)}
                                className={`text-xs px-2 py-1 rounded border ${
                                  appointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                                  appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                  appointment.status === 'no-show' ? 'bg-gray-100 text-gray-800' :
                                  'bg-blue-100 text-blue-800'
                                }`}
                              >
                                <option value="scheduled">Scheduled</option>
                                <option value="completed">Completed</option>
                                <option value="cancelled">Cancelled</option>
                                <option value="no-show">No Show</option>
                              </select>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center space-x-2">
                              <Button 
                                variant="outline" 
                                size="sm"
                                onClick={() => setSelectedAppointment(appointment)}
                              >
                                <Eye className="h-3 w-3" />
                              </Button>
                              {appointment.source !== 'cloud' && (
                                <>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleEditAppointment(appointment)}
                                  >
                                    <Edit3 className="h-3 w-3" />
                                  </Button>
                                  <Button 
                                    variant="outline" 
                                    size="sm"
                                    onClick={() => handleDeleteAppointment(appointment.id)}
                                  >
                                    <Trash2 className="h-3 w-3 text-red-500" />
                                  </Button>
                                </>
                              )}
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="calendar">
          <AppointmentCalendar
            appointments={allAppointments}
            onAppointmentSelect={setSelectedAppointment}
            onDateSelect={(date) => console.log('Selected date:', date)}
          />
        </TabsContent>
      </Tabs>

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle className="flex items-center">
                Appointment Details
                {selectedAppointment.source === 'cloud' && (
                  <Badge variant="default" className="ml-2">
                    <Cloud className="h-3 w-3 mr-1" />
                    Cloud
                  </Badge>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label className="font-medium">Patient:</Label>
                <p>{selectedAppointment.patientName}</p>
              </div>
              <div>
                <Label className="font-medium">Doctor:</Label>
                <p>{selectedAppointment.doctorName}</p>
              </div>
              <div>
                <Label className="font-medium">Date & Time:</Label>
                <p>{new Date(selectedAppointment.date).toLocaleDateString()} at {selectedAppointment.time}</p>
              </div>
              <div>
                <Label className="font-medium">Phone:</Label>
                <p>{selectedAppointment.patientPhone}</p>
              </div>
              {selectedAppointment.patientEmail && (
                <div>
                  <Label className="font-medium">Email:</Label>
                  <p>{selectedAppointment.patientEmail}</p>
                </div>
              )}
              {selectedAppointment.patientCnic && (
                <div>
                  <Label className="font-medium">CNIC:</Label>
                  <p>{selectedAppointment.patientCnic}</p>
                </div>
              )}
              {selectedAppointment.serviceType && (
                <div>
                  <Label className="font-medium">Service:</Label>
                  <p>{selectedAppointment.serviceType}</p>
                </div>
              )}
              <div>
                <Label className="font-medium">Status:</Label>
                <Badge className={`ml-2 ${
                  selectedAppointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                  selectedAppointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                  selectedAppointment.status === 'no-show' ? 'bg-gray-100 text-gray-800' :
                  'bg-blue-100 text-blue-800'
                }`}>
                  {selectedAppointment.status}
                </Badge>
              </div>
              {selectedAppointment.notes && (
                <div>
                  <Label className="font-medium">Notes:</Label>
                  <p className="text-sm text-gray-600">{selectedAppointment.notes}</p>
                </div>
              )}
              {selectedAppointment.source === 'cloud' && selectedAppointment.referenceNumber && (
                <div>
                  <Label className="font-medium">Reference Number:</Label>
                  <p className="text-sm font-mono">{selectedAppointment.referenceNumber}</p>
                </div>
              )}
              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setSelectedAppointment(null)}>
                  Close
                </Button>
                {selectedAppointment.source !== 'cloud' && (
                  <Button onClick={() => {
                    setSelectedAppointment(null);
                    handleEditAppointment(selectedAppointment);
                  }}>
                    Edit Appointment
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  UserCheck, 
  Clock, 
  AlertCircle, 
  CheckCircle, 
  XCircle,
  Search,
  Filter,
  Plus,
  Bell,
  Phone,
  User,
  Calendar,
  MapPin
} from 'lucide-react';

interface CheckInRecord {
  id: string;
  patientName: string;
  patientPhone: string;
  appointmentId?: string;
  checkInTime: string;
  status: 'waiting' | 'in-consultation' | 'completed' | 'no-show';
  doctorName?: string;
  appointmentTime?: string;
  priority: 'normal' | 'urgent' | 'emergency';
  notes?: string;
  estimatedWaitTime?: number;
  roomNumber?: string;
}

export function PatientCheckIn() {
  const [checkIns, setCheckIns] = useState<CheckInRecord[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [priorityFilter, setPriorityFilter] = useState<string>('all');

  const [formData, setFormData] = useState({
    patientName: '',
    patientPhone: '',
    appointmentId: '',
    doctorName: '',
    appointmentTime: '',
    priority: 'normal' as 'normal' | 'urgent' | 'emergency',
    notes: '',
    roomNumber: ''
  });

  useEffect(() => {
    loadCheckIns();
    
    // Auto-refresh every 30 seconds
    const interval = setInterval(loadCheckIns, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadCheckIns = () => {
    try {
      const stored = localStorage.getItem('clinic_checkins');
      const allCheckIns: CheckInRecord[] = stored ? JSON.parse(stored) : [];
      
      // Filter to today's check-ins only
      const today = new Date().toISOString().split('T')[0];
      const todayCheckIns = allCheckIns.filter(record => 
        record.checkInTime.startsWith(today)
      );
      
      setCheckIns(todayCheckIns);
    } catch (error) {
      console.error('Error loading check-ins:', error);
      setCheckIns([]);
    }
  };

  const saveCheckIns = (records: CheckInRecord[]) => {
    try {
      const stored = localStorage.getItem('clinic_checkins');
      const allCheckIns: CheckInRecord[] = stored ? JSON.parse(stored) : [];
      
      // Remove today's records and add new ones
      const today = new Date().toISOString().split('T')[0];
      const otherDayRecords = allCheckIns.filter(record => 
        !record.checkInTime.startsWith(today)
      );
      
      const updatedCheckIns = [...otherDayRecords, ...records];
      localStorage.setItem('clinic_checkins', JSON.stringify(updatedCheckIns));
      setCheckIns(records);
      
      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent('checkInsUpdated'));
    } catch (error) {
      console.error('Error saving check-ins:', error);
    }
  };

  const handleCheckIn = () => {
    if (!formData.patientName || !formData.patientPhone) {
      alert('Patient name and phone are required');
      return;
    }

    const newCheckIn: CheckInRecord = {
      id: Date.now().toString(),
      patientName: formData.patientName || '',
      patientPhone: formData.patientPhone || '',
      appointmentId: formData.appointmentId || undefined,
      checkInTime: new Date().toISOString(),
      status: 'waiting',
      doctorName: formData.doctorName || undefined,
      appointmentTime: formData.appointmentTime || undefined,
      priority: formData.priority || 'normal',
      notes: formData.notes || undefined,
      roomNumber: formData.roomNumber || undefined,
      estimatedWaitTime: calculateEstimatedWaitTime()
    };

    saveCheckIns([...checkIns, newCheckIn]);
    resetForm();
    
    // Show success notification
    showNotification(`${formData.patientName || 'Patient'} checked in successfully`, 'success');
  };

  const updateCheckInStatus = (id: string, status: CheckInRecord['status'], roomNumber?: string) => {
    const updatedCheckIns = checkIns.map(record => {
      if (record.id === id) {
        const updates: Partial<CheckInRecord> = { status };
        if (roomNumber) updates.roomNumber = roomNumber;
        if (status === 'in-consultation') {
          updates.estimatedWaitTime = 0;
        }
        return { ...record, ...updates };
      }
      return record;
    });
    
    saveCheckIns(updatedCheckIns);
    
    const patient = checkIns.find(r => r.id === id);
    if (patient) {
      showNotification(`${patient.patientName || 'Patient'} status updated to ${status}`, 'info');
    }
  };

  const calculateEstimatedWaitTime = (): number => {
    const waitingPatients = checkIns.filter(r => r.status === 'waiting').length;
    const inConsultation = checkIns.filter(r => r.status === 'in-consultation').length;
    
    // Estimate 20 minutes per consultation + 5 minutes buffer
    return (waitingPatients + inConsultation) * 25;
  };

  const resetForm = () => {
    setFormData({
      patientName: '',
      patientPhone: '',
      appointmentId: '',
      doctorName: '',
      appointmentTime: '',
      priority: 'normal',
      notes: '',
      roomNumber: ''
    });
    setShowForm(false);
  };

  const showNotification = (message: string, type: 'success' | 'info' | 'warning' | 'error') => {
    const colors = {
      success: 'bg-green-500',
      info: 'bg-blue-500',
      warning: 'bg-yellow-500',
      error: 'bg-red-500'
    };
    
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-4 py-2 rounded-lg shadow-lg z-50`;
    notification.textContent = message;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 3000);
  };

  const filteredCheckIns = checkIns.filter(record => {
    const matchesSearch = (record.patientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                         (record.patientPhone || '').includes(searchTerm) ||
                         (record.doctorName && record.doctorName.toLowerCase().includes(searchTerm.toLowerCase()));
    
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || record.priority === priorityFilter;
    
    return matchesSearch && matchesStatus && matchesPriority;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'waiting': return 'bg-yellow-100 text-yellow-800';
      case 'in-consultation': return 'bg-blue-100 text-blue-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'no-show': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'emergency': return 'bg-red-100 text-red-800';
      case 'urgent': return 'bg-orange-100 text-orange-800';
      case 'normal': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'waiting': return <Clock className="h-4 w-4" />;
      case 'in-consultation': return <UserCheck className="h-4 w-4" />;
      case 'completed': return <CheckCircle className="h-4 w-4" />;
      case 'no-show': return <XCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  // Statistics
  const waitingCount = checkIns.filter(r => r.status === 'waiting').length;
  const inConsultationCount = checkIns.filter(r => r.status === 'in-consultation').length;
  const completedCount = checkIns.filter(r => r.status === 'completed').length;
  const emergencyCount = checkIns.filter(r => r.priority === 'emergency' && r.status !== 'completed').length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Patient Check-In</h2>
          <p className="text-gray-600">Real-time patient arrival and status management</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Check In Patient
        </Button>
      </div>

      {/* Statistics Dashboard */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Waiting</CardTitle>
            <Clock className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{waitingCount}</div>
            <p className="text-xs text-muted-foreground">Patients in queue</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">In Consultation</CardTitle>
            <UserCheck className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{inConsultationCount}</div>
            <p className="text-xs text-muted-foreground">Currently with doctor</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{completedCount}</div>
            <p className="text-xs text-muted-foreground">Finished today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Emergency</CardTitle>
            <AlertCircle className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">{emergencyCount}</div>
            <p className="text-xs text-muted-foreground">Urgent cases</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search by patient name, phone, or doctor..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border rounded px-3 py-2"
              >
                <option value="all">All Status</option>
                <option value="waiting">Waiting</option>
                <option value="in-consultation">In Consultation</option>
                <option value="completed">Completed</option>
                <option value="no-show">No Show</option>
              </select>
              <select
                value={priorityFilter}
                onChange={(e) => setPriorityFilter(e.target.value)}
                className="border rounded px-3 py-2"
              >
                <option value="all">All Priority</option>
                <option value="emergency">Emergency</option>
                <option value="urgent">Urgent</option>
                <option value="normal">Normal</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Check-In List */}
      <Card>
        <CardHeader>
          <CardTitle>Today's Check-Ins</CardTitle>
          <CardDescription>
            Real-time patient status and queue management
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {filteredCheckIns.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {checkIns.length === 0 ? 'No patients checked in today.' : 'No patients match your search criteria.'}
              </div>
            ) : (
              filteredCheckIns
                .sort((a, b) => {
                  // Sort by priority first (emergency > urgent > normal), then by check-in time
                  const priorityOrder = { emergency: 3, urgent: 2, normal: 1 };
                  if (priorityOrder[a.priority] !== priorityOrder[b.priority]) {
                    return priorityOrder[b.priority] - priorityOrder[a.priority];
                  }
                  return new Date(a.checkInTime).getTime() - new Date(b.checkInTime).getTime();
                })
                .map((record) => (
                  <div key={record.id} className="flex items-center justify-between p-4 border rounded-lg hover:shadow-sm transition-shadow">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <User className="h-5 w-5 text-gray-400" />
                        <div>
                          <div className="font-medium">{record.patientName || 'Unknown Patient'}</div>
                          <div className="text-sm text-gray-600 flex items-center gap-2">
                            <Phone className="h-3 w-3" />
                            {record.patientPhone || 'No phone'}
                            {record.roomNumber && (
                              <>
                                <MapPin className="h-3 w-3" />
                                Room {record.roomNumber}
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <Badge className={getStatusColor(record.status)}>
                          {getStatusIcon(record.status)}
                          <span className="ml-1 capitalize">{record.status.replace('-', ' ')}</span>
                        </Badge>
                        
                        <Badge className={getPriorityColor(record.priority)}>
                          {record.priority === 'emergency' && <AlertCircle className="h-3 w-3 mr-1" />}
                          <span className="capitalize">{record.priority}</span>
                        </Badge>
                      </div>
                      
                      <div className="text-sm text-gray-600">
                        <div className="flex items-center">
                          <Clock className="h-3 w-3 mr-1" />
                          Checked in: {new Date(record.checkInTime).toLocaleTimeString()}
                        </div>
                        {record.appointmentTime && (
                          <div className="flex items-center">
                            <Calendar className="h-3 w-3 mr-1" />
                            Appointment: {record.appointmentTime}
                          </div>
                        )}
                        {record.doctorName && (
                          <div className="text-xs">Dr. {record.doctorName}</div>
                        )}
                        {record.estimatedWaitTime && record.status === 'waiting' && (
                          <div className="text-xs text-orange-600">
                            Est. wait: {record.estimatedWaitTime} min
                          </div>
                        )}
                      </div>
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {record.status === 'waiting' && (
                        <>
                          <Button
                            size="sm"
                            onClick={() => {
                              const room = prompt('Enter room number:');
                              if (room) {
                                updateCheckInStatus(record.id, 'in-consultation', room);
                              }
                            }}
                            className="bg-blue-600 hover:bg-blue-700"
                          >
                            Start Consultation
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => updateCheckInStatus(record.id, 'no-show')}
                          >
                            No Show
                          </Button>
                        </>
                      )}
                      
                      {record.status === 'in-consultation' && (
                        <Button
                          size="sm"
                          onClick={() => updateCheckInStatus(record.id, 'completed')}
                          className="bg-green-600 hover:bg-green-700"
                        >
                          Complete
                        </Button>
                      )}
                      
                      {record.status === 'completed' && (
                        <Badge variant="outline" className="text-green-600">
                          Finished
                        </Badge>
                      )}
                    </div>
                  </div>
                ))
            )}
          </div>
        </CardContent>
      </Card>

      {/* Check-In Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Patient Check-In</CardTitle>
              <CardDescription>Register patient arrival</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Patient Name *</Label>
                <Input
                  value={formData.patientName || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientName: e.target.value }))}
                  placeholder="Enter patient name"
                />
              </div>

              <div>
                <Label>Phone Number *</Label>
                <Input
                  value={formData.patientPhone || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientPhone: e.target.value }))}
                  placeholder="Enter phone number"
                />
              </div>

              <div>
                <Label>Appointment ID (Optional)</Label>
                <Input
                  value={formData.appointmentId || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointmentId: e.target.value }))}
                  placeholder="Enter appointment ID if applicable"
                />
              </div>

              <div>
                <Label>Doctor Name (Optional)</Label>
                <Input
                  value={formData.doctorName || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, doctorName: e.target.value }))}
                  placeholder="Enter doctor name"
                />
              </div>

              <div>
                <Label>Appointment Time (Optional)</Label>
                <Input
                  type="time"
                  value={formData.appointmentTime || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointmentTime: e.target.value }))}
                />
              </div>

              <div>
                <Label>Priority</Label>
                <select
                  value={formData.priority || 'normal'}
                  onChange={(e) => setFormData(prev => ({ ...prev, priority: e.target.value as any }))}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="normal">Normal</option>
                  <option value="urgent">Urgent</option>
                  <option value="emergency">Emergency</option>
                </select>
              </div>

              <div>
                <Label>Room Number (Optional)</Label>
                <Input
                  value={formData.roomNumber || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, roomNumber: e.target.value }))}
                  placeholder="e.g., 101, A-1"
                />
              </div>

              <div>
                <Label>Notes (Optional)</Label>
                <Textarea
                  value={formData.notes || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional notes..."
                  rows={2}
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button onClick={handleCheckIn}>
                  Check In Patient
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
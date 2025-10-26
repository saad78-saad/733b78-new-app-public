import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Clock, 
  CheckCircle, 
  XCircle, 
  Calendar, 
  User,
  Search,
  Filter,
  Download,
  Plus
} from 'lucide-react';
import { staffService } from '@/lib/staff-service';

interface AttendanceRecord {
  id: string;
  staffId: string;
  staffName: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'late' | 'half-day';
  notes?: string;
  workingHours?: number;
}

export function AttendanceTracker() {
  const [attendance, setAttendance] = useState<AttendanceRecord[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [showCheckInForm, setShowCheckInForm] = useState(false);
  const [selectedStaff, setSelectedStaff] = useState<string>('');

  useEffect(() => {
    loadAttendance();
  }, [selectedDate]);

  const loadAttendance = () => {
    try {
      const stored = localStorage.getItem('clinic_attendance');
      const allAttendance: AttendanceRecord[] = stored ? JSON.parse(stored) : [];
      
      // Filter by selected date
      const dateAttendance = allAttendance.filter(record => record.date === selectedDate);
      setAttendance(dateAttendance);
    } catch (error) {
      console.error('Error loading attendance:', error);
      setAttendance([]);
    }
  };

  const saveAttendance = (records: AttendanceRecord[]) => {
    try {
      const stored = localStorage.getItem('clinic_attendance');
      const allAttendance: AttendanceRecord[] = stored ? JSON.parse(stored) : [];
      
      // Remove existing records for the selected date
      const otherDateRecords = allAttendance.filter(record => record.date !== selectedDate);
      
      // Add new records
      const updatedAttendance = [...otherDateRecords, ...records];
      
      localStorage.setItem('clinic_attendance', JSON.stringify(updatedAttendance));
      setAttendance(records);
      
      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent('attendanceUpdated'));
    } catch (error) {
      console.error('Error saving attendance:', error);
    }
  };

  const staffData = staffService?.getStaff() || [];
  const activeStaff = staffData.filter(staff => staff.isActive);

  const markAttendance = (staffId: string, status: 'present' | 'absent' | 'late' | 'half-day', checkIn?: string, notes?: string) => {
    const staff = activeStaff.find(s => s.id === staffId);
    if (!staff) return;

    const existingRecord = attendance.find(record => record.staffId === staffId);
    
    if (existingRecord) {
      // Update existing record
      const updatedAttendance = attendance.map(record => 
        record.staffId === staffId 
          ? { 
              ...record, 
              status, 
              checkIn: checkIn || record.checkIn,
              notes: notes || record.notes 
            }
          : record
      );
      saveAttendance(updatedAttendance);
    } else {
      // Create new record
      const newRecord: AttendanceRecord = {
        id: Date.now().toString(),
        staffId,
        staffName: staff.name,
        date: selectedDate,
        checkIn: checkIn || new Date().toTimeString().slice(0, 5),
        status,
        notes
      };
      
      saveAttendance([...attendance, newRecord]);
    }
  };

  const markCheckOut = (staffId: string, checkOut: string) => {
    const updatedAttendance = attendance.map(record => {
      if (record.staffId === staffId) {
        const checkInTime = new Date(`${selectedDate}T${record.checkIn}`);
        const checkOutTime = new Date(`${selectedDate}T${checkOut}`);
        const workingHours = (checkOutTime.getTime() - checkInTime.getTime()) / (1000 * 60 * 60);
        
        return {
          ...record,
          checkOut,
          workingHours: Math.round(workingHours * 100) / 100
        };
      }
      return record;
    });
    
    saveAttendance(updatedAttendance);
  };

  const generateAttendanceReport = () => {
    const reportData = attendance.map(record => ({
      'Staff Name': record.staffName,
      'Date': record.date,
      'Check In': record.checkIn,
      'Check Out': record.checkOut || 'Not checked out',
      'Status': record.status,
      'Working Hours': record.workingHours || 'N/A',
      'Notes': record.notes || ''
    }));

    const csvContent = [
      Object.keys(reportData[0] || {}).join(','),
      ...reportData.map(row => Object.values(row).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-report-${selectedDate}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredAttendance = attendance.filter(record => {
    const matchesSearch = record.staffName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || record.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'present': return 'bg-green-100 text-green-800';
      case 'absent': return 'bg-red-100 text-red-800';
      case 'late': return 'bg-yellow-100 text-yellow-800';
      case 'half-day': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'present': return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'absent': return <XCircle className="h-4 w-4 text-red-600" />;
      case 'late': return <Clock className="h-4 w-4 text-yellow-600" />;
      case 'half-day': return <Clock className="h-4 w-4 text-blue-600" />;
      default: return <Clock className="h-4 w-4 text-gray-600" />;
    }
  };

  const presentCount = attendance.filter(r => r.status === 'present').length;
  const absentCount = attendance.filter(r => r.status === 'absent').length;
  const lateCount = attendance.filter(r => r.status === 'late').length;
  const totalStaff = activeStaff.length;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Attendance Tracker</h2>
          <p className="text-gray-600">Track staff attendance and working hours</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={generateAttendanceReport}>
            <Download className="mr-2 h-4 w-4" />
            Export Report
          </Button>
          <Button onClick={() => setShowCheckInForm(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Mark Attendance
          </Button>
        </div>
      </div>

      {/* Date Selector */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-4">
            <div>
              <Label htmlFor="date">Select Date</Label>
              <Input
                id="date"
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-auto"
              />
            </div>
            
            {/* Quick Stats */}
            <div className="flex gap-4 ml-auto">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">{presentCount}</div>
                <div className="text-sm text-gray-600">Present</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">{absentCount}</div>
                <div className="text-sm text-gray-600">Absent</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-yellow-600">{lateCount}</div>
                <div className="text-sm text-gray-600">Late</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">{totalStaff}</div>
                <div className="text-sm text-gray-600">Total Staff</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search staff..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="border rounded px-3 py-2"
              >
                <option value="all">All Status</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
                <option value="half-day">Half Day</option>
              </select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Attendance List */}
      <Card>
        <CardHeader>
          <CardTitle>Staff Attendance - {selectedDate}</CardTitle>
          <CardDescription>
            Track check-in, check-out times and working hours
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeStaff.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                No active staff members found.
              </div>
            ) : filteredAttendance.length === 0 && attendance.length > 0 ? (
              <div className="text-center py-8 text-gray-500">
                No staff members match your search criteria.
              </div>
            ) : (
              activeStaff.map((staff) => {
                const attendanceRecord = attendance.find(record => record.staffId === staff.id);
                
                return (
                  <div key={staff.id} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center space-x-4">
                      <div className="flex items-center space-x-2">
                        <User className="h-5 w-5 text-gray-400" />
                        <div>
                          <div className="font-medium">{staff.name}</div>
                          <div className="text-sm text-gray-600">{staff.role}</div>
                        </div>
                      </div>
                      
                      {attendanceRecord && (
                        <div className="flex items-center space-x-4">
                          <Badge className={getStatusColor(attendanceRecord.status)}>
                            {getStatusIcon(attendanceRecord.status)}
                            <span className="ml-1 capitalize">{attendanceRecord.status}</span>
                          </Badge>
                          
                          <div className="text-sm text-gray-600">
                            In: {attendanceRecord.checkIn}
                            {attendanceRecord.checkOut && (
                              <span> | Out: {attendanceRecord.checkOut}</span>
                            )}
                            {attendanceRecord.workingHours && (
                              <span> | Hours: {attendanceRecord.workingHours}h</span>
                            )}
                          </div>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center space-x-2">
                      {!attendanceRecord ? (
                        <div className="flex gap-2">
                          <Button
                            size="sm"
                            onClick={() => markAttendance(staff.id, 'present')}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Present
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markAttendance(staff.id, 'late')}
                          >
                            Late
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => markAttendance(staff.id, 'absent')}
                          >
                            Absent
                          </Button>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          {!attendanceRecord.checkOut && attendanceRecord.status !== 'absent' && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                const checkOut = new Date().toTimeString().slice(0, 5);
                                markCheckOut(staff.id, checkOut);
                              }}
                            >
                              Check Out
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => {
                              const updatedAttendance = attendance.filter(record => record.staffId !== staff.id);
                              saveAttendance(updatedAttendance);
                            }}
                          >
                            Reset
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </CardContent>
      </Card>

      {/* Quick Check-in Form Modal */}
      {showCheckInForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>Quick Check-in</CardTitle>
              <CardDescription>Mark attendance for staff member</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Select Staff Member</Label>
                <select
                  value={selectedStaff}
                  onChange={(e) => setSelectedStaff(e.target.value)}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Choose staff member...</option>
                  {activeStaff.map(staff => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name} - {staff.role}
                    </option>
                  ))}
                </select>
              </div>
              
              <div className="flex justify-end gap-3">
                <Button variant="outline" onClick={() => {
                  setShowCheckInForm(false);
                  setSelectedStaff('');
                }}>
                  Cancel
                </Button>
                <Button 
                  onClick={() => {
                    if (selectedStaff) {
                      markAttendance(selectedStaff, 'present');
                      setShowCheckInForm(false);
                      setSelectedStaff('');
                    }
                  }}
                  disabled={!selectedStaff}
                >
                  Mark Present
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
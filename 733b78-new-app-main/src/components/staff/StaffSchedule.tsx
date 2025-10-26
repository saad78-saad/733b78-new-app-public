import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Calendar, 
  Clock, 
  User, 
  MapPin,
  Plus,
  Edit3,
  Trash2,
  Search
} from 'lucide-react';
import { staffService } from '@/lib/staff-service';

interface ScheduleEntry {
  id: string;
  staffId: string;
  staffName: string;
  date: string;
  startTime: string;
  endTime: string;
  shift: 'morning' | 'afternoon' | 'evening' | 'night';
  location?: string;
  notes?: string;
}

export function StaffSchedule() {
  const [schedule, setSchedule] = useState<ScheduleEntry[]>([]);
  const [selectedWeek, setSelectedWeek] = useState(getWeekStart(new Date()));
  const [showForm, setShowForm] = useState(false);
  const [editingEntry, setEditingEntry] = useState<ScheduleEntry | null>(null);
  const [searchTerm, setSearchTerm] = useState('');

  const [formData, setFormData] = useState({
    staffId: '',
    date: '',
    startTime: '',
    endTime: '',
    shift: 'morning' as 'morning' | 'afternoon' | 'evening' | 'night',
    location: '',
    notes: ''
  });

  useEffect(() => {
    loadSchedule();
  }, [selectedWeek]);

  function getWeekStart(date: Date): string {
    const d = new Date(date);
    const day = d.getDay();
    const diff = d.getDate() - day;
    return new Date(d.setDate(diff)).toISOString().split('T')[0];
  }

  function getWeekDates(weekStart: string): string[] {
    const dates = [];
    const start = new Date(weekStart);
    for (let i = 0; i < 7; i++) {
      const date = new Date(start);
      date.setDate(start.getDate() + i);
      dates.push(date.toISOString().split('T')[0]);
    }
    return dates;
  }

  const loadSchedule = () => {
    try {
      const stored = localStorage.getItem('clinic_schedule');
      const allSchedule: ScheduleEntry[] = stored ? JSON.parse(stored) : [];
      
      // Filter by selected week
      const weekDates = getWeekDates(selectedWeek);
      const weekSchedule = allSchedule.filter(entry => 
        weekDates.includes(entry.date)
      );
      setSchedule(weekSchedule);
    } catch (error) {
      console.error('Error loading schedule:', error);
      setSchedule([]);
    }
  };

  const saveSchedule = (entries: ScheduleEntry[]) => {
    try {
      const stored = localStorage.getItem('clinic_schedule');
      const allSchedule: ScheduleEntry[] = stored ? JSON.parse(stored) : [];
      
      // Remove existing entries for the selected week
      const weekDates = getWeekDates(selectedWeek);
      const otherWeekEntries = allSchedule.filter(entry => 
        !weekDates.includes(entry.date)
      );
      
      // Add new entries
      const updatedSchedule = [...otherWeekEntries, ...entries];
      
      localStorage.setItem('clinic_schedule', JSON.stringify(updatedSchedule));
      setSchedule(entries);
      
      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent('scheduleUpdated'));
    } catch (error) {
      console.error('Error saving schedule:', error);
    }
  };

  const staffData = staffService?.getStaff() || [];
  const activeStaff = staffData.filter(staff => staff.isActive);

  const handleSaveEntry = () => {
    if (!formData.staffId || !formData.date || !formData.startTime || !formData.endTime) {
      alert('Please fill in all required fields');
      return;
    }

    const staff = activeStaff.find(s => s.id === formData.staffId);
    if (!staff) return;

    const entry: ScheduleEntry = {
      id: editingEntry?.id || Date.now().toString(),
      staffId: formData.staffId,
      staffName: staff.name,
      date: formData.date,
      startTime: formData.startTime,
      endTime: formData.endTime,
      shift: formData.shift,
      location: formData.location,
      notes: formData.notes
    };

    let updatedSchedule;
    if (editingEntry) {
      updatedSchedule = schedule.map(s => s.id === editingEntry.id ? entry : s);
    } else {
      updatedSchedule = [...schedule, entry];
    }

    saveSchedule(updatedSchedule);
    resetForm();
  };

  const handleEditEntry = (entry: ScheduleEntry) => {
    setEditingEntry(entry);
    setFormData({
      staffId: entry.staffId,
      date: entry.date,
      startTime: entry.startTime,
      endTime: entry.endTime,
      shift: entry.shift,
      location: entry.location || '',
      notes: entry.notes || ''
    });
    setShowForm(true);
  };

  const handleDeleteEntry = (entryId: string) => {
    if (confirm('Are you sure you want to delete this schedule entry?')) {
      const updatedSchedule = schedule.filter(entry => entry.id !== entryId);
      saveSchedule(updatedSchedule);
    }
  };

  const resetForm = () => {
    setFormData({
      staffId: '',
      date: '',
      startTime: '',
      endTime: '',
      shift: 'morning',
      location: '',
      notes: ''
    });
    setEditingEntry(null);
    setShowForm(false);
  };

  const getShiftColor = (shift: string) => {
    switch (shift) {
      case 'morning': return 'bg-yellow-100 text-yellow-800';
      case 'afternoon': return 'bg-orange-100 text-orange-800';
      case 'evening': return 'bg-purple-100 text-purple-800';
      case 'night': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const weekDates = getWeekDates(selectedWeek);
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

  const filteredSchedule = schedule.filter(entry =>
    entry.staffName.toLowerCase().includes(searchTerm.toLowerCase()) ||
    entry.shift.toLowerCase().includes(searchTerm.toLowerCase()) ||
    (entry.location && entry.location.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getScheduleForDay = (date: string) => {
    return filteredSchedule.filter(entry => entry.date === date);
  };

  const navigateWeek = (direction: 'prev' | 'next') => {
    const currentWeek = new Date(selectedWeek);
    const newWeek = new Date(currentWeek);
    newWeek.setDate(currentWeek.getDate() + (direction === 'next' ? 7 : -7));
    setSelectedWeek(getWeekStart(newWeek));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Staff Schedule</h2>
          <p className="text-gray-600">Manage staff shifts and working hours</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Schedule Entry
        </Button>
      </div>

      {/* Week Navigation */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <Button variant="outline" onClick={() => navigateWeek('prev')}>
              ← Previous Week
            </Button>
            
            <div className="text-center">
              <h3 className="text-lg font-semibold">
                Week of {new Date(selectedWeek).toLocaleDateString()}
              </h3>
              <p className="text-sm text-gray-600">
                {new Date(weekDates[0]).toLocaleDateString()} - {new Date(weekDates[6]).toLocaleDateString()}
              </p>
            </div>
            
            <Button variant="outline" onClick={() => navigateWeek('next')}>
              Next Week →
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by staff name, shift, or location..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Weekly Schedule Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-7 gap-4">
        {weekDates.map((date, index) => {
          const daySchedule = getScheduleForDay(date);
          const dayName = dayNames[index];
          const isToday = date === new Date().toISOString().split('T')[0];
          
          return (
            <Card key={date} className={isToday ? 'ring-2 ring-blue-500' : ''}>
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">
                  {dayName}
                  <div className="text-xs text-gray-600 font-normal">
                    {new Date(date).toLocaleDateString()}
                  </div>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {daySchedule.length === 0 ? (
                  <div className="text-center py-4 text-gray-500 text-sm">
                    No shifts scheduled
                  </div>
                ) : (
                  daySchedule.map((entry) => (
                    <div key={entry.id} className="group relative">
                      <div className="p-3 border rounded-lg hover:shadow-sm transition-shadow">
                        <div className="flex items-center justify-between mb-2">
                          <div className="font-medium text-sm">{entry.staffName}</div>
                          <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleEditEntry(entry)}
                              className="h-6 w-6 p-0"
                            >
                              <Edit3 className="h-3 w-3" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteEntry(entry.id)}
                              className="h-6 w-6 p-0 text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="h-3 w-3" />
                            </Button>
                          </div>
                        </div>
                        
                        <Badge className={`${getShiftColor(entry.shift)} text-xs mb-2`}>
                          {entry.shift}
                        </Badge>
                        
                        <div className="text-xs text-gray-600 space-y-1">
                          <div className="flex items-center">
                            <Clock className="h-3 w-3 mr-1" />
                            {entry.startTime} - {entry.endTime}
                          </div>
                          {entry.location && (
                            <div className="flex items-center">
                              <MapPin className="h-3 w-3 mr-1" />
                              {entry.location}
                            </div>
                          )}
                        </div>
                        
                        {entry.notes && (
                          <div className="text-xs text-gray-500 mt-2 italic">
                            {entry.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Schedule Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-md mx-4">
            <CardHeader>
              <CardTitle>
                {editingEntry ? 'Edit Schedule Entry' : 'Add Schedule Entry'}
              </CardTitle>
              <CardDescription>
                Set staff working hours and shift details
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label>Staff Member *</Label>
                <select
                  value={formData.staffId}
                  onChange={(e) => setFormData(prev => ({ ...prev, staffId: e.target.value }))}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Select staff member...</option>
                  {activeStaff.map(staff => (
                    <option key={staff.id} value={staff.id}>
                      {staff.name} - {staff.role}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <Label>Date *</Label>
                <Input
                  type="date"
                  value={formData.date}
                  onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label>Start Time *</Label>
                  <Input
                    type="time"
                    value={formData.startTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, startTime: e.target.value }))}
                  />
                </div>
                <div>
                  <Label>End Time *</Label>
                  <Input
                    type="time"
                    value={formData.endTime}
                    onChange={(e) => setFormData(prev => ({ ...prev, endTime: e.target.value }))}
                  />
                </div>
              </div>

              <div>
                <Label>Shift</Label>
                <select
                  value={formData.shift}
                  onChange={(e) => setFormData(prev => ({ ...prev, shift: e.target.value as any }))}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="morning">Morning</option>
                  <option value="afternoon">Afternoon</option>
                  <option value="evening">Evening</option>
                  <option value="night">Night</option>
                </select>
              </div>

              <div>
                <Label>Location</Label>
                <Input
                  value={formData.location}
                  onChange={(e) => setFormData(prev => ({ ...prev, location: e.target.value }))}
                  placeholder="e.g., Main Clinic, Branch Office"
                />
              </div>

              <div>
                <Label>Notes</Label>
                <Input
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Additional notes or instructions"
                />
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button onClick={handleSaveEntry}>
                  {editingEntry ? 'Update Entry' : 'Add Entry'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
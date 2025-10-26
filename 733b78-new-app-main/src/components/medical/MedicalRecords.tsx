import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  FileText, 
  Upload, 
  Download, 
  Eye, 
  Trash2, 
  Search,
  Plus,
  User,
  Calendar,
  Phone,
  Mail,
  MapPin,
  Heart,
  AlertTriangle,
  Pill,
  Activity,
  FileImage,
  FilePdf,
  FileSpreadsheet
} from 'lucide-react';

interface MedicalRecord {
  id: string;
  patientId: string;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  patientAddress?: string;
  dateOfBirth: string;
  gender: 'male' | 'female' | 'other';
  bloodGroup?: string;
  allergies: string[];
  chronicConditions: string[];
  emergencyContact: {
    name: string;
    relationship: string;
    phone: string;
  };
  medicalHistory: {
    id: string;
    date: string;
    type: 'consultation' | 'procedure' | 'test' | 'vaccination' | 'surgery';
    description: string;
    doctorName: string;
    diagnosis?: string;
    treatment?: string;
    notes?: string;
    attachments?: FileAttachment[];
  }[];
  prescriptions: {
    id: string;
    date: string;
    doctorName: string;
    medications: string[];
    notes?: string;
  }[];
  labResults: {
    id: string;
    date: string;
    testName: string;
    results: string;
    normalRange?: string;
    status: 'normal' | 'abnormal' | 'critical';
    attachments?: FileAttachment[];
  }[];
  vitals: {
    id: string;
    date: string;
    bloodPressure?: string;
    heartRate?: number;
    temperature?: number;
    weight?: number;
    height?: number;
    bmi?: number;
    oxygenSaturation?: number;
  }[];
  createdAt: string;
  updatedAt: string;
}

interface FileAttachment {
  id: string;
  name: string;
  type: string;
  size: number;
  url: string;
  uploadedAt: string;
}

export function MedicalRecords() {
  const [records, setRecords] = useState<MedicalRecord[]>([]);
  const [selectedRecord, setSelectedRecord] = useState<MedicalRecord | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('overview');

  const [formData, setFormData] = useState({
    patientName: '',
    patientPhone: '',
    patientEmail: '',
    patientAddress: '',
    dateOfBirth: '',
    gender: 'male' as 'male' | 'female' | 'other',
    bloodGroup: '',
    allergies: '',
    chronicConditions: '',
    emergencyContactName: '',
    emergencyContactRelationship: '',
    emergencyContactPhone: ''
  });

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = () => {
    try {
      const stored = localStorage.getItem('clinic_medical_records');
      const allRecords: MedicalRecord[] = stored ? JSON.parse(stored) : [];
      setRecords(allRecords);
    } catch (error) {
      console.error('Error loading medical records:', error);
      setRecords([]);
    }
  };

  const saveRecords = (updatedRecords: MedicalRecord[]) => {
    try {
      localStorage.setItem('clinic_medical_records', JSON.stringify(updatedRecords));
      setRecords(updatedRecords);
      
      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent('medicalRecordsUpdated'));
    } catch (error) {
      console.error('Error saving medical records:', error);
    }
  };

  const createNewRecord = () => {
    if (!formData.patientName || !formData.patientPhone || !formData.dateOfBirth) {
      alert('Patient name, phone, and date of birth are required');
      return;
    }

    const newRecord: MedicalRecord = {
      id: Date.now().toString(),
      patientId: Date.now().toString(),
      patientName: formData.patientName || '',
      patientPhone: formData.patientPhone || '',
      patientEmail: formData.patientEmail || undefined,
      patientAddress: formData.patientAddress || undefined,
      dateOfBirth: formData.dateOfBirth || '',
      gender: formData.gender || 'male',
      bloodGroup: formData.bloodGroup || undefined,
      allergies: formData.allergies ? formData.allergies.split(',').map(a => a.trim()) : [],
      chronicConditions: formData.chronicConditions ? formData.chronicConditions.split(',').map(c => c.trim()) : [],
      emergencyContact: {
        name: formData.emergencyContactName || '',
        relationship: formData.emergencyContactRelationship || '',
        phone: formData.emergencyContactPhone || ''
      },
      medicalHistory: [],
      prescriptions: [],
      labResults: [],
      vitals: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    saveRecords([...records, newRecord]);
    resetForm();
    showNotification('Medical record created successfully', 'success');
  };

  const addMedicalHistoryEntry = (recordId: string, entry: Omit<MedicalRecord['medicalHistory'][0], 'id'>) => {
    const updatedRecords = records.map(record => {
      if (record.id === recordId) {
        const newEntry = { ...entry, id: Date.now().toString() };
        return {
          ...record,
          medicalHistory: [...record.medicalHistory, newEntry],
          updatedAt: new Date().toISOString()
        };
      }
      return record;
    });
    
    saveRecords(updatedRecords);
    if (selectedRecord?.id === recordId) {
      setSelectedRecord(updatedRecords.find(r => r.id === recordId) || null);
    }
  };

  const addVitalsEntry = (recordId: string, vitals: Omit<MedicalRecord['vitals'][0], 'id'>) => {
    const updatedRecords = records.map(record => {
      if (record.id === recordId) {
        const newVitals = { ...vitals, id: Date.now().toString() };
        // Calculate BMI if height and weight are provided
        if (vitals.height && vitals.weight) {
          const heightInMeters = vitals.height / 100;
          newVitals.bmi = Math.round((vitals.weight / (heightInMeters * heightInMeters)) * 100) / 100;
        }
        
        return {
          ...record,
          vitals: [...record.vitals, newVitals],
          updatedAt: new Date().toISOString()
        };
      }
      return record;
    });
    
    saveRecords(updatedRecords);
    if (selectedRecord?.id === recordId) {
      setSelectedRecord(updatedRecords.find(r => r.id === recordId) || null);
    }
  };

  const resetForm = () => {
    setFormData({
      patientName: '',
      patientPhone: '',
      patientEmail: '',
      patientAddress: '',
      dateOfBirth: '',
      gender: 'male',
      bloodGroup: '',
      allergies: '',
      chronicConditions: '',
      emergencyContactName: '',
      emergencyContactRelationship: '',
      emergencyContactPhone: ''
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

  const calculateAge = (dateOfBirth: string): number => {
    const today = new Date();
    const birthDate = new Date(dateOfBirth);
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    
    return age;
  };

  const exportRecord = (record: MedicalRecord) => {
    const exportData = {
      patient: {
        name: record.patientName || '',
        phone: record.patientPhone || '',
        email: record.patientEmail || '',
        address: record.patientAddress || '',
        dateOfBirth: record.dateOfBirth || '',
        age: record.dateOfBirth ? calculateAge(record.dateOfBirth) : 0,
        gender: record.gender || 'male',
        bloodGroup: record.bloodGroup || ''
      },
      allergies: record.allergies || [],
      chronicConditions: record.chronicConditions || [],
      emergencyContact: record.emergencyContact || { name: '', relationship: '', phone: '' },
      medicalHistory: record.medicalHistory || [],
      prescriptions: record.prescriptions || [],
      labResults: record.labResults || [],
      vitals: record.vitals || [],
      exportedAt: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(exportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `medical-record-${(record.patientName || 'patient').replace(/\s+/g, '-')}-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const filteredRecords = records.filter(record =>
    (record.patientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (record.patientPhone || '').includes(searchTerm) ||
    (record.patientEmail && record.patientEmail.toLowerCase().includes(searchTerm.toLowerCase()))
  );

  const getFileIcon = (type: string) => {
    if (type.includes('image')) return <FileImage className="h-4 w-4" />;
    if (type.includes('pdf')) return <FilePdf className="h-4 w-4" />;
    if (type.includes('spreadsheet') || type.includes('excel')) return <FileSpreadsheet className="h-4 w-4" />;
    return <FileText className="h-4 w-4" />;
  };

  if (selectedRecord) {
    return (
      <div className="space-y-6">
        {/* Header */}
        <div className="flex justify-between items-center">
          <div className="flex items-center gap-4">
            <Button variant="outline" onClick={() => setSelectedRecord(null)}>
              ← Back to Records
            </Button>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{selectedRecord.patientName || 'Unknown Patient'}</h2>
              <p className="text-gray-600">
                {selectedRecord.dateOfBirth ? calculateAge(selectedRecord.dateOfBirth) : 0} years old • {selectedRecord.gender || 'Unknown'} • {selectedRecord.patientPhone || 'No phone'}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" onClick={() => exportRecord(selectedRecord)}>
              <Download className="mr-2 h-4 w-4" />
              Export
            </Button>
          </div>
        </div>

        {/* Patient Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Contact Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-gray-400" />
                <span>{selectedRecord.patientPhone || 'No phone'}</span>
              </div>
              {selectedRecord.patientEmail && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gray-400" />
                  <span>{selectedRecord.patientEmail}</span>
                </div>
              )}
              {selectedRecord.patientAddress && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-gray-400" />
                  <span>{selectedRecord.patientAddress}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Medical Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-gray-400" />
                <span>DOB: {selectedRecord.dateOfBirth ? new Date(selectedRecord.dateOfBirth).toLocaleDateString() : 'Unknown'}</span>
              </div>
              {selectedRecord.bloodGroup && (
                <div className="flex items-center gap-2">
                  <Heart className="h-4 w-4 text-red-500" />
                  <span>Blood Group: {selectedRecord.bloodGroup}</span>
                </div>
              )}
              {selectedRecord.allergies && selectedRecord.allergies.length > 0 && (
                <div className="flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4 text-yellow-500" />
                  <span>Allergies: {selectedRecord.allergies.join(', ')}</span>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm">Emergency Contact</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div>
                <div className="font-medium">{selectedRecord.emergencyContact?.name || 'No contact'}</div>
                <div className="text-sm text-gray-600">{selectedRecord.emergencyContact?.relationship || ''}</div>
                <div className="text-sm">{selectedRecord.emergencyContact?.phone || ''}</div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Medical Record Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="history">Medical History</TabsTrigger>
            <TabsTrigger value="vitals">Vitals</TabsTrigger>
            <TabsTrigger value="lab-results">Lab Results</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Recent Medical History */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Recent Medical History</CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedRecord.medicalHistory && selectedRecord.medicalHistory.slice(-5).reverse().map((entry) => (
                    <div key={entry.id} className="border-b last:border-b-0 pb-3 mb-3 last:mb-0">
                      <div className="flex justify-between items-start">
                        <div>
                          <div className="font-medium">{entry.description || 'No description'}</div>
                          <div className="text-sm text-gray-600">Dr. {entry.doctorName || 'Unknown'}</div>
                          {entry.diagnosis && (
                            <div className="text-sm text-blue-600">Diagnosis: {entry.diagnosis}</div>
                          )}
                        </div>
                        <div className="text-sm text-gray-500">
                          {entry.date ? new Date(entry.date).toLocaleDateString() : 'Unknown date'}
                        </div>
                      </div>
                    </div>
                  ))}
                  {(!selectedRecord.medicalHistory || selectedRecord.medicalHistory.length === 0) && (
                    <div className="text-center py-4 text-gray-500">No medical history recorded</div>
                  )}
                </CardContent>
              </Card>

              {/* Recent Vitals */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Latest Vitals</CardTitle>
                </CardHeader>
                <CardContent>
                  {selectedRecord.vitals && selectedRecord.vitals.length > 0 ? (
                    <div className="space-y-2">
                      {(() => {
                        const latest = selectedRecord.vitals[selectedRecord.vitals.length - 1];
                        return (
                          <div>
                            <div className="text-sm text-gray-600 mb-2">
                              {latest.date ? new Date(latest.date).toLocaleDateString() : 'Unknown date'}
                            </div>
                            {latest.bloodPressure && (
                              <div className="flex justify-between">
                                <span>Blood Pressure:</span>
                                <span>{latest.bloodPressure}</span>
                              </div>
                            )}
                            {latest.heartRate && (
                              <div className="flex justify-between">
                                <span>Heart Rate:</span>
                                <span>{latest.heartRate} bpm</span>
                              </div>
                            )}
                            {latest.temperature && (
                              <div className="flex justify-between">
                                <span>Temperature:</span>
                                <span>{latest.temperature}°F</span>
                              </div>
                            )}
                            {latest.weight && (
                              <div className="flex justify-between">
                                <span>Weight:</span>
                                <span>{latest.weight} kg</span>
                              </div>
                            )}
                            {latest.bmi && (
                              <div className="flex justify-between">
                                <span>BMI:</span>
                                <span>{latest.bmi}</span>
                              </div>
                            )}
                          </div>
                        );
                      })()}
                    </div>
                  ) : (
                    <div className="text-center py-4 text-gray-500">No vitals recorded</div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Medical History</CardTitle>
                <CardDescription>Complete medical history and consultations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedRecord.medicalHistory && selectedRecord.medicalHistory.slice().reverse().map((entry) => (
                    <div key={entry.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-medium">{entry.description || 'No description'}</div>
                          <Badge variant="outline" className="mt-1">
                            {entry.type || 'consultation'}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-500">
                          {entry.date ? new Date(entry.date).toLocaleDateString() : 'Unknown date'}
                        </div>
                      </div>
                      
                      <div className="text-sm text-gray-600 mb-2">
                        Dr. {entry.doctorName || 'Unknown'}
                      </div>
                      
                      {entry.diagnosis && (
                        <div className="mb-2">
                          <span className="font-medium">Diagnosis: </span>
                          {entry.diagnosis}
                        </div>
                      )}
                      
                      {entry.treatment && (
                        <div className="mb-2">
                          <span className="font-medium">Treatment: </span>
                          {entry.treatment}
                        </div>
                      )}
                      
                      {entry.notes && (
                        <div className="mb-2">
                          <span className="font-medium">Notes: </span>
                          {entry.notes}
                        </div>
                      )}
                      
                      {entry.attachments && entry.attachments.length > 0 && (
                        <div className="mt-3">
                          <span className="font-medium text-sm">Attachments:</span>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {entry.attachments.map((file) => (
                              <div key={file.id} className="flex items-center gap-1 text-sm bg-gray-100 px-2 py-1 rounded">
                                {getFileIcon(file.type)}
                                <span>{file.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {(!selectedRecord.medicalHistory || selectedRecord.medicalHistory.length === 0) && (
                    <div className="text-center py-8 text-gray-500">
                      No medical history recorded
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="vitals" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Vital Signs History</CardTitle>
                <CardDescription>Track patient vital signs over time</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedRecord.vitals && selectedRecord.vitals.slice().reverse().map((vital) => (
                    <div key={vital.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-center mb-3">
                        <div className="font-medium">Vital Signs</div>
                        <div className="text-sm text-gray-500">
                          {vital.date ? new Date(vital.date).toLocaleDateString() : 'Unknown date'}
                        </div>
                      </div>
                      
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        {vital.bloodPressure && (
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Blood Pressure</div>
                            <div className="font-medium">{vital.bloodPressure}</div>
                          </div>
                        )}
                        {vital.heartRate && (
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Heart Rate</div>
                            <div className="font-medium">{vital.heartRate} bpm</div>
                          </div>
                        )}
                        {vital.temperature && (
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Temperature</div>
                            <div className="font-medium">{vital.temperature}°F</div>
                          </div>
                        )}
                        {vital.weight && (
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Weight</div>
                            <div className="font-medium">{vital.weight} kg</div>
                          </div>
                        )}
                        {vital.height && (
                          <div className="text-center">
                            <div className="text-sm text-gray-600">Height</div>
                            <div className="font-medium">{vital.height} cm</div>
                          </div>
                        )}
                        {vital.bmi && (
                          <div className="text-center">
                            <div className="text-sm text-gray-600">BMI</div>
                            <div className="font-medium">{vital.bmi}</div>
                          </div>
                        )}
                        {vital.oxygenSaturation && (
                          <div className="text-center">
                            <div className="text-sm text-gray-600">O2 Saturation</div>
                            <div className="font-medium">{vital.oxygenSaturation}%</div>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                  
                  {(!selectedRecord.vitals || selectedRecord.vitals.length === 0) && (
                    <div className="text-center py-8 text-gray-500">
                      No vital signs recorded
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="lab-results" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Laboratory Results</CardTitle>
                <CardDescription>Lab test results and reports</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {selectedRecord.labResults && selectedRecord.labResults.slice().reverse().map((result) => (
                    <div key={result.id} className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <div className="font-medium">{result.testName || 'Unknown test'}</div>
                          <Badge 
                            variant={result.status === 'normal' ? 'default' : result.status === 'critical' ? 'destructive' : 'secondary'}
                            className="mt-1"
                          >
                            {result.status || 'unknown'}
                          </Badge>
                        </div>
                        <div className="text-sm text-gray-500">
                          {result.date ? new Date(result.date).toLocaleDateString() : 'Unknown date'}
                        </div>
                      </div>
                      
                      <div className="mb-2">
                        <span className="font-medium">Results: </span>
                        {result.results || 'No results'}
                      </div>
                      
                      {result.normalRange && (
                        <div className="mb-2">
                          <span className="font-medium">Normal Range: </span>
                          {result.normalRange}
                        </div>
                      )}
                      
                      {result.attachments && result.attachments.length > 0 && (
                        <div className="mt-3">
                          <span className="font-medium text-sm">Attachments:</span>
                          <div className="flex flex-wrap gap-2 mt-1">
                            {result.attachments.map((file) => (
                              <div key={file.id} className="flex items-center gap-1 text-sm bg-gray-100 px-2 py-1 rounded">
                                {getFileIcon(file.type)}
                                <span>{file.name}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  ))}
                  
                  {(!selectedRecord.labResults || selectedRecord.labResults.length === 0) && (
                    <div className="text-center py-8 text-gray-500">
                      No lab results recorded
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Medical Records</h2>
          <p className="text-gray-600">Complete patient medical history and documentation</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Medical Record
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="p-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by patient name, phone, or email..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      {/* Records List */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredRecords.length === 0 ? (
          <div className="col-span-full text-center py-8 text-gray-500">
            {records.length === 0 ? 'No medical records found.' : 'No records match your search.'}
          </div>
        ) : (
          filteredRecords.map((record) => (
            <Card key={record.id} className="hover:shadow-md transition-shadow cursor-pointer" onClick={() => setSelectedRecord(record)}>
              <CardHeader>
                <CardTitle className="flex items-center justify-between">
                  <span>{record.patientName || 'Unknown Patient'}</span>
                  <Badge variant="outline">
                    {record.dateOfBirth ? calculateAge(record.dateOfBirth) : 0} years
                  </Badge>
                </CardTitle>
                <CardDescription>
                  {record.patientPhone || 'No phone'} • {record.gender || 'Unknown'}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {record.bloodGroup && (
                    <div className="flex items-center gap-2">
                      <Heart className="h-3 w-3 text-red-500" />
                      <span>Blood Group: {record.bloodGroup}</span>
                    </div>
                  )}
                  
                  {record.allergies && record.allergies.length > 0 && (
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-3 w-3 text-yellow-500" />
                      <span>Allergies: {record.allergies.slice(0, 2).join(', ')}{record.allergies.length > 2 ? '...' : ''}</span>
                    </div>
                  )}
                  
                  <div className="flex items-center gap-2">
                    <Activity className="h-3 w-3 text-blue-500" />
                    <span>{record.medicalHistory ? record.medicalHistory.length : 0} medical entries</span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    <Pill className="h-3 w-3 text-green-500" />
                    <span>{record.prescriptions ? record.prescriptions.length : 0} prescriptions</span>
                  </div>
                </div>
                
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-xs text-gray-500">
                    Updated: {record.updatedAt ? new Date(record.updatedAt).toLocaleDateString() : 'Unknown'}
                  </span>
                  <Button variant="ghost" size="sm" onClick={(e) => {
                    e.stopPropagation();
                    exportRecord(record);
                  }}>
                    <Download className="h-3 w-3" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      {/* New Record Form Modal */}
      {showForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <Card className="w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>New Medical Record</CardTitle>
              <CardDescription>Create a new patient medical record</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                  <Label>Email</Label>
                  <Input
                    type="email"
                    value={formData.patientEmail || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, patientEmail: e.target.value }))}
                    placeholder="Enter email address"
                  />
                </div>

                <div>
                  <Label>Date of Birth *</Label>
                  <Input
                    type="date"
                    value={formData.dateOfBirth || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, dateOfBirth: e.target.value }))}
                  />
                </div>

                <div>
                  <Label>Gender</Label>
                  <select
                    value={formData.gender || 'male'}
                    onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value as any }))}
                    className="w-full border rounded px-3 py-2"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>

                <div>
                  <Label>Blood Group</Label>
                  <select
                    value={formData.bloodGroup || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, bloodGroup: e.target.value }))}
                    className="w-full border rounded px-3 py-2"
                  >
                    <option value="">Select blood group</option>
                    <option value="A+">A+</option>
                    <option value="A-">A-</option>
                    <option value="B+">B+</option>
                    <option value="B-">B-</option>
                    <option value="AB+">AB+</option>
                    <option value="AB-">AB-</option>
                    <option value="O+">O+</option>
                    <option value="O-">O-</option>
                  </select>
                </div>
              </div>

              <div>
                <Label>Address</Label>
                <Textarea
                  value={formData.patientAddress || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientAddress: e.target.value }))}
                  placeholder="Enter patient address"
                  rows={2}
                />
              </div>

              <div>
                <Label>Allergies</Label>
                <Input
                  value={formData.allergies || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, allergies: e.target.value }))}
                  placeholder="Enter allergies separated by commas"
                />
              </div>

              <div>
                <Label>Chronic Conditions</Label>
                <Input
                  value={formData.chronicConditions || ''}
                  onChange={(e) => setFormData(prev => ({ ...prev, chronicConditions: e.target.value }))}
                  placeholder="Enter chronic conditions separated by commas"
                />
              </div>

              <div className="space-y-2">
                <Label>Emergency Contact</Label>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <Input
                    value={formData.emergencyContactName || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                    placeholder="Contact name"
                  />
                  <Input
                    value={formData.emergencyContactRelationship || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactRelationship: e.target.value }))}
                    placeholder="Relationship"
                  />
                  <Input
                    value={formData.emergencyContactPhone || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
                    placeholder="Contact phone"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={resetForm}>
                  Cancel
                </Button>
                <Button onClick={createNewRecord}>
                  Create Record
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
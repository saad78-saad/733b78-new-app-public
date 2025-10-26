import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  User, 
  Search, 
  Plus, 
  Edit3, 
  Eye, 
  Trash2, 
  Phone, 
  Mail, 
  Calendar,
  FileText,
  Heart,
  Activity
} from 'lucide-react';
import { clinicDataService, type Appointment, type Prescription } from '@/lib/clinic-data';

interface Patient {
  id: string;
  name: string;
  email?: string;
  phone: string;
  cnic?: string;
  age: number;
  gender: 'male' | 'female' | 'other';
  address?: string;
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  medicalHistory?: string;
  allergies?: string;
  bloodGroup?: string;
  createdAt: string;
  lastVisit?: string;
}

export default function AdminPatients() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    cnic: '',
    age: '',
    gender: 'male' as const,
    address: '',
    emergencyContactName: '',
    emergencyContactPhone: '',
    emergencyContactRelationship: '',
    medicalHistory: '',
    allergies: '',
    bloodGroup: ''
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    // Load patients from localStorage
    const savedPatients = localStorage.getItem('clinic_patients');
    if (savedPatients) {
      setPatients(JSON.parse(savedPatients));
    }

    // Load appointments and prescriptions for patient stats
    setAppointments(clinicDataService.getAppointments());
    setPrescriptions(clinicDataService.getPrescriptions());
  };

  const savePatients = (newPatients: Patient[]) => {
    setPatients(newPatients);
    localStorage.setItem('clinic_patients', JSON.stringify(newPatients));
  };

  const handleSavePatient = () => {
    setIsLoading(true);
    try {
      const patientData: Patient = {
        id: editingPatient?.id || Date.now().toString(),
        name: formData.name.trim(),
        email: formData.email.trim() || undefined,
        phone: formData.phone.trim(),
        cnic: formData.cnic.trim() || undefined,
        age: Number(formData.age),
        gender: formData.gender,
        address: formData.address.trim() || undefined,
        emergencyContact: formData.emergencyContactName.trim() ? {
          name: formData.emergencyContactName.trim(),
          phone: formData.emergencyContactPhone.trim(),
          relationship: formData.emergencyContactRelationship.trim()
        } : undefined,
        medicalHistory: formData.medicalHistory.trim() || undefined,
        allergies: formData.allergies.trim() || undefined,
        bloodGroup: formData.bloodGroup.trim() || undefined,
        createdAt: editingPatient?.createdAt || new Date().toISOString(),
        lastVisit: editingPatient?.lastVisit
      };

      let newPatients;
      if (editingPatient) {
        newPatients = patients.map(p => p.id === editingPatient.id ? patientData : p);
      } else {
        newPatients = [...patients, patientData];
      }

      savePatients(newPatients);
      setShowForm(false);
      setEditingPatient(null);
      resetForm();

      // Show success message
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = editingPatient ? 'Patient updated successfully!' : 'Patient added successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving patient:', error);
      alert('Failed to save patient. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditPatient = (patient: Patient) => {
    setEditingPatient(patient);
    setFormData({
      name: patient.name,
      email: patient.email || '',
      phone: patient.phone,
      cnic: patient.cnic || '',
      age: patient.age.toString(),
      gender: patient.gender,
      address: patient.address || '',
      emergencyContactName: patient.emergencyContact?.name || '',
      emergencyContactPhone: patient.emergencyContact?.phone || '',
      emergencyContactRelationship: patient.emergencyContact?.relationship || '',
      medicalHistory: patient.medicalHistory || '',
      allergies: patient.allergies || '',
      bloodGroup: patient.bloodGroup || ''
    });
    setShowForm(true);
  };

  const handleDeletePatient = (patientId: string) => {
    const patient = patients.find(p => p.id === patientId);
    if (confirm(`Are you sure you want to delete ${patient?.name}? This action cannot be undone.`)) {
      const newPatients = patients.filter(p => p.id !== patientId);
      savePatients(newPatients);
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      cnic: '',
      age: '',
      gender: 'male',
      address: '',
      emergencyContactName: '',
      emergencyContactPhone: '',
      emergencyContactRelationship: '',
      medicalHistory: '',
      allergies: '',
      bloodGroup: ''
    });
  };

  const formatCnic = (value: string) => {
    const digits = value.replace(/\D/g, '');
    if (digits.length <= 5) {
      return digits;
    } else if (digits.length <= 12) {
      return `${digits.slice(0, 5)}-${digits.slice(5)}`;
    } else {
      return `${digits.slice(0, 5)}-${digits.slice(5, 12)}-${digits.slice(12, 13)}`;
    }
  };

  const getPatientAppointments = (patientName: string) => {
    return appointments.filter(apt => (apt.patientName || '').toLowerCase() === patientName.toLowerCase());
  };

  const getPatientPrescriptions = (patientName: string) => {
    return prescriptions.filter(presc => (presc.patientName || '').toLowerCase() === patientName.toLowerCase());
  };

  const filteredPatients = patients.filter(patient =>
    patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.phone.includes(searchTerm) ||
    (patient.email && patient.email.toLowerCase().includes(searchTerm.toLowerCase())) ||
    (patient.cnic && patient.cnic.includes(searchTerm))
  );

  const totalAppointments = appointments.length;
  const totalPrescriptions = prescriptions.length;
  const activePatients = patients.filter(p => {
    const patientAppointments = getPatientAppointments(p.name);
    return patientAppointments.some(apt => {
      const appointmentDate = new Date(apt.date);
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      return appointmentDate >= thirtyDaysAgo;
    });
  }).length;

  if (showForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => {
            setShowForm(false);
            setEditingPatient(null);
            resetForm();
          }}>
            ← Back to Patients
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            {editingPatient ? 'Edit Patient' : 'New Patient'}
          </h1>
        </div>
        
        <Card className="max-w-4xl mx-auto">
          <CardHeader>
            <CardTitle>Patient Information</CardTitle>
            <CardDescription>Enter patient details and medical information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Basic Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Basic Information</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Full Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter patient name"
                  />
                </div>
                <div>
                  <Label htmlFor="phone">Phone Number *</Label>
                  <Input
                    id="phone"
                    value={formData.phone}
                    onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="+92 300 1234567"
                  />
                </div>
                <div>
                  <Label htmlFor="email">Email (Optional)</Label>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    placeholder="patient@example.com"
                  />
                </div>
                <div>
                  <Label htmlFor="cnic">CNIC (Optional)</Label>
                  <Input
                    id="cnic"
                    value={formData.cnic}
                    onChange={(e) => setFormData(prev => ({ ...prev, cnic: formatCnic(e.target.value) }))}
                    placeholder="12345-1234567-1"
                    maxLength={15}
                  />
                </div>
                <div>
                  <Label htmlFor="age">Age *</Label>
                  <Input
                    id="age"
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData(prev => ({ ...prev, age: e.target.value }))}
                    placeholder="Enter age"
                    min="0"
                    max="150"
                  />
                </div>
                <div>
                  <Label htmlFor="gender">Gender</Label>
                  <select
                    id="gender"
                    value={formData.gender}
                    onChange={(e) => setFormData(prev => ({ ...prev, gender: e.target.value as any }))}
                    className="w-full border rounded px-3 py-2"
                  >
                    <option value="male">Male</option>
                    <option value="female">Female</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <Label htmlFor="bloodGroup">Blood Group</Label>
                  <select
                    id="bloodGroup"
                    value={formData.bloodGroup}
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
                <Label htmlFor="address">Address</Label>
                <Textarea
                  id="address"
                  value={formData.address}
                  onChange={(e) => setFormData(prev => ({ ...prev, address: e.target.value }))}
                  placeholder="Enter complete address"
                  rows={2}
                />
              </div>
            </div>

            {/* Emergency Contact */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Emergency Contact</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="emergencyContactName">Contact Name</Label>
                  <Input
                    id="emergencyContactName"
                    value={formData.emergencyContactName}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactName: e.target.value }))}
                    placeholder="Emergency contact name"
                  />
                </div>
                <div>
                  <Label htmlFor="emergencyContactPhone">Contact Phone</Label>
                  <Input
                    id="emergencyContactPhone"
                    value={formData.emergencyContactPhone}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactPhone: e.target.value }))}
                    placeholder="Emergency contact phone"
                  />
                </div>
                <div>
                  <Label htmlFor="emergencyContactRelationship">Relationship</Label>
                  <Input
                    id="emergencyContactRelationship"
                    value={formData.emergencyContactRelationship}
                    onChange={(e) => setFormData(prev => ({ ...prev, emergencyContactRelationship: e.target.value }))}
                    placeholder="e.g., Father, Mother, Spouse"
                  />
                </div>
              </div>
            </div>

            {/* Medical Information */}
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Medical Information</h3>
              <div>
                <Label htmlFor="medicalHistory">Medical History</Label>
                <Textarea
                  id="medicalHistory"
                  value={formData.medicalHistory}
                  onChange={(e) => setFormData(prev => ({ ...prev, medicalHistory: e.target.value }))}
                  placeholder="Previous medical conditions, surgeries, chronic diseases..."
                  rows={3}
                />
              </div>
              <div>
                <Label htmlFor="allergies">Known Allergies</Label>
                <Textarea
                  id="allergies"
                  value={formData.allergies}
                  onChange={(e) => setFormData(prev => ({ ...prev, allergies: e.target.value }))}
                  placeholder="Drug allergies, food allergies, environmental allergies..."
                  rows={2}
                />
              </div>
            </div>

            {/* Actions */}
            <div className="flex justify-end gap-3 pt-4">
              <Button variant="outline" onClick={() => {
                setShowForm(false);
                setEditingPatient(null);
                resetForm();
              }}>
                Cancel
              </Button>
              <Button onClick={handleSavePatient} disabled={isLoading}>
                {isLoading ? 'Saving...' : editingPatient ? 'Update Patient' : 'Add Patient'}
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Patient Management</h1>
          <p className="text-gray-600">Manage patient records and medical information</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Add Patient
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Patients</CardTitle>
            <User className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{patients.length}</div>
            <p className="text-xs text-muted-foreground">Registered patients</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Patients</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{activePatients}</div>
            <p className="text-xs text-muted-foreground">Visited in last 30 days</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Appointments</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalAppointments}</div>
            <p className="text-xs text-muted-foreground">All appointments</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Prescriptions</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalPrescriptions}</div>
            <p className="text-xs text-muted-foreground">All prescriptions</p>
          </CardContent>
        </Card>
      </div>

      {/* Patients Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Patients</CardTitle>
          <CardDescription>View and manage patient records</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by name, phone, email, or CNIC..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Gender</TableHead>
                  <TableHead>Phone</TableHead>
                  <TableHead>Blood Group</TableHead>
                  <TableHead>Last Visit</TableHead>
                  <TableHead>Appointments</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPatients.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      {patients.length === 0 ? 'No patients found.' : 'No patients match your search.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPatients.map((patient) => {
                    const patientAppointments = getPatientAppointments(patient.name);
                    const lastAppointment = patientAppointments
                      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())[0];
                    
                    return (
                      <TableRow key={patient.id}>
                        <TableCell className="font-medium">{patient.name}</TableCell>
                        <TableCell>{patient.age}</TableCell>
                        <TableCell className="capitalize">{patient.gender}</TableCell>
                        <TableCell>{patient.phone}</TableCell>
                        <TableCell>
                          {patient.bloodGroup ? (
                            <Badge variant="outline">{patient.bloodGroup}</Badge>
                          ) : (
                            '-'
                          )}
                        </TableCell>
                        <TableCell>
                          {lastAppointment ? new Date(lastAppointment.date).toLocaleDateString() : 'Never'}
                        </TableCell>
                        <TableCell>
                          <Badge variant="outline">
                            {patientAppointments.length} appointment{patientAppointments.length !== 1 ? 's' : ''}
                          </Badge>
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center space-x-2">
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => setSelectedPatient(patient)}
                              title="View details"
                            >
                              <Eye className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleEditPatient(patient)}
                              title="Edit patient"
                            >
                              <Edit3 className="h-3 w-3" />
                            </Button>
                            <Button 
                              variant="outline" 
                              size="sm"
                              onClick={() => handleDeletePatient(patient.id)}
                              title="Delete patient"
                            >
                              <Trash2 className="h-3 w-3 text-red-500" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    );
                  })
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>

      {/* Patient Details Modal */}
      {selectedPatient && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-4xl mx-4 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Patient Details</CardTitle>
              <p className="text-sm text-gray-600">Complete patient information and medical history</p>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="info" className="space-y-4">
                <TabsList>
                  <TabsTrigger value="info">Patient Info</TabsTrigger>
                  <TabsTrigger value="appointments">Appointments</TabsTrigger>
                  <TabsTrigger value="prescriptions">Prescriptions</TabsTrigger>
                </TabsList>

                <TabsContent value="info" className="space-y-6">
                  {/* Basic Information */}
                  <div>
                    <h3 className="font-medium text-lg mb-3">Basic Information</h3>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Name</p>
                        <p className="font-medium">{selectedPatient.name}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Age</p>
                        <p className="font-medium">{selectedPatient.age} years</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Gender</p>
                        <p className="font-medium capitalize">{selectedPatient.gender}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Blood Group</p>
                        <p className="font-medium">{selectedPatient.bloodGroup || 'Not specified'}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Phone</p>
                        <p className="font-medium">{selectedPatient.phone}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Email</p>
                        <p className="font-medium">{selectedPatient.email || 'Not provided'}</p>
                      </div>
                      {selectedPatient.cnic && (
                        <div>
                          <p className="text-sm text-gray-600">CNIC</p>
                          <p className="font-medium">{selectedPatient.cnic}</p>
                        </div>
                      )}
                    </div>
                    {selectedPatient.address && (
                      <div className="mt-4">
                        <p className="text-sm text-gray-600">Address</p>
                        <p className="font-medium">{selectedPatient.address}</p>
                      </div>
                    )}
                  </div>

                  {/* Emergency Contact */}
                  {selectedPatient.emergencyContact && (
                    <div>
                      <h3 className="font-medium text-lg mb-3">Emergency Contact</h3>
                      <div className="grid grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600">Name</p>
                          <p className="font-medium">{selectedPatient.emergencyContact.name}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Phone</p>
                          <p className="font-medium">{selectedPatient.emergencyContact.phone}</p>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600">Relationship</p>
                          <p className="font-medium">{selectedPatient.emergencyContact.relationship}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Medical Information */}
                  <div>
                    <h3 className="font-medium text-lg mb-3">Medical Information</h3>
                    {selectedPatient.medicalHistory && (
                      <div className="mb-4">
                        <p className="text-sm text-gray-600">Medical History</p>
                        <p className="text-gray-700">{selectedPatient.medicalHistory}</p>
                      </div>
                    )}
                    {selectedPatient.allergies && (
                      <div>
                        <p className="text-sm text-gray-600">Known Allergies</p>
                        <p className="text-gray-700">{selectedPatient.allergies}</p>
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="appointments">
                  <div className="space-y-4">
                    <h3 className="font-medium text-lg">Appointment History</h3>
                    {getPatientAppointments(selectedPatient.name).length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No appointments found</p>
                    ) : (
                      <div className="space-y-3">
                        {getPatientAppointments(selectedPatient.name)
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map(appointment => (
                            <div key={appointment.id} className="p-3 border rounded-lg">
                              <div className="flex justify-between items-start">
                                <div>
                                  <p className="font-medium">{new Date(appointment.date).toLocaleDateString()} at {appointment.time}</p>
                                  <p className="text-sm text-gray-600">Doctor: {appointment.doctorName}</p>
                                  {appointment.notes && (
                                    <p className="text-sm text-gray-600 mt-1">{appointment.notes}</p>
                                  )}
                                </div>
                                <Badge className={
                                  appointment.status === 'completed' ? 'bg-green-100 text-green-800' :
                                  appointment.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                                  appointment.status === 'no-show' ? 'bg-gray-100 text-gray-800' :
                                  'bg-blue-100 text-blue-800'
                                }>
                                  {appointment.status}
                                </Badge>
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </TabsContent>

                <TabsContent value="prescriptions">
                  <div className="space-y-4">
                    <h3 className="font-medium text-lg">Prescription History</h3>
                    {getPatientPrescriptions(selectedPatient.name).length === 0 ? (
                      <p className="text-gray-500 text-center py-8">No prescriptions found</p>
                    ) : (
                      <div className="space-y-3">
                        {getPatientPrescriptions(selectedPatient.name)
                          .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                          .map(prescription => (
                            <div key={prescription.id} className="p-3 border rounded-lg">
                              <div className="flex justify-between items-start mb-2">
                                <div>
                                  <p className="font-medium">{new Date(prescription.date).toLocaleDateString()}</p>
                                  <p className="text-sm text-gray-600">Doctor: {prescription.doctorName}</p>
                                  <p className="text-sm text-gray-600">Diagnosis: {prescription.diagnosis}</p>
                                </div>
                                <Badge variant="outline">
                                  {prescription.medications.length} medication{prescription.medications.length !== 1 ? 's' : ''}
                                </Badge>
                              </div>
                              <div className="space-y-1">
                                {prescription.medications.map((med, index) => (
                                  <p key={index} className="text-sm text-gray-700">
                                    • {med.name} - {med.dosage} ({med.frequency} for {med.duration})
                                  </p>
                                ))}
                              </div>
                            </div>
                          ))}
                      </div>
                    )}
                  </div>
                </TabsContent>
              </Tabs>

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-6 border-t">
                <Button variant="outline" onClick={() => setSelectedPatient(null)}>
                  Close
                </Button>
                <Button onClick={() => {
                  setSelectedPatient(null);
                  handleEditPatient(selectedPatient);
                }}>
                  <Edit3 className="mr-2 h-4 w-4" />
                  Edit Patient
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
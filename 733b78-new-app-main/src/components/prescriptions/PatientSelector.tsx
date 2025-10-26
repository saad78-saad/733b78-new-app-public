import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Search, 
  User, 
  Calendar, 
  FileText, 
  Printer, 
  Download, 
  Eye,
  Filter,
  Users,
  Clock,
  CheckCircle
} from 'lucide-react';
import { clinicDataService, type Prescription } from '@/lib/clinic-data';
import { authService } from '@/lib/auth';

interface Patient {
  id: string;
  name: string;
  age: number;
  phone: string;
  email: string;
  address: string;
  lastVisit: string;
  prescriptionCount: number;
}

interface PatientSelectorProps {
  onPatientSelect: (patient: Patient) => void;
  onPrintPrescription: (prescription: Prescription) => void;
  userRole: 'admin' | 'doctor';
}

export function PatientSelector({ onPatientSelect, onPrintPrescription, userRole }: PatientSelectorProps) {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBy, setFilterBy] = useState<'all' | 'recent' | 'frequent'>('all');
  const [isLoading, setIsLoading] = useState(false);
  const user = authService.getCurrentUser();

  useEffect(() => {
    loadPatientsAndPrescriptions();
  }, []);

  const loadPatientsAndPrescriptions = () => {
    setIsLoading(true);
    try {
      const allPrescriptions = clinicDataService.getPrescriptions();
      
      // Filter prescriptions based on user role
      const filteredPrescriptions = userRole === 'admin' 
        ? allPrescriptions 
        : allPrescriptions.filter(p => 
            p.doctorName?.includes(user?.name || '') || p.doctorId === user?.id
          );

      setPrescriptions(filteredPrescriptions);

      // Extract unique patients from prescriptions
      const patientMap = new Map<string, Patient>();
      
      filteredPrescriptions.forEach(prescription => {
        const patientKey = (prescription.patientName || '').toLowerCase();
        
        if (!patientMap.has(patientKey)) {
          patientMap.set(patientKey, {
            id: `patient_${Date.now()}_${Math.random()}`,
            name: prescription.patientName || 'Unknown Patient',
            age: prescription.patientAge || 0,
            phone: '+92-XXX-XXXXXXX', // Default phone
            email: 'patient@example.com', // Default email
            address: 'Patient Address', // Default address
            lastVisit: prescription.date || new Date().toISOString().split('T')[0],
            prescriptionCount: 1
          });
        } else {
          const existingPatient = patientMap.get(patientKey)!;
          existingPatient.prescriptionCount += 1;
          
          // Update last visit if this prescription is more recent
          if (prescription.date && new Date(prescription.date) > new Date(existingPatient.lastVisit)) {
            existingPatient.lastVisit = prescription.date;
          }
        }
      });

      setPatients(Array.from(patientMap.values()));
    } catch (error) {
      console.error('Error loading patients:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const getPatientPrescriptions = (patientName: string) => {
    return prescriptions.filter(p => 
      p.patientName?.toLowerCase() === patientName.toLowerCase()
    ).sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  const filteredPatients = patients.filter(patient => {
    const matchesSearch = patient.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         patient.phone.includes(searchTerm) ||
                         patient.email.toLowerCase().includes(searchTerm.toLowerCase());

    if (!matchesSearch) return false;

    switch (filterBy) {
      case 'recent':
        const oneWeekAgo = new Date();
        oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
        return new Date(patient.lastVisit) >= oneWeekAgo;
      case 'frequent':
        return patient.prescriptionCount >= 3;
      default:
        return true;
    }
  }).sort((a, b) => {
    // Sort by last visit date (most recent first)
    return new Date(b.lastVisit).getTime() - new Date(a.lastVisit).getTime();
  });

  const handlePatientSelect = (patient: Patient) => {
    setSelectedPatient(patient);
    onPatientSelect(patient);
  };

  const handlePrintPatientPrescription = (prescription: Prescription) => {
    onPrintPrescription(prescription);
  };

  const generatePatientReport = (patient: Patient) => {
    const patientPrescriptions = getPatientPrescriptions(patient.name);
    
    const reportContent = `
PATIENT MEDICAL REPORT
======================

Patient Information:
Name: ${patient.name}
Age: ${patient.age} years
Phone: ${patient.phone}
Email: ${patient.email}
Address: ${patient.address}
Last Visit: ${new Date(patient.lastVisit).toLocaleDateString()}
Total Prescriptions: ${patient.prescriptionCount}

Prescription History:
${patientPrescriptions.map((prescription, index) => `
${index + 1}. Date: ${new Date(prescription.date).toLocaleDateString()}
   Doctor: ${prescription.doctorName}
   Diagnosis: ${prescription.diagnosis}
   Medications:
   ${prescription.medications.map(med => 
     `   • ${med.name} - ${med.dosage}, ${med.frequency}, ${med.duration}`
   ).join('\n')}
   ${prescription.notes ? `   Notes: ${prescription.notes}` : ''}
   Reference: ${prescription.id}
`).join('\n')}

Generated on: ${new Date().toLocaleDateString()}
Generated by: ${user?.name || 'System'}
    `.trim();

    const blob = new Blob([reportContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `patient-report-${patient.name.replace(/\s+/g, '-')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Patient Selector</h2>
          <p className="text-gray-600">Select a patient to view their prescriptions and print</p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant="outline" className="flex items-center gap-1">
            <Users className="h-3 w-3" />
            {filteredPatients.length} Patients
          </Badge>
          <Badge variant="outline" className="flex items-center gap-1">
            <FileText className="h-3 w-3" />
            {prescriptions.length} Prescriptions
          </Badge>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Search className="h-4 w-4" />
            Search Patients
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Search by patient name, phone, or email..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="w-full sm:w-48">
              <Select value={filterBy} onValueChange={(value: any) => setFilterBy(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Patients</SelectItem>
                  <SelectItem value="recent">Recent (Last 7 days)</SelectItem>
                  <SelectItem value="frequent">Frequent (3+ visits)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Patients List */}
        <Card>
          <CardHeader>
            <CardTitle>Patients</CardTitle>
            <CardDescription>
              {filteredPatients.length} patient{filteredPatients.length !== 1 ? 's' : ''} found
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto"></div>
                <p className="text-gray-500 mt-2">Loading patients...</p>
              </div>
            ) : filteredPatients.length === 0 ? (
              <div className="text-center py-8 text-gray-500">
                {searchTerm ? 'No patients match your search.' : 'No patients found.'}
              </div>
            ) : (
              <div className="space-y-3 max-h-96 overflow-y-auto">
                {filteredPatients.map((patient) => (
                  <div
                    key={patient.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      selectedPatient?.id === patient.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                    onClick={() => handlePatientSelect(patient)}
                  >
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="font-medium text-gray-900">{patient.name}</h3>
                        <p className="text-sm text-gray-600">Age: {patient.age} years</p>
                        <p className="text-sm text-gray-600">Phone: {patient.phone}</p>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline" className="mb-1">
                          {patient.prescriptionCount} prescription{patient.prescriptionCount !== 1 ? 's' : ''}
                        </Badge>
                        <p className="text-xs text-gray-500">
                          Last visit: {new Date(patient.lastVisit).toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Patient Prescriptions */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Patient Prescriptions</span>
              {selectedPatient && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => generatePatientReport(selectedPatient)}
                >
                  <Download className="h-4 w-4 mr-2" />
                  Export Report
                </Button>
              )}
            </CardTitle>
            <CardDescription>
              {selectedPatient 
                ? `Prescriptions for ${selectedPatient.name}`
                : 'Select a patient to view their prescriptions'
              }
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!selectedPatient ? (
              <div className="text-center py-8 text-gray-500">
                <User className="h-12 w-12 mx-auto mb-4 text-gray-300" />
                <p>Select a patient from the list to view their prescriptions</p>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Patient Summary */}
                <div className="bg-blue-50 p-4 rounded-lg">
                  <h3 className="font-medium text-blue-900 mb-2">{selectedPatient.name}</h3>
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-blue-700">Age:</span> {selectedPatient.age} years
                    </div>
                    <div>
                      <span className="text-blue-700">Total Visits:</span> {selectedPatient.prescriptionCount}
                    </div>
                    <div>
                      <span className="text-blue-700">Last Visit:</span> {new Date(selectedPatient.lastVisit).toLocaleDateString()}
                    </div>
                    <div>
                      <span className="text-blue-700">Phone:</span> {selectedPatient.phone}
                    </div>
                  </div>
                </div>

                {/* Prescriptions List */}
                <div className="space-y-3 max-h-80 overflow-y-auto">
                  {getPatientPrescriptions(selectedPatient.name).map((prescription) => (
                    <div key={prescription.id} className="border rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h4 className="font-medium text-gray-900">
                            {new Date(prescription.date).toLocaleDateString()}
                          </h4>
                          <p className="text-sm text-gray-600">Dr. {prescription.doctorName}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handlePrintPatientPrescription(prescription)}
                          >
                            <Printer className="h-3 w-3 mr-1" />
                            Print
                          </Button>
                        </div>
                      </div>
                      
                      <div className="space-y-2">
                        <div>
                          <span className="text-sm font-medium text-gray-700">Diagnosis:</span>
                          <p className="text-sm text-gray-600">{prescription.diagnosis}</p>
                        </div>
                        
                        <div>
                          <span className="text-sm font-medium text-gray-700">Medications:</span>
                          <div className="text-sm text-gray-600">
                            {prescription.medications.map((med, index) => (
                              <div key={index} className="ml-2">
                                • {med.name} - {med.dosage}, {med.frequency}
                              </div>
                            ))}
                          </div>
                        </div>
                        
                        {prescription.notes && (
                          <div>
                            <span className="text-sm font-medium text-gray-700">Notes:</span>
                            <p className="text-sm text-gray-600">{prescription.notes}</p>
                          </div>
                        )}
                        
                        <div className="text-xs text-gray-500 pt-2 border-t">
                          Reference: {prescription.id}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
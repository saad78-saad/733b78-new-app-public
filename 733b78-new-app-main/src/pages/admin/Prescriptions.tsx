import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { FileText, Search, Plus, Download, Eye, Edit3, Trash2, Printer, Calendar } from 'lucide-react';
import { clinicDataService, type Prescription } from '@/lib/clinic-data';
import { PrescriptionForm } from '@/components/prescriptions/PrescriptionForm';

export default function AdminPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPrescription, setEditingPrescription] = useState<Prescription | null>(null);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const loadPrescriptions = () => {
    const prescriptionData = clinicDataService.getPrescriptions();
    setPrescriptions(prescriptionData);
  };

  const handleSavePrescription = async (prescriptionData: Omit<Prescription, 'id'>) => {
    setIsLoading(true);
    try {
      if (editingPrescription) {
        // Update existing prescription
        const updatedPrescriptions = prescriptions.map(p => 
          p.id === editingPrescription.id ? { ...prescriptionData, id: editingPrescription.id } : p
        );
        localStorage.setItem('clinic_prescriptions', JSON.stringify(updatedPrescriptions));
      } else {
        // Add new prescription
        clinicDataService.addPrescription(prescriptionData);
      }
      
      loadPrescriptions();
      setShowForm(false);
      setEditingPrescription(null);
      
      // Show success message
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = editingPrescription ? 'Prescription updated successfully!' : 'Prescription created successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving prescription:', error);
      alert('Failed to save prescription. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleEditPrescription = (prescription: Prescription) => {
    setEditingPrescription(prescription);
    setShowForm(true);
  };

  const handleDeletePrescription = (prescriptionId: string) => {
    const prescription = prescriptions.find(p => p.id === prescriptionId);
    if (confirm(`Are you sure you want to delete the prescription for ${prescription?.patientName}?`)) {
      const updatedPrescriptions = prescriptions.filter(p => p.id !== prescriptionId);
      localStorage.setItem('clinic_prescriptions', JSON.stringify(updatedPrescriptions));
      loadPrescriptions();
    }
  };

  const handlePrintPrescription = (prescription: Prescription) => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Prescription - ${prescription.patientName}</title>
          <style>
            body { font-family: Arial, sans-serif; margin: 20px; }
            .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 10px; margin-bottom: 20px; }
            .patient-info { margin-bottom: 20px; }
            .medications { margin-bottom: 20px; }
            .medication { border: 1px solid #ddd; padding: 10px; margin-bottom: 10px; }
            .footer { margin-top: 30px; border-top: 1px solid #ddd; padding-top: 10px; }
            @media print { body { margin: 0; } }
          </style>
        </head>
        <body>
          <div class="header">
            <h1>Medical Prescription</h1>
            <p>Reference No: ${prescription.id}</p>
            <p>Date: ${new Date(prescription.date).toLocaleDateString()}</p>
          </div>
          
          <div class="patient-info">
            <h3>Patient Information</h3>
            <p><strong>Name:</strong> ${prescription.patientName}</p>
            <p><strong>Age:</strong> ${prescription.patientAge} years</p>
            <p><strong>Doctor:</strong> ${prescription.doctorName}</p>
            <p><strong>Diagnosis:</strong> ${prescription.diagnosis}</p>
          </div>
          
          <div class="medications">
            <h3>Prescribed Medications</h3>
            ${prescription.medications.map((med, index) => `
              <div class="medication">
                <h4>${index + 1}. ${med.name}</h4>
                <p><strong>Dosage:</strong> ${med.dosage}</p>
                <p><strong>Frequency:</strong> ${med.frequency}</p>
                <p><strong>Duration:</strong> ${med.duration}</p>
              </div>
            `).join('')}
          </div>
          
          ${prescription.notes ? `
            <div class="notes">
              <h3>Additional Notes</h3>
              <p>${prescription.notes}</p>
            </div>
          ` : ''}
          
          <div class="footer">
            <p><strong>Doctor's Signature:</strong> _________________________</p>
            <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  const filteredPrescriptions = prescriptions.filter(prescription =>
    (prescription.patientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (prescription.doctorName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (prescription.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (prescription.diagnosis || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const thisMonthPrescriptions = prescriptions.filter(p => {
    const prescriptionDate = new Date(p.date);
    const now = new Date();
    return prescriptionDate.getMonth() === now.getMonth() && 
           prescriptionDate.getFullYear() === now.getFullYear();
  }).length;

  const todayPrescriptions = prescriptions.filter(p => 
    p.date === new Date().toISOString().split('T')[0]
  ).length;

  if (showForm) {
    return (
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <Button variant="outline" onClick={() => {
            setShowForm(false);
            setEditingPrescription(null);
          }}>
            ← Back to Prescriptions
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            {editingPrescription ? 'Edit Prescription' : 'New Prescription'}
          </h1>
        </div>
        
        <PrescriptionForm
          prescription={editingPrescription}
          onSave={handleSavePrescription}
          onCancel={() => {
            setShowForm(false);
            setEditingPrescription(null);
          }}
          isLoading={isLoading}
        />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Prescriptions</h1>
          <p className="text-gray-600">Manage and track all patient prescriptions</p>
        </div>
        <Button onClick={() => setShowForm(true)}>
          <Plus className="mr-2 h-4 w-4" />
          New Prescription
        </Button>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Prescriptions</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{prescriptions.length}</div>
            <p className="text-xs text-muted-foreground">All time</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{thisMonthPrescriptions}</div>
            <p className="text-xs text-muted-foreground">
              {thisMonthPrescriptions > 0 ? '+' : ''}
              {Math.round(((thisMonthPrescriptions - prescriptions.length + thisMonthPrescriptions) / Math.max(prescriptions.length - thisMonthPrescriptions, 1)) * 100)}% from last month
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Today</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{todayPrescriptions}</div>
            <p className="text-xs text-muted-foreground">Issued today</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average per Day</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {prescriptions.length > 0 ? Math.round(prescriptions.length / 30) : 0}
            </div>
            <p className="text-xs text-muted-foreground">Last 30 days</p>
          </CardContent>
        </Card>
      </div>

      {/* Prescriptions Table */}
      <Card>
        <CardHeader>
          <CardTitle>All Prescriptions</CardTitle>
          <CardDescription>View and manage patient prescriptions</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by patient name, doctor, reference number, or diagnosis..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
          </div>

          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Reference No.</TableHead>
                  <TableHead>Patient</TableHead>
                  <TableHead>Age</TableHead>
                  <TableHead>Doctor</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Medications</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPrescriptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-gray-500">
                      {prescriptions.length === 0 ? 'No prescriptions found.' : 'No prescriptions match your search.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPrescriptions.map((prescription) => (
                    <TableRow key={prescription.id}>
                      <TableCell className="font-mono text-sm">{prescription.id}</TableCell>
                      <TableCell className="font-medium">{prescription.patientName}</TableCell>
                      <TableCell>{prescription.patientAge}</TableCell>
                      <TableCell>{prescription.doctorName}</TableCell>
                      <TableCell>{new Date(prescription.date).toLocaleDateString()}</TableCell>
                      <TableCell className="max-w-xs truncate">{prescription.diagnosis}</TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {prescription.medications.length} medication{prescription.medications.length !== 1 ? 's' : ''}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center space-x-2">
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => setSelectedPrescription(prescription)}
                            title="View details"
                          >
                            <Eye className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleEditPrescription(prescription)}
                            title="Edit prescription"
                          >
                            <Edit3 className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handlePrintPrescription(prescription)}
                            title="Print prescription"
                          >
                            <Printer className="h-3 w-3" />
                          </Button>
                          <Button 
                            variant="outline" 
                            size="sm"
                            onClick={() => handleDeletePrescription(prescription.id)}
                            title="Delete prescription"
                          >
                            <Trash2 className="h-3 w-3 text-red-500" />
                          </Button>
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

      {/* Prescription Details Modal */}
      {selectedPrescription && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <Card className="w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto">
            <CardHeader>
              <CardTitle>Prescription Details</CardTitle>
              <p className="text-sm text-gray-600">Reference No: {selectedPrescription.id}</p>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Patient Information */}
              <div>
                <h3 className="font-medium text-lg mb-3">Patient Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-gray-600">Name</p>
                    <p className="font-medium">{selectedPrescription.patientName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Age</p>
                    <p className="font-medium">{selectedPrescription.patientAge} years</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Doctor</p>
                    <p className="font-medium">{selectedPrescription.doctorName}</p>
                  </div>
                  <div>
                    <p className="text-sm text-gray-600">Date</p>
                    <p className="font-medium">{new Date(selectedPrescription.date).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Diagnosis */}
              <div>
                <h3 className="font-medium text-lg mb-3">Diagnosis</h3>
                <p className="text-gray-700">{selectedPrescription.diagnosis}</p>
              </div>

              {/* Medications */}
              <div>
                <h3 className="font-medium text-lg mb-3">Prescribed Medications</h3>
                <div className="space-y-3">
                  {selectedPrescription.medications.map((medication, index) => (
                    <div key={index} className="p-3 border rounded-lg">
                      <h4 className="font-medium">{index + 1}. {medication.name}</h4>
                      <div className="grid grid-cols-2 gap-2 mt-2 text-sm text-gray-600">
                        <div>
                          <span className="font-medium">Dosage:</span> {medication.dosage}
                        </div>
                        <div>
                          <span className="font-medium">Frequency:</span> {medication.frequency}
                        </div>
                        <div>
                          <span className="font-medium">Duration:</span> {medication.duration}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Notes */}
              {selectedPrescription.notes && (
                <div>
                  <h3 className="font-medium text-lg mb-3">Additional Notes</h3>
                  <p className="text-gray-700">{selectedPrescription.notes}</p>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-3 pt-4 border-t">
                <Button variant="outline" onClick={() => setSelectedPrescription(null)}>
                  Close
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => handlePrintPrescription(selectedPrescription)}
                >
                  <Printer className="mr-2 h-4 w-4" />
                  Print
                </Button>
                <Button onClick={() => {
                  setSelectedPrescription(null);
                  handleEditPrescription(selectedPrescription);
                }}>
                  <Edit3 className="mr-2 h-4 w-4" />
                  Edit Prescription
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { FileText, Search, Plus, Download, Eye, Edit3, Trash2, Printer, Calendar, Layout, Filter } from 'lucide-react';
import { clinicDataService, type Prescription } from '@/lib/clinic-data';
import { PrescriptionForm } from '@/components/prescriptions/PrescriptionForm';
import { TemplatePreview } from '@/components/prescriptions/TemplatePreview';
import { templateService, getCategories } from '@/lib/prescription-templates';
import { authService } from '@/lib/auth';

export default function DoctorPrescriptions() {
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [editingPrescription, setEditingPrescription] = useState<Prescription | null>(null);
  const [selectedPrescription, setSelectedPrescription] = useState<Prescription | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<string>('');
  const [templateStyle, setTemplateStyle] = useState<'all' | 'pakistani' | 'international'>('all');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  const user = authService.getCurrentUser();

  useEffect(() => {
    loadPrescriptions();
  }, []);

  const loadPrescriptions = () => {
    const prescriptionData = clinicDataService.getPrescriptions();
    const doctorPrescriptions = prescriptionData.filter(p => 
      p.doctorName.includes(user?.name || '') || p.doctorId === user?.id
    );
    setPrescriptions(doctorPrescriptions);
  };

  const handleSavePrescription = async (prescriptionData: Omit<Prescription, 'id'>) => {
    setIsLoading(true);
    try {
      if (editingPrescription) {
        const allPrescriptions = clinicDataService.getPrescriptions();
        const updatedPrescriptions = allPrescriptions.map(p => 
          p.id === editingPrescription.id ? { ...prescriptionData, id: editingPrescription.id } : p
        );
        localStorage.setItem('clinic_prescriptions', JSON.stringify(updatedPrescriptions));
      } else {
        clinicDataService.addPrescription(prescriptionData);
        
        // Track template usage if template was used
        if (selectedTemplate) {
          templateService.trackUsage(selectedTemplate);
        }
      }
      
      loadPrescriptions();
      setShowForm(false);
      setEditingPrescription(null);
      setSelectedTemplate('');
      
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = editingPrescription ? 'Prescription updated successfully! - نسخہ کامیابی سے اپ ڈیٹ ہوا!' : 'Prescription created successfully! - نسخہ کامیابی سے بنایا گیا!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving prescription:', error);
      alert('Failed to save prescription. Please try again. - نسخہ محفوظ کرنے میں ناکامی۔ دوبارہ کوشش کریں۔');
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
      const allPrescriptions = clinicDataService.getPrescriptions();
      const updatedPrescriptions = allPrescriptions.filter(p => p.id !== prescriptionId);
      localStorage.setItem('clinic_prescriptions', JSON.stringify(updatedPrescriptions));
      loadPrescriptions();
    }
  };

  const handlePrintPrescription = (prescription: Prescription) => {
    const clinicSettings = clinicDataService.getClinicSettings();
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const printContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <title>Prescription - ${prescription.patientName}</title>
          <style>
            body { 
              font-family: Arial, sans-serif; 
              margin: 20px; 
              line-height: 1.6;
            }
            .header { 
              text-align: center; 
              border-bottom: 2px solid #333; 
              padding-bottom: 15px; 
              margin-bottom: 25px; 
            }
            .clinic-info {
              display: flex;
              justify-content: space-between;
              align-items: center;
              margin-bottom: 20px;
            }
            .clinic-details {
              text-align: left;
            }
            .clinic-contact {
              text-align: right;
              font-size: 12px;
            }
            .prescription-info {
              background: #f8f9fa;
              padding: 15px;
              border-radius: 5px;
              margin-bottom: 20px;
            }
            .patient-doctor-grid {
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
              margin-bottom: 20px;
            }
            .info-box {
              border: 1px solid #ddd;
              padding: 15px;
              border-radius: 5px;
            }
            .medications { 
              margin-bottom: 25px; 
            }
            .medication { 
              border: 1px solid #ddd; 
              padding: 15px; 
              margin-bottom: 15px; 
              border-radius: 5px;
              background: #fafafa;
            }
            .medication-header {
              font-weight: bold;
              color: #333;
              margin-bottom: 10px;
            }
            .medication-details {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 10px;
              font-size: 14px;
            }
            .footer { 
              margin-top: 40px; 
              border-top: 1px solid #ddd; 
              padding-top: 20px; 
              display: grid;
              grid-template-columns: 1fr 1fr;
              gap: 20px;
            }
            .signature-section {
              text-align: center;
            }
            .signature-line {
              border-bottom: 1px solid #333;
              width: 200px;
              margin: 20px auto 10px;
            }
            @media print { 
              body { margin: 0; }
              .no-print { display: none; }
            }
          </style>
        </head>
        <body>
          <div class="clinic-info">
            <div class="clinic-details">
              <h1 style="margin: 0; color: #2563eb;">${clinicSettings.name}</h1>
              <p style="margin: 5px 0; color: #666;">${clinicSettings.description}</p>
            </div>
            <div class="clinic-contact">
              <div>📞 ${clinicSettings.whatsappNumber}</div>
              <div>✉️ ${clinicSettings.email}</div>
              <div>📍 ${clinicSettings.address}</div>
            </div>
          </div>
          
          <div class="header">
            <h2 style="margin: 0; color: #333;">MEDICAL PRESCRIPTION</h2>
            <div class="prescription-info">
              <strong>Reference No:</strong> ${prescription.id} &nbsp;&nbsp;&nbsp;
              <strong>Date:</strong> ${new Date(prescription.date).toLocaleDateString()}
            </div>
          </div>
          
          <div class="patient-doctor-grid">
            <div class="info-box">
              <h3 style="margin-top: 0; color: #2563eb;">👤 Patient Information</h3>
              <p><strong>Name:</strong> ${prescription.patientName}</p>
              <p><strong>Age:</strong> ${prescription.patientAge} years</p>
              <p><strong>Date:</strong> ${new Date(prescription.date).toLocaleDateString()}</p>
            </div>
            
            <div class="info-box">
              <h3 style="margin-top: 0; color: #2563eb;">👨‍⚕️ Doctor Information</h3>
              <p><strong>Doctor:</strong> ${prescription.doctorName}</p>
              <p><strong>Clinic:</strong> ${clinicSettings.name}</p>
              <p><strong>License:</strong> MD-${Math.random().toString().substr(2, 6)}</p>
            </div>
          </div>

          <div class="info-box" style="margin-bottom: 25px;">
            <h3 style="margin-top: 0; color: #2563eb;">🩺 Diagnosis</h3>
            <p style="font-size: 16px; margin: 0;">${prescription.diagnosis}</p>
          </div>
          
          <div class="medications">
            <h3 style="color: #2563eb; margin-bottom: 20px;">💊 Prescribed Medications</h3>
            ${prescription.medications.map((med, index) => `
              <div class="medication">
                <div class="medication-header">${index + 1}. ${med.name}</div>
                <div class="medication-details">
                  <div><strong>Dosage:</strong> ${med.dosage}</div>
                  <div><strong>Frequency:</strong> ${med.frequency}</div>
                  <div><strong>Duration:</strong> ${med.duration}</div>
                </div>
              </div>
            `).join('')}
          </div>
          
          ${prescription.notes ? `
            <div class="info-box" style="margin-bottom: 25px;">
              <h3 style="margin-top: 0; color: #2563eb;">📝 Additional Notes</h3>
              <p style="margin: 0;">${prescription.notes}</p>
            </div>
          ` : ''}
          
          <div class="footer">
            <div class="signature-section">
              <p><strong>Doctor's Signature</strong></p>
              <div class="signature-line"></div>
              <p style="margin: 0; font-size: 12px;">${prescription.doctorName}</p>
            </div>
            <div style="text-align: right;">
              <p><strong>Date:</strong> ${new Date().toLocaleDateString()}</p>
              <p style="font-size: 12px; color: #666; margin-top: 20px;">
                This prescription is generated by ${clinicSettings.name}<br>
                For any queries, contact: ${clinicSettings.whatsappNumber}
              </p>
            </div>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(printContent);
    printWindow.document.close();
    printWindow.print();
  };

  const handleUseTemplate = (templateId: string) => {
    setSelectedTemplate(templateId);
    setShowForm(true);
  };

  const handlePreviewTemplate = (template: any) => {
    setPreviewTemplate(template);
  };

  const filteredPrescriptions = prescriptions.filter(prescription =>
    (prescription.patientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (prescription.id || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
    (prescription.diagnosis || '').toLowerCase().includes(searchTerm.toLowerCase())
  );

  const allTemplates = templateService.getAllTemplates();
  const filteredTemplates = allTemplates.filter(template => {
    const styleMatch = templateStyle === 'all' || template.style === templateStyle;
    const categoryMatch = selectedCategory === 'all' || template.category === selectedCategory;
    return styleMatch && categoryMatch;
  });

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
            setSelectedTemplate('');
          }}>
            ← Back to Prescriptions
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            {editingPrescription ? 'Edit Prescription' : 'New Prescription'}
          </h1>
          {selectedTemplate && (
            <Badge variant="outline" className="ml-auto">
              Using Template: {allTemplates.find(t => t.id === selectedTemplate)?.name}
            </Badge>
          )}
        </div>
        
        <PrescriptionForm
          prescription={editingPrescription}
          selectedTemplate={selectedTemplate}
          onSave={handleSavePrescription}
          onCancel={() => {
            setShowForm(false);
            setEditingPrescription(null);
            setSelectedTemplate('');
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
          <h1 className="text-3xl font-bold text-gray-900">My Prescriptions</h1>
          <p className="text-gray-600">Manage prescriptions and medications for your patients</p>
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
            <p className="text-xs text-muted-foreground">Current month</p>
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
            <CardTitle className="text-sm font-medium">Templates Available</CardTitle>
            <Layout className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{allTemplates.length}</div>
            <p className="text-xs text-muted-foreground">Ready to use</p>
          </CardContent>
        </Card>
      </div>

      {/* Prescription Templates */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Prescription Templates</CardTitle>
              <CardDescription>Quick start with pre-configured medication templates</CardDescription>
            </div>
            <Button variant="outline" onClick={() => window.location.href = '/doctor/templates'}>
              <Layout className="mr-2 h-4 w-4" />
              Manage Templates
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {/* Template Filters */}
          <div className="flex gap-4 mb-4">
            <Select value={templateStyle} onValueChange={(value: any) => setTemplateStyle(value)}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by style" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Styles</SelectItem>
                <SelectItem value="pakistani">Pakistani Style</SelectItem>
                <SelectItem value="international">International Style</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedCategory} onValueChange={setSelectedCategory}>
              <SelectTrigger className="w-48">
                <SelectValue placeholder="Filter by category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {getCategories().map(category => (
                  <SelectItem key={category} value={category}>{category}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Templates Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredTemplates.slice(0, 6).map((template) => (
              <Card key={template.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-sm font-medium">{template.name}</CardTitle>
                    <Badge variant={template.style === 'pakistani' ? 'default' : 'secondary'}>
                      {template.style === 'pakistani' ? '🇵🇰' : '🌍'} {template.style}
                    </Badge>
                  </div>
                  <CardDescription className="text-xs">{template.description}</CardDescription>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Category:</span>
                      <Badge variant="outline" className="text-xs">{template.category}</Badge>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600">Medications:</span>
                      <span className="font-medium">{template.medications.length} items</span>
                    </div>
                    <div className="flex gap-2 mt-3">
                      <Button 
                        size="sm" 
                        variant="outline"
                        className="flex-1"
                        onClick={() => handlePreviewTemplate(template)}
                      >
                        <Eye className="mr-1 h-3 w-3" />
                        Preview
                      </Button>
                      <Button 
                        size="sm" 
                        className="flex-1"
                        onClick={() => handleUseTemplate(template.id)}
                      >
                        <Layout className="mr-1 h-3 w-3" />
                        Use
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>

          {filteredTemplates.length > 6 && (
            <div className="text-center mt-4">
              <Button variant="outline" onClick={() => window.location.href = '/doctor/templates'}>
                View All {filteredTemplates.length} Templates
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Prescriptions Table */}
      <Card>
        <CardHeader>
          <CardTitle>My Prescriptions</CardTitle>
          <CardDescription>View and manage your patient prescriptions</CardDescription>
        </CardHeader>
        <CardContent>
          {/* Search */}
          <div className="flex items-center space-x-2 mb-4">
            <Search className="h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search by patient name, reference number, or diagnosis..."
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
                  <TableHead>Date</TableHead>
                  <TableHead>Diagnosis</TableHead>
                  <TableHead>Medications</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPrescriptions.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={7} className="text-center py-8 text-gray-500">
                      {prescriptions.length === 0 ? 'No prescriptions found. Create your first prescription!' : 'No prescriptions match your search.'}
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredPrescriptions.map((prescription) => (
                    <TableRow key={prescription.id}>
                      <TableCell className="font-mono text-sm">{prescription.id}</TableCell>
                      <TableCell className="font-medium">{prescription.patientName}</TableCell>
                      <TableCell>{prescription.patientAge}</TableCell>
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

      {/* Template Preview Modal */}
      {previewTemplate && (
        <TemplatePreview
          template={previewTemplate}
          isOpen={!!previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onUseTemplate={() => {
            handleUseTemplate(previewTemplate.id);
            setPreviewTemplate(null);
          }}
        />
      )}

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
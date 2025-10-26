import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Plus, Trash2, FileText, User, Calendar, Pill, Layout, RefreshCw, Eye, Languages } from 'lucide-react';
import { clinicDataService, type Prescription } from '@/lib/clinic-data';
import { templateService, getTemplateById, getCategories } from '@/lib/prescription-templates';
import { TemplatePreview } from './TemplatePreview';
import { authService } from '@/lib/auth';

interface Medication {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
}

interface PrescriptionFormProps {
  prescription?: Prescription | null;
  selectedTemplate?: string;
  onSave: (prescription: Omit<Prescription, 'id'>) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function PrescriptionForm({ prescription, selectedTemplate, onSave, onCancel, isLoading }: PrescriptionFormProps) {
  const [formData, setFormData] = useState({
    patientName: '',
    patientAge: 0,
    doctorName: '',
    date: new Date().toISOString().split('T')[0],
    diagnosis: '',
    notes: '',
    language: 'mixed' as 'english' | 'urdu' | 'mixed'
  });

  const [medications, setMedications] = useState<Medication[]>([
    { name: '', dosage: '', frequency: '', duration: '' }
  ]);

  const [currentTemplate, setCurrentTemplate] = useState<string>(selectedTemplate || '');
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const user = authService.getCurrentUser();

  const medicalTerms = {
    english: {
      patient: 'Patient',
      age: 'Age',
      doctor: 'Doctor',
      date: 'Date',
      diagnosis: 'Diagnosis',
      medicines: 'Medicines',
      dosage: 'Dosage',
      frequency: 'Frequency',
      duration: 'Duration',
      notes: 'Additional Notes'
    },
    urdu: {
      patient: 'مریض',
      age: 'عمر',
      doctor: 'ڈاکٹر',
      date: 'تاریخ',
      diagnosis: 'تشخیص',
      medicines: 'دوائیں',
      dosage: 'خوراک',
      frequency: 'تعدد',
      duration: 'مدت',
      notes: 'اضافی ہدایات'
    },
    mixed: {
      patient: 'Patient - مریض',
      age: 'Age - عمر',
      doctor: 'Doctor - ڈاکٹر',
      date: 'Date - تاریخ',
      diagnosis: 'Diagnosis - تشخیص',
      medicines: 'Medicines - دوائیں',
      dosage: 'Dosage - خوراک',
      frequency: 'Frequency - تعدد',
      duration: 'Duration - مدت',
      notes: 'Additional Notes - اضافی ہدایات'
    }
  };

  useEffect(() => {
    if (prescription) {
      setFormData({
        patientName: prescription.patientName || '',
        patientAge: prescription.patientAge || 0,
        doctorName: prescription.doctorName || '',
        date: prescription.date || new Date().toISOString().split('T')[0],
        diagnosis: prescription.diagnosis || '',
        notes: prescription.notes || '',
        language: (prescription as any).language || 'mixed'
      });
      setMedications(prescription.medications || [{ name: '', dosage: '', frequency: '', duration: '' }]);
    } else {
      setFormData(prev => ({
        ...prev,
        doctorName: user?.name || ''
      }));
    }
  }, [prescription, user]);

  useEffect(() => {
    if (selectedTemplate) {
      setCurrentTemplate(selectedTemplate);
      applyTemplate(selectedTemplate);
    }
  }, [selectedTemplate]);

  const applyTemplate = (templateId: string) => {
    const template = getTemplateById(templateId);
    if (!template) return;

    setMedications(template.medications.map(med => ({
      name: med.name,
      dosage: med.dosage,
      frequency: med.frequency,
      duration: med.duration
    })));

    if (template.commonDiagnoses.length > 0) {
      setFormData(prev => ({
        ...prev,
        diagnosis: template.commonDiagnoses[0]
      }));
    }

    if (template.notes) {
      setFormData(prev => ({
        ...prev,
        notes: template.notes
      }));
    }

    if (template.style === 'pakistani') {
      setFormData(prev => ({
        ...prev,
        language: 'mixed'
      }));
    }
  };

  const staff = clinicDataService.getStaff().filter(s => s.role.toLowerCase().includes('doctor'));

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.patientName || !formData.patientName.trim()) {
      newErrors.patientName = 'Patient name is required';
    }

    if (!formData.patientAge || formData.patientAge <= 0) {
      newErrors.patientAge = 'Valid patient age is required';
    }

    if (!formData.doctorName || !formData.doctorName.trim()) {
      newErrors.doctorName = 'Doctor name is required';
    }

    if (!formData.diagnosis || !formData.diagnosis.trim()) {
      newErrors.diagnosis = 'Diagnosis is required';
    }

    if (!formData.date) {
      newErrors.date = 'Date is required';
    }

    const validMedications = medications.filter(med => 
      med.name && med.name.trim() && 
      med.dosage && med.dosage.trim() && 
      med.frequency && med.frequency.trim() && 
      med.duration && med.duration.trim()
    );

    if (validMedications.length === 0) {
      newErrors.medications = 'At least one complete medication is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }

    const validMedications = medications.filter(med => 
      med.name && med.name.trim() && 
      med.dosage && med.dosage.trim() && 
      med.frequency && med.frequency.trim() && 
      med.duration && med.duration.trim()
    );

    const prescriptionData = {
      patientName: formData.patientName || '',
      patientAge: formData.patientAge || 0,
      doctorName: formData.doctorName || '',
      date: formData.date || new Date().toISOString().split('T')[0],
      diagnosis: formData.diagnosis || '',
      notes: formData.notes || '',
      medications: validMedications,
      language: formData.language
    };

    onSave(prescriptionData as any);
  };

  const addMedication = () => {
    setMedications([...medications, { name: '', dosage: '', frequency: '', duration: '' }]);
  };

  const removeMedication = (index: number) => {
    if (medications.length > 1) {
      setMedications(medications.filter((_, i) => i !== index));
    }
  };

  const updateMedication = (index: number, field: keyof Medication, value: string) => {
    const updated = medications.map((med, i) => 
      i === index ? { ...med, [field]: value } : med
    );
    setMedications(updated);
  };

  const handleTemplateChange = (templateId: string) => {
    if (templateId === 'none') {
      setCurrentTemplate('');
      return;
    }
    
    setCurrentTemplate(templateId);
    applyTemplate(templateId);
  };

  const handlePreviewTemplate = () => {
    if (currentTemplate) {
      const template = getTemplateById(currentTemplate);
      if (template) {
        setPreviewTemplate(template);
      }
    }
  };

  const pakistaniMedications = [
    'Panadol (Paracetamol)',
    'Brufen (Ibuprofen)',
    'Flagyl (Metronidazole)',
    'Augmentin (Amoxicillin/Clavulanate)',
    'Nexium (Esomeprazole)',
    'Motilium (Domperidone)',
    'Ventolin (Salbutamol)',
    'Prednisolone',
    'Disprin (Aspirin)',
    'Avil (Pheniramine)',
    'Concor (Bisoprolol)',
    'Lipitor (Atorvastatin)',
    'Voltaren (Diclofenac)',
    'Tramadol',
    'Risek (Omeprazole)',
    'Calpol Syrup',
    'Brufen Syrup',
    'ORS',
    'Myoril (Thiocolchicoside)'
  ];

  const pakistaniFrequencies = [
    'صبح شام (Morning Evening)',
    'دن میں تین بار (Three times daily)',
    'کھانے کے بعد (After meals)',
    'کھانے سے پہلے (Before meals)',
    'ضرورت کے مطابق (As needed)',
    'صرف رات کو (Only at night)',
    'صبح نہار منہ (Morning empty stomach)',
    'ہر 6 گھنٹے بعد (Every 6 hours)',
    'ہر 8 گھنٹے بعد (Every 8 hours)',
    'دن میں دو بار (Twice daily)',
    'دن میں ایک بار (Once daily)'
  ];

  const pakistaniDurations = [
    '3 دن (3 days)',
    '5 دن (5 days)',
    '7 دن (7 days)',
    '10 دن (10 days)',
    '15 دن (15 days)',
    '1 مہینہ (1 month)',
    'مکمل ہونے تک (Until finished)',
    'ڈاکٹر کی ہدایت کے مطابق (As directed)',
    'مسلسل (Ongoing)'
  ];

  const internationalMedications = [
    'Acetaminophen',
    'Ibuprofen',
    'Amoxicillin',
    'Azithromycin',
    'Omeprazole',
    'Metformin',
    'Amlodipine',
    'Atorvastatin',
    'Aspirin',
    'Cetirizine',
    'Lisinopril',
    'Simvastatin',
    'Prednisone',
    'Albuterol',
    'Diphenhydramine'
  ];

  const commonFrequencies = [
    'Once daily',
    'Twice daily',
    'Three times daily',
    'Four times daily',
    'Every 6 hours',
    'Every 8 hours',
    'Every 12 hours',
    'As needed',
    'Before meals',
    'After meals',
    '1 tablet 3 times daily',
    '1 tablet 2 times daily',
    '2 tablets at bedtime'
  ];

  const commonDurations = [
    '3 days',
    '5 days',
    '7 days',
    '10 days',
    '14 days',
    '1 month',
    '2 months',
    '3 months',
    'Until finished',
    'As directed',
    'Ongoing'
  ];

  const allTemplates = templateService.getAllTemplates();
  const currentTemplateData = currentTemplate ? getTemplateById(currentTemplate) : null;
  const terms = medicalTerms[formData.language];

  const getMedicationList = () => {
    if (currentTemplateData?.style === 'pakistani' || formData.language === 'urdu' || formData.language === 'mixed') {
      return pakistaniMedications;
    }
    return internationalMedications;
  };

  const getFrequencyList = () => {
    if (formData.language === 'urdu' || formData.language === 'mixed') {
      return pakistaniFrequencies;
    }
    return commonFrequencies;
  };

  const getDurationList = () => {
    if (formData.language === 'urdu' || formData.language === 'mixed') {
      return pakistaniDurations;
    }
    return commonDurations;
  };

  return (
    <>
      <Card className="max-w-4xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            {prescription ? 'Edit Prescription - نسخہ میں تبدیلی' : 'New Prescription - نیا نسخہ'}
          </CardTitle>
          <CardDescription>
            {prescription ? 'Update prescription details - نسخے کی تفصیلات اپ ڈیٹ کریں' : 'Create a new prescription for patient - مریض کے لیے نیا نسخہ بنائیں'}
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                <Languages className="h-4 w-4" />
                Prescription Language - نسخے کی زبان
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="language">Select Language - زبان منتخب کریں</Label>
                  <Select value={formData.language} onValueChange={(value: any) => setFormData(prev => ({ ...prev, language: value }))}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="english">🇬🇧 English Only</SelectItem>
                      <SelectItem value="urdu">🇵🇰 اردو صرف</SelectItem>
                      <SelectItem value="mixed">🇵🇰🇬🇧 Mixed - ملا جلا</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </div>

            {!prescription && (
              <div className="space-y-4">
                <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <Layout className="h-4 w-4" />
                  {terms.medicines} Template - نسخے کا نمونہ
                </h3>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="template">Select Template (Optional) - نمونہ منتخب کریں</Label>
                    <Select value={currentTemplate} onValueChange={handleTemplateChange}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a template or start blank - نمونہ منتخب کریں یا خالی شروع کریں" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="none">No Template (Blank) - کوئی نمونہ نہیں</SelectItem>
                        {getCategories().map(category => (
                          <div key={category}>
                            <div className="px-2 py-1 text-sm font-medium text-gray-500 bg-gray-50">
                              {category}
                            </div>
                            {allTemplates
                              .filter(t => t.category === category)
                              .map(template => (
                                <SelectItem key={template.id} value={template.id}>
                                  <div className="flex items-center gap-2">
                                    <Badge variant={template.style === 'pakistani' ? 'default' : 'secondary'} className="text-xs">
                                      {template.style === 'pakistani' ? '🇵🇰' : '🌍'}
                                    </Badge>
                                    {template.name}
                                  </div>
                                </SelectItem>
                              ))}
                          </div>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {currentTemplateData && (
                    <div className="p-3 bg-blue-50 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h4 className="font-medium text-blue-900">{currentTemplateData.name}</h4>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={handlePreviewTemplate}
                        >
                          <Eye className="h-3 w-3 mr-1" />
                          Preview - پیش نظارہ
                        </Button>
                      </div>
                      <p className="text-sm text-blue-700 mt-1">{currentTemplateData.description}</p>
                      <div className="flex items-center gap-2 mt-2">
                        <Badge variant={currentTemplateData.style === 'pakistani' ? 'default' : 'secondary'}>
                          {currentTemplateData.style === 'pakistani' ? '🇵🇰 Pakistani' : '🌍 International'}
                        </Badge>
                        <Badge variant="outline">{currentTemplateData.medications.length} medications</Badge>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                <User className="h-4 w-4" />
                {terms.patient} & {terms.doctor} Information - مریض اور ڈاکٹر کی معلومات
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <Label htmlFor="patientName">{terms.patient} Name * - مریض کا نام</Label>
                  <Input
                    id="patientName"
                    value={formData.patientName || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, patientName: e.target.value }))}
                    placeholder="Enter patient name - مریض کا نام درج کریں"
                    className={errors.patientName ? 'border-red-500' : ''}
                  />
                  {errors.patientName && (
                    <p className="text-sm text-red-600 mt-1">{errors.patientName}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="patientAge">{terms.age} * - عمر</Label>
                  <Input
                    id="patientAge"
                    type="number"
                    value={formData.patientAge || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, patientAge: parseInt(e.target.value) || 0 }))}
                    placeholder="Enter age - عمر درج کریں"
                    min="0"
                    max="150"
                    className={errors.patientAge ? 'border-red-500' : ''}
                  />
                  {errors.patientAge && (
                    <p className="text-sm text-red-600 mt-1">{errors.patientAge}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="doctorName">{terms.doctor} * - ڈاکٹر</Label>
                  <select
                    id="doctorName"
                    value={formData.doctorName || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, doctorName: e.target.value }))}
                    className={`w-full border rounded-md px-3 py-2 ${errors.doctorName ? 'border-red-500' : 'border-gray-300'}`}
                  >
                    <option value="">Select doctor - ڈاکٹر منتخب کریں</option>
                    {staff.map((doctor) => (
                      <option key={doctor.id} value={doctor.name}>
                        Dr. {doctor.name} - ڈاکٹر {doctor.name}
                      </option>
                    ))}
                  </select>
                  {errors.doctorName && (
                    <p className="text-sm text-red-600 mt-1">{errors.doctorName}</p>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="date">{terms.date} * - تاریخ</Label>
                  <Input
                    id="date"
                    type="date"
                    value={formData.date || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, date: e.target.value }))}
                    className={errors.date ? 'border-red-500' : ''}
                  />
                  {errors.date && (
                    <p className="text-sm text-red-600 mt-1">{errors.date}</p>
                  )}
                </div>

                <div>
                  <Label htmlFor="diagnosis">{terms.diagnosis} * - تشخیص</Label>
                  <Input
                    id="diagnosis"
                    value={formData.diagnosis || ''}
                    onChange={(e) => setFormData(prev => ({ ...prev, diagnosis: e.target.value }))}
                    placeholder="Enter diagnosis - تشخیص درج کریں"
                    className={errors.diagnosis ? 'border-red-500' : ''}
                    list="common-diagnoses"
                  />
                  <datalist id="common-diagnoses">
                    {currentTemplateData?.commonDiagnoses.map(diagnosis => (
                      <option key={diagnosis} value={diagnosis} />
                    ))}
                  </datalist>
                  {errors.diagnosis && (
                    <p className="text-sm text-red-600 mt-1">{errors.diagnosis}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium text-gray-900 flex items-center gap-2">
                  <Pill className="h-4 w-4" />
                  {terms.medicines} - دوائیں
                  {currentTemplateData && (
                    <Badge variant="outline" className="ml-2">
                      {currentTemplateData.style === 'pakistani' ? '🇵🇰 Pakistani Style' : '🌍 International Style'}
                    </Badge>
                  )}
                </h3>
                <Button type="button" onClick={addMedication} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Medicine - دوا شامل کریں
                </Button>
              </div>

              {errors.medications && (
                <p className="text-sm text-red-600">{errors.medications}</p>
              )}

              <div className="space-y-4">
                {medications.map((medication, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">Medicine {index + 1} - دوا {index + 1}</h4>
                      {medications.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => removeMedication(index)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
                      <div>
                        <Label>Medicine Name - دوا کا نام</Label>
                        <Input
                          value={medication.name || ''}
                          onChange={(e) => updateMedication(index, 'name', e.target.value)}
                          placeholder="Enter medicine name - دوا کا نام"
                          list={`medications-${index}`}
                        />
                        <datalist id={`medications-${index}`}>
                          {getMedicationList().map(med => (
                            <option key={med} value={med} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <Label>{terms.dosage} - خوراک</Label>
                        <Input
                          value={medication.dosage || ''}
                          onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                          placeholder="e.g., 500mg, 1 tablet - مثال: 500mg، 1 گولی"
                        />
                      </div>

                      <div>
                        <Label>{terms.frequency} - تعدد</Label>
                        <Input
                          value={medication.frequency || ''}
                          onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                          placeholder="e.g., Twice daily - مثال: دن میں دو بار"
                          list={`frequencies-${index}`}
                        />
                        <datalist id={`frequencies-${index}`}>
                          {getFrequencyList().map(freq => (
                            <option key={freq} value={freq} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <Label>{terms.duration} - مدت</Label>
                        <Input
                          value={medication.duration || ''}
                          onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                          placeholder="e.g., 7 days - مثال: 7 دن"
                          list={`durations-${index}`}
                        />
                        <datalist id={`durations-${index}`}>
                          {getDurationList().map(dur => (
                            <option key={dur} value={dur} />
                          ))}
                        </datalist>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </div>

            <div>
              <Label htmlFor="notes">{terms.notes} - اضافی ہدایات</Label>
              <Textarea
                id="notes"
                value={formData.notes || ''}
                onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                placeholder="Any additional instructions, warnings, or notes - کوئی اضافی ہدایات، انتباہات، یا نوٹس"
                rows={3}
              />
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t">
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel - منسوخ
              </Button>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving... محفوظ کر رہے ہیں' : prescription ? 'Update Prescription - نسخہ اپ ڈیٹ کریں' : 'Create Prescription - نسخہ بنائیں'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>

      {previewTemplate && (
        <TemplatePreview
          template={previewTemplate}
          isOpen={!!previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          sampleData={{
            patientName: formData.patientName || 'احمد علی',
            patientAge: formData.patientAge || 35,
            doctorName: formData.doctorName || 'Dr. Sarah Ahmed',
            diagnosis: formData.diagnosis || previewTemplate.commonDiagnoses[0] || 'General consultation'
          }}
        />
      )}
    </>
  );
}
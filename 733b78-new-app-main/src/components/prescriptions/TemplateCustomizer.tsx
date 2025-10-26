import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Plus, 
  Trash2, 
  Edit3, 
  Save, 
  Eye, 
  Copy, 
  Palette, 
  Type, 
  Layout, 
  Image as ImageIcon,
  Settings,
  FileText,
  Pill,
  User,
  Calendar
} from 'lucide-react';
import { PrescriptionTemplate, templateService } from '@/lib/prescription-templates';
import { TemplatePreview } from './TemplatePreview';

interface TemplateCustomizerProps {
  template?: PrescriptionTemplate | null;
  onSave: (template: PrescriptionTemplate) => void;
  onCancel: () => void;
  userRole: 'admin' | 'doctor';
}

interface CustomField {
  id: string;
  name: string;
  type: 'text' | 'textarea' | 'select' | 'number' | 'date';
  label: string;
  placeholder?: string;
  required: boolean;
  options?: string[];
  position: 'header' | 'patient' | 'doctor' | 'diagnosis' | 'medications' | 'footer';
}

interface DesignSettings {
  layout: 'traditional' | 'modern' | 'pakistani' | 'minimal';
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    text: string;
    background: string;
  };
  typography: {
    headerFont: string;
    bodyFont: string;
    fontSize: 'small' | 'medium' | 'large';
  };
  spacing: 'compact' | 'normal' | 'spacious';
  borders: boolean;
  shadows: boolean;
  logo: {
    show: boolean;
    position: 'left' | 'center' | 'right';
    size: 'small' | 'medium' | 'large';
  };
}

// Enhanced Pakistani medical terminology
const pakistaniMedicalTerms = {
  urdu: {
    // Basic terms
    patient: 'مریض',
    doctor: 'ڈاکٹر',
    prescription: 'نسخہ',
    medicine: 'دوا',
    diagnosis: 'تشخیص',
    
    // Patient details
    patientDetails: 'مریض کی تفصیلات',
    patientName: 'مریض کا نام',
    patientAge: 'مریض کی عمر',
    patientGender: 'مریض کی جنس',
    patientAddress: 'مریض کا پتہ',
    
    // Doctor details
    doctorDetails: 'ڈاکٹر کی تفصیلات',
    doctorName: 'ڈاکٹر کا نام',
    doctorSpecialty: 'ڈاکٹر کی خصوصیت',
    doctorLicense: 'ڈاکٹر کا لائسنس',
    
    // Prescription details
    prescriptionDate: 'نسخے کی تاریخ',
    referenceNumber: 'حوالہ نمبر',
    
    // Medicine details
    medicineName: 'دوا کا نام',
    medicineQuantity: 'دوا کی مقدار',
    dosage: 'خوراک',
    frequency: 'تعدد',
    duration: 'مدت',
    instructions: 'ہدایات',
    
    // Instructions
    doctorInstructions: 'ڈاکٹر کی ہدایات',
    usageMethod: 'استعمال کا طریقہ',
    withFood: 'کھانے کے ساتھ',
    beforeMeals: 'کھانے سے پہلے',
    afterMeals: 'کھانے کے بعد',
    emptyStomach: 'خالی پیٹ',
    withWater: 'پانی کے ساتھ',
    whenNeeded: 'ضرورت کے وقت',
    continuousUse: 'مسلسل استعمال',
    
    // Time periods
    morning: 'صبح',
    afternoon: 'دوپہر',
    evening: 'شام',
    night: 'رات',
    beforeSleep: 'سونے سے پہلے',
    
    // Frequencies
    onceDaily: 'دن میں ایک بار',
    twiceDaily: 'دن میں دو بار',
    thriceDaily: 'دن میں تین بار',
    fourTimesDaily: 'دن میں چار بار',
    asNeeded: 'ضرورت کے مطابق',
    
    // Durations
    days: 'دن',
    weeks: 'ہفتے',
    months: 'مہینے',
    perWeek: 'ہفتے میں',
    perMonth: 'مہینے میں',
    untilFinished: 'ختم ہونے تک',
    asDirected: 'ڈاکٹر کی ہدایت کے مطابق',
    
    // Common phrases
    takeWithCare: 'احتیاط سے لیں',
    doNotExceed: 'زیادہ نہ لیں',
    completeTheCourse: 'مکمل کورس لیں',
    returnIfNoImprovement: 'بہتری نہ ہو تو واپس آئیں',
    avoidAlcohol: 'شراب سے بچیں',
    drinkPlentyOfWater: 'زیادہ پانی پیئیں',
    
    // Warnings
    sideEffects: 'ضمنی اثرات',
    allergicReaction: 'الرجک ری ایکشن',
    drowsiness: 'نیند آنا',
    dizziness: 'چکر آنا',
    nausea: 'متلی',
    
    // Footer
    doctorSignature: 'ڈاکٹر کا دستخط',
    clinicStamp: 'کلینک کی مہر',
    emergencyContact: 'ایمرجنسی رابطہ',
    followUpDate: 'اگلی ملاقات کی تاریخ'
  },
  
  mixed: {
    // Basic terms with English-Urdu mix
    patient: 'Patient - مریض',
    doctor: 'Doctor - ڈاکٹر',
    prescription: 'Prescription - نسخہ',
    medicine: 'Medicine - دوا',
    diagnosis: 'Diagnosis - تشخیص',
    
    // Patient details
    patientDetails: 'Patient Details - مریض کی تفصیلات',
    patientName: 'Patient Name - مریض کا نام',
    patientAge: 'Age - عمر',
    patientGender: 'Gender - جنس',
    
    // Medicine instructions
    dosage: 'Dosage - خوراک',
    frequency: 'Frequency - تعدد',
    duration: 'Duration - مدت',
    instructions: 'Instructions - ہدایات',
    
    // Common instructions
    withFood: 'With food - کھانے کے ساتھ',
    beforeMeals: 'Before meals - کھانے سے پہلے',
    afterMeals: 'After meals - کھانے کے بعد',
    emptyStomach: 'Empty stomach - خالی پیٹ',
    asNeeded: 'As needed - ضرورت کے مطابق',
    
    // Time periods
    morning: 'Morning - صبح',
    evening: 'Evening - شام',
    night: 'Night - رات',
    
    // Frequencies
    onceDaily: 'Once daily - دن میں ایک بار',
    twiceDaily: 'Twice daily - دن میں دو بار',
    thriceDaily: 'Three times daily - دن میں تین بار'
  }
};

const defaultDesignSettings: DesignSettings = {
  layout: 'pakistani',
  colorScheme: {
    primary: '#16a34a',
    secondary: '#059669',
    accent: '#10b981',
    text: '#1f2937',
    background: '#ffffff'
  },
  typography: {
    headerFont: 'Arial',
    bodyFont: 'Arial',
    fontSize: 'medium'
  },
  spacing: 'normal',
  borders: true,
  shadows: false,
  logo: {
    show: true,
    position: 'left',
    size: 'medium'
  }
};

export function TemplateCustomizer({ template, onSave, onCancel, userRole }: TemplateCustomizerProps) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    style: 'pakistani' as 'pakistani' | 'international',
    description: '',
    language: 'mixed' as 'english' | 'urdu' | 'mixed',
    notes: ''
  });

  const [medications, setMedications] = useState([
    { name: '', genericName: '', dosage: '', frequency: '', duration: '', instructions: '' }
  ]);

  const [commonDiagnoses, setCommonDiagnoses] = useState(['']);
  const [customFields, setCustomFields] = useState<CustomField[]>([]);
  const [designSettings, setDesignSettings] = useState<DesignSettings>(defaultDesignSettings);
  const [previewTemplate, setPreviewTemplate] = useState<any>(null);
  const [activeTab, setActiveTab] = useState('basic');

  useEffect(() => {
    if (template) {
      setFormData({
        name: template.name,
        category: template.category,
        style: template.style,
        description: template.description,
        language: template.language || 'mixed',
        notes: template.notes || ''
      });
      setMedications(template.medications.map(med => ({
        ...med,
        genericName: med.genericName || '',
        instructions: med.instructions || ''
      })));
      setCommonDiagnoses(template.commonDiagnoses.length > 0 ? template.commonDiagnoses : ['']);
    }
  }, [template]);

  const handleSave = () => {
    const validMedications = medications.filter(med => med.name.trim());
    const validDiagnoses = commonDiagnoses.filter(diag => diag.trim());

    if (!formData.name.trim() || !formData.category.trim() || validMedications.length === 0) {
      alert('Please fill in all required fields and add at least one medication.');
      return;
    }

    const savedTemplate: PrescriptionTemplate = {
      id: template?.id || `custom_${Date.now()}`,
      ...formData,
      medications: validMedications,
      commonDiagnoses: validDiagnoses,
      isCustom: true,
      customFields,
      designSettings,
      createdAt: template?.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      usageCount: template?.usageCount || 0
    } as any;

    onSave(savedTemplate);
  };

  const addMedication = () => {
    setMedications([...medications, { 
      name: '', genericName: '', dosage: '', frequency: '', duration: '', instructions: '' 
    }]);
  };

  const removeMedication = (index: number) => {
    if (medications.length > 1) {
      setMedications(medications.filter((_, i) => i !== index));
    }
  };

  const updateMedication = (index: number, field: string, value: string) => {
    const updated = medications.map((med, i) => 
      i === index ? { ...med, [field]: value } : med
    );
    setMedications(updated);
  };

  const addCustomField = () => {
    const newField: CustomField = {
      id: `field_${Date.now()}`,
      name: `customField${customFields.length + 1}`,
      type: 'text',
      label: 'Custom Field',
      placeholder: '',
      required: false,
      position: 'patient'
    };
    setCustomFields([...customFields, newField]);
  };

  const removeCustomField = (index: number) => {
    setCustomFields(customFields.filter((_, i) => i !== index));
  };

  const updateCustomField = (index: number, field: keyof CustomField, value: any) => {
    const updated = customFields.map((f, i) => 
      i === index ? { ...f, [field]: value } : f
    );
    setCustomFields(updated);
  };

  const handlePreview = () => {
    const previewData = {
      ...formData,
      id: 'preview',
      medications: medications.filter(med => med.name.trim()),
      commonDiagnoses: commonDiagnoses.filter(diag => diag.trim()),
      customFields,
      designSettings
    };
    setPreviewTemplate(previewData);
  };

  const getTerminology = () => {
    return pakistaniMedicalTerms[formData.language] || pakistaniMedicalTerms.mixed;
  };

  const terms = getTerminology();

  return (
    <>
      <Card className="max-w-6xl mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layout className="h-5 w-5" />
            {template ? 'Customize Template' : 'Create Custom Template'}
          </CardTitle>
          <CardDescription>
            Create and customize prescription templates with advanced design options
          </CardDescription>
        </CardHeader>
        
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="basic">Basic Info</TabsTrigger>
              <TabsTrigger value="medications">Medications</TabsTrigger>
              <TabsTrigger value="fields">Custom Fields</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>

            {/* Basic Information Tab */}
            <TabsContent value="basic" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Template Name *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Enter template name"
                  />
                </div>

                <div>
                  <Label htmlFor="category">Category *</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select category" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="General Medicine">General Medicine</SelectItem>
                      <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                      <SelectItem value="Cardiology">Cardiology</SelectItem>
                      <SelectItem value="Respiratory">Respiratory</SelectItem>
                      <SelectItem value="Gastroenterology">Gastroenterology</SelectItem>
                      <SelectItem value="Pain Management">Pain Management</SelectItem>
                      <SelectItem value="Emergency Medicine">Emergency Medicine</SelectItem>
                      <SelectItem value="Other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="style">Style *</Label>
                  <Select 
                    value={formData.style} 
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, style: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pakistani">🇵🇰 Pakistani Style</SelectItem>
                      <SelectItem value="international">🌍 International Style</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <Label htmlFor="language">Language</Label>
                  <Select 
                    value={formData.language} 
                    onValueChange={(value: any) => setFormData(prev => ({ ...prev, language: value }))}
                  >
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

              <div>
                <Label htmlFor="description">Description *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Describe when to use this template"
                />
              </div>

              {/* Common Diagnoses */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <Label>Common Diagnoses</Label>
                  <Button 
                    type="button" 
                    onClick={() => setCommonDiagnoses([...commonDiagnoses, ''])} 
                    size="sm"
                  >
                    <Plus className="h-4 w-4 mr-1" />
                    Add Diagnosis
                  </Button>
                </div>
                
                <div className="space-y-2">
                  {commonDiagnoses.map((diagnosis, index) => (
                    <div key={index} className="flex items-center gap-2">
                      <Input
                        value={diagnosis}
                        onChange={(e) => {
                          const updated = commonDiagnoses.map((d, i) => 
                            i === index ? e.target.value : d
                          );
                          setCommonDiagnoses(updated);
                        }}
                        placeholder="Enter common diagnosis"
                        className="flex-1"
                      />
                      {commonDiagnoses.length > 1 && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => setCommonDiagnoses(commonDiagnoses.filter((_, i) => i !== index))}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <Label htmlFor="notes">Additional Notes</Label>
                <Textarea
                  id="notes"
                  value={formData.notes}
                  onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any additional instructions or warnings"
                  rows={3}
                />
              </div>
            </TabsContent>

            {/* Medications Tab */}
            <TabsContent value="medications" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Medications</h3>
                <Button type="button" onClick={addMedication} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Medication
                </Button>
              </div>
              
              <div className="space-y-4">
                {medications.map((medication, index) => (
                  <Card key={index} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">Medication {index + 1}</h4>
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

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div>
                        <Label>Medicine Name *</Label>
                        <Input
                          value={medication.name}
                          onChange={(e) => updateMedication(index, 'name', e.target.value)}
                          placeholder="e.g., Panadol"
                        />
                      </div>

                      <div>
                        <Label>Generic Name</Label>
                        <Input
                          value={medication.genericName}
                          onChange={(e) => updateMedication(index, 'genericName', e.target.value)}
                          placeholder="e.g., Paracetamol"
                        />
                      </div>

                      <div>
                        <Label>Dosage *</Label>
                        <Input
                          value={medication.dosage}
                          onChange={(e) => updateMedication(index, 'dosage', e.target.value)}
                          placeholder="e.g., 500mg"
                        />
                      </div>

                      <div>
                        <Label>Frequency *</Label>
                        <Input
                          value={medication.frequency}
                          onChange={(e) => updateMedication(index, 'frequency', e.target.value)}
                          placeholder="e.g., Three times daily"
                        />
                      </div>

                      <div>
                        <Label>Duration *</Label>
                        <Input
                          value={medication.duration}
                          onChange={(e) => updateMedication(index, 'duration', e.target.value)}
                          placeholder="e.g., 5 days"
                        />
                      </div>

                      <div>
                        <Label>Instructions</Label>
                        <Input
                          value={medication.instructions}
                          onChange={(e) => updateMedication(index, 'instructions', e.target.value)}
                          placeholder="e.g., After meals"
                        />
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* Custom Fields Tab */}
            <TabsContent value="fields" className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-medium">Custom Fields</h3>
                <Button type="button" onClick={addCustomField} size="sm">
                  <Plus className="h-4 w-4 mr-1" />
                  Add Custom Field
                </Button>
              </div>
              
              <div className="space-y-4">
                {customFields.map((field, index) => (
                  <Card key={field.id} className="p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-medium">Custom Field {index + 1}</h4>
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => removeCustomField(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      <div>
                        <Label>Field Name</Label>
                        <Input
                          value={field.name}
                          onChange={(e) => updateCustomField(index, 'name', e.target.value)}
                          placeholder="fieldName"
                        />
                      </div>

                      <div>
                        <Label>Label</Label>
                        <Input
                          value={field.label}
                          onChange={(e) => updateCustomField(index, 'label', e.target.value)}
                          placeholder="Field Label"
                        />
                      </div>

                      <div>
                        <Label>Type</Label>
                        <Select 
                          value={field.type} 
                          onValueChange={(value: any) => updateCustomField(index, 'type', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="text">Text</SelectItem>
                            <SelectItem value="textarea">Textarea</SelectItem>
                            <SelectItem value="select">Select</SelectItem>
                            <SelectItem value="number">Number</SelectItem>
                            <SelectItem value="date">Date</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Position</Label>
                        <Select 
                          value={field.position} 
                          onValueChange={(value: any) => updateCustomField(index, 'position', value)}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="header">Header</SelectItem>
                            <SelectItem value="patient">Patient Section</SelectItem>
                            <SelectItem value="doctor">Doctor Section</SelectItem>
                            <SelectItem value="diagnosis">Diagnosis Section</SelectItem>
                            <SelectItem value="medications">Medications Section</SelectItem>
                            <SelectItem value="footer">Footer</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label>Placeholder</Label>
                        <Input
                          value={field.placeholder || ''}
                          onChange={(e) => updateCustomField(index, 'placeholder', e.target.value)}
                          placeholder="Placeholder text"
                        />
                      </div>

                      <div className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={`required-${index}`}
                          checked={field.required}
                          onChange={(e) => updateCustomField(index, 'required', e.target.checked)}
                        />
                        <Label htmlFor={`required-${index}`}>Required</Label>
                      </div>
                    </div>

                    {field.type === 'select' && (
                      <div className="mt-3">
                        <Label>Options (comma separated)</Label>
                        <Input
                          value={field.options?.join(', ') || ''}
                          onChange={(e) => updateCustomField(index, 'options', e.target.value.split(', ').filter(o => o.trim()))}
                          placeholder="Option 1, Option 2, Option 3"
                        />
                      </div>
                    )}
                  </Card>
                ))}
              </div>

              {customFields.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  No custom fields added. Click "Add Custom Field" to create one.
                </div>
              )}
            </TabsContent>

            {/* Design Tab */}
            <TabsContent value="design" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Layout Settings */}
                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center">
                    <Layout className="h-4 w-4 mr-2" />
                    Layout
                  </h4>
                  <Select 
                    value={designSettings.layout} 
                    onValueChange={(value: any) => setDesignSettings(prev => ({ ...prev, layout: value }))}
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="traditional">Traditional</SelectItem>
                      <SelectItem value="modern">Modern</SelectItem>
                      <SelectItem value="pakistani">Pakistani Style</SelectItem>
                      <SelectItem value="minimal">Minimal</SelectItem>
                    </SelectContent>
                  </Select>
                </Card>

                {/* Color Scheme */}
                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center">
                    <Palette className="h-4 w-4 mr-2" />
                    Color Scheme
                  </h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <Label className="w-20">Primary:</Label>
                      <input
                        type="color"
                        value={designSettings.colorScheme.primary}
                        onChange={(e) => setDesignSettings(prev => ({
                          ...prev,
                          colorScheme: { ...prev.colorScheme, primary: e.target.value }
                        }))}
                        className="w-12 h-8 rounded border"
                      />
                    </div>
                    <div className="flex items-center gap-2">
                      <Label className="w-20">Secondary:</Label>
                      <input
                        type="color"
                        value={designSettings.colorScheme.secondary}
                        onChange={(e) => setDesignSettings(prev => ({
                          ...prev,
                          colorScheme: { ...prev.colorScheme, secondary: e.target.value }
                        }))}
                        className="w-12 h-8 rounded border"
                      />
                    </div>
                  </div>
                </Card>

                {/* Typography */}
                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center">
                    <Type className="h-4 w-4 mr-2" />
                    Typography
                  </h4>
                  <div className="space-y-3">
                    <div>
                      <Label>Header Font</Label>
                      <Select 
                        value={designSettings.typography.headerFont} 
                        onValueChange={(value) => setDesignSettings(prev => ({
                          ...prev,
                          typography: { ...prev.typography, headerFont: value }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Arial">Arial</SelectItem>
                          <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                          <SelectItem value="Helvetica">Helvetica</SelectItem>
                          <SelectItem value="Georgia">Georgia</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>Font Size</Label>
                      <Select 
                        value={designSettings.typography.fontSize} 
                        onValueChange={(value: any) => setDesignSettings(prev => ({
                          ...prev,
                          typography: { ...prev.typography, fontSize: value }
                        }))}
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="small">Small</SelectItem>
                          <SelectItem value="medium">Medium</SelectItem>
                          <SelectItem value="large">Large</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </Card>

                {/* Logo Settings */}
                <Card className="p-4">
                  <h4 className="font-medium mb-3 flex items-center">
                    <ImageIcon className="h-4 w-4 mr-2" />
                    Logo Settings
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="showLogo"
                        checked={designSettings.logo.show}
                        onChange={(e) => setDesignSettings(prev => ({
                          ...prev,
                          logo: { ...prev.logo, show: e.target.checked }
                        }))}
                      />
                      <Label htmlFor="showLogo">Show Logo</Label>
                    </div>
                    {designSettings.logo.show && (
                      <>
                        <div>
                          <Label>Position</Label>
                          <Select 
                            value={designSettings.logo.position} 
                            onValueChange={(value: any) => setDesignSettings(prev => ({
                              ...prev,
                              logo: { ...prev.logo, position: value }
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="left">Left</SelectItem>
                              <SelectItem value="center">Center</SelectItem>
                              <SelectItem value="right">Right</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div>
                          <Label>Size</Label>
                          <Select 
                            value={designSettings.logo.size} 
                            onValueChange={(value: any) => setDesignSettings(prev => ({
                              ...prev,
                              logo: { ...prev.logo, size: value }
                            }))}
                          >
                            <SelectTrigger>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="small">Small</SelectItem>
                              <SelectItem value="medium">Medium</SelectItem>
                              <SelectItem value="large">Large</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                      </>
                    )}
                  </div>
                </Card>
              </div>

              {/* Additional Design Options */}
              <Card className="p-4">
                <h4 className="font-medium mb-3 flex items-center">
                  <Settings className="h-4 w-4 mr-2" />
                  Additional Options
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <Label>Spacing</Label>
                    <Select 
                      value={designSettings.spacing} 
                      onValueChange={(value: any) => setDesignSettings(prev => ({ ...prev, spacing: value }))}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="compact">Compact</SelectItem>
                        <SelectItem value="normal">Normal</SelectItem>
                        <SelectItem value="spacious">Spacious</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="borders"
                      checked={designSettings.borders}
                      onChange={(e) => setDesignSettings(prev => ({ ...prev, borders: e.target.checked }))}
                    />
                    <Label htmlFor="borders">Show Borders</Label>
                  </div>
                  <div className="flex items-center space-x-2">
                    <input
                      type="checkbox"
                      id="shadows"
                      checked={designSettings.shadows}
                      onChange={(e) => setDesignSettings(prev => ({ ...prev, shadows: e.target.checked }))}
                    />
                    <Label htmlFor="shadows">Add Shadows</Label>
                  </div>
                </div>
              </Card>
            </TabsContent>

            {/* Preview Tab */}
            <TabsContent value="preview" className="space-y-6">
              <div className="text-center">
                <Button onClick={handlePreview} size="lg">
                  <Eye className="h-4 w-4 mr-2" />
                  Generate Preview
                </Button>
              </div>
              
              {previewTemplate && (
                <div className="border rounded-lg p-4 bg-gray-50">
                  <p className="text-center text-gray-600 mb-4">
                    Preview will open in a modal window
                  </p>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Form Actions */}
          <div className="flex justify-end gap-3 pt-6 border-t">
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
            <Button type="button" variant="outline" onClick={handlePreview}>
              <Eye className="h-4 w-4 mr-2" />
              Preview
            </Button>
            <Button onClick={handleSave}>
              <Save className="h-4 w-4 mr-2" />
              {template ? 'Update Template' : 'Create Template'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Template Preview Modal */}
      {previewTemplate && (
        <TemplatePreview
          template={previewTemplate}
          isOpen={!!previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          sampleData={{
            patientName: 'احمد علی',
            patientAge: 35,
            doctorName: 'Dr. Sarah Ahmed',
            diagnosis: previewTemplate.commonDiagnoses[0] || 'General consultation',
            language: formData.language
          }}
        />
      )}
    </>
  );
}
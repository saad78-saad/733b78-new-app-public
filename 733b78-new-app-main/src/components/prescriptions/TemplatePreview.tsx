import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, Printer, Eye, FileText, User, Calendar, Pill, Building2, Phone, Mail, MapPin } from 'lucide-react';
import { PrescriptionTemplate } from '@/lib/prescription-templates';
import { clinicDataService } from '@/lib/clinic-data';

interface TemplatePreviewProps {
  template: PrescriptionTemplate;
  isOpen: boolean;
  onClose: () => void;
  onUseTemplate?: () => void;
  sampleData?: {
    patientName?: string;
    patientAge?: number;
    doctorName?: string;
    diagnosis?: string;
    language?: 'english' | 'urdu' | 'mixed';
  };
}

export function TemplatePreview({ 
  template, 
  isOpen, 
  onClose, 
  onUseTemplate,
  sampleData = {
    patientName: 'احمد علی',
    patientAge: 35,
    doctorName: 'Dr. Sarah Ahmed',
    diagnosis: template.commonDiagnoses[0] || 'General consultation',
    language: 'mixed'
  }
}: TemplatePreviewProps) {
  const [showPrintView, setShowPrintView] = useState(false);
  const clinicSettings = clinicDataService.getClinicSettings();
  const language = sampleData.language || 'mixed';

  const medicalTerms = {
    english: {
      prescription: 'MEDICAL PRESCRIPTION',
      patient: 'Patient Information',
      doctor: 'Doctor Information',
      diagnosis: 'Diagnosis',
      medicines: 'Prescribed Medications',
      notes: 'Additional Notes',
      signature: "Doctor's Signature",
      date: 'Date',
      name: 'Name',
      age: 'Age',
      clinic: 'Clinic',
      license: 'License No',
      dosage: 'Dosage',
      frequency: 'Frequency',
      duration: 'Duration'
    },
    urdu: {
      prescription: 'طبی نسخہ',
      patient: 'مریض کی معلومات',
      doctor: 'ڈاکٹر کی معلومات',
      diagnosis: 'تشخیص',
      medicines: 'تجویز کردہ دوائیں',
      notes: 'اضافی ہدایات',
      signature: 'ڈاکٹر کا دستخط',
      date: 'تاریخ',
      name: 'نام',
      age: 'عمر',
      clinic: 'کلینک',
      license: 'لائسنس نمبر',
      dosage: 'خوراک',
      frequency: 'تعدد',
      duration: 'مدت'
    },
    mixed: {
      prescription: 'MEDICAL PRESCRIPTION - طبی نسخہ',
      patient: 'Patient Information - مریض کی معلومات',
      doctor: 'Doctor Information - ڈاکٹر کی معلومات',
      diagnosis: 'Diagnosis - تشخیص',
      medicines: 'Prescribed Medications - تجویز کردہ دوائیں',
      notes: 'Additional Notes - اضافی ہدایات',
      signature: "Doctor's Signature - ڈاکٹر کا دستخط",
      date: 'Date - تاریخ',
      name: 'Name - نام',
      age: 'Age - عمر',
      clinic: 'Clinic - کلینک',
      license: 'License No - لائسنس نمبر',
      dosage: 'Dosage - خوراک',
      frequency: 'Frequency - تعدد',
      duration: 'Duration - مدت'
    }
  };

  const terms = medicalTerms[language];

  if (!isOpen) return null;

  const handlePrint = () => {
    setShowPrintView(true);
    setTimeout(() => {
      window.print();
      setShowPrintView(false);
    }, 100);
  };

  const prescriptionContent = (
    <div className={`bg-white ${showPrintView ? 'print:block' : ''}`} style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="border-b-3 border-green-600 pb-4 mb-6" style={{ borderBottomWidth: '3px', borderBottomColor: '#16a34a' }}>
        <div className="text-center mb-4">
          <div className="flex items-center justify-center gap-4 mb-2">
            {clinicSettings.logo && (
              <img 
                src={clinicSettings.logo} 
                alt={clinicSettings.name}
                className="w-12 h-12 object-contain"
              />
            )}
            <div>
              <h1 className="text-2xl font-bold text-green-700" style={{ color: '#15803d' }}>
                {clinicSettings.name}
              </h1>
              <p className="text-sm text-gray-600" style={{ direction: language === 'urdu' ? 'rtl' : 'ltr' }}>
                {language === 'urdu' ? 'طبی مرکز' : language === 'mixed' ? 'Medical Center - طبی مرکز' : 'Medical Center'}
              </p>
            </div>
            <div className="text-green-600 text-2xl">🇵🇰</div>
          </div>
          
          <div className="grid grid-cols-3 gap-4 text-xs text-gray-600 border-t pt-2">
            <div className="flex items-center justify-center gap-1">
              <Phone className="w-3 h-3" />
              <span>{clinicSettings.whatsappNumber}</span>
            </div>
            <div className="flex items-center justify-center gap-1">
              <Mail className="w-3 h-3" />
              <span>{clinicSettings.email}</span>
            </div>
            <div className="flex items-center justify-center gap-1">
              <MapPin className="w-3 h-3" />
              <span className="truncate">{clinicSettings.address}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="text-center mb-6 bg-green-50 p-4 rounded-lg">
        <h2 className="text-xl font-bold text-green-800 mb-2">{terms.prescription}</h2>
        <div className="flex justify-between items-center text-sm">
          <span><strong>Ref No:</strong> TEMPLATE-{template.id.toUpperCase()}</span>
          <span><strong>{terms.date}:</strong> {new Date().toLocaleDateString()}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-6 mb-6">
        <div className="border-2 border-blue-200 p-4 rounded-lg bg-blue-50">
          <h3 className="font-bold text-blue-800 mb-3 flex items-center border-b border-blue-300 pb-2">
            <User className="w-4 h-4 mr-2" />
            {terms.patient}
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">{terms.name}:</span>
              <span className="font-bold">{sampleData.patientName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">{terms.age}:</span>
              <span>{sampleData.patientAge} {language === 'urdu' ? 'سال' : language === 'mixed' ? 'years - سال' : 'years'}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">{terms.date}:</span>
              <span>{new Date().toLocaleDateString()}</span>
            </div>
          </div>
        </div>

        <div className="border-2 border-green-200 p-4 rounded-lg bg-green-50">
          <h3 className="font-bold text-green-800 mb-3 flex items-center border-b border-green-300 pb-2">
            <FileText className="w-4 h-4 mr-2" />
            {terms.doctor}
          </h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="font-medium">{terms.name}:</span>
              <span className="font-bold">{sampleData.doctorName}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Specialty:</span>
              <span>{template.category}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">{terms.license}:</span>
              <span>MD-{Math.random().toString().substr(2, 6)}</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-yellow-50 border-2 border-yellow-200 p-4 rounded-lg mb-6">
        <h3 className="font-bold text-yellow-800 mb-2 flex items-center">
          <Building2 className="w-4 h-4 mr-2" />
          Template Information - نمونہ کی معلومات
        </h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p><strong>Template:</strong> {template.name}</p>
            <p><strong>Category:</strong> {template.category}</p>
          </div>
          <div>
            <p><strong>Style:</strong> 
              <Badge variant={template.style === 'pakistani' ? 'default' : 'secondary'} className="ml-2">
                {template.style === 'pakistani' ? '🇵🇰 Pakistani' : '🌍 International'}
              </Badge>
            </p>
            <p><strong>Language:</strong> {language === 'mixed' ? '🇵🇰🇬🇧 Mixed' : language === 'urdu' ? '🇵🇰 Urdu' : '🇬🇧 English'}</p>
          </div>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-bold text-gray-800 mb-3 flex items-center bg-gray-100 p-2 rounded">
          <FileText className="w-4 h-4 mr-2" />
          {terms.diagnosis}
        </h3>
        <div className="bg-gray-50 p-3 rounded-lg border-l-4 border-gray-400">
          <p className="text-gray-700 font-medium">{sampleData.diagnosis}</p>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="font-bold text-gray-800 mb-4 flex items-center bg-red-100 p-3 rounded border-l-4 border-red-500">
          <Pill className="w-4 h-4 mr-2" />
          {terms.medicines}
        </h3>
        <div className="space-y-3">
          {template.medications.map((medication, index) => (
            <div key={index} className="border-2 border-red-200 p-4 rounded-lg bg-red-50">
              <div className="flex items-center justify-between mb-3">
                <h4 className="font-bold text-red-800 text-lg">
                  {index + 1}. {medication.name}
                  {medication.genericName && (
                    <span className="text-sm text-gray-600 ml-2 font-normal">({medication.genericName})</span>
                  )}
                </h4>
                <Badge variant="outline" className="bg-white">
                  {template.style === 'pakistani' ? '🇵🇰' : '🌍'}
                </Badge>
              </div>
              
              <div className="grid grid-cols-3 gap-4 text-sm">
                <div className="bg-white p-2 rounded border">
                  <strong className="text-red-700">{terms.dosage}:</strong>
                  <p className="font-medium">{medication.dosage}</p>
                </div>
                <div className="bg-white p-2 rounded border">
                  <strong className="text-red-700">{terms.frequency}:</strong>
                  <p className="font-medium">{medication.frequency}</p>
                </div>
                <div className="bg-white p-2 rounded border">
                  <strong className="text-red-700">{terms.duration}:</strong>
                  <p className="font-medium">{medication.duration}</p>
                </div>
              </div>
              
              {medication.instructions && (
                <div className="mt-3 bg-blue-100 p-2 rounded border-l-4 border-blue-500">
                  <strong className="text-blue-700">Instructions - ہدایات:</strong>
                  <p className="text-blue-800 font-medium">{medication.instructions}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {template.notes && (
        <div className="mb-6">
          <h3 className="font-bold text-gray-800 mb-3 bg-blue-100 p-2 rounded">{terms.notes}</h3>
          <div className="bg-blue-50 p-4 rounded-lg border-l-4 border-blue-500">
            <p className="text-blue-800 font-medium">{template.notes}</p>
          </div>
        </div>
      )}

      <div className="mb-6">
        <h3 className="font-bold text-gray-800 mb-3">
          {language === 'urdu' ? 'عام تشخیص' : language === 'mixed' ? 'Common Diagnoses - عام تشخیص' : 'Common Diagnoses'}
        </h3>
        <div className="flex flex-wrap gap-2">
          {template.commonDiagnoses.map((diagnosis, index) => (
            <Badge key={index} variant="outline" className="text-xs bg-gray-100">
              {diagnosis}
            </Badge>
          ))}
        </div>
      </div>

      <div className="border-t-2 border-green-600 pt-6 mt-8">
        <div className="grid grid-cols-2 gap-8">
          <div className="text-center">
            <p className="text-sm text-gray-600 mb-4">
              <strong>{terms.signature}</strong>
            </p>
            <div className="border-b-2 border-gray-400 w-48 mb-2 mx-auto"></div>
            <p className="text-xs text-gray-500">{sampleData.doctorName}</p>
            <p className="text-xs text-gray-500">{template.category} Specialist</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-600 mb-4">
              <strong>{terms.date}:</strong> {new Date().toLocaleDateString()}
            </p>
            <div className="text-xs text-gray-500 space-y-1">
              <p className="font-medium text-green-700">{clinicSettings.name}</p>
              <p>{clinicSettings.whatsappNumber}</p>
              <p className="text-blue-600">
                {language === 'urdu' ? 'یہ ایک نمونہ پیش نظارہ ہے' : 
                 language === 'mixed' ? 'This is a template preview - یہ ایک نمونہ پیش نظارہ ہے' : 
                 'This is a template preview'}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <Card className="w-full max-w-4xl max-h-[90vh] overflow-y-auto">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Template Preview: {template.name}
              </CardTitle>
              <CardDescription>
                {language === 'mixed' ? 'Preview how this template will appear in a prescription - یہ نمونہ نسخے میں کیسے نظر آئے گا' :
                 language === 'urdu' ? 'یہ نمونہ نسخے میں کیسے نظر آئے گا' :
                 'Preview how this template will appear in a prescription'}
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={handlePrint}>
                <Printer className="h-4 w-4 mr-2" />
                Print Preview
              </Button>
              {onUseTemplate && (
                <Button size="sm" onClick={onUseTemplate}>
                  Use Template
                </Button>
              )}
              <Button variant="outline" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          
          <CardContent>
            {prescriptionContent}
          </CardContent>
        </Card>
      </div>

      <style jsx>{`
        @media print {
          body * {
            visibility: hidden;
          }
          .print\\:block, .print\\:block * {
            visibility: visible;
          }
          .print\\:block {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
        }
      `}</style>
    </>
  );
}
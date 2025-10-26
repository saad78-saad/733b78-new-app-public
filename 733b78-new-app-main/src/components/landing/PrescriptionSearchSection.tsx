import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Search, FileText, Download, Calendar, User, Palette } from 'lucide-react';
import { AdminEditButton } from '@/components/admin/AdminEditButton';
import { PrescriptionEditModal } from '@/components/modals/PrescriptionEditModal';
import { ResponsiveBackgroundModal } from '@/components/modals/ResponsiveBackgroundModal';
import { clinicDataService, type Prescription } from '@/lib/clinic-data';
import { authService } from '@/lib/auth';
import { useResponsiveBackground } from '@/hooks/useResponsiveBackground';

interface BackgroundConfig {
  desktop: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
    position?: string;
    size?: string;
  };
  tablet: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
    position?: string;
    size?: string;
  };
  mobile: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
    position?: string;
    size?: string;
  };
}

export function PrescriptionSearchSection() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResult, setSearchResult] = useState<Prescription | null>(null);
  const [showNotFound, setShowNotFound] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBackgroundManager, setShowBackgroundManager] = useState(false);
  const [isSearching, setIsSearching] = useState(false);
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'admin';

  const {
    backgrounds,
    currentBackground,
    backgroundKey,
    updateBackground,
    getBackgroundStyles
  } = useResponsiveBackground({
    storageKey: 'prescription_section_background'
  });

  const handleSearch = async () => {
    if (!searchQuery.trim()) {
      alert('Please enter a reference number - برہ کرم ریفرنس نمبر درج کریں');
      return;
    }

    setIsSearching(true);
    setShowNotFound(false);
    setSearchResult(null);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const result = clinicDataService.searchPrescription(searchQuery.trim());
      
      if (result) {
        setSearchResult(result);
      } else {
        setShowNotFound(true);
      }
    } catch (error) {
      console.error('Search error:', error);
      alert('Search failed. Please try again. - تلاش ناکام۔ دوبارہ کوشش کریں۔');
    } finally {
      setIsSearching(false);
    }
  };

  const handleDownload = (prescription: Prescription) => {
    const clinicSettings = clinicDataService.getClinicSettings();
    
    const content = `
طبی نسخہ - MEDICAL PRESCRIPTION
===============================

کلینک کی معلومات - Clinic Information:
${clinicSettings.name}
${clinicSettings.address}
Phone: ${clinicSettings.whatsappNumber}
Email: ${clinicSettings.email}

مریض کی معلومات - Patient Information:
نام - Name: ${prescription.patientName}
عمر - Age: ${prescription.patientAge} سال
تاریخ - Date: ${new Date(prescription.date).toLocaleDateString()}

ڈاکٹر - Doctor: ${prescription.doctorName}

تشخیص - Diagnosis:
${prescription.diagnosis}

دوائیں - Medications:
${prescription.medications.map((med, index) => 
  `${index + 1}. ${med.name}
   خوراک - Dosage: ${med.dosage}
   تعدد - Frequency: ${med.frequency}
   مدت - Duration: ${med.duration}`
).join('\n\n')}

${prescription.notes ? `\nاضافی ہدایات - Additional Notes:\n${prescription.notes}` : ''}

حوالہ نمبر - Reference No: ${prescription.id}
تاریخ پرنٹ - Print Date: ${new Date().toLocaleDateString()}

یہ نسخہ ${clinicSettings.name} کی طرف سے جاری کیا گیا ہے
This prescription is issued by ${clinicSettings.name}
    `.trim();

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `prescription-${prescription.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleSaveBackground = (background: BackgroundConfig) => {
    try {
      if (background.desktop) {
        updateBackground('desktop', background.desktop);
      }
      if (background.tablet) {
        updateBackground('tablet', background.tablet);
      }
      if (background.mobile) {
        updateBackground('mobile', background.mobile);
      }
      
      setShowBackgroundManager(false);
      
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = 'Background updated successfully! - بیک گراؤنڈ کامیابی سے اپ ڈیٹ ہوا!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving background:', error);
      alert('Failed to save background - بیک گراؤنڈ محفوظ کرنے میں ناکامی');
    }
  };

  const renderVideoBackground = () => {
    if (!currentBackground || currentBackground.type !== 'video' || !currentBackground.value) {
      return null;
    }

    return (
      <video
        key={backgroundKey}
        autoPlay
        muted
        loop
        playsInline
        className="absolute inset-0 w-full h-full object-cover"
        style={{ opacity: currentBackground.opacity || 1 }}
      >
        <source src={currentBackground.value} type="video/mp4" />
      </video>
    );
  };

  const sectionBackgroundStyles = getBackgroundStyles();

  return (
    <section 
      id="prescription-search" 
      className="py-16 relative overflow-hidden group"
      key={backgroundKey}
      style={sectionBackgroundStyles}
    >
      {renderVideoBackground()}
      
      <div className="absolute inset-0 bg-black/5" />

      {isAdmin && (
        <div className="absolute top-4 right-4 z-30 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowBackgroundManager(true)}
            className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md"
            title="Manage background"
          >
            <Palette className="h-3 w-3 mr-1" />
            Background
          </Button>
          <AdminEditButton 
            onClick={() => setShowEditModal(true)}
            className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md"
          />
        </div>
      )}

      <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4">
            Prescription Search - نسخہ تلاش کریں
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Enter your prescription reference number to view and download your prescription details.
            <br />
            <span className="text-sm">اپنے نسخے کا ریفرنس نمبر درج کریں تاکہ آپ اپنے نسخے کی تفصیلات دیکھ اور ڈاؤن لوڈ کر سکیں۔</span>
          </p>
        </div>

        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center">
              <Search className="mr-2 h-5 w-5" />
              Search Prescription - نسخہ تلاش کریں
            </CardTitle>
            <CardDescription>
              Enter the reference number provided with your prescription
              <br />
              <span className="text-sm">اپنے نسخے کے ساتھ فراہم کردہ ریفرنس نمبر درج کریں</span>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col sm:flex-row gap-3">
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Enter prescription reference number - ریفرنس نمبر درج کریں"
                className="flex-1"
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
              <Button 
                onClick={handleSearch}
                disabled={isSearching}
                className="px-6 w-full sm:w-auto"
              >
                {isSearching ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                    Searching... تلاش کر رہے ہیں
                  </div>
                ) : (
                  <>
                    <Search className="mr-2 h-4 w-4" />
                    Search - تلاش
                  </>
                )}
              </Button>
            </div>
          </CardContent>
        </Card>

        {searchResult && (
          <Card className="border-green-200 bg-green-50">
            <CardHeader>
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <CardTitle className="text-green-800 flex items-center">
                  <FileText className="mr-2 h-5 w-5" />
                  Prescription Found - نسخہ مل گیا
                </CardTitle>
                <Button
                  onClick={() => handleDownload(searchResult)}
                  size="sm"
                  className="bg-green-600 hover:bg-green-700 w-full sm:w-auto"
                >
                  <Download className="mr-2 h-4 w-4" />
                  Download - ڈاؤن لوڈ
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-white rounded-lg">
                <div className="flex items-center">
                  <User className="mr-2 h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-600">Patient - مریض</p>
                    <p className="font-medium">{searchResult.patientName}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-600">Date - تاریخ</p>
                    <p className="font-medium">{new Date(searchResult.date).toLocaleDateString()}</p>
                  </div>
                </div>
                <div className="flex items-center">
                  <FileText className="mr-2 h-4 w-4 text-gray-500" />
                  <div>
                    <p className="text-sm text-gray-600">Doctor - ڈاکٹر</p>
                    <p className="font-medium">{searchResult.doctorName}</p>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-white rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-2">Diagnosis - تشخیص</h4>
                <p className="text-gray-700">{searchResult.diagnosis}</p>
              </div>

              <div className="p-4 bg-white rounded-lg">
                <h4 className="font-semibold text-gray-900 mb-3">Medications - دوائیں</h4>
                <div className="space-y-3">
                  {searchResult.medications.map((med, index) => (
                    <div key={index} className="border-l-4 border-blue-500 pl-4">
                      <p className="font-medium text-gray-900">{med.name}</p>
                      <p className="text-sm text-gray-600">
                        {med.dosage} • {med.frequency} • {med.duration}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {searchResult.notes && (
                <div className="p-4 bg-white rounded-lg">
                  <h4 className="font-semibold text-gray-900 mb-2">Additional Notes - اضافی ہدایات</h4>
                  <p className="text-gray-700">{searchResult.notes}</p>
                </div>
              )}

              <div className="text-center text-sm text-gray-600">
                Reference No - ریفرنس نمبر: <span className="font-mono font-medium">{searchResult.id}</span>
              </div>
            </CardContent>
          </Card>
        )}

        {showNotFound && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="text-center py-8">
              <FileText className="mx-auto h-12 w-12 text-red-400 mb-4" />
              <h3 className="text-lg font-semibold text-red-800 mb-2">
                Prescription Not Found - نسخہ نہیں ملا
              </h3>
              <p className="text-red-600 mb-4">
                No prescription found with reference number "{searchQuery}". 
                Please check the number and try again.
                <br />
                <span className="text-sm">
                  ریفرنس نمبر "{searchQuery}" کے ساتھ کوئی نسخہ نہیں ملا۔ برہ کرم نمبر چیک کریں اور دوبارہ کوشش کریں۔
                </span>
              </p>
              <Button
                variant="outline"
                onClick={() => {
                  setSearchQuery('');
                  setShowNotFound(false);
                }}
                className="border-red-300 text-red-700 hover:bg-red-100"
              >
                Try Again - دوبارہ کوشش کریں
              </Button>
            </CardContent>
          </Card>
        )}
      </div>

      {isAdmin && (
        <>
          <PrescriptionEditModal
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
          />

          {showBackgroundManager && (
            <ResponsiveBackgroundModal
              sectionId="Prescription Search Section"
              currentBackground={backgrounds}
              onSave={handleSaveBackground}
              onClose={() => setShowBackgroundManager(false)}
            />
          )}
        </>
      )}
    </section>
  );
}
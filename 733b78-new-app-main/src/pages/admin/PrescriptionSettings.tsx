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
  Settings, 
  Save, 
  Upload, 
  Download, 
  FileText, 
  Image as ImageIcon, 
  Palette,
  Type,
  Layout,
  Building2,
  Phone,
  Mail,
  MapPin,
  User,
  Shield,
  Hash,
  QrCode,
  Plus
} from 'lucide-react';
import { clinicDataService } from '@/lib/clinic-data';

interface PrescriptionSettings {
  clinic: {
    name: string;
    description: string;
    address: string;
    phone: string;
    email: string;
    website: string;
    logo: string;
    licenseNumber: string;
    registrationNumber: string;
  };
  prescription: {
    referenceFormat: string;
    showQRCode: boolean;
    showBarcode: boolean;
    watermark: string;
    footer: string;
    disclaimer: string;
    emergencyContact: string;
  };
  design: {
    defaultLayout: 'traditional' | 'modern' | 'pakistani' | 'minimal';
    primaryColor: string;
    secondaryColor: string;
    fontFamily: string;
    fontSize: 'small' | 'medium' | 'large';
    showBorders: boolean;
    showShadows: boolean;
  };
  language: {
    defaultLanguage: 'english' | 'urdu' | 'mixed';
    customTerms: Record<string, string>;
  };
  security: {
    requireSignature: boolean;
    digitalSignature: string;
    encryptPrescriptions: boolean;
    auditLog: boolean;
  };
}

const defaultSettings: PrescriptionSettings = {
  clinic: {
    name: 'Medical Center',
    description: 'Healthcare Services',
    address: 'Medical Center Address',
    phone: '+92-XXX-XXXXXXX',
    email: 'info@medicalcenter.com',
    website: 'www.medicalcenter.com',
    logo: '',
    licenseNumber: 'MD-XXXX',
    registrationNumber: 'REG-XXXX'
  },
  prescription: {
    referenceFormat: 'RX-{YYYY}{MM}{DD}-{###}',
    showQRCode: true,
    showBarcode: false,
    watermark: '',
    footer: 'This prescription is generated electronically',
    disclaimer: 'For any queries, please contact the clinic',
    emergencyContact: '+92-XXX-XXXXXXX'
  },
  design: {
    defaultLayout: 'pakistani',
    primaryColor: '#16a34a',
    secondaryColor: '#059669',
    fontFamily: 'Arial',
    fontSize: 'medium',
    showBorders: true,
    showShadows: false
  },
  language: {
    defaultLanguage: 'mixed',
    customTerms: {}
  },
  security: {
    requireSignature: true,
    digitalSignature: '',
    encryptPrescriptions: false,
    auditLog: true
  }
};

export default function PrescriptionSettings() {
  const [settings, setSettings] = useState<PrescriptionSettings>(defaultSettings);
  const [activeTab, setActiveTab] = useState('clinic');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = () => {
    try {
      const savedSettings = localStorage.getItem('prescription_settings');
      if (savedSettings) {
        setSettings({ ...defaultSettings, ...JSON.parse(savedSettings) });
      } else {
        // Load from clinic data service
        const clinicData = clinicDataService.getClinicSettings();
        setSettings(prev => ({
          ...prev,
          clinic: {
            ...prev.clinic,
            name: clinicData.name,
            description: clinicData.description,
            address: clinicData.address,
            phone: clinicData.whatsappNumber,
            email: clinicData.email,
            logo: clinicData.logo
          }
        }));
      }
    } catch (error) {
      console.error('Error loading settings:', error);
    }
  };

  const saveSettings = async () => {
    setIsSaving(true);
    try {
      localStorage.setItem('prescription_settings', JSON.stringify(settings));
      
      // Also update clinic data service
      clinicDataService.updateClinicSettings({
        name: settings.clinic.name,
        description: settings.clinic.description,
        address: settings.clinic.address,
        whatsappNumber: settings.clinic.phone,
        email: settings.clinic.email,
        logo: settings.clinic.logo
      });

      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = 'Settings saved successfully! - سیٹنگز کامیابی سے محفوظ ہوئیں!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const logoUrl = e.target?.result as string;
        setSettings(prev => ({
          ...prev,
          clinic: { ...prev.clinic, logo: logoUrl }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSignatureUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const signatureUrl = e.target?.result as string;
        setSettings(prev => ({
          ...prev,
          security: { ...prev.security, digitalSignature: signatureUrl }
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const exportSettings = () => {
    const dataStr = JSON.stringify(settings, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'prescription-settings.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const importSettings = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const importedSettings = JSON.parse(e.target?.result as string);
          setSettings({ ...defaultSettings, ...importedSettings });
          alert('Settings imported successfully!');
        } catch (error) {
          alert('Invalid settings file. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Prescription Settings</h1>
          <p className="text-gray-600">Configure prescription templates, clinic information, and design settings</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportSettings}>
            <Download className="mr-2 h-4 w-4" />
            Export Settings
          </Button>
          <label className="cursor-pointer">
            <Button variant="outline" asChild>
              <span>
                <Upload className="mr-2 h-4 w-4" />
                Import Settings
              </span>
            </Button>
            <input
              type="file"
              accept=".json"
              onChange={importSettings}
              className="hidden"
            />
          </label>
          <Button onClick={saveSettings} disabled={isSaving}>
            <Save className="mr-2 h-4 w-4" />
            {isSaving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>

      <Card>
        <CardContent className="p-6">
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-5">
              <TabsTrigger value="clinic">Clinic Info</TabsTrigger>
              <TabsTrigger value="prescription">Prescription</TabsTrigger>
              <TabsTrigger value="design">Design</TabsTrigger>
              <TabsTrigger value="language">Language</TabsTrigger>
              <TabsTrigger value="security">Security</TabsTrigger>
            </TabsList>

            {/* Clinic Information Tab */}
            <TabsContent value="clinic" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="clinicName">Clinic Name *</Label>
                    <Input
                      id="clinicName"
                      value={settings.clinic.name}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, name: e.target.value }
                      }))}
                      placeholder="Enter clinic name"
                    />
                  </div>

                  <div>
                    <Label htmlFor="clinicDescription">Description</Label>
                    <Input
                      id="clinicDescription"
                      value={settings.clinic.description}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, description: e.target.value }
                      }))}
                      placeholder="Healthcare services description"
                    />
                  </div>

                  <div>
                    <Label htmlFor="clinicAddress">Address *</Label>
                    <Textarea
                      id="clinicAddress"
                      value={settings.clinic.address}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, address: e.target.value }
                      }))}
                      placeholder="Complete clinic address"
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="clinicPhone">Phone Number *</Label>
                    <Input
                      id="clinicPhone"
                      value={settings.clinic.phone}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, phone: e.target.value }
                      }))}
                      placeholder="+92-XXX-XXXXXXX"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="clinicEmail">Email Address *</Label>
                    <Input
                      id="clinicEmail"
                      type="email"
                      value={settings.clinic.email}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, email: e.target.value }
                      }))}
                      placeholder="clinic@example.com"
                    />
                  </div>

                  <div>
                    <Label htmlFor="clinicWebsite">Website</Label>
                    <Input
                      id="clinicWebsite"
                      value={settings.clinic.website}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, website: e.target.value }
                      }))}
                      placeholder="www.clinic.com"
                    />
                  </div>

                  <div>
                    <Label htmlFor="licenseNumber">License Number</Label>
                    <Input
                      id="licenseNumber"
                      value={settings.clinic.licenseNumber}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, licenseNumber: e.target.value }
                      }))}
                      placeholder="MD-XXXX"
                    />
                  </div>

                  <div>
                    <Label htmlFor="registrationNumber">Registration Number</Label>
                    <Input
                      id="registrationNumber"
                      value={settings.clinic.registrationNumber}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, registrationNumber: e.target.value }
                      }))}
                      placeholder="REG-XXXX"
                    />
                  </div>
                </div>
              </div>

              {/* Logo Upload */}
              <div>
                <Label>Clinic Logo</Label>
                <div className="mt-2 flex items-center gap-4">
                  {settings.clinic.logo && (
                    <img 
                      src={settings.clinic.logo} 
                      alt="Clinic Logo" 
                      className="w-16 h-16 object-contain border rounded"
                    />
                  )}
                  <label className="cursor-pointer">
                    <Button variant="outline" asChild>
                      <span>
                        <ImageIcon className="mr-2 h-4 w-4" />
                        Upload Logo
                      </span>
                    </Button>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleLogoUpload}
                      className="hidden"
                    />
                  </label>
                  {settings.clinic.logo && (
                    <Button 
                      variant="outline" 
                      onClick={() => setSettings(prev => ({
                        ...prev,
                        clinic: { ...prev.clinic, logo: '' }
                      }))}
                    >
                      Remove
                    </Button>
                  )}
                </div>
              </div>
            </TabsContent>

            {/* Prescription Settings Tab */}
            <TabsContent value="prescription" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="referenceFormat">Reference Number Format</Label>
                    <Input
                      id="referenceFormat"
                      value={settings.prescription.referenceFormat}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        prescription: { ...prev.prescription, referenceFormat: e.target.value }
                      }))}
                      placeholder="RX-{YYYY}{MM}{DD}-{###}"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Use {'{YYYY}'} for year, {'{MM}'} for month, {'{DD}'} for day, {'{###}'} for sequence
                    </p>
                  </div>

                  <div>
                    <Label htmlFor="watermark">Watermark Text</Label>
                    <Input
                      id="watermark"
                      value={settings.prescription.watermark}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        prescription: { ...prev.prescription, watermark: e.target.value }
                      }))}
                      placeholder="CONFIDENTIAL"
                    />
                  </div>

                  <div>
                    <Label htmlFor="emergencyContact">Emergency Contact</Label>
                    <Input
                      id="emergencyContact"
                      value={settings.prescription.emergencyContact}
                      onChange={(e) => setSettings(prev => ({
                        ...prev,
                        prescription: { ...prev.prescription, emergencyContact: e.target.value }
                      }))}
                      placeholder="+92-XXX-XXXXXXX"
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="showQRCode"
                        checked={settings.prescription.showQRCode}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          prescription: { ...prev.prescription, showQRCode: e.target.checked }
                        }))}
                      />
                      <Label htmlFor="showQRCode">Show QR Code</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="showBarcode"
                        checked={settings.prescription.showBarcode}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          prescription: { ...prev.prescription, showBarcode: e.target.checked }
                        }))}
                      />
                      <Label htmlFor="showBarcode">Show Barcode</Label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <Label htmlFor="footer">Footer Text</Label>
                  <Textarea
                    id="footer"
                    value={settings.prescription.footer}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      prescription: { ...prev.prescription, footer: e.target.value }
                    }))}
                    placeholder="This prescription is generated electronically"
                    rows={2}
                  />
                </div>

                <div>
                  <Label htmlFor="disclaimer">Disclaimer</Label>
                  <Textarea
                    id="disclaimer"
                    value={settings.prescription.disclaimer}
                    onChange={(e) => setSettings(prev => ({
                      ...prev,
                      prescription: { ...prev.prescription, disclaimer: e.target.value }
                    }))}
                    placeholder="For any queries, please contact the clinic"
                    rows={2}
                  />
                </div>
              </div>
            </TabsContent>

            {/* Design Settings Tab */}
            <TabsContent value="design" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label>Default Layout</Label>
                    <Select 
                      value={settings.design.defaultLayout} 
                      onValueChange={(value: any) => setSettings(prev => ({
                        ...prev,
                        design: { ...prev.design, defaultLayout: value }
                      }))}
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
                  </div>

                  <div>
                    <Label>Font Family</Label>
                    <Select 
                      value={settings.design.fontFamily} 
                      onValueChange={(value) => setSettings(prev => ({
                        ...prev,
                        design: { ...prev.design, fontFamily: value }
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
                        <SelectItem value="Calibri">Calibri</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Font Size</Label>
                    <Select 
                      value={settings.design.fontSize} 
                      onValueChange={(value: any) => setSettings(prev => ({
                        ...prev,
                        design: { ...prev.design, fontSize: value }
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

                <div className="space-y-4">
                  <div>
                    <Label>Primary Color</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={settings.design.primaryColor}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          design: { ...prev.design, primaryColor: e.target.value }
                        }))}
                        className="w-12 h-10 rounded border"
                      />
                      <Input
                        value={settings.design.primaryColor}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          design: { ...prev.design, primaryColor: e.target.value }
                        }))}
                        placeholder="#16a34a"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Secondary Color</Label>
                    <div className="flex items-center gap-2 mt-1">
                      <input
                        type="color"
                        value={settings.design.secondaryColor}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          design: { ...prev.design, secondaryColor: e.target.value }
                        }))}
                        className="w-12 h-10 rounded border"
                      />
                      <Input
                        value={settings.design.secondaryColor}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          design: { ...prev.design, secondaryColor: e.target.value }
                        }))}
                        placeholder="#059669"
                        className="flex-1"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="showBorders"
                        checked={settings.design.showBorders}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          design: { ...prev.design, showBorders: e.target.checked }
                        }))}
                      />
                      <Label htmlFor="showBorders">Show Borders</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="showShadows"
                        checked={settings.design.showShadows}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          design: { ...prev.design, showShadows: e.target.checked }
                        }))}
                      />
                      <Label htmlFor="showShadows">Add Shadows</Label>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Language Settings Tab */}
            <TabsContent value="language" className="space-y-6">
              <div>
                <Label>Default Language</Label>
                <Select 
                  value={settings.language.defaultLanguage} 
                  onValueChange={(value: any) => setSettings(prev => ({
                    ...prev,
                    language: { ...prev.language, defaultLanguage: value }
                  }))}
                >
                  <SelectTrigger className="w-64">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="english">🇬🇧 English Only</SelectItem>
                    <SelectItem value="urdu">🇵🇰 اردو صرف</SelectItem>
                    <SelectItem value="mixed">🇵🇰🇬🇧 Mixed - ملا جلا</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <h3 className="text-lg font-medium mb-4">Custom Medical Terms</h3>
                <p className="text-sm text-gray-600 mb-4">
                  Add custom translations for medical terms used in your prescriptions
                </p>
                
                <div className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>English Term</Label>
                      <Input placeholder="e.g., Take with food" />
                    </div>
                    <div>
                      <Label>Urdu Translation</Label>
                      <Input placeholder="e.g., کھانے کے ساتھ لیں" />
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Custom Term
                  </Button>
                </div>
              </div>
            </TabsContent>

            {/* Security Settings Tab */}
            <TabsContent value="security" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="requireSignature"
                        checked={settings.security.requireSignature}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          security: { ...prev.security, requireSignature: e.target.checked }
                        }))}
                      />
                      <Label htmlFor="requireSignature">Require Digital Signature</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="encryptPrescriptions"
                        checked={settings.security.encryptPrescriptions}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          security: { ...prev.security, encryptPrescriptions: e.target.checked }
                        }))}
                      />
                      <Label htmlFor="encryptPrescriptions">Encrypt Prescriptions</Label>
                    </div>

                    <div className="flex items-center space-x-2">
                      <input
                        type="checkbox"
                        id="auditLog"
                        checked={settings.security.auditLog}
                        onChange={(e) => setSettings(prev => ({
                          ...prev,
                          security: { ...prev.security, auditLog: e.target.checked }
                        }))}
                      />
                      <Label htmlFor="auditLog">Enable Audit Log</Label>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label>Digital Signature</Label>
                    <div className="mt-2 flex items-center gap-4">
                      {settings.security.digitalSignature && (
                        <img 
                          src={settings.security.digitalSignature} 
                          alt="Digital Signature" 
                          className="w-32 h-16 object-contain border rounded bg-white"
                        />
                      )}
                      <label className="cursor-pointer">
                        <Button variant="outline" asChild>
                          <span>
                            <Upload className="mr-2 h-4 w-4" />
                            Upload Signature
                          </span>
                        </Button>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleSignatureUpload}
                          className="hidden"
                        />
                      </label>
                      {settings.security.digitalSignature && (
                        <Button 
                          variant="outline" 
                          onClick={() => setSettings(prev => ({
                            ...prev,
                            security: { ...prev.security, digitalSignature: '' }
                          }))}
                        >
                          Remove
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
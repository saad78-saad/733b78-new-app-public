import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PopupManager } from '@/components/admin/PopupManager';
import { ResponsiveBackgroundManager } from '@/components/admin/ResponsiveBackgroundManager';
import { DataManagementDashboard } from '@/components/admin/DataManagementDashboard';
import { useResponsiveBackground } from '@/hooks/useResponsiveBackground';
import { useClinicSettingsSync } from '@/hooks/useCrossTabSync';
import { clinicDataService } from '@/lib/clinic-data';
import { useState, useEffect } from 'react';
import { Target, Settings as SettingsIcon, Palette, Users, Monitor, Smartphone, Database, HardDrive } from 'lucide-react';

export default function AdminSettings() {
  const { data: clinicSettings, updateData: updateClinicSettings } = useClinicSettingsSync();
  const [isSaving, setIsSaving] = useState(false);
  const [showPopupManager, setShowPopupManager] = useState(false);

  // Hero section responsive backgrounds
  const heroBackgrounds = useResponsiveBackground({
    storageKey: 'hero_responsive_backgrounds',
    defaultBackground: {
      desktop: { type: 'gradient', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 1 },
      tablet: { type: 'gradient', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 1 },
      mobile: { type: 'gradient', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 1 }
    }
  });

  // Services section responsive backgrounds
  const servicesBackgrounds = useResponsiveBackground({
    storageKey: 'services_responsive_backgrounds',
    defaultBackground: {
      desktop: { type: 'color', value: '#f8fafc', opacity: 1 },
      tablet: { type: 'color', value: '#f8fafc', opacity: 1 },
      mobile: { type: 'color', value: '#f8fafc', opacity: 1 }
    }
  });

  // Contact section responsive backgrounds
  const contactBackgrounds = useResponsiveBackground({
    storageKey: 'contact_responsive_backgrounds',
    defaultBackground: {
      desktop: { type: 'gradient', value: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 100%)', opacity: 1 },
      tablet: { type: 'gradient', value: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 100%)', opacity: 1 },
      mobile: { type: 'gradient', value: 'linear-gradient(135deg, #1e3a8a 0%, #3730a3 100%)', opacity: 1 }
    }
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await clinicDataService.updateClinicSettings(clinicSettings);
      updateClinicSettings(clinicSettings);
      
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = 'Settings saved successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      alert('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleSettingsChange = (field: string, value: any) => {
    const updatedSettings = { ...clinicSettings };
    
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      updatedSettings[parent] = { ...updatedSettings[parent], [child]: value };
    } else {
      updatedSettings[field] = value;
    }
    
    updateClinicSettings(updatedSettings);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Clinic Settings</h1>
        <p className="text-gray-600">Manage your clinic's configuration, backgrounds, data, popups, and preferences</p>
      </div>

      <Tabs defaultValue="general" className="space-y-6">
        <TabsList className="grid w-full grid-cols-6">
          <TabsTrigger value="general" className="flex items-center gap-2">
            <SettingsIcon className="h-4 w-4" />
            General
          </TabsTrigger>
          <TabsTrigger value="backgrounds" className="flex items-center gap-2">
            <Monitor className="h-4 w-4" />
            Backgrounds
          </TabsTrigger>
          <TabsTrigger value="data" className="flex items-center gap-2">
            <Database className="h-4 w-4" />
            Data Management
          </TabsTrigger>
          <TabsTrigger value="popups" className="flex items-center gap-2">
            <Target className="h-4 w-4" />
            Popups
          </TabsTrigger>
          <TabsTrigger value="appearance" className="flex items-center gap-2">
            <Palette className="h-4 w-4" />
            Appearance
          </TabsTrigger>
          <TabsTrigger value="users" className="flex items-center gap-2">
            <Users className="h-4 w-4" />
            Users
          </TabsTrigger>
        </TabsList>

        <TabsContent value="general" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Basic Information</CardTitle>
                <CardDescription>
                  Update your clinic's basic details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="clinicName">Clinic Name</Label>
                  <Input
                    id="clinicName"
                    value={clinicSettings.name || ''}
                    onChange={(e) => handleSettingsChange('name', e.target.value)}
                    placeholder="Enter clinic name"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    value={clinicSettings.description || ''}
                    onChange={(e) => handleSettingsChange('description', e.target.value)}
                    placeholder="Enter clinic description"
                    rows={3}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="whatsapp">WhatsApp Number</Label>
                  <Input
                    id="whatsapp"
                    value={clinicSettings.whatsappNumber || ''}
                    onChange={(e) => handleSettingsChange('whatsappNumber', e.target.value)}
                    placeholder="Enter WhatsApp number"
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Operating Hours</CardTitle>
                <CardDescription>
                  Set your clinic's operating schedule
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="weekdays">Weekdays</Label>
                  <Input
                    id="weekdays"
                    value={clinicSettings.timings?.weekdays || ''}
                    onChange={(e) => handleSettingsChange('timings.weekdays', e.target.value)}
                    placeholder="e.g., 9:00 AM - 6:00 PM"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weekends">Weekends</Label>
                  <Input
                    id="weekends"
                    value={clinicSettings.timings?.weekends || ''}
                    onChange={(e) => handleSettingsChange('timings.weekends', e.target.value)}
                    placeholder="e.g., 10:00 AM - 4:00 PM"
                  />
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>System Configuration</CardTitle>
              <CardDescription>
                Advanced system settings and cross-tab synchronization
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Cross-Tab Synchronization</h4>
                  <p className="text-sm text-blue-800">
                    All changes are automatically synchronized across browser tabs in real-time. 
                    Data consistency is maintained across all open instances of the application.
                  </p>
                </div>
                
                <Button onClick={handleSave} disabled={isSaving}>
                  {isSaving ? 'Saving...' : 'Save Settings'}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="backgrounds" className="space-y-6">
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
            <div className="flex items-center gap-2 mb-2">
              <Smartphone className="h-5 w-5 text-blue-600" />
              <h3 className="font-semibold text-blue-900">Responsive Background Management</h3>
            </div>
            <p className="text-sm text-blue-800">
              Configure different backgrounds for each section across mobile, tablet, and desktop devices. 
              Changes are synchronized across all browser tabs automatically.
            </p>
          </div>

          {/* Hero Section Backgrounds */}
          <Card>
            <CardHeader>
              <CardTitle>Hero Section Backgrounds</CardTitle>
              <CardDescription>
                Configure responsive backgrounds for the main hero section
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveBackgroundManager
                backgrounds={heroBackgrounds.backgrounds}
                onUpdate={heroBackgrounds.updateBackground}
                currentScreenSize={heroBackgrounds.screenSize}
              />
            </CardContent>
          </Card>

          {/* Services Section Backgrounds */}
          <Card>
            <CardHeader>
              <CardTitle>Services Section Backgrounds</CardTitle>
              <CardDescription>
                Configure responsive backgrounds for the services section
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveBackgroundManager
                backgrounds={servicesBackgrounds.backgrounds}
                onUpdate={servicesBackgrounds.updateBackground}
                currentScreenSize={servicesBackgrounds.screenSize}
              />
            </CardContent>
          </Card>

          {/* Contact Section Backgrounds */}
          <Card>
            <CardHeader>
              <CardTitle>Contact Section Backgrounds</CardTitle>
              <CardDescription>
                Configure responsive backgrounds for the contact section
              </CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveBackgroundManager
                backgrounds={contactBackgrounds.backgrounds}
                onUpdate={contactBackgrounds.updateBackground}
                currentScreenSize={contactBackgrounds.screenSize}
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="data" className="space-y-6">
          <DataManagementDashboard />
        </TabsContent>

        <TabsContent value="popups" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Popup Management</CardTitle>
              <CardDescription>
                Create and manage popups to engage with your website visitors
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <p className="text-gray-600">
                  Create custom popups with images, videos, text, and HTML content. 
                  Set triggers, schedules, and display rules to maximize engagement.
                </p>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
                  <div className="text-center">
                    <Target className="h-8 w-8 mx-auto mb-2 text-blue-600" />
                    <h4 className="font-medium">Smart Triggers</h4>
                    <p className="text-sm text-gray-600">Show popups based on user behavior</p>
                  </div>
                  <div className="text-center">
                    <Palette className="h-8 w-8 mx-auto mb-2 text-green-600" />
                    <h4 className="font-medium">Rich Content</h4>
                    <p className="text-sm text-gray-600">Images, videos, text, and HTML</p>
                  </div>
                  <div className="text-center">
                    <SettingsIcon className="h-8 w-8 mx-auto mb-2 text-purple-600" />
                    <h4 className="font-medium">Advanced Rules</h4>
                    <p className="text-sm text-gray-600">Scheduling and display controls</p>
                  </div>
                </div>

                <Button onClick={() => setShowPopupManager(true)} className="w-full">
                  <Target className="mr-2 h-4 w-4" />
                  Open Popup Manager
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="appearance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Theme & Branding</CardTitle>
              <CardDescription>
                Customize your clinic's visual appearance
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="logo">Logo URL</Label>
                <Input
                  id="logo"
                  value={clinicSettings.logo || ''}
                  onChange={(e) => handleSettingsChange('logo', e.target.value)}
                  placeholder="Enter logo URL"
                />
              </div>
              
              <div className="space-y-2">
                <Label>Primary Color</Label>
                <div className="flex items-center gap-3">
                  <Input
                    type="color"
                    value={clinicSettings.colors?.primary || '#3b82f6'}
                    onChange={(e) => handleSettingsChange('colors.primary', e.target.value)}
                    className="w-16 h-10"
                  />
                  <Input
                    value={clinicSettings.colors?.primary || '#3b82f6'}
                    onChange={(e) => handleSettingsChange('colors.primary', e.target.value)}
                    placeholder="#3b82f6"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>Secondary Color</Label>
                <div className="flex items-center gap-3">
                  <Input
                    type="color"
                    value={clinicSettings.colors?.secondary || '#10b981'}
                    onChange={(e) => handleSettingsChange('colors.secondary', e.target.value)}
                    className="w-16 h-10"
                  />
                  <Input
                    value={clinicSettings.colors?.secondary || '#10b981'}
                    onChange={(e) => handleSettingsChange('colors.secondary', e.target.value)}
                    placeholder="#10b981"
                    className="flex-1"
                  />
                </div>
              </div>

              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-sm text-blue-800">
                  <strong>Tip:</strong> Use the "Backgrounds" tab for comprehensive responsive background management 
                  across all sections. Color changes are synchronized across all browser tabs.
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>User Management</CardTitle>
              <CardDescription>
                Manage user accounts and permissions
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                User management is handled through the Staff Management section. 
                You can create staff accounts with different roles and permissions.
              </p>
              <Button variant="outline" onClick={() => window.location.href = '/admin/staff'}>
                Go to Staff Management
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <PopupManager
        isOpen={showPopupManager}
        onClose={() => setShowPopupManager(false)}
      />
    </div>
  );
}
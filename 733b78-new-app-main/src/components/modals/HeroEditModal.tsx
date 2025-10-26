import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Link as LinkIcon, Palette, Loader2 } from 'lucide-react';
import { ResponsiveBackgroundManager } from '@/components/admin/ResponsiveBackgroundManager';
import { type ClinicSettings } from '@/lib/clinic-data';

interface ResponsiveBackground {
  desktop: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
  };
  tablet: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
  };
  mobile: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
  };
}

interface HeroEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  clinicSettings: ClinicSettings;
  onSave: (updates: Partial<ClinicSettings>) => Promise<void>;
  isSaving?: boolean;
  responsiveBackgrounds?: ResponsiveBackground;
  onUpdateBackground?: (size: 'mobile' | 'tablet' | 'desktop', background: any) => void;
  currentScreenSize?: 'mobile' | 'tablet' | 'desktop';
}

export function HeroEditModal({ 
  isOpen, 
  onClose, 
  clinicSettings, 
  onSave, 
  isSaving = false,
  responsiveBackgrounds,
  onUpdateBackground,
  currentScreenSize = 'desktop'
}: HeroEditModalProps) {
  const [formData, setFormData] = useState({
    name: clinicSettings.name,
    description: clinicSettings.description,
    logo: clinicSettings.logo || '',
    whatsappNumber: clinicSettings.whatsappNumber,
    heroBackground: clinicSettings.heroBackground,
    colors: clinicSettings.colors
  });

  const [backgroundType, setBackgroundType] = useState(clinicSettings.heroBackground.type);
  const [backgroundValue, setBackgroundValue] = useState(clinicSettings.heroBackground.value);

  const handleSave = async () => {
    await onSave({
      ...formData,
      heroBackground: {
        type: backgroundType,
        value: backgroundValue
      }
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('File size too large! Please use images smaller than 2MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (backgroundType === 'image' || backgroundType === 'video') {
          setBackgroundValue(result);
        } else {
          setFormData(prev => ({ ...prev, logo: result }));
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const gradientPresets = [
    'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
    'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
    'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
    'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
    'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)'
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Hero Section</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="content" className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="background">Legacy Background</TabsTrigger>
            <TabsTrigger value="responsive">Responsive Backgrounds</TabsTrigger>
            <TabsTrigger value="colors">Colors</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="clinic-name">Clinic Name</Label>
                <Input
                  id="clinic-name"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  placeholder="Enter clinic name"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="whatsapp">WhatsApp Number</Label>
                <Input
                  id="whatsapp"
                  value={formData.whatsappNumber}
                  onChange={(e) => setFormData(prev => ({ ...prev, whatsappNumber: e.target.value }))}
                  placeholder="+1234567890"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Clinic Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter clinic description"
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="logo">Clinic Logo</Label>
              <div className="flex gap-2">
                <Input
                  id="logo"
                  value={formData.logo}
                  onChange={(e) => setFormData(prev => ({ ...prev, logo: e.target.value }))}
                  placeholder="Enter logo URL or upload file"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('logo-upload')?.click()}
                >
                  <Upload className="h-4 w-4" />
                </Button>
                <input
                  id="logo-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={handleFileUpload}
                />
              </div>
              {formData.logo && (
                <div className="mt-2">
                  <img src={formData.logo} alt="Logo preview" className="h-16 w-16 object-contain border rounded" />
                </div>
              )}
              <p className="text-xs text-gray-500">
                Tip: Use images smaller than 500KB for better performance
              </p>
            </div>
          </TabsContent>

          <TabsContent value="background" className="space-y-4">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-yellow-800">
                <strong>Note:</strong> This is the legacy background system. For better mobile experience, 
                use the "Responsive Backgrounds" tab which allows different backgrounds for different screen sizes.
              </p>
            </div>

            <div className="space-y-2">
              <Label>Background Type</Label>
              <Select value={backgroundType} onValueChange={setBackgroundType}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="color">Solid Color</SelectItem>
                  <SelectItem value="gradient">Gradient</SelectItem>
                  <SelectItem value="image">Image</SelectItem>
                  <SelectItem value="video">Video</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {backgroundType === 'color' && (
              <div className="space-y-2">
                <Label htmlFor="bg-color">Background Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="bg-color"
                    type="color"
                    value={backgroundValue}
                    onChange={(e) => setBackgroundValue(e.target.value)}
                    className="w-20"
                  />
                  <Input
                    value={backgroundValue}
                    onChange={(e) => setBackgroundValue(e.target.value)}
                    placeholder="#000000"
                  />
                </div>
              </div>
            )}

            {backgroundType === 'gradient' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gradient">Gradient CSS</Label>
                  <Textarea
                    id="gradient"
                    value={backgroundValue}
                    onChange={(e) => setBackgroundValue(e.target.value)}
                    placeholder="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                    rows={2}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Gradient Presets</Label>
                  <div className="grid grid-cols-3 gap-2">
                    {gradientPresets.map((gradient, index) => (
                      <button
                        key={index}
                        onClick={() => setBackgroundValue(gradient)}
                        className="h-12 rounded border-2 border-gray-200 hover:border-gray-400 transition-colors"
                        style={{ background: gradient }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(backgroundType === 'image' || backgroundType === 'video') && (
              <div className="space-y-2">
                <Label htmlFor="media-url">Media URL</Label>
                <div className="flex gap-2">
                  <Input
                    id="media-url"
                    value={backgroundValue}
                    onChange={(e) => setBackgroundValue(e.target.value)}
                    placeholder={`Enter ${backgroundType} URL`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('media-upload')?.click()}
                  >
                    <Upload className="h-4 w-4" />
                  </Button>
                  <input
                    id="media-upload"
                    type="file"
                    accept={backgroundType === 'image' ? 'image/*' : 'video/*'}
                    className="hidden"
                    onChange={handleFileUpload}
                  />
                </div>
                {backgroundValue && backgroundType === 'image' && (
                  <div className="mt-2">
                    <img src={backgroundValue} alt="Background preview" className="h-32 w-full object-cover border rounded" />
                  </div>
                )}
                <p className="text-xs text-gray-500">
                  Tip: Use compressed images/videos for better performance
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="responsive" className="space-y-4">
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
              <p className="text-sm text-blue-800">
                <strong>Responsive Backgrounds:</strong> Configure different backgrounds for mobile, tablet, and desktop devices. 
                This provides optimal viewing experience across all screen sizes.
              </p>
            </div>

            {responsiveBackgrounds && onUpdateBackground ? (
              <ResponsiveBackgroundManager
                backgrounds={responsiveBackgrounds}
                onUpdate={onUpdateBackground}
                currentScreenSize={currentScreenSize}
              />
            ) : (
              <div className="text-center py-8 text-gray-500">
                <p>Responsive background management is not available.</p>
                <p className="text-sm">Please use the Legacy Background tab instead.</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="colors" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="primary-color">Primary Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="primary-color"
                    type="color"
                    value={formData.colors.primary}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      colors: { ...prev.colors, primary: e.target.value }
                    }))}
                    className="w-20"
                  />
                  <Input
                    value={formData.colors.primary}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      colors: { ...prev.colors, primary: e.target.value }
                    }))}
                    placeholder="#2563eb"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="secondary-color">Secondary Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="secondary-color"
                    type="color"
                    value={formData.colors.secondary}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      colors: { ...prev.colors, secondary: e.target.value }
                    }))}
                    className="w-20"
                  />
                  <Input
                    value={formData.colors.secondary}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      colors: { ...prev.colors, secondary: e.target.value }
                    }))}
                    placeholder="#1e40af"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="accent-color">Accent Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="accent-color"
                    type="color"
                    value={formData.colors.accent}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      colors: { ...prev.colors, accent: e.target.value }
                    }))}
                    className="w-20"
                  />
                  <Input
                    value={formData.colors.accent}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      colors: { ...prev.colors, accent: e.target.value }
                    }))}
                    placeholder="#3b82f6"
                  />
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose} disabled={isSaving}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving...
              </>
            ) : (
              'Save Changes'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Upload, Loader2 } from 'lucide-react';
import { type Service } from '@/lib/clinic-data';

interface ServiceEditModalProps {
  isOpen: boolean;
  onClose: () => void;
  service: Service | null;
  onSave: (serviceData: Omit<Service, 'id'>) => Promise<void>;
  isSaving?: boolean;
}

export function ServiceEditModal({ isOpen, onClose, service, onSave, isSaving = false }: ServiceEditModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    icon: '',
    background: {
      type: 'color' as 'color' | 'gradient' | 'image' | 'video',
      value: '#ffffff'
    },
    size: {
      width: '100%',
      height: 'auto'
    }
  });

  useEffect(() => {
    if (service) {
      setFormData({
        name: service.name,
        description: service.description,
        icon: service.icon || '',
        background: service.background || { type: 'color', value: '#ffffff' },
        size: service.size
      });
    } else {
      setFormData({
        name: '',
        description: '',
        icon: '',
        background: { type: 'color', value: '#ffffff' },
        size: { width: '100%', height: 'auto' }
      });
    }
  }, [service]);

  const handleSave = async () => {
    if (!formData.name.trim() || !formData.description.trim()) {
      alert('Please fill in all required fields');
      return;
    }

    await onSave(formData);
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>, type: 'icon' | 'background') => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) {
        alert('File size too large! Please use images smaller than 2MB.');
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (type === 'icon') {
          setFormData(prev => ({ ...prev, icon: result }));
        } else {
          setFormData(prev => ({
            ...prev,
            background: { ...prev.background, value: result }
          }));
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
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {service ? 'Edit Service' : 'Add New Service'}
          </DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="content" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="design">Design</TabsTrigger>
            <TabsTrigger value="size">Size</TabsTrigger>
          </TabsList>

          <TabsContent value="content" className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="service-name">Service Name *</Label>
              <Input
                id="service-name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Enter service name"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-description">Description *</Label>
              <Textarea
                id="service-description"
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Enter service description"
                rows={4}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="service-icon">Service Icon</Label>
              <div className="flex gap-2">
                <Input
                  id="service-icon"
                  value={formData.icon}
                  onChange={(e) => setFormData(prev => ({ ...prev, icon: e.target.value }))}
                  placeholder="Enter icon URL or upload file"
                />
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => document.getElementById('icon-upload')?.click()}
                >
                  <Upload className="h-4 w-4" />
                </Button>
                <input
                  id="icon-upload"
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e, 'icon')}
                />
              </div>
              {formData.icon && (
                <div className="mt-2">
                  <img src={formData.icon} alt="Icon preview" className="h-12 w-12 object-contain border rounded" />
                </div>
              )}
              <p className="text-xs text-gray-500">
                Tip: Use images smaller than 500KB for better performance
              </p>
            </div>
          </TabsContent>

          <TabsContent value="design" className="space-y-4">
            <div className="space-y-2">
              <Label>Background Type</Label>
              <Select 
                value={formData.background.type} 
                onValueChange={(value: 'color' | 'gradient' | 'image' | 'video') => 
                  setFormData(prev => ({
                    ...prev,
                    background: { ...prev.background, type: value }
                  }))
                }
              >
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

            {formData.background.type === 'color' && (
              <div className="space-y-2">
                <Label htmlFor="bg-color">Background Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="bg-color"
                    type="color"
                    value={formData.background.value}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      background: { ...prev.background, value: e.target.value }
                    }))}
                    className="w-20"
                  />
                  <Input
                    value={formData.background.value}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      background: { ...prev.background, value: e.target.value }
                    }))}
                    placeholder="#ffffff"
                  />
                </div>
              </div>
            )}

            {formData.background.type === 'gradient' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gradient">Gradient CSS</Label>
                  <Textarea
                    id="gradient"
                    value={formData.background.value}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      background: { ...prev.background, value: e.target.value }
                    }))}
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
                        onClick={() => setFormData(prev => ({
                          ...prev,
                          background: { ...prev.background, value: gradient }
                        }))}
                        className="h-12 rounded border-2 border-gray-200 hover:border-gray-400 transition-colors"
                        style={{ background: gradient }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(formData.background.type === 'image' || formData.background.type === 'video') && (
              <div className="space-y-2">
                <Label htmlFor="media-url">Media URL</Label>
                <div className="flex gap-2">
                  <Input
                    id="media-url"
                    value={formData.background.value}
                    onChange={(e) => setFormData(prev => ({
                      ...prev,
                      background: { ...prev.background, value: e.target.value }
                    }))}
                    placeholder={`Enter ${formData.background.type} URL`}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => document.getElementById('bg-media-upload')?.click()}
                  >
                    <Upload className="h-4 w-4" />
                  </Button>
                  <input
                    id="bg-media-upload"
                    type="file"
                    accept={formData.background.type === 'image' ? 'image/*' : 'video/*'}
                    className="hidden"
                    onChange={(e) => handleFileUpload(e, 'background')}
                  />
                </div>
                {formData.background.value && formData.background.type === 'image' && (
                  <div className="mt-2">
                    <img src={formData.background.value} alt="Background preview" className="h-32 w-full object-cover border rounded" />
                  </div>
                )}
                <p className="text-xs text-gray-500">
                  Tip: Use compressed images/videos for better performance
                </p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="size" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="card-width">Card Width</Label>
                <Select 
                  value={formData.size.width} 
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    size: { ...prev.size, width: value }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="100%">Full Width (100%)</SelectItem>
                    <SelectItem value="75%">Three Quarters (75%)</SelectItem>
                    <SelectItem value="50%">Half Width (50%)</SelectItem>
                    <SelectItem value="25%">Quarter Width (25%)</SelectItem>
                    <SelectItem value="300px">Fixed 300px</SelectItem>
                    <SelectItem value="400px">Fixed 400px</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="card-height">Card Height</Label>
                <Select 
                  value={formData.size.height} 
                  onValueChange={(value) => setFormData(prev => ({
                    ...prev,
                    size: { ...prev.size, height: value }
                  }))}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto Height</SelectItem>
                    <SelectItem value="200px">Small (200px)</SelectItem>
                    <SelectItem value="300px">Medium (300px)</SelectItem>
                    <SelectItem value="400px">Large (400px)</SelectItem>
                    <SelectItem value="500px">Extra Large (500px)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="p-4 border rounded-lg bg-gray-50">
              <Label className="text-sm font-medium text-gray-700">Preview Size</Label>
              <div 
                className="mt-2 border-2 border-dashed border-gray-300 rounded flex items-center justify-center text-gray-500 text-sm"
                style={{
                  width: formData.size.width,
                  height: formData.size.height === 'auto' ? '200px' : formData.size.height,
                  maxWidth: '100%'
                }}
              >
                {formData.size.width} × {formData.size.height}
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
              service ? 'Update Service' : 'Add Service'
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
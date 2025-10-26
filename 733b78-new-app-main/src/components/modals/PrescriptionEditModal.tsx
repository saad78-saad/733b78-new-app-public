import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

interface PrescriptionEditModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PrescriptionEditModal({ isOpen, onClose }: PrescriptionEditModalProps) {
  const [formData, setFormData] = useState({
    buttonColor: '#2563eb',
    fontColor: '#ffffff',
    borderColor: '#2563eb',
    backgroundColor: '#f8fafc',
    backgroundType: 'color' as 'color' | 'gradient' | 'image' | 'video',
    backgroundValue: '#f8fafc'
  });

  const handleSave = () => {
    // Save prescription search section styling
    // In a real app, this would update the section's appearance
    console.log('Saving prescription section settings:', formData);
    onClose();
  };

  const gradientPresets = [
    'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
    'linear-gradient(135deg, #fef7ff 0%, #f3e8ff 100%)',
    'linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%)',
    'linear-gradient(135deg, #f0fdf4 0%, #dcfce7 100%)'
  ];

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Edit Prescription Search Section</DialogTitle>
        </DialogHeader>

        <Tabs defaultValue="button" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="button">Button Style</TabsTrigger>
            <TabsTrigger value="background">Background</TabsTrigger>
          </TabsList>

          <TabsContent value="button" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="button-color">Button Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="button-color"
                    type="color"
                    value={formData.buttonColor}
                    onChange={(e) => setFormData(prev => ({ ...prev, buttonColor: e.target.value }))}
                    className="w-20"
                  />
                  <Input
                    value={formData.buttonColor}
                    onChange={(e) => setFormData(prev => ({ ...prev, buttonColor: e.target.value }))}
                    placeholder="#2563eb"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="font-color">Font Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="font-color"
                    type="color"
                    value={formData.fontColor}
                    onChange={(e) => setFormData(prev => ({ ...prev, fontColor: e.target.value }))}
                    className="w-20"
                  />
                  <Input
                    value={formData.fontColor}
                    onChange={(e) => setFormData(prev => ({ ...prev, fontColor: e.target.value }))}
                    placeholder="#ffffff"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="border-color">Border Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="border-color"
                    type="color"
                    value={formData.borderColor}
                    onChange={(e) => setFormData(prev => ({ ...prev, borderColor: e.target.value }))}
                    className="w-20"
                  />
                  <Input
                    value={formData.borderColor}
                    onChange={(e) => setFormData(prev => ({ ...prev, borderColor: e.target.value }))}
                    placeholder="#2563eb"
                  />
                </div>
              </div>
            </div>

            {/* Button Preview */}
            <div className="p-4 border rounded-lg bg-gray-50">
              <Label className="text-sm font-medium text-gray-700 mb-2 block">Button Preview</Label>
              <Button
                style={{
                  backgroundColor: formData.buttonColor,
                  color: formData.fontColor,
                  borderColor: formData.borderColor
                }}
                className="border"
              >
                Search Prescription
              </Button>
            </div>
          </TabsContent>

          <TabsContent value="background" className="space-y-4">
            <div className="space-y-2">
              <Label>Background Type</Label>
              <Select 
                value={formData.backgroundType} 
                onValueChange={(value: 'color' | 'gradient' | 'image' | 'video') => 
                  setFormData(prev => ({ ...prev, backgroundType: value }))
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

            {formData.backgroundType === 'color' && (
              <div className="space-y-2">
                <Label htmlFor="bg-color">Background Color</Label>
                <div className="flex gap-2">
                  <Input
                    id="bg-color"
                    type="color"
                    value={formData.backgroundValue}
                    onChange={(e) => setFormData(prev => ({ ...prev, backgroundValue: e.target.value }))}
                    className="w-20"
                  />
                  <Input
                    value={formData.backgroundValue}
                    onChange={(e) => setFormData(prev => ({ ...prev, backgroundValue: e.target.value }))}
                    placeholder="#f8fafc"
                  />
                </div>
              </div>
            )}

            {formData.backgroundType === 'gradient' && (
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="gradient">Gradient CSS</Label>
                  <Textarea
                    id="gradient"
                    value={formData.backgroundValue}
                    onChange={(e) => setFormData(prev => ({ ...prev, backgroundValue: e.target.value }))}
                    placeholder="linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)"
                    rows={2}
                  />
                </div>
                
                <div className="space-y-2">
                  <Label>Gradient Presets</Label>
                  <div className="grid grid-cols-2 gap-2">
                    {gradientPresets.map((gradient, index) => (
                      <button
                        key={index}
                        onClick={() => setFormData(prev => ({ ...prev, backgroundValue: gradient }))}
                        className="h-12 rounded border-2 border-gray-200 hover:border-gray-400 transition-colors"
                        style={{ background: gradient }}
                      />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {(formData.backgroundType === 'image' || formData.backgroundType === 'video') && (
              <div className="space-y-2">
                <Label htmlFor="media-url">Media URL</Label>
                <Input
                  id="media-url"
                  value={formData.backgroundValue}
                  onChange={(e) => setFormData(prev => ({ ...prev, backgroundValue: e.target.value }))}
                  placeholder={`Enter ${formData.backgroundType} URL`}
                />
              </div>
            )}

            {/* Background Preview */}
            <div className="p-4 border rounded-lg bg-gray-50">
              <Label className="text-sm font-medium text-gray-700 mb-2 block">Background Preview</Label>
              <div 
                className="h-24 rounded border-2 border-dashed border-gray-300"
                style={{
                  background: formData.backgroundType === 'color' || formData.backgroundType === 'gradient' 
                    ? formData.backgroundValue 
                    : formData.backgroundType === 'image' 
                    ? `url(${formData.backgroundValue}) center/cover` 
                    : '#f8fafc'
                }}
              />
            </div>
          </TabsContent>
        </Tabs>

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave}>
            Save Changes
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
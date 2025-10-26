import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Slider } from '@/components/ui/slider';
import { 
  Palette,
  Layout,
  Settings,
  Eye,
  Save,
  RotateCcw,
  Download,
  Upload,
  Monitor,
  Tablet,
  Smartphone,
  Calendar,
  Clock,
  Users,
  Stethoscope,
  Heart,
  Baby,
  User,
  Star,
  MapPin,
  Phone,
  Mail,
  Plus,
  Trash2,
  Edit3
} from 'lucide-react';
import { bookingSectionService, BookingSectionConfig, ServiceOption, DoctorProfile } from '@/lib/booking-section';

interface ColorPickerProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
}

function ColorPicker({ label, value, onChange }: ColorPickerProps) {
  return (
    <div className="space-y-2">
      <Label>{label}</Label>
      <div className="flex items-center space-x-2">
        <div 
          className="w-10 h-10 rounded-lg border-2 border-gray-300 cursor-pointer"
          style={{ backgroundColor: value }}
          onClick={() => {
            const input = document.createElement('input');
            input.type = 'color';
            input.value = value;
            input.onchange = (e) => onChange((e.target as HTMLInputElement).value);
            input.click();
          }}
        />
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#000000"
          className="flex-1"
        />
      </div>
    </div>
  );
}

interface ServiceEditorProps {
  service: ServiceOption | null;
  onSave: (service: ServiceOption) => void;
  onCancel: () => void;
  isNew?: boolean;
}

function ServiceEditor({ service, onSave, onCancel, isNew = false }: ServiceEditorProps) {
  const [editingService, setEditingService] = useState<Partial<ServiceOption>>(
    service || {
      name: '',
      description: '',
      duration: 30,
      price: 0,
      currency: 'PKR',
      category: 'General',
      available: true,
      icon: 'stethoscope'
    }
  );

  const iconOptions = [
    { value: 'stethoscope', label: 'Stethoscope', icon: Stethoscope },
    { value: 'heart', label: 'Heart', icon: Heart },
    { value: 'baby', label: 'Baby', icon: Baby },
    { value: 'user', label: 'Doctor', icon: User }
  ];

  const handleSave = () => {
    if (!editingService.name || !editingService.description) {
      alert('Please fill in all required fields');
      return;
    }

    const serviceToSave: ServiceOption = {
      id: service?.id || `service_${Date.now()}`,
      name: editingService.name!,
      description: editingService.description!,
      duration: editingService.duration || 30,
      price: editingService.price || 0,
      currency: editingService.currency || 'PKR',
      category: editingService.category || 'General',
      available: editingService.available !== undefined ? editingService.available : true,
      icon: editingService.icon || 'stethoscope',
      image: editingService.image
    };

    onSave(serviceToSave);
  };

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>{isNew ? 'Add New Service' : 'Edit Service'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="serviceName">Service Name *</Label>
            <Input
              id="serviceName"
              value={editingService.name || ''}
              onChange={(e) => setEditingService({ ...editingService, name: e.target.value })}
              placeholder="e.g., General Consultation"
            />
          </div>
          
          <div>
            <Label htmlFor="serviceCategory">Category</Label>
            <Select
              value={editingService.category || 'General'}
              onValueChange={(value) => setEditingService({ ...editingService, category: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="General">General</SelectItem>
                <SelectItem value="Specialist">Specialist</SelectItem>
                <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                <SelectItem value="Cardiology">Cardiology</SelectItem>
                <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                <SelectItem value="Dermatology">Dermatology</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label htmlFor="serviceDescription">Description *</Label>
          <Textarea
            id="serviceDescription"
            value={editingService.description || ''}
            onChange={(e) => setEditingService({ ...editingService, description: e.target.value })}
            placeholder="Describe the service..."
            rows={3}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <Label htmlFor="serviceDuration">Duration (minutes)</Label>
            <Input
              id="serviceDuration"
              type="number"
              value={editingService.duration || 30}
              onChange={(e) => setEditingService({ ...editingService, duration: parseInt(e.target.value) })}
              min="15"
              max="180"
            />
          </div>
          
          <div>
            <Label htmlFor="servicePrice">Price</Label>
            <Input
              id="servicePrice"
              type="number"
              value={editingService.price || 0}
              onChange={(e) => setEditingService({ ...editingService, price: parseInt(e.target.value) })}
              min="0"
            />
          </div>
          
          <div>
            <Label htmlFor="serviceCurrency">Currency</Label>
            <Select
              value={editingService.currency || 'PKR'}
              onValueChange={(value) => setEditingService({ ...editingService, currency: value })}
            >
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PKR">PKR</SelectItem>
                <SelectItem value="USD">USD</SelectItem>
                <SelectItem value="EUR">EUR</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div>
          <Label>Icon</Label>
          <div className="grid grid-cols-4 gap-2 mt-2">
            {iconOptions.map((option) => {
              const IconComponent = option.icon;
              return (
                <Button
                  key={option.value}
                  variant={editingService.icon === option.value ? "default" : "outline"}
                  className="h-12"
                  onClick={() => setEditingService({ ...editingService, icon: option.value })}
                >
                  <IconComponent className="h-5 w-5" />
                </Button>
              );
            })}
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Switch
            id="serviceAvailable"
            checked={editingService.available !== undefined ? editingService.available : true}
            onCheckedChange={(checked) => setEditingService({ ...editingService, available: checked })}
          />
          <Label htmlFor="serviceAvailable">Service Available</Label>
        </div>

        <div className="flex gap-2 pt-4">
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save Service
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

interface DoctorEditorProps {
  doctor: DoctorProfile | null;
  onSave: (doctor: DoctorProfile) => void;
  onCancel: () => void;
  isNew?: boolean;
}

function DoctorEditor({ doctor, onSave, onCancel, isNew = false }: DoctorEditorProps) {
  const [editingDoctor, setEditingDoctor] = useState<Partial<DoctorProfile>>(
    doctor || {
      name: '',
      title: '',
      specialization: [],
      rating: 5.0,
      experience: 0,
      languages: ['English'],
      availability: {},
      services: []
    }
  );

  const services = bookingSectionService.getServices();
  const daysOfWeek = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

  const handleSave = () => {
    if (!editingDoctor.name || !editingDoctor.title) {
      alert('Please fill in all required fields');
      return;
    }

    const doctorToSave: DoctorProfile = {
      id: doctor?.id || `doctor_${Date.now()}`,
      name: editingDoctor.name!,
      title: editingDoctor.title!,
      specialization: editingDoctor.specialization || [],
      photo: editingDoctor.photo,
      rating: editingDoctor.rating || 5.0,
      experience: editingDoctor.experience || 0,
      languages: editingDoctor.languages || ['English'],
      availability: editingDoctor.availability || {},
      services: editingDoctor.services || []
    };

    onSave(doctorToSave);
  };

  const updateAvailability = (day: string, field: 'start' | 'end', value: string) => {
    const availability = { ...editingDoctor.availability };
    if (!availability[day]) {
      availability[day] = { start: '09:00', end: '17:00' };
    }
    availability[day][field] = value;
    setEditingDoctor({ ...editingDoctor, availability });
  };

  const toggleDayAvailability = (day: string, enabled: boolean) => {
    const availability = { ...editingDoctor.availability };
    if (enabled) {
      availability[day] = { start: '09:00', end: '17:00' };
    } else {
      delete availability[day];
    }
    setEditingDoctor({ ...editingDoctor, availability });
  };

  return (
    <Card className="mb-4">
      <CardHeader>
        <CardTitle>{isNew ? 'Add New Doctor' : 'Edit Doctor'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="doctorName">Doctor Name *</Label>
            <Input
              id="doctorName"
              value={editingDoctor.name || ''}
              onChange={(e) => setEditingDoctor({ ...editingDoctor, name: e.target.value })}
              placeholder="e.g., Dr. John Smith"
            />
          </div>
          
          <div>
            <Label htmlFor="doctorTitle">Title *</Label>
            <Input
              id="doctorTitle"
              value={editingDoctor.title || ''}
              onChange={(e) => setEditingDoctor({ ...editingDoctor, title: e.target.value })}
              placeholder="e.g., MBBS, FCPS"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label htmlFor="doctorExperience">Experience (years)</Label>
            <Input
              id="doctorExperience"
              type="number"
              value={editingDoctor.experience || 0}
              onChange={(e) => setEditingDoctor({ ...editingDoctor, experience: parseInt(e.target.value) })}
              min="0"
              max="50"
            />
          </div>
          
          <div>
            <Label htmlFor="doctorRating">Rating</Label>
            <Input
              id="doctorRating"
              type="number"
              step="0.1"
              value={editingDoctor.rating || 5.0}
              onChange={(e) => setEditingDoctor({ ...editingDoctor, rating: parseFloat(e.target.value) })}
              min="1"
              max="5"
            />
          </div>
        </div>

        <div>
          <Label>Specializations</Label>
          <Input
            value={editingDoctor.specialization?.join(', ') || ''}
            onChange={(e) => setEditingDoctor({ 
              ...editingDoctor, 
              specialization: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
            })}
            placeholder="e.g., General Medicine, Internal Medicine"
          />
        </div>

        <div>
          <Label>Languages</Label>
          <Input
            value={editingDoctor.languages?.join(', ') || ''}
            onChange={(e) => setEditingDoctor({ 
              ...editingDoctor, 
              languages: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
            })}
            placeholder="e.g., English, Urdu"
          />
        </div>

        <div>
          <Label>Services</Label>
          <div className="grid grid-cols-2 gap-2 mt-2">
            {services.map((service) => (
              <div key={service.id} className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id={`service-${service.id}`}
                  checked={editingDoctor.services?.includes(service.id) || false}
                  onChange={(e) => {
                    const services = editingDoctor.services || [];
                    if (e.target.checked) {
                      setEditingDoctor({ 
                        ...editingDoctor, 
                        services: [...services, service.id]
                      });
                    } else {
                      setEditingDoctor({ 
                        ...editingDoctor, 
                        services: services.filter(s => s !== service.id)
                      });
                    }
                  }}
                  className="rounded"
                />
                <Label htmlFor={`service-${service.id}`} className="text-sm">
                  {service.name}
                </Label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label>Availability</Label>
          <div className="space-y-3 mt-2">
            {daysOfWeek.map((day) => {
              const isAvailable = !!editingDoctor.availability?.[day];
              const dayAvailability = editingDoctor.availability?.[day];
              
              return (
                <div key={day} className="flex items-center space-x-4">
                  <div className="w-20">
                    <Switch
                      checked={isAvailable}
                      onCheckedChange={(checked) => toggleDayAvailability(day, checked)}
                    />
                    <Label className="text-sm capitalize">{day}</Label>
                  </div>
                  
                  {isAvailable && (
                    <>
                      <div>
                        <Input
                          type="time"
                          value={dayAvailability?.start || '09:00'}
                          onChange={(e) => updateAvailability(day, 'start', e.target.value)}
                          className="w-24"
                        />
                      </div>
                      <span>to</span>
                      <div>
                        <Input
                          type="time"
                          value={dayAvailability?.end || '17:00'}
                          onChange={(e) => updateAvailability(day, 'end', e.target.value)}
                          className="w-24"
                        />
                      </div>
                    </>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2 pt-4">
          <Button onClick={handleSave}>
            <Save className="mr-2 h-4 w-4" />
            Save Doctor
          </Button>
          <Button variant="outline" onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default function BookingSectionCustomizer() {
  const [config, setConfig] = useState<BookingSectionConfig>(bookingSectionService.getConfig());
  const [services, setServices] = useState<ServiceOption[]>(bookingSectionService.getServices());
  const [doctors, setDoctors] = useState<DoctorProfile[]>(bookingSectionService.getDoctors());
  const [previewDevice, setPreviewDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [editingService, setEditingService] = useState<ServiceOption | null>(null);
  const [editingDoctor, setEditingDoctor] = useState<DoctorProfile | null>(null);
  const [isAddingService, setIsAddingService] = useState(false);
  const [isAddingDoctor, setIsAddingDoctor] = useState(false);

  useEffect(() => {
    const handleConfigUpdate = () => {
      setConfig(bookingSectionService.getConfig());
    };

    const handleServicesUpdate = () => {
      setServices(bookingSectionService.getServices());
    };

    const handleDoctorsUpdate = () => {
      setDoctors(bookingSectionService.getDoctors());
    };

    window.addEventListener('bookingSectionConfigUpdated', handleConfigUpdate);
    window.addEventListener('bookingServicesUpdated', handleServicesUpdate);
    window.addEventListener('bookingDoctorsUpdated', handleDoctorsUpdate);

    return () => {
      window.removeEventListener('bookingSectionConfigUpdated', handleConfigUpdate);
      window.removeEventListener('bookingServicesUpdated', handleServicesUpdate);
      window.removeEventListener('bookingDoctorsUpdated', handleDoctorsUpdate);
    };
  }, []);

  const updateConfig = (updates: Partial<BookingSectionConfig>) => {
    const newConfig = { ...config, ...updates };
    setConfig(newConfig);
    bookingSectionService.saveConfig(updates);
  };

  const updateColorScheme = (key: keyof BookingSectionConfig['colorScheme'], value: string) => {
    updateConfig({
      colorScheme: {
        ...config.colorScheme,
        [key]: value
      }
    });
  };

  const updateContent = (key: keyof BookingSectionConfig['content'], value: string | string[]) => {
    updateConfig({
      content: {
        ...config.content,
        [key]: value
      }
    });
  };

  const updateBookingSettings = (key: keyof BookingSectionConfig['booking'], value: any) => {
    updateConfig({
      booking: {
        ...config.booking,
        [key]: value
      }
    });
  };

  const handleSaveService = (service: ServiceOption) => {
    let updatedServices;
    if (isAddingService) {
      updatedServices = [...services, service];
    } else {
      updatedServices = services.map(s => s.id === service.id ? service : s);
    }
    
    setServices(updatedServices);
    bookingSectionService.saveServices(updatedServices);
    setEditingService(null);
    setIsAddingService(false);
  };

  const handleDeleteService = (id: string) => {
    if (confirm('Are you sure you want to delete this service?')) {
      const updatedServices = services.filter(s => s.id !== id);
      setServices(updatedServices);
      bookingSectionService.saveServices(updatedServices);
    }
  };

  const handleSaveDoctor = (doctor: DoctorProfile) => {
    let updatedDoctors;
    if (isAddingDoctor) {
      updatedDoctors = [...doctors, doctor];
    } else {
      updatedDoctors = doctors.map(d => d.id === doctor.id ? doctor : d);
    }
    
    setDoctors(updatedDoctors);
    bookingSectionService.saveDoctors(updatedDoctors);
    setEditingDoctor(null);
    setIsAddingDoctor(false);
  };

  const handleDeleteDoctor = (id: string) => {
    if (confirm('Are you sure you want to delete this doctor?')) {
      const updatedDoctors = doctors.filter(d => d.id !== id);
      setDoctors(updatedDoctors);
      bookingSectionService.saveDoctors(updatedDoctors);
    }
  };

  const handleExport = () => {
    const exportData = bookingSectionService.exportConfig();
    const blob = new Blob([exportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `booking-section-config-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleImport = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const content = e.target?.result as string;
        const success = bookingSectionService.importConfig(content);
        if (success) {
          alert('Configuration imported successfully!');
          setConfig(bookingSectionService.getConfig());
          setServices(bookingSectionService.getServices());
          setDoctors(bookingSectionService.getDoctors());
        } else {
          alert('Failed to import configuration. Please check the file format.');
        }
      };
      reader.readAsText(file);
    }
  };

  const handleReset = () => {
    if (confirm('Are you sure you want to reset all settings to defaults? This cannot be undone.')) {
      bookingSectionService.resetToDefaults();
      setConfig(bookingSectionService.getConfig());
      setServices(bookingSectionService.getServices());
      setDoctors(bookingSectionService.getDoctors());
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Booking Section Customizer</h1>
          <p className="text-gray-600">Customize the appointment booking section design and functionality</p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="mr-2 h-4 w-4" />
            Export
          </Button>
          <Button variant="outline" onClick={() => document.getElementById('import-file')?.click()}>
            <Upload className="mr-2 h-4 w-4" />
            Import
          </Button>
          <input
            id="import-file"
            type="file"
            accept=".json"
            onChange={handleImport}
            className="hidden"
          />
          <Button variant="outline" onClick={handleReset}>
            <RotateCcw className="mr-2 h-4 w-4" />
            Reset
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Configuration Panel */}
        <div className="space-y-6">
          <Tabs defaultValue="design" className="space-y-4">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="design">
                <Palette className="mr-2 h-4 w-4" />
                Design
              </TabsTrigger>
              <TabsTrigger value="content">
                <Layout className="mr-2 h-4 w-4" />
                Content
              </TabsTrigger>
              <TabsTrigger value="services">
                <Stethoscope className="mr-2 h-4 w-4" />
                Services
              </TabsTrigger>
              <TabsTrigger value="doctors">
                <Users className="mr-2 h-4 w-4" />
                Doctors
              </TabsTrigger>
            </TabsList>

            <TabsContent value="design" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Visual Design</CardTitle>
                  <CardDescription>Customize colors, layout, and visual elements</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label>Layout Style</Label>
                    <Select
                      value={config.layout}
                      onValueChange={(value: any) => updateConfig({ layout: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="single-step">Single Step</SelectItem>
                        <SelectItem value="multi-step">Multi Step</SelectItem>
                        <SelectItem value="wizard">Wizard</SelectItem>
                        <SelectItem value="tabs">Tabs</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label>Theme</Label>
                    <Select
                      value={config.theme}
                      onValueChange={(value: any) => updateConfig({ theme: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="modern">Modern</SelectItem>
                        <SelectItem value="classic">Classic</SelectItem>
                        <SelectItem value="minimal">Minimal</SelectItem>
                        <SelectItem value="medical">Medical</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <ColorPicker
                      label="Primary Color"
                      value={config.colorScheme.primary}
                      onChange={(value) => updateColorScheme('primary', value)}
                    />
                    <ColorPicker
                      label="Secondary Color"
                      value={config.colorScheme.secondary}
                      onChange={(value) => updateColorScheme('secondary', value)}
                    />
                    <ColorPicker
                      label="Accent Color"
                      value={config.colorScheme.accent}
                      onChange={(value) => updateColorScheme('accent', value)}
                    />
                    <ColorPicker
                      label="Background Color"
                      value={config.colorScheme.background}
                      onChange={(value) => updateColorScheme('background', value)}
                    />
                  </div>

                  <div>
                    <Label>Background Type</Label>
                    <Select
                      value={config.background.type}
                      onValueChange={(value: any) => updateConfig({
                        background: { ...config.background, type: value }
                      })}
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

                  {config.background.type === 'gradient' && (
                    <div>
                      <Label>Gradient</Label>
                      <Input
                        value={config.background.value}
                        onChange={(e) => updateConfig({
                          background: { ...config.background, value: e.target.value }
                        })}
                        placeholder="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                      />
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Booking Settings</CardTitle>
                  <CardDescription>Configure booking behavior and features</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <Label>Enable Multi-Step Process</Label>
                    <Switch
                      checked={config.booking.enableMultiStep}
                      onCheckedChange={(checked) => updateBookingSettings('enableMultiStep', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Show Progress Indicator</Label>
                    <Switch
                      checked={config.booking.showProgress}
                      onCheckedChange={(checked) => updateBookingSettings('showProgress', checked)}
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label>Enable Time Slots</Label>
                    <Switch
                      checked={config.booking.enableTimeSlots}
                      onCheckedChange={(checked) => updateBookingSettings('enableTimeSlots', checked)}
                    />
                  </div>

                  <div>
                    <Label>Slot Duration (minutes)</Label>
                    <Slider
                      value={[config.booking.slotDuration]}
                      onValueChange={([value]) => updateBookingSettings('slotDuration', value)}
                      min={15}
                      max={120}
                      step={15}
                      className="mt-2"
                    />
                    <div className="text-sm text-gray-500 mt-1">
                      {config.booking.slotDuration} minutes
                    </div>
                  </div>

                  <div>
                    <Label>Advance Booking Days</Label>
                    <Slider
                      value={[config.booking.advanceBookingDays]}
                      onValueChange={([value]) => updateBookingSettings('advanceBookingDays', value)}
                      min={1}
                      max={90}
                      step={1}
                      className="mt-2"
                    />
                    <div className="text-sm text-gray-500 mt-1">
                      {config.booking.advanceBookingDays} days
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="content" className="space-y-4">
              <Card>
                <CardHeader>
                  <CardTitle>Content Settings</CardTitle>
                  <CardDescription>Customize text content and messaging</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="sectionTitle">Section Title</Label>
                    <Input
                      id="sectionTitle"
                      value={config.content.title}
                      onChange={(e) => updateContent('title', e.target.value)}
                      placeholder="Book Your Appointment"
                    />
                  </div>

                  <div>
                    <Label htmlFor="sectionSubtitle">Subtitle</Label>
                    <Input
                      id="sectionSubtitle"
                      value={config.content.subtitle}
                      onChange={(e) => updateContent('subtitle', e.target.value)}
                      placeholder="Schedule your visit with our expert medical team"
                    />
                  </div>

                  <div>
                    <Label htmlFor="sectionDescription">Description</Label>
                    <Textarea
                      id="sectionDescription"
                      value={config.content.description}
                      onChange={(e) => updateContent('description', e.target.value)}
                      placeholder="Describe the booking process..."
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label htmlFor="ctaText">Call-to-Action Text</Label>
                    <Input
                      id="ctaText"
                      value={config.content.ctaText}
                      onChange={(e) => updateContent('ctaText', e.target.value)}
                      placeholder="Book Now"
                    />
                  </div>

                  <div>
                    <Label htmlFor="successMessage">Success Message</Label>
                    <Textarea
                      id="successMessage"
                      value={config.content.successMessage}
                      onChange={(e) => updateContent('successMessage', e.target.value)}
                      placeholder="Your appointment has been successfully booked!"
                      rows={2}
                    />
                  </div>

                  <div>
                    <Label>Features List</Label>
                    <Textarea
                      value={config.content.features.join('\n')}
                      onChange={(e) => updateContent('features', e.target.value.split('\n').filter(Boolean))}
                      placeholder="Expert Medical Care&#10;Modern Facilities&#10;Convenient Scheduling"
                      rows={4}
                    />
                    <div className="text-sm text-gray-500 mt-1">
                      Enter one feature per line
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="services" className="space-y-4">
              {(isAddingService || editingService) && (
                <ServiceEditor
                  service={editingService}
                  onSave={handleSaveService}
                  onCancel={() => {
                    setEditingService(null);
                    setIsAddingService(false);
                  }}
                  isNew={isAddingService}
                />
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Services Management
                    <Button onClick={() => setIsAddingService(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Service
                    </Button>
                  </CardTitle>
                  <CardDescription>Manage available services and their details</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {services.map((service) => (
                      <div key={service.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            {service.icon === 'stethoscope' && <Stethoscope className="h-5 w-5 text-blue-600" />}
                            {service.icon === 'heart' && <Heart className="h-5 w-5 text-red-600" />}
                            {service.icon === 'baby' && <Baby className="h-5 w-5 text-pink-600" />}
                            {service.icon === 'user' && <User className="h-5 w-5 text-green-600" />}
                          </div>
                          <div>
                            <h4 className="font-medium">{service.name}</h4>
                            <p className="text-sm text-gray-500">
                              {service.duration} min • {service.price} {service.currency}
                            </p>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge variant={service.available ? "default" : "secondary"}>
                            {service.available ? 'Available' : 'Unavailable'}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingService(service)}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteService(service.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="doctors" className="space-y-4">
              {(isAddingDoctor || editingDoctor) && (
                <DoctorEditor
                  doctor={editingDoctor}
                  onSave={handleSaveDoctor}
                  onCancel={() => {
                    setEditingDoctor(null);
                    setIsAddingDoctor(false);
                  }}
                  isNew={isAddingDoctor}
                />
              )}

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    Doctors Management
                    <Button onClick={() => setIsAddingDoctor(true)}>
                      <Plus className="mr-2 h-4 w-4" />
                      Add Doctor
                    </Button>
                  </CardTitle>
                  <CardDescription>Manage doctor profiles and availability</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {doctors.map((doctor) => (
                      <div key={doctor.id} className="flex items-center justify-between p-4 border rounded-lg">
                        <div className="flex items-center space-x-3">
                          <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                            <User className="h-6 w-6 text-gray-600" />
                          </div>
                          <div>
                            <h4 className="font-medium">{doctor.name}</h4>
                            <p className="text-sm text-gray-500">{doctor.title}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <div className="flex items-center">
                                <Star className="h-3 w-3 text-yellow-400 fill-current" />
                                <span className="text-xs text-gray-500 ml-1">{doctor.rating}</span>
                              </div>
                              <span className="text-xs text-gray-400">•</span>
                              <span className="text-xs text-gray-500">{doctor.experience} years</span>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Badge variant="outline">
                            {doctor.specialization.join(', ')}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => setEditingDoctor(doctor)}
                          >
                            <Edit3 className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteDoctor(doctor.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>

        {/* Preview Panel */}
        <div className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Live Preview
                <div className="flex items-center space-x-2">
                  <Button
                    variant={previewDevice === 'desktop' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewDevice('desktop')}
                  >
                    <Monitor className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={previewDevice === 'tablet' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewDevice('tablet')}
                  >
                    <Tablet className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={previewDevice === 'mobile' ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setPreviewDevice('mobile')}
                  >
                    <Smartphone className="h-4 w-4" />
                  </Button>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`mx-auto border rounded-lg overflow-hidden ${
                previewDevice === 'desktop' ? 'w-full' :
                previewDevice === 'tablet' ? 'w-96' : 'w-80'
              }`}>
                <div 
                  className="p-6 min-h-96"
                  style={{
                    background: config.background.type === 'gradient' ? config.background.value : config.colorScheme.background,
                    color: config.colorScheme.text
                  }}
                >
                  <div className="text-center mb-8">
                    <h2 className="text-3xl font-bold mb-2" style={{ color: config.colorScheme.primary }}>
                      {config.content.title}
                    </h2>
                    <p className="text-lg mb-4" style={{ color: config.colorScheme.secondary }}>
                      {config.content.subtitle}
                    </p>
                    <p className="text-sm">
                      {config.content.description}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
                    {config.content.features.map((feature, index) => (
                      <div key={index} className="flex items-center space-x-2">
                        <div 
                          className="w-2 h-2 rounded-full"
                          style={{ backgroundColor: config.colorScheme.accent }}
                        />
                        <span className="text-sm">{feature}</span>
                      </div>
                    ))}
                  </div>

                  <div className="text-center">
                    <Button 
                      style={{ 
                        backgroundColor: config.colorScheme.primary,
                        color: 'white'
                      }}
                      className="px-8 py-3"
                    >
                      {config.content.ctaText}
                    </Button>
                  </div>

                  {config.layout === 'multi-step' && config.booking.showProgress && (
                    <div className="mt-8">
                      <div className="flex items-center justify-center space-x-2">
                        {[1, 2, 3, 4].map((step) => (
                          <div key={step} className="flex items-center">
                            <div 
                              className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                                step === 1 ? 'text-white' : 'text-gray-400'
                              }`}
                              style={{ 
                                backgroundColor: step === 1 ? config.colorScheme.primary : '#e5e7eb'
                              }}
                            >
                              {step}
                            </div>
                            {step < 4 && (
                              <div 
                                className="w-8 h-0.5 mx-2"
                                style={{ backgroundColor: '#e5e7eb' }}
                              />
                            )}
                          </div>
                        ))}
                      </div>
                      <div className="text-center mt-2">
                        <span className="text-sm text-gray-500">Step 1 of 4: Select Service</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
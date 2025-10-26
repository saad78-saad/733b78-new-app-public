import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { 
  MapPin, 
  Phone, 
  Mail, 
  Clock, 
  Plus, 
  Edit3, 
  Trash2,
  Send,
  X,
  Palette
} from 'lucide-react';
import { AdminEditButton } from '@/components/admin/AdminEditButton';
import { ContactEditModal } from '@/components/modals/ContactEditModal';
import { ResponsiveBackgroundModal } from '@/components/modals/ResponsiveBackgroundModal';
import { clinicDataService, type ContactField } from '@/lib/clinic-data';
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

export function ContactSection() {
  const [contactFields, setContactFields] = useState<ContactField[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBackgroundManager, setShowBackgroundManager] = useState(false);
  const [contactForm, setContactForm] = useState({
    name: '',
    email: '',
    phone: '',
    message: ''
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'admin';

  // Use the enhanced responsive background hook
  const {
    backgrounds,
    currentBackground,
    backgroundKey,
    updateBackground,
    getBackgroundStyles
  } = useResponsiveBackground({
    storageKey: 'contact_section_background'
  });

  useEffect(() => {
    const loadContactFields = () => {
      setContactFields(clinicDataService.getContactFields());
    };

    loadContactFields();

    const handleStorageChange = () => {
      loadContactFields();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('contactFieldsUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('contactFieldsUpdated', handleStorageChange);
    };
  }, []);

  const handleSubmitContactForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      setContactForm({
        name: '',
        email: '',
        phone: '',
        message: ''
      });

      alert('Thank you for your message! We will get back to you soon.');
    } catch (error) {
      alert('Failed to send message. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditField = (e: React.MouseEvent, field: ContactField) => {
    e.preventDefault();
    e.stopPropagation();
    setShowEditModal(true);
  };

  const handleDeleteField = (e: React.MouseEvent, fieldId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this contact field?')) {
      clinicDataService.deleteContactField(fieldId);
      setContactFields(clinicDataService.getContactFields());
      window.dispatchEvent(new CustomEvent('contactFieldsUpdated'));
    }
  };

  const handleAddField = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setShowEditModal(true);
  };

  const handleSaveFields = (fields: ContactField[]) => {
    const currentFields = clinicDataService.getContactFields();
    
    currentFields.forEach(field => {
      if (!fields.find(f => f.id === field.id)) {
        clinicDataService.deleteContactField(field.id);
      }
    });

    fields.forEach(field => {
      const existingField = currentFields.find(f => f.id === field.id);
      if (existingField) {
        clinicDataService.updateContactField(field.id, field);
      } else {
        clinicDataService.addContactField(field);
      }
    });

    setContactFields(clinicDataService.getContactFields());
    setShowEditModal(false);
    
    window.dispatchEvent(new CustomEvent('contactFieldsUpdated'));
  };

  const handleClearText = (e: React.MouseEvent, fieldId: string, fieldType: 'label' | 'value') => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Are you sure you want to clear the ${fieldType}?`)) {
      const field = contactFields.find(f => f.id === fieldId);
      if (field) {
        const updates = { ...field };
        if (fieldType === 'label') {
          updates.label = '';
        } else {
          updates.value = '';
        }
        clinicDataService.updateContactField(fieldId, updates);
        setContactFields(clinicDataService.getContactFields());
        
        window.dispatchEvent(new CustomEvent('contactFieldsUpdated'));
      }
    }
  };

  const handleSaveBackground = (background: BackgroundConfig) => {
    try {
      // Update each screen size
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
      toast.textContent = 'Contact background updated successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving contact background:', error);
      alert('Failed to save background');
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

  const getFieldIcon = (type: string) => {
    switch (type) {
      case 'phone':
        return Phone;
      case 'email':
        return Mail;
      case 'address':
        return MapPin;
      default:
        return Clock;
    }
  };

  // Get the current background styles
  const sectionBackgroundStyles = getBackgroundStyles();

  return (
    <section 
      id="contact" 
      className="py-16 relative group overflow-hidden"
      key={backgroundKey}
      style={sectionBackgroundStyles}
    >
      {/* Video Background Layer */}
      {renderVideoBackground()}
      
      {/* Minimal Content Overlay */}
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
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddField}
            className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md"
            title="Add contact field"
          >
            <Plus className="h-3 w-3 mr-1" />
            Add Field
          </Button>
        </div>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4 drop-shadow-sm">
            Contact Information
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto drop-shadow-sm">
            Get in touch with us for appointments, inquiries, or any assistance you need.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div className="space-y-6">
            <h3 className="text-2xl font-semibold text-gray-900 mb-6 drop-shadow-sm">
              Get in Touch
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {contactFields.map((field) => {
                const IconComponent = getFieldIcon(field.type);
                return (
                  <Card key={field.id} className="group relative hover:shadow-md transition-shadow bg-white/95 backdrop-blur-sm">
                    {isAdmin && (
                      <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20 flex gap-1">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => handleEditField(e, field)}
                          className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md p-1"
                          title="Edit field"
                        >
                          <Edit3 className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => handleClearText(e, field.id, 'value')}
                          className="bg-white/90 hover:bg-yellow-50 border-gray-300 text-yellow-600 hover:text-yellow-700 shadow-sm hover:shadow-md p-1"
                          title="Clear text"
                        >
                          <X className="h-3 w-3" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={(e) => handleDeleteField(e, field.id)}
                          className="bg-white/90 hover:bg-red-50 border-gray-300 text-red-600 hover:text-red-700 shadow-sm hover:shadow-md p-1"
                          title="Delete field"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                    )}

                    <CardContent className="p-4">
                      <div className="flex items-center space-x-3">
                        <div className="flex-shrink-0">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <IconComponent className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-gray-900">
                            {field.label || 'No label'}
                          </p>
                          <p className="text-sm text-gray-600 truncate">
                            {field.value || 'No value'}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              {isAdmin && (
                <Card 
                  className="border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors duration-300 cursor-pointer bg-white/95 backdrop-blur-sm"
                  onClick={handleAddField}
                >
                  <CardContent className="p-4 flex items-center justify-center h-full min-h-[80px]">
                    <div className="text-center text-gray-500 hover:text-blue-600 transition-colors">
                      <Plus className="h-6 w-6 mx-auto mb-1" />
                      <p className="text-sm font-medium">Add Field</p>
                    </div>
                  </CardContent>
                </Card>
              )}
            </div>

            <Card className="bg-white/95 backdrop-blur-sm">
              <CardContent className="p-0">
                <div className="h-64 bg-gray-200 rounded-lg flex items-center justify-center">
                  <div className="text-center text-gray-500">
                    <MapPin className="h-12 w-12 mx-auto mb-2" />
                    <p className="text-sm">Interactive Map</p>
                    <p className="text-xs">Location will be displayed here</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div>
            <Card className="bg-white/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle>Send us a Message</CardTitle>
                <CardDescription>
                  Fill out the form below and we'll get back to you as soon as possible.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmitContactForm} className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="contact-name">Full Name</Label>
                      <Input
                        id="contact-name"
                        value={contactForm.name}
                        onChange={(e) => setContactForm(prev => ({ ...prev, name: e.target.value }))}
                        placeholder="Your full name"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contact-phone">Phone Number</Label>
                      <Input
                        id="contact-phone"
                        type="tel"
                        value={contactForm.phone}
                        onChange={(e) => setContactForm(prev => ({ ...prev, phone: e.target.value }))}
                        placeholder="Your phone number"
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-email">Email Address</Label>
                    <Input
                      id="contact-email"
                      type="email"
                      value={contactForm.email}
                      onChange={(e) => setContactForm(prev => ({ ...prev, email: e.target.value }))}
                      placeholder="your.email@example.com"
                      required
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="contact-message">Message</Label>
                    <Textarea
                      id="contact-message"
                      value={contactForm.message}
                      onChange={(e) => setContactForm(prev => ({ ...prev, message: e.target.value }))}
                      placeholder="How can we help you?"
                      rows={5}
                      required
                    />
                  </div>

                  <Button 
                    type="submit" 
                    className="w-full"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? (
                      <div className="flex items-center">
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                        Sending...
                      </div>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Message
                      </>
                    )}
                  </Button>
                </form>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Modals */}
      {isAdmin && (
        <>
          <ContactEditModal
            isOpen={showEditModal}
            onClose={() => setShowEditModal(false)}
            contactFields={contactFields}
            onSave={handleSaveFields}
          />

          {showBackgroundManager && (
            <ResponsiveBackgroundModal
              sectionId="Contact Section"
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
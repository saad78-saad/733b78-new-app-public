import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Plus, Edit3, Trash2, X, Image as ImageIcon } from 'lucide-react';
import { AdminEditButton } from '@/components/admin/AdminEditButton';
import { ServiceEditModal } from '@/components/modals/ServiceEditModal';
import { ResponsiveBackgroundModal } from '@/components/modals/ResponsiveBackgroundModal';
import { clinicDataService, type Service } from '@/lib/clinic-data';
import { authService } from '@/lib/auth';
import { useResponsiveBackground } from '@/hooks/useResponsiveBackground';
import { cn } from '@/lib/utils';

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

export function ServicesSection() {
  const [services, setServices] = useState<Service[]>([]);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [showBackgroundManager, setShowBackgroundManager] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'admin';

  const {
    backgrounds,
    currentBackground,
    backgroundKey,
    updateBackground,
    getBackgroundStyles
  } = useResponsiveBackground({
    storageKey: 'services_section_background'
  });

  useEffect(() => {
    console.log(' ServicesSection Debug Info:');
    console.log('- backgrounds:', backgrounds);
    console.log('- currentBackground:', currentBackground);
    console.log('- backgroundKey:', backgroundKey);
    console.log('- getBackgroundStyles():', getBackgroundStyles());
  }, [backgrounds, currentBackground, backgroundKey, getBackgroundStyles]);

  useEffect(() => {
    const loadData = () => {
      setServices(clinicDataService.getServices());
    };

    loadData();

    const handleStorageChange = () => {
      loadData();
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('servicesUpdated', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('servicesUpdated', handleStorageChange);
    };
  }, []);

  const handleAddService = (e?: React.MouseEvent) => {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }
    setEditingService(null);
    setShowEditModal(true);
  };

  const handleEditService = (e: React.MouseEvent, service: Service) => {
    e.preventDefault();
    e.stopPropagation();
    setEditingService(service);
    setShowEditModal(true);
  };

  const handleDeleteService = (e: React.MouseEvent, serviceId: string) => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm('Are you sure you want to delete this service?')) {
      clinicDataService.deleteService(serviceId);
      setServices(clinicDataService.getServices());
      window.dispatchEvent(new CustomEvent('servicesUpdated'));
    }
  };

  const handleClearText = (e: React.MouseEvent, serviceId: string, fieldType: 'name' | 'description') => {
    e.preventDefault();
    e.stopPropagation();
    if (confirm(`Are you sure you want to clear the ${fieldType}?`)) {
      const service = services.find(s => s.id === serviceId);
      if (service) {
        const updates = { ...service };
        if (fieldType === 'name') {
          updates.name = '';
        } else {
          updates.description = '';
        }
        clinicDataService.updateService(serviceId, updates);
        setServices(clinicDataService.getServices());
        window.dispatchEvent(new CustomEvent('servicesUpdated'));
      }
    }
  };

  const handleSaveService = async (serviceData: Omit<Service, 'id'>) => {
    setIsSaving(true);
    try {
      let success = false;
      
      if (editingService) {
        success = await clinicDataService.updateService(editingService.id, serviceData);
      } else {
        const newService = await clinicDataService.addService(serviceData);
        success = newService !== null;
      }
      
      if (success) {
        setServices(clinicDataService.getServices());
        setShowEditModal(false);
        setEditingService(null);
        window.dispatchEvent(new CustomEvent('servicesUpdated'));
        
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
        toast.textContent = editingService ? 'Service updated successfully!' : 'Service added successfully!';
        document.body.appendChild(toast);
        
        setTimeout(() => {
          if (document.body.contains(toast)) {
            document.body.removeChild(toast);
          }
        }, 3000);
      }
    } catch (error) {
      console.error('Error saving service:', error);
      alert('Failed to save service. Please try again with smaller images.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleBackgroundButtonClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log(' Background Button Clicked!');
    console.log('- Current showBackgroundManager:', showBackgroundManager);
    setShowBackgroundManager(true);
    console.log('- Setting showBackgroundManager to true');
  };

  const handleSaveBackground = (background: BackgroundConfig) => {
    try {
      console.log(' Saving background:', background);
      
      if (background.desktop) {
        console.log(' Updating desktop background:', background.desktop);
        updateBackground('desktop', background.desktop);
      }
      if (background.tablet) {
        console.log(' Updating tablet background:', background.tablet);
        updateBackground('tablet', background.tablet);
      }
      if (background.mobile) {
        console.log(' Updating mobile background:', background.mobile);
        updateBackground('mobile', background.mobile);
      }
      
      setShowBackgroundManager(false);
      
      const toast = document.createElement('div');
      toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-4 py-2 rounded-lg shadow-lg z-50';
      toast.textContent = 'Background updated successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
      
      console.log(' Background save completed');
    } catch (error) {
      console.error(' Error saving background:', error);
      alert('Failed to save background. Please try again.');
    }
  };

  const getServiceBackgroundStyle = (service: Service) => {
    if (!service.background) return {};
    
    switch (service.background.type) {
      case 'color':
        return { backgroundColor: service.background.value };
      case 'gradient':
        return { background: service.background.value };
      case 'image':
        return { 
          backgroundImage: `url(${service.background.value})`,
          backgroundSize: 'cover',
          backgroundPosition: 'center',
          backgroundRepeat: 'no-repeat'
        };
      default:
        return {};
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
        onError={(e) => {
          console.warn('Video background failed to load:', e);
        }}
      >
        <source src={currentBackground.value} type="video/mp4" />
      </video>
    );
  };

  const sectionBackgroundStyles = getBackgroundStyles();
  
  console.log(' Final section background styles:', sectionBackgroundStyles);

  return (
    <section 
      id="services" 
      className="py-16 relative overflow-hidden"
      key={`services-${backgroundKey}`}
      style={sectionBackgroundStyles}
    >
      {renderVideoBackground()}
      
      <div className="absolute inset-0 bg-white/5" />

      {isAdmin && (
        <div className="absolute top-4 right-4 z-30 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleBackgroundButtonClick}
            className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md"
            title="Manage background"
            style={{ pointerEvents: 'auto' }}
          >
            <ImageIcon className="h-3 w-3 mr-1" />
            Background
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddService}
            className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md"
            title="Add new service"
            style={{ pointerEvents: 'auto' }}
          >
            <Plus className="h-3 w-3 mr-1" />
            Add Service
          </Button>
        </div>
      )}

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 mb-4 drop-shadow-sm">
            Our Services
          </h2>
          <p className="text-lg text-gray-700 max-w-2xl mx-auto drop-shadow-sm">
            We provide comprehensive healthcare services with state-of-the-art facilities and experienced medical professionals.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6">
          {services.map((service) => (
            <div
              key={service.id}
              className="group relative"
              style={{
                width: service.size?.width || 'auto',
                height: service.size?.height || 'auto',
                minHeight: '200px'
              }}
            >
              <Card className="h-full overflow-hidden hover:shadow-lg transition-all duration-300 transform hover:scale-105 bg-white/95 backdrop-blur-sm">
                <div 
                  className="absolute inset-0 opacity-10"
                  style={getServiceBackgroundStyle(service)}
                />
                
                {isAdmin && (
                  <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-30 flex gap-1">
                    <button
                      onClick={(e) => handleEditService(e, service)}
                      className="bg-white/90 hover:bg-white border border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md p-1 rounded"
                      title="Edit service"
                      style={{ pointerEvents: 'auto' }}
                    >
                      <Edit3 className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => handleClearText(e, service.id, 'description')}
                      className="bg-white/90 hover:bg-yellow-50 border border-gray-300 text-yellow-600 hover:text-yellow-700 shadow-sm hover:shadow-md p-1 rounded"
                      title="Clear description"
                      style={{ pointerEvents: 'auto' }}
                    >
                      <X className="h-3 w-3" />
                    </button>
                    <button
                      onClick={(e) => handleDeleteService(e, service.id)}
                      className="bg-white/90 hover:bg-red-50 border border-gray-300 text-red-600 hover:text-red-700 shadow-sm hover:shadow-md p-1 rounded"
                      title="Delete service"
                      style={{ pointerEvents: 'auto' }}
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                )}

                <CardHeader className="relative z-10">
                  {service.icon && (
                    <div className="mb-3">
                      <img src={service.icon} alt={service.name} className="h-12 w-12 object-contain" />
                    </div>
                  )}
                  <CardTitle className="text-lg md:text-xl font-semibold text-gray-900">
                    {service.name || 'Untitled Service'}
                  </CardTitle>
                </CardHeader>
                
                <CardContent className="relative z-10">
                  <CardDescription className="text-gray-600 leading-relaxed text-sm md:text-base">
                    {service.description || 'No description available'}
                  </CardDescription>
                </CardContent>
              </Card>
            </div>
          ))}

          {isAdmin && (
            <Card 
              className="group relative overflow-hidden border-2 border-dashed border-gray-300 hover:border-blue-400 transition-colors duration-300 cursor-pointer min-h-[200px] flex items-center justify-center bg-white/95 backdrop-blur-sm"
              onClick={handleAddService}
            >
              <div className="text-center text-gray-500 group-hover:text-blue-600 transition-colors">
                <Plus className="h-8 md:h-12 w-8 md:w-12 mx-auto mb-3" />
                <p className="text-base md:text-lg font-medium">Add New Service</p>
                <p className="text-xs md:text-sm">Click to create a new service</p>
              </div>
            </Card>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="fixed bottom-4 left-4 bg-black/80 text-white p-2 rounded text-xs z-50 max-w-xs">
          <div>Background Key: {backgroundKey}</div>
          <div>Current BG Type: {currentBackground?.type || 'none'}</div>
          <div>Show Modal: {showBackgroundManager ? 'true' : 'false'}</div>
          <div>Background Value: {currentBackground?.value?.substring(0, 30) || 'none'}...</div>
        </div>
      )}

      {isAdmin && (
        <>
          <ServiceEditModal
            isOpen={showEditModal}
            onClose={() => {
              setShowEditModal(false);
              setEditingService(null);
            }}
            service={editingService}
            onSave={handleSaveService}
            isSaving={isSaving}
          />

          {showBackgroundManager && (
            <ResponsiveBackgroundModal
              sectionId="Services Section"
              currentBackground={backgrounds}
              onSave={handleSaveBackground}
              onClose={() => {
                console.log(' Closing background manager');
                setShowBackgroundManager(false);
              }}
            />
          )}
        </>
      )}
    </section>
  );
}
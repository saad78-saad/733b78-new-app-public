import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle, Calendar, Edit3, X, Palette } from 'lucide-react';
import { AdminEditButton } from '@/components/admin/AdminEditButton';
import { HeroEditModal } from '@/components/modals/HeroEditModal';
import { ResponsiveBackgroundModal } from '@/components/modals/ResponsiveBackgroundModal';
import { useClinicSettingsSync } from '@/hooks/useCrossTabSync';
import { authService } from '@/lib/auth';
import { useResponsiveBackground } from '@/hooks/useResponsiveBackground';
import { SafeComponent } from '@/components/ErrorBoundary';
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

export function HeroSection() {
  console.log(' HERO SECTION COMPONENT STARTING TO RENDER');
  
  const { data: clinicSettings, updateData: updateClinicSettings } = useClinicSettingsSync();
  const [showEditModal, setShowEditModal] = useState(false);
  const [showBackgroundManager, setShowBackgroundManager] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  
  const [user, setUser] = useState(() => {
    try {
      return authService.getCurrentUser();
    } catch (error) {
      console.warn('Error getting current user:', error);
      return null;
    }
  });
  
  const isAdmin = user?.role === 'admin';

  // Use the enhanced responsive background hook
  const {
    backgrounds,
    currentBackground,
    backgroundKey,
    updateBackground,
    getBackgroundStyles
  } = useResponsiveBackground({
    storageKey: 'hero_section_background'
  });

  console.log(' Hero Section - Current background:', currentBackground);
  console.log(' Hero Section - Background styles:', getBackgroundStyles());

  const handleWhatsAppClick = (e) => {
    try {
      e.preventDefault();
      console.log('WhatsApp button clicked');
      
      const clinicName = clinicSettings?.name || 'the clinic';
      const whatsappNumber = clinicSettings?.whatsappNumber || '';
      
      if (!whatsappNumber) {
        alert('WhatsApp number not configured. Please contact the clinic directly.');
        return;
      }
      
      const message = encodeURIComponent('Hello ' + clinicName + ', I would like to book an appointment.');
      const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
      
      if (cleanNumber) {
        window.open('https://wa.me/' + cleanNumber + '?text=' + message, '_blank');
      } else {
        alert('Invalid WhatsApp number. Please contact the clinic directly.');
      }
    } catch (error) {
      console.error('Error handling WhatsApp click:', error);
      alert('Unable to open WhatsApp. Please contact the clinic directly.');
    }
  };

  const handleBookAppointment = (e) => {
    try {
      e.preventDefault();
      console.log('Book appointment button clicked');
      
      const element = document.getElementById('book-appointment');
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      } else {
        window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
      }
    } catch (error) {
      console.error('Error handling book appointment click:', error);
    }
  };

  const handleEditClick = (e) => {
    try {
      e.preventDefault();
      e.stopPropagation();
      console.log('Hero edit button clicked');
      setShowEditModal(true);
    } catch (error) {
      console.error('Error handling edit click:', error);
    }
  };

  const handleClearText = (fieldType) => {
    try {
      if (confirm('Are you sure you want to clear the ' + fieldType + '?')) {
        const updates = { ...clinicSettings };
        if (fieldType === 'name') {
          updates.name = '';
        } else {
          updates.description = '';
        }
        
        updateClinicSettings(updates);
      }
    } catch (error) {
      console.error('Error clearing text:', error);
    }
  };

  const handleSaveSettings = async (updates) => {
    setIsSaving(true);
    try {
      const newSettings = { ...clinicSettings, ...updates };
      updateClinicSettings(newSettings);
      setShowEditModal(false);
      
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
      console.error('Error saving settings:', error);
      alert('Failed to save settings. Please try again.');
    } finally {
      setIsSaving(false);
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
      toast.textContent = 'Hero background updated successfully!';
      document.body.appendChild(toast);
      
      setTimeout(() => {
        if (document.body.contains(toast)) {
          document.body.removeChild(toast);
        }
      }, 3000);
    } catch (error) {
      console.error('Error saving hero background:', error);
      alert('Failed to save background');
    }
  };

  const safeClinicSettings = {
    name: clinicSettings?.name || 'CityCare Medical Center',
    description: clinicSettings?.description || 'Professional healthcare services with compassionate care',
    logo: clinicSettings?.logo || '',
    whatsappNumber: clinicSettings?.whatsappNumber || '',
    timings: {
      weekdays: clinicSettings?.timings?.weekdays || '9:00 AM - 6:00 PM',
      weekends: clinicSettings?.timings?.weekends || '10:00 AM - 4:00 PM'
    },
    heroBackground: clinicSettings?.heroBackground || { type: 'gradient', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }
  };

  console.log(' Clinic settings:', safeClinicSettings);
  console.log(' HERO SECTION ABOUT TO RENDER JSX');

  return (
    <section 
      id="hero" 
      className="w-full h-screen min-h-screen flex items-center justify-center relative overflow-hidden group"
      style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        display: 'flex !important',
        visibility: 'visible !important',
        opacity: '1 !important'
      }}
    >
      {console.log(' HERO SECTION JSX IS RENDERING')}
      
      {/* Temporary Debug Border */}
      <div className="absolute inset-0 border-4 border-red-500 pointer-events-none z-50" />
      
      {/* Content Overlay */}
      <div className="absolute inset-0 bg-black/10 z-1" />

      {/* Admin Controls - ALWAYS VISIBLE ON MOBILE */}
      {isAdmin && (
        <div className="absolute top-4 right-4 z-40 flex gap-2 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-opacity">
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowBackgroundManager(true)}
            className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md"
            title="Manage background"
          >
            <Palette className="h-3 w-3 mr-1" />
            <span className="hidden sm:inline">Background</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleEditClick}
            className="bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900 shadow-sm hover:shadow-md"
            title="Edit hero section"
          >
            <Edit3 className="h-3 w-3" />
            <span className="hidden sm:inline">Edit</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => handleClearText('description')}
            className="bg-white/90 hover:bg-yellow-50 border-gray-300 text-yellow-600 hover:text-yellow-700 shadow-sm hover:shadow-md"
            title="Clear description"
          >
            <X className="h-3 w-3" />
          </Button>
        </div>
      )}

      {/* Main Content */}
      <div className="relative z-20 text-center text-white px-4 sm:px-6 lg:px-8 max-w-4xl mx-auto w-full">
        {/* Logo */}
        {safeClinicSettings.logo && (
          <div className="mb-8 flex justify-center">
            <img 
              src={safeClinicSettings.logo} 
              alt={safeClinicSettings.name}
              className="h-20 w-20 sm:h-24 sm:w-24 object-contain rounded-full bg-white/10 p-4 shadow-lg"
              onError={(e) => {
                console.warn('Logo failed to load');
                (e.target as HTMLImageElement).style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Clinic Name */}
        <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold mb-6 leading-tight text-white drop-shadow-2xl">
          {safeClinicSettings.name}
        </h1>

        {/* Description */}
        <p className="text-lg sm:text-xl lg:text-2xl mb-8 leading-relaxed text-white/95 max-w-3xl mx-auto drop-shadow-lg">
          {safeClinicSettings.description}
        </p>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12">
          <Button
            onClick={handleWhatsAppClick}
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg font-semibold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 border-2 border-green-500"
          >
            <MessageCircle className="mr-2 h-5 w-5" />
            Chat on WhatsApp
          </Button>
          
          <Button
            onClick={handleBookAppointment}
            size="lg"
            variant="outline"
            className="bg-white/20 border-white/50 text-white hover:bg-white hover:text-gray-900 px-8 py-4 text-lg font-semibold rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 transform hover:scale-105 backdrop-blur-sm border-2"
          >
            <Calendar className="mr-2 h-5 w-5" />
            Book Appointment
          </Button>
        </div>

        {/* Clinic Hours */}
        <div className="text-center">
          <div className="inline-block bg-white/20 backdrop-blur-sm rounded-xl px-8 py-6 shadow-xl border border-white/30">
            <h3 className="text-xl font-semibold mb-3 text-white">Clinic Hours</h3>
            <div className="text-base text-white/90 space-y-1">
              <p><span className="font-medium">Weekdays:</span> {safeClinicSettings.timings.weekdays}</p>
              <p><span className="font-medium">Weekends:</span> {safeClinicSettings.timings.weekends}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Debug Info */}
      <div className="absolute bottom-4 left-4 bg-black/50 text-white p-2 rounded text-xs z-50">
        Hero Section Rendered 
      </div>

      {/* Modals */}
      {isAdmin && showEditModal && (
        <HeroEditModal
          isOpen={showEditModal}
          onClose={() => setShowEditModal(false)}
          clinicSettings={clinicSettings || safeClinicSettings}
          onSave={handleSaveSettings}
          isSaving={isSaving}
        />
      )}

      {isAdmin && showBackgroundManager && (
        <ResponsiveBackgroundModal
          sectionId="Hero Section"
          currentBackground={backgrounds}
          onSave={handleSaveBackground}
          onClose={() => setShowBackgroundManager(false)}
        />
      )}
    </section>
  );
}
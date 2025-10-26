import { useState, useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { HeroSectionSimple } from '@/components/landing/HeroSectionSimple';
import { HeroSectionTest } from '@/components/landing/HeroSectionTest';
import { ServicesSection } from '@/components/landing/ServicesSection';
import { PrescriptionSearchSection } from '@/components/landing/PrescriptionSearchSection';
import { ContactSection } from '@/components/landing/ContactSection';
import { BookAppointmentSection } from '@/components/landing/BookAppointmentSection';
import { PopupDisplay } from '@/components/popups/PopupDisplay';
import { LoadingScreen } from '@/components/ui/loading-screen';
import { FloatingActionButton } from '@/components/ui/floating-action-button';
import { ScrollProgress } from '@/components/ui/scroll-progress';
import { PWAInstallPrompt } from '@/components/ui/pwa-install-prompt';
import { ScrollToTop } from '@/components/ui/scroll-to-top';
import { BackgroundTestComponent } from '@/components/admin/BackgroundTestComponent';
import { clinicDataService } from '@/lib/clinic-data';
import { authService } from '@/lib/auth';

function App() {
  console.log(' APP COMPONENT STARTING');
  
  const [isLoading, setIsLoading] = useState(true);
  const [clinicSettings, setClinicSettings] = useState(null);
  const [showDebugTest, setShowDebugTest] = useState(false);
  const [useTestHero, setUseTestHero] = useState(false);
  
  const user = authService.getCurrentUser();
  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    console.log(' APP useEffect running');
    
    const loadClinicData = () => {
      try {
        const settings = clinicDataService.getClinicSettings();
        setClinicSettings(settings);
        console.log(' Clinic settings loaded:', settings);
      } catch (error) {
        console.error(' Error loading clinic settings:', error);
      }
    };

    loadClinicData();

    const timer = setTimeout(() => {
      console.log(' Loading timer finished, setting isLoading to false');
      setIsLoading(false);
    }, 100);

    return () => clearTimeout(timer);
  }, []);

  const handleWhatsAppClick = () => {
    try {
      const clinicName = clinicSettings?.name || 'the clinic';
      const whatsappNumber = clinicSettings?.whatsappNumber || '';
      
      if (!whatsappNumber) {
        alert('WhatsApp not configured. Please contact the clinic directly.');
        return;
      }
      
      const message = encodeURIComponent(`Hello ${clinicName}, I would like to book an appointment.`);
      const cleanNumber = whatsappNumber.replace(/[^0-9]/g, '');
      
      if (cleanNumber) {
        window.open(`https://wa.me/${cleanNumber}?text=${message}`, '_blank');
      } else {
        alert('Invalid WhatsApp number. Please contact the clinic directly.');
      }
    } catch (error) {
      console.error('Error handling WhatsApp click:', error);
      alert('Unable to open WhatsApp. Please contact the clinic directly.');
    }
  };

  const handleCallClick = () => {
    try {
      const phoneNumber = clinicSettings?.phoneNumber || clinicSettings?.whatsappNumber || '';
      
      if (!phoneNumber) {
        alert('Phone number not configured. Please contact the clinic directly.');
        return;
      }
      
      const cleanNumber = phoneNumber.replace(/[^0-9+]/g, '');
      if (cleanNumber) {
        window.open(`tel:${cleanNumber}`, '_self');
      } else {
        alert('Invalid phone number. Please contact the clinic directly.');
      }
    } catch (error) {
      console.error('Error handling call click:', error);
      alert('Unable to make call. Please contact the clinic directly.');
    }
  };

  const handleBookAppointment = () => {
    try {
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

  console.log(' APP RENDER - isLoading:', isLoading);

  return (
    <>
      {isLoading && (
        <LoadingScreen 
          isLoading={isLoading} 
          onComplete={() => {
            console.log(' LoadingScreen onComplete called');
            setIsLoading(false);
          }} 
        />
      )}
      
      {!isLoading && (
        <div className="min-h-screen bg-white w-full">
          {console.log(' MAIN CONTENT RENDERING')}
          
          <ScrollProgress />
          
          {/* Navbar - Fixed positioning */}
          <div className="relative z-50">
            <Navbar />
          </div>
          
          {/* Debug Test Component */}
          {isAdmin && showDebugTest && (
            <div className="fixed top-16 right-4 z-50 bg-white p-4 rounded-lg shadow-lg border">
              <BackgroundTestComponent />
              <button
                onClick={() => setShowDebugTest(false)}
                className="mt-2 px-3 py-1 bg-red-500 text-white rounded text-sm"
              >
                Close Test
              </button>
            </div>
          )}
          
          {/* Debug Controls */}
          {isAdmin && (
            <div className="fixed top-16 left-4 z-50 bg-black/80 text-white p-2 rounded text-xs space-y-1">
              <div>Admin Mode: Active</div>
              <div>User: {user?.name || 'Unknown'}</div>
              <button
                onClick={() => setShowDebugTest(!showDebugTest)}
                className="px-2 py-1 bg-blue-500 text-white rounded text-xs"
              >
                {showDebugTest ? 'Hide' : 'Show'} Upload Test
              </button>
              <button
                onClick={() => setUseTestHero(!useTestHero)}
                className="px-2 py-1 bg-red-500 text-white rounded text-xs"
              >
                {useTestHero ? 'Normal' : 'Test'} Hero
              </button>
            </div>
          )}
          
          {/* Main Content - Ensure proper layout */}
          <main className="w-full">
            {console.log(' MAIN TAG RENDERING - ABOUT TO RENDER HERO SECTION')}
            
            {/* Hero Section - Force visibility on all screen sizes */}
            <div 
              className="w-full block"
              style={{ 
                display: 'block !important',
                visibility: 'visible !important',
                opacity: '1 !important',
                minHeight: '100vh',
                position: 'relative',
                zIndex: 1
              }}
            >
              {console.log(' RENDERING HERO SECTION:', useTestHero ? 'TEST' : 'SIMPLE')}
              {useTestHero ? <HeroSectionTest /> : <HeroSectionSimple />}
            </div>
            
            <ServicesSection />
            <BookAppointmentSection />
            <PrescriptionSearchSection />
            <ContactSection />
          </main>

          <PopupDisplay />

          <FloatingActionButton
            onWhatsApp={handleWhatsAppClick}
            onCall={handleCallClick}
            onBookAppointment={handleBookAppointment}
          />

          <ScrollToTop />

          <PWAInstallPrompt />
        </div>
      )}
      
      <div className="fixed top-0 left-0 bg-black text-white p-2 text-xs z-[9999] max-w-xs">
        <div>App Loaded: {!isLoading ? ' ' : ' '}</div>
        <div>Hero: {!isLoading ? 'Should be visible' : 'Hidden by loading'}</div>
        <div>Screen: {typeof window !== 'undefined' ? `${window.innerWidth}x${window.innerHeight}` : 'Unknown'}</div>
        <div>Desktop: {typeof window !== 'undefined' && window.innerWidth >= 768 ? 'YES' : 'NO'}</div>
        <div>Test Hero: {useTestHero ? 'ON' : 'OFF'}</div>
      </div>
    </>
  );
}

export default App;
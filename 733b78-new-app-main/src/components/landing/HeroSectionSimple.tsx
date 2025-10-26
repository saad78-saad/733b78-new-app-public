import { Button } from '@/components/ui/button';
import { MessageCircle, Calendar } from 'lucide-react';

export function HeroSectionSimple() {
  console.log('🚀 SIMPLE HERO SECTION RENDERING');

  const handleWhatsAppClick = () => {
    window.open('https://wa.me/923001234567?text=Hello, I would like to book an appointment.', '_blank');
  };

  const handleBookAppointment = () => {
    const element = document.getElementById('book-appointment');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section 
      id="hero"
      className="w-full min-h-screen bg-gradient-to-br from-blue-600 to-purple-700 flex items-center justify-center text-white relative block"
      style={{
        minHeight: '100vh',
        height: '100vh',
        display: 'flex !important',
        alignItems: 'center',
        justifyContent: 'center',
        visibility: 'visible !important',
        opacity: '1 !important',
        position: 'relative',
        zIndex: 1
      }}
    >
      {console.log('🎯 HERO SECTION CONTENT RENDERING')}
      
      {/* Force visibility on all screen sizes */}
      <div 
        className="text-center px-4 max-w-4xl mx-auto z-10 relative w-full"
        style={{
          display: 'block !important',
          visibility: 'visible !important',
          opacity: '1 !important'
        }}
      >
        <h1 
          className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold mb-6 block"
          style={{
            display: 'block !important',
            visibility: 'visible !important',
            opacity: '1 !important'
          }}
        >
          CityCare Medical Center
        </h1>
        
        <p 
          className="text-lg sm:text-xl md:text-2xl mb-8 opacity-90 block"
          style={{
            display: 'block !important',
            visibility: 'visible !important',
            opacity: '0.9 !important'
          }}
        >
          Professional healthcare services with compassionate care
        </p>
        
        <div 
          className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12"
          style={{
            display: 'flex !important',
            visibility: 'visible !important',
            opacity: '1 !important'
          }}
        >
          <Button
            onClick={handleWhatsAppClick}
            size="lg"
            className="bg-green-600 hover:bg-green-700 text-white px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold rounded-full w-full sm:w-auto"
            style={{
              display: 'inline-flex !important',
              visibility: 'visible !important',
              opacity: '1 !important'
            }}
          >
            <MessageCircle className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
            Chat on WhatsApp
          </Button>
          
          <Button
            onClick={handleBookAppointment}
            size="lg"
            variant="outline"
            className="bg-white/20 border-white text-white hover:bg-white hover:text-gray-900 px-6 sm:px-8 py-3 sm:py-4 text-base sm:text-lg font-semibold rounded-full w-full sm:w-auto"
            style={{
              display: 'inline-flex !important',
              visibility: 'visible !important',
              opacity: '1 !important'
            }}
          >
            <Calendar className="mr-2 h-4 w-4 sm:h-5 sm:w-5" />
            Book Appointment
          </Button>
        </div>
        
        <div 
          className="bg-white/20 backdrop-blur-sm rounded-xl px-6 sm:px-8 py-4 sm:py-6 inline-block"
          style={{
            display: 'inline-block !important',
            visibility: 'visible !important',
            opacity: '1 !important'
          }}
        >
          <h3 className="text-lg sm:text-xl font-semibold mb-3">Clinic Hours</h3>
          <div className="text-sm sm:text-base space-y-1">
            <p><span className="font-medium">Weekdays:</span> 9:00 AM - 6:00 PM</p>
            <p><span className="font-medium">Weekends:</span> 10:00 AM - 4:00 PM</p>
          </div>
        </div>
      </div>
      
      {/* Debug indicator - visible on all screen sizes */}
      <div className="absolute bottom-4 left-4 bg-black/70 text-white p-2 rounded text-xs sm:text-sm z-20">
        Hero Section Loaded - Desktop: {typeof window !== 'undefined' && window.innerWidth >= 768 ? 'YES' : 'NO'}
      </div>
      
      {/* Force visibility debug */}
      <div className="absolute top-4 right-4 bg-green-500 text-white p-2 rounded text-xs z-20">
        HERO VISIBLE ON ALL SCREENS
      </div>
    </section>
  );
}
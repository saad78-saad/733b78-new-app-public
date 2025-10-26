import { useState, useEffect } from 'react';
import { BookAppointmentModal } from '@/components/modals/BookAppointmentModal';
import EnhancedBookingSection from '@/components/booking/EnhancedBookingSection';
import { Button } from '@/components/ui/button';
import { Calendar, Clock, Users, CheckCircle, Phone, MessageCircle } from 'lucide-react';
import { clinicDataService } from '@/lib/clinic-data';
import { bookingSectionService } from '@/lib/booking-section';

export function BookAppointmentSection() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [clinicSettings, setClinicSettings] = useState<any>(null);
  const [config, setConfig] = useState(bookingSectionService.getConfig());

  useEffect(() => {
    const settings = clinicDataService.getClinicSettings();
    setClinicSettings(settings);
    
    const handleConfigUpdate = () => {
      setConfig(bookingSectionService.getConfig());
    };

    window.addEventListener('bookingSectionConfigUpdated', handleConfigUpdate);
    return () => window.removeEventListener('bookingSectionConfigUpdated', handleConfigUpdate);
  }, []);

  return <EnhancedBookingSection />;
}
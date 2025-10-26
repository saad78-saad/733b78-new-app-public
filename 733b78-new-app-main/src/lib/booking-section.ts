// Enhanced booking section configuration and management
export interface BookingSectionConfig {
  // Visual Design
  layout: 'single-step' | 'multi-step' | 'wizard' | 'tabs';
  theme: 'modern' | 'classic' | 'minimal' | 'medical';
  colorScheme: {
    primary: string;
    secondary: string;
    accent: string;
    background: string;
    text: string;
    success: string;
    warning: string;
    error: string;
  };
  
  // Background Settings
  background: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    overlay?: {
      enabled: boolean;
      color: string;
      opacity: number;
    };
  };
  
  // Content Customization
  content: {
    title: string;
    subtitle: string;
    description: string;
    ctaText: string;
    successMessage: string;
    features: string[];
  };
  
  // Booking Configuration
  booking: {
    enableMultiStep: boolean;
    showProgress: boolean;
    enableTimeSlots: boolean;
    slotDuration: number; // minutes
    advanceBookingDays: number;
    enableWaitlist: boolean;
    requirePayment: boolean;
    enableRecurring: boolean;
    enableGroupBooking: boolean;
    maxGroupSize: number;
  };
  
  // Form Settings
  form: {
    layout: 'single-column' | 'two-column' | 'card-based';
    showFieldIcons: boolean;
    enableAutoSave: boolean;
    validationStyle: 'inline' | 'summary' | 'tooltip';
    showProgress: boolean;
  };
  
  // Service Configuration
  services: {
    showPricing: boolean;
    showDuration: boolean;
    showDescription: boolean;
    enableServiceSelection: boolean;
  };
  
  // Doctor Configuration
  doctors: {
    showPhotos: boolean;
    showSpecializations: boolean;
    showRatings: boolean;
    enableDoctorSelection: boolean;
  };
  
  // Availability Settings
  availability: {
    showRealTime: boolean;
    highlightAvailable: boolean;
    showWaitlist: boolean;
    enableInstantBooking: boolean;
  };
}

export interface BookingStep {
  id: string;
  title: string;
  description: string;
  component: string;
  validation: boolean;
  optional: boolean;
}

export interface ServiceOption {
  id: string;
  name: string;
  description: string;
  duration: number; // minutes
  price: number;
  currency: string;
  category: string;
  available: boolean;
  icon?: string;
  image?: string;
}

export interface DoctorProfile {
  id: string;
  name: string;
  title: string;
  specialization: string[];
  photo?: string;
  rating: number;
  experience: number;
  languages: string[];
  availability: {
    [key: string]: { // day of week
      start: string;
      end: string;
      breaks?: { start: string; end: string; }[];
    };
  };
  services: string[]; // service IDs
}

export interface TimeSlot {
  time: string;
  available: boolean;
  doctorId: string;
  serviceId: string;
  duration: number;
  waitlist?: number;
}

class BookingSectionService {
  private readonly CONFIG_KEY = 'clinic_booking_section_config';
  private readonly SERVICES_KEY = 'clinic_booking_services';
  private readonly DOCTORS_KEY = 'clinic_booking_doctors';

  // Default configuration
  private defaultConfig: BookingSectionConfig = {
    layout: 'multi-step',
    theme: 'modern',
    colorScheme: {
      primary: '#2563eb',
      secondary: '#64748b',
      accent: '#06b6d4',
      background: '#ffffff',
      text: '#1e293b',
      success: '#10b981',
      warning: '#f59e0b',
      error: '#ef4444'
    },
    background: {
      type: 'gradient',
      value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      overlay: {
        enabled: true,
        color: '#000000',
        opacity: 0.1
      }
    },
    content: {
      title: 'Book Your Appointment',
      subtitle: 'Schedule your visit with our expert medical team',
      description: 'Choose your preferred service, doctor, and time slot. We\'ll confirm your appointment within minutes.',
      ctaText: 'Book Now',
      successMessage: 'Your appointment has been successfully booked!',
      features: [
        'Expert Medical Care',
        'Modern Facilities',
        'Convenient Scheduling',
        'Professional Staff'
      ]
    },
    booking: {
      enableMultiStep: true,
      showProgress: true,
      enableTimeSlots: true,
      slotDuration: 30,
      advanceBookingDays: 30,
      enableWaitlist: true,
      requirePayment: false,
      enableRecurring: false,
      enableGroupBooking: false,
      maxGroupSize: 1
    },
    form: {
      layout: 'two-column',
      showFieldIcons: true,
      enableAutoSave: true,
      validationStyle: 'inline',
      showProgress: true
    },
    services: {
      showPricing: true,
      showDuration: true,
      showDescription: true,
      enableServiceSelection: true
    },
    doctors: {
      showPhotos: true,
      showSpecializations: true,
      showRatings: true,
      enableDoctorSelection: true
    },
    availability: {
      showRealTime: true,
      highlightAvailable: true,
      showWaitlist: true,
      enableInstantBooking: true
    }
  };

  // Default services
  private defaultServices: ServiceOption[] = [
    {
      id: 'general-consultation',
      name: 'General Consultation',
      description: 'Comprehensive health checkup and consultation with our experienced doctors',
      duration: 30,
      price: 2000,
      currency: 'PKR',
      category: 'General',
      available: true,
      icon: 'stethoscope'
    },
    {
      id: 'specialist-consultation',
      name: 'Specialist Consultation',
      description: 'Specialized medical consultation for specific health concerns',
      duration: 45,
      price: 3500,
      currency: 'PKR',
      category: 'Specialist',
      available: true,
      icon: 'user'
    },
    {
      id: 'pediatrics',
      name: 'Pediatric Care',
      description: 'Specialized healthcare services for children and adolescents',
      duration: 30,
      price: 2500,
      currency: 'PKR',
      category: 'Pediatrics',
      available: true,
      icon: 'baby'
    },
    {
      id: 'cardiology',
      name: 'Cardiology',
      description: 'Heart and cardiovascular system examination and treatment',
      duration: 60,
      price: 4000,
      currency: 'PKR',
      category: 'Cardiology',
      available: true,
      icon: 'heart'
    }
  ];

  // Default doctors
  private defaultDoctors: DoctorProfile[] = [
    {
      id: 'dr-smith',
      name: 'Dr. John Smith',
      title: 'MBBS, FCPS',
      specialization: ['General Medicine', 'Internal Medicine'],
      rating: 4.8,
      experience: 15,
      languages: ['English', 'Urdu'],
      availability: {
        monday: { start: '09:00', end: '17:00' },
        tuesday: { start: '09:00', end: '17:00' },
        wednesday: { start: '09:00', end: '17:00' },
        thursday: { start: '09:00', end: '17:00' },
        friday: { start: '09:00', end: '17:00' },
        saturday: { start: '10:00', end: '14:00' }
      },
      services: ['general-consultation', 'specialist-consultation']
    },
    {
      id: 'dr-johnson',
      name: 'Dr. Sarah Johnson',
      title: 'MBBS, FCPS (Pediatrics)',
      specialization: ['Pediatrics', 'Child Development'],
      rating: 4.9,
      experience: 12,
      languages: ['English', 'Urdu'],
      availability: {
        monday: { start: '10:00', end: '16:00' },
        tuesday: { start: '10:00', end: '16:00' },
        wednesday: { start: '10:00', end: '16:00' },
        thursday: { start: '10:00', end: '16:00' },
        friday: { start: '10:00', end: '16:00' }
      },
      services: ['pediatrics', 'general-consultation']
    },
    {
      id: 'dr-williams',
      name: 'Dr. Michael Williams',
      title: 'MBBS, FCPS (Cardiology)',
      specialization: ['Cardiology', 'Interventional Cardiology'],
      rating: 4.7,
      experience: 20,
      languages: ['English'],
      availability: {
        monday: { start: '08:00', end: '16:00' },
        wednesday: { start: '08:00', end: '16:00' },
        friday: { start: '08:00', end: '16:00' }
      },
      services: ['cardiology', 'specialist-consultation']
    }
  ];

  // Get current configuration
  getConfig(): BookingSectionConfig {
    try {
      const stored = localStorage.getItem(this.CONFIG_KEY);
      if (stored) {
        const config = JSON.parse(stored);
        return { ...this.defaultConfig, ...config };
      }
      return this.defaultConfig;
    } catch (error) {
      console.error('Error loading booking section config:', error);
      return this.defaultConfig;
    }
  }

  // Save configuration
  saveConfig(config: Partial<BookingSectionConfig>): boolean {
    try {
      const currentConfig = this.getConfig();
      const newConfig = { ...currentConfig, ...config };
      localStorage.setItem(this.CONFIG_KEY, JSON.stringify(newConfig));
      
      // Dispatch event for real-time updates
      window.dispatchEvent(new CustomEvent('bookingSectionConfigUpdated', {
        detail: { config: newConfig }
      }));
      
      return true;
    } catch (error) {
      console.error('Error saving booking section config:', error);
      return false;
    }
  }

  // Get services
  getServices(): ServiceOption[] {
    try {
      const stored = localStorage.getItem(this.SERVICES_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      return this.defaultServices;
    } catch (error) {
      console.error('Error loading services:', error);
      return this.defaultServices;
    }
  }

  // Save services
  saveServices(services: ServiceOption[]): boolean {
    try {
      localStorage.setItem(this.SERVICES_KEY, JSON.stringify(services));
      
      window.dispatchEvent(new CustomEvent('bookingServicesUpdated', {
        detail: { services }
      }));
      
      return true;
    } catch (error) {
      console.error('Error saving services:', error);
      return false;
    }
  }

  // Get doctors
  getDoctors(): DoctorProfile[] {
    try {
      const stored = localStorage.getItem(this.DOCTORS_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
      return this.defaultDoctors;
    } catch (error) {
      console.error('Error loading doctors:', error);
      return this.defaultDoctors;
    }
  }

  // Save doctors
  saveDoctors(doctors: DoctorProfile[]): boolean {
    try {
      localStorage.setItem(this.DOCTORS_KEY, JSON.stringify(doctors));
      
      window.dispatchEvent(new CustomEvent('bookingDoctorsUpdated', {
        detail: { doctors }
      }));
      
      return true;
    } catch (error) {
      console.error('Error saving doctors:', error);
      return false;
    }
  }

  // Generate time slots for a specific date and doctor
  generateTimeSlots(date: string, doctorId: string, serviceId: string): TimeSlot[] {
    const doctor = this.getDoctors().find(d => d.id === doctorId);
    const service = this.getServices().find(s => s.id === serviceId);
    const config = this.getConfig();
    
    if (!doctor || !service) return [];

    // Get day of week from date string
    const dateObj = new Date(date);
    const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
    const dayOfWeek = dayNames[dateObj.getDay()];
    
    const availability = doctor.availability[dayOfWeek];
    
    if (!availability) return [];

    const slots: TimeSlot[] = [];
    const startTime = new Date(`${date}T${availability.start}`);
    const endTime = new Date(`${date}T${availability.end}`);
    const slotDuration = config.booking.slotDuration;

    let currentTime = new Date(startTime);
    
    while (currentTime < endTime) {
      const timeString = currentTime.toTimeString().slice(0, 5);
      
      // Check if slot conflicts with breaks
      const hasBreak = availability.breaks?.some(breakTime => {
        const breakStart = new Date(`${date}T${breakTime.start}`);
        const breakEnd = new Date(`${date}T${breakTime.end}`);
        return currentTime >= breakStart && currentTime < breakEnd;
      });

      if (!hasBreak) {
        slots.push({
          time: timeString,
          available: true, // In real implementation, check against existing appointments
          doctorId,
          serviceId,
          duration: service.duration,
          waitlist: 0
        });
      }

      currentTime.setMinutes(currentTime.getMinutes() + slotDuration);
    }

    return slots;
  }

  // Check availability for a specific slot
  checkAvailability(date: string, time: string, doctorId: string, serviceId: string): boolean {
    // In real implementation, this would check against existing appointments
    // For now, return true for demonstration
    return true;
  }

  // Book appointment
  async bookAppointment(appointmentData: any): Promise<{ success: boolean; referenceNumber?: string; error?: string }> {
    try {
      // Validate appointment data
      const validation = this.validateAppointmentData(appointmentData);
      if (!validation.isValid) {
        return { success: false, error: validation.error };
      }

      // Check availability
      const isAvailable = this.checkAvailability(
        appointmentData.date,
        appointmentData.time,
        appointmentData.doctorId,
        appointmentData.serviceId
      );

      if (!isAvailable) {
        return { success: false, error: 'Selected time slot is no longer available' };
      }

      // Generate reference number
      const referenceNumber = `APT-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      // Get service and doctor details for revenue tracking
      const service = this.getServices().find(s => s.id === appointmentData.serviceId);
      const doctor = this.getDoctors().find(d => d.id === appointmentData.doctorId);

      if (service && doctor) {
        // Import revenue analytics service dynamically to avoid circular imports
        const { revenueAnalyticsService } = await import('./revenue-analytics');
        
        // Save appointment to revenue analytics
        const appointmentRecord = {
          referenceNumber,
          patientName: appointmentData.patientName,
          patientEmail: appointmentData.patientEmail,
          patientPhone: appointmentData.patientPhone,
          serviceId: appointmentData.serviceId,
          serviceName: service.name,
          servicePrice: service.price,
          serviceCurrency: service.currency,
          doctorId: appointmentData.doctorId,
          doctorName: doctor.name,
          appointmentDate: appointmentData.date,
          appointmentTime: appointmentData.time,
          status: 'confirmed' as const,
          paymentStatus: 'pending' as const,
          notes: appointmentData.notes || '',
          totalAmount: service.price
        };

        revenueAnalyticsService.saveAppointment(appointmentRecord);
      }

      // In real implementation, save to database and send to webhook
      console.log('Booking appointment:', { ...appointmentData, referenceNumber });

      return { success: true, referenceNumber };
    } catch (error) {
      console.error('Error booking appointment:', error);
      return { success: false, error: 'Failed to book appointment. Please try again.' };
    }
  }

  // Validate appointment data
  private validateAppointmentData(data: any): { isValid: boolean; error?: string } {
    if (!data.serviceId) return { isValid: false, error: 'Service selection is required' };
    if (!data.doctorId) return { isValid: false, error: 'Doctor selection is required' };
    if (!data.date) return { isValid: false, error: 'Appointment date is required' };
    if (!data.time) return { isValid: false, error: 'Appointment time is required' };
    if (!data.patientName) return { isValid: false, error: 'Patient name is required' };
    if (!data.patientEmail) return { isValid: false, error: 'Patient email is required' };
    if (!data.patientPhone) return { isValid: false, error: 'Patient phone is required' };

    // Validate date is in the future
    const appointmentDate = new Date(`${data.date}T${data.time}`);
    if (appointmentDate <= new Date()) {
      return { isValid: false, error: 'Appointment must be scheduled for a future date and time' };
    }

    // Validate advance booking limit
    const config = this.getConfig();
    const maxAdvanceDate = new Date();
    maxAdvanceDate.setDate(maxAdvanceDate.getDate() + config.booking.advanceBookingDays);
    
    if (appointmentDate > maxAdvanceDate) {
      return { isValid: false, error: `Appointments can only be booked ${config.booking.advanceBookingDays} days in advance` };
    }

    return { isValid: true };
  }

  // Reset to defaults
  resetToDefaults(): boolean {
    try {
      localStorage.removeItem(this.CONFIG_KEY);
      localStorage.removeItem(this.SERVICES_KEY);
      localStorage.removeItem(this.DOCTORS_KEY);
      
      // Dispatch events
      window.dispatchEvent(new CustomEvent('bookingSectionConfigUpdated', {
        detail: { config: this.defaultConfig }
      }));
      window.dispatchEvent(new CustomEvent('bookingServicesUpdated', {
        detail: { services: this.defaultServices }
      }));
      window.dispatchEvent(new CustomEvent('bookingDoctorsUpdated', {
        detail: { doctors: this.defaultDoctors }
      }));
      
      return true;
    } catch (error) {
      console.error('Error resetting to defaults:', error);
      return false;
    }
  }

  // Export configuration
  exportConfig(): string {
    const config = this.getConfig();
    const services = this.getServices();
    const doctors = this.getDoctors();
    
    return JSON.stringify({
      config,
      services,
      doctors,
      exportedAt: new Date().toISOString(),
      version: '1.0'
    }, null, 2);
  }

  // Import configuration
  importConfig(configJson: string): boolean {
    try {
      const data = JSON.parse(configJson);
      
      if (data.config) this.saveConfig(data.config);
      if (data.services) this.saveServices(data.services);
      if (data.doctors) this.saveDoctors(data.doctors);
      
      return true;
    } catch (error) {
      console.error('Error importing configuration:', error);
      return false;
    }
  }
}

// Force rebuild and ensure fix is properly applied
export const bookingSectionService = new BookingSectionService();
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Calendar } from '@/components/ui/calendar';
import { CopyButton, CopyableText } from '@/components/ui/copy-button';
import { 
  Calendar as CalendarIcon,
  Clock,
  User,
  Mail,
  Phone,
  FileText,
  Send,
  CheckCircle,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  Star,
  MapPin,
  Heart,
  Baby,
  Stethoscope,
  Check,
  X,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { bookingSectionService, ServiceOption, DoctorProfile, TimeSlot } from '@/lib/booking-section';
import { appointmentFieldService } from '@/lib/appointment-fields';
import { clinicDataService } from '@/lib/clinic-data';
import { cloudIntegrationService } from '@/lib/cloud-integration';

interface BookingFormData {
  serviceId?: string;
  doctorId?: string;
  date?: string;
  time?: string;
  patientName?: string;
  patientEmail?: string;
  patientPhone?: string;
  patientCnic?: string;
  notes?: string;
  [key: string]: any;
}

interface BookingStepProps {
  title: string;
  description: string;
  children: React.ReactNode;
  onNext?: () => void;
  onPrevious?: () => void;
  canProceed?: boolean;
  isLoading?: boolean;
}

function BookingStep({ title, description, children, onNext, onPrevious, canProceed = true, isLoading = false }: BookingStepProps) {
  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className="text-xl font-semibold text-gray-900 mb-2">{title}</h3>
        <p className="text-gray-600">{description}</p>
      </div>
      
      <div className="space-y-4">
        {children}
      </div>
      
      <div className="flex justify-between pt-6">
        <Button
          variant="outline"
          onClick={onPrevious}
          disabled={!onPrevious}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>
        
        <Button
          onClick={onNext}
          disabled={!canProceed || isLoading}
        >
          {isLoading ? (
            <>
              <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              Processing...
            </>
          ) : (
            <>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>
    </div>
  );
}

interface ServiceCardProps {
  service: ServiceOption;
  selected: boolean;
  onClick: () => void;
  showPricing: boolean;
  showDuration: boolean;
  showDescription: boolean;
}

function ServiceCard({ service, selected, onClick, showPricing, showDuration, showDescription }: ServiceCardProps) {
  const getServiceIcon = (icon: string) => {
    switch (icon) {
      case 'heart': return <Heart className="h-6 w-6" />;
      case 'baby': return <Baby className="h-6 w-6" />;
      case 'user': return <User className="h-6 w-6" />;
      default: return <Stethoscope className="h-6 w-6" />;
    }
  };

  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        selected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
      }`}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          <div className={`p-3 rounded-lg ${
            selected ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-600'
          }`}>
            {getServiceIcon(service.icon || 'stethoscope')}
          </div>
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold text-gray-900">{service.name}</h4>
              {selected && <Check className="h-5 w-5 text-blue-600" />}
            </div>
            
            {showDescription && (
              <p className="text-sm text-gray-600 mb-3">{service.description}</p>
            )}
            
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              {showDuration && (
                <div className="flex items-center">
                  <Clock className="h-4 w-4 mr-1" />
                  {service.duration} min
                </div>
              )}
              
              {showPricing && (
                <div className="flex items-center">
                  <span className="font-medium text-gray-900">
                    {service.price} {service.currency}
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface DoctorCardProps {
  doctor: DoctorProfile;
  selected: boolean;
  onClick: () => void;
  showPhotos: boolean;
  showSpecializations: boolean;
  showRatings: boolean;
}

function DoctorCard({ doctor, selected, onClick, showPhotos, showSpecializations, showRatings }: DoctorCardProps) {
  return (
    <Card 
      className={`cursor-pointer transition-all duration-200 hover:shadow-md ${
        selected ? 'ring-2 ring-blue-500 bg-blue-50' : 'hover:bg-gray-50'
      }`}
      onClick={onClick}
    >
      <CardContent className="p-6">
        <div className="flex items-start space-x-4">
          {showPhotos && (
            <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center">
              {doctor.photo ? (
                <img src={doctor.photo} alt={doctor.name} className="w-16 h-16 rounded-full object-cover" />
              ) : (
                <User className="h-8 w-8 text-gray-600" />
              )}
            </div>
          )}
          
          <div className="flex-1">
            <div className="flex items-center justify-between mb-2">
              <div>
                <h4 className="font-semibold text-gray-900">{doctor.name}</h4>
                <p className="text-sm text-gray-600">{doctor.title}</p>
              </div>
              {selected && <Check className="h-5 w-5 text-blue-600" />}
            </div>
            
            {showSpecializations && doctor.specialization.length > 0 && (
              <div className="mb-2">
                <div className="flex flex-wrap gap-1">
                  {doctor.specialization.map((spec, index) => (
                    <Badge key={index} variant="outline" className="text-xs">
                      {spec}
                    </Badge>
                  ))}
                </div>
              </div>
            )}
            
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              {showRatings && (
                <div className="flex items-center">
                  <Star className="h-4 w-4 text-yellow-400 fill-current mr-1" />
                  {doctor.rating}
                </div>
              )}
              
              <div className="flex items-center">
                <span>{doctor.experience} years experience</span>
              </div>
              
              <div className="flex items-center">
                <span>{doctor.languages.join(', ')}</span>
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

interface TimeSlotGridProps {
  slots: TimeSlot[];
  selectedTime?: string;
  onTimeSelect: (time: string) => void;
}

function TimeSlotGrid({ slots, selectedTime, onTimeSelect }: TimeSlotGridProps) {
  const [showAll, setShowAll] = useState(false);
  const displaySlots = showAll ? slots : slots.slice(0, 12);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {displaySlots.map((slot) => (
          <Button
            key={slot.time}
            variant={selectedTime === slot.time ? "default" : "outline"}
            className={`h-12 ${
              !slot.available ? 'opacity-50 cursor-not-allowed' : ''
            }`}
            onClick={() => slot.available && onTimeSelect(slot.time)}
            disabled={!slot.available}
          >
            <div className="text-center">
              <div className="text-sm font-medium">{slot.time}</div>
              {slot.waitlist && slot.waitlist > 0 && (
                <div className="text-xs text-orange-600">
                  {slot.waitlist} waiting
                </div>
              )}
            </div>
          </Button>
        ))}
      </div>
      
      {slots.length > 12 && (
        <div className="text-center">
          <Button
            variant="ghost"
            onClick={() => setShowAll(!showAll)}
            className="text-sm"
          >
            {showAll ? (
              <>
                Show Less <ChevronUp className="ml-1 h-4 w-4" />
              </>
            ) : (
              <>
                Show More ({slots.length - 12} more slots) <ChevronDown className="ml-1 h-4 w-4" />
              </>
            )}
          </Button>
        </div>
      )}
    </div>
  );
}

export default function EnhancedBookingSection() {
  const [config, setConfig] = useState(bookingSectionService.getConfig());
  const [services, setServices] = useState<ServiceOption[]>([]);
  const [doctors, setDoctors] = useState<DoctorProfile[]>([]);
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState<BookingFormData>({});
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(undefined);
  const [availableSlots, setAvailableSlots] = useState<TimeSlot[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string; referenceNumber?: string } | null>(null);
  const [dynamicFields, setDynamicFields] = useState<any[]>([]);

  useEffect(() => {
    loadData();
    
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

  useEffect(() => {
    if (selectedDate && formData.doctorId && formData.serviceId) {
      generateTimeSlots();
    }
  }, [selectedDate, formData.doctorId, formData.serviceId]);

  const loadData = () => {
    setServices(bookingSectionService.getServices().filter(s => s.available));
    setDoctors(bookingSectionService.getDoctors());
    setDynamicFields(appointmentFieldService.getVisibleFields());
  };

  const generateTimeSlots = () => {
    if (!selectedDate || !formData.doctorId || !formData.serviceId) return;

    const dateString = selectedDate.toISOString().split('T')[0];
    const slots = bookingSectionService.generateTimeSlots(
      dateString,
      formData.doctorId,
      formData.serviceId
    );
    setAvailableSlots(slots);
  };

  const handleServiceSelect = (serviceId: string) => {
    setFormData({ ...formData, serviceId });
    
    // Filter doctors based on selected service
    const availableDoctors = doctors.filter(doctor => 
      doctor.services.includes(serviceId)
    );
    
    if (availableDoctors.length === 1) {
      setFormData(prev => ({ ...prev, serviceId, doctorId: availableDoctors[0].id }));
    }
  };

  const handleDoctorSelect = (doctorId: string) => {
    setFormData({ ...formData, doctorId });
  };

  const handleDateSelect = (date: Date | undefined) => {
    setSelectedDate(date);
    if (date) {
      setFormData({ ...formData, date: date.toISOString().split('T')[0] });
    }
  };

  const handleTimeSelect = (time: string) => {
    setFormData({ ...formData, time });
  };

  const handleFieldChange = (fieldName: string, value: any) => {
    setFormData({ ...formData, [fieldName]: value });
  };

  const canProceedFromStep = (step: number): boolean => {
    switch (step) {
      case 1:
        return !!formData.serviceId;
      case 2:
        return !!formData.doctorId;
      case 3:
        return !!formData.date && !!formData.time;
      case 4:
        return !!formData.patientName && !!formData.patientEmail && !!formData.patientPhone;
      default:
        return true;
    }
  };

  const handleNext = () => {
    if (canProceedFromStep(currentStep)) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmit = async () => {
    setIsLoading(true);
    setSubmitResult(null);

    try {
      const result = await bookingSectionService.bookAppointment(formData);
      
      if (result.success) {
        setSubmitResult({
          success: true,
          message: config.content.successMessage,
          referenceNumber: result.referenceNumber
        });
        setCurrentStep(5); // Success step
      } else {
        setSubmitResult({
          success: false,
          message: result.error || 'Failed to book appointment'
        });
      }
    } catch (error) {
      setSubmitResult({
        success: false,
        message: 'An unexpected error occurred. Please try again.'
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({});
    setSelectedDate(undefined);
    setAvailableSlots([]);
    setCurrentStep(1);
    setSubmitResult(null);
  };

  const selectedService = services.find(s => s.id === formData.serviceId);
  const selectedDoctor = doctors.find(d => d.id === formData.doctorId);
  const availableDoctors = formData.serviceId 
    ? doctors.filter(doctor => doctor.services.includes(formData.serviceId!))
    : doctors;

  const totalSteps = config.booking.enableMultiStep ? 4 : 1;
  const progressPercentage = (currentStep / totalSteps) * 100;

  // Single-step layout
  if (!config.booking.enableMultiStep) {
    return (
      <section 
        id="book-appointment" 
        className="py-16 relative overflow-hidden"
        style={{
          background: config.background.type === 'gradient' ? config.background.value : config.colorScheme.background,
          color: config.colorScheme.text
        }}
      >
        {config.background.overlay?.enabled && (
          <div 
            className="absolute inset-0"
            style={{
              backgroundColor: config.background.overlay.color,
              opacity: config.background.overlay.opacity
            }}
          />
        )}
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-12">
            <h2 
              className="text-4xl font-bold mb-4"
              style={{ color: config.colorScheme.primary }}
            >
              {config.content.title}
            </h2>
            <p 
              className="text-xl mb-6"
              style={{ color: config.colorScheme.secondary }}
            >
              {config.content.subtitle}
            </p>
            <p className="text-lg max-w-3xl mx-auto">
              {config.content.description}
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
            {/* Features */}
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {config.content.features.map((feature, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    <div 
                      className="w-6 h-6 rounded-full flex items-center justify-center"
                      style={{ backgroundColor: config.colorScheme.accent }}
                    >
                      <Check className="h-4 w-4 text-white" />
                    </div>
                    <span className="font-medium">{feature}</span>
                  </div>
                ))}
              </div>

              {/* Services Preview */}
              <div className="space-y-4">
                <h3 className="text-xl font-semibold">Our Services</h3>
                <div className="grid grid-cols-1 gap-3">
                  {services.slice(0, 3).map((service) => (
                    <div key={service.id} className="flex items-center justify-between p-3 bg-white/10 rounded-lg backdrop-blur-sm">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-8 bg-white/20 rounded-lg flex items-center justify-center">
                          {service.icon === 'heart' && <Heart className="h-4 w-4" />}
                          {service.icon === 'baby' && <Baby className="h-4 w-4" />}
                          {service.icon === 'user' && <User className="h-4 w-4" />}
                          {(!service.icon || service.icon === 'stethoscope') && <Stethoscope className="h-4 w-4" />}
                        </div>
                        <div>
                          <div className="font-medium">{service.name}</div>
                          <div className="text-sm opacity-75">{service.duration} minutes</div>
                        </div>
                      </div>
                      {config.services.showPricing && (
                        <div className="font-semibold">
                          {service.price} {service.currency}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Booking Form */}
            <div>
              <Card className="shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-center">
                    <CalendarIcon className="mx-auto h-8 w-8 mb-2" style={{ color: config.colorScheme.primary }} />
                    Quick Booking
                  </CardTitle>
                  <CardDescription className="text-center">
                    Fill out the form below to book your appointment
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Service Selection */}
                  <div>
                    <Label>Select Service</Label>
                    <Select value={formData.serviceId} onValueChange={handleServiceSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a service..." />
                      </SelectTrigger>
                      <SelectContent>
                        {services.map((service) => (
                          <SelectItem key={service.id} value={service.id}>
                            <div className="flex items-center justify-between w-full">
                              <span>{service.name}</span>
                              {config.services.showPricing && (
                                <span className="ml-2 text-sm text-gray-500">
                                  {service.price} {service.currency}
                                </span>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Doctor Selection */}
                  <div>
                    <Label>Select Doctor</Label>
                    <Select value={formData.doctorId} onValueChange={handleDoctorSelect}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a doctor..." />
                      </SelectTrigger>
                      <SelectContent>
                        {availableDoctors.map((doctor) => (
                          <SelectItem key={doctor.id} value={doctor.id}>
                            <div className="flex items-center space-x-2">
                              <span>{doctor.name}</span>
                              {config.doctors.showRatings && (
                                <div className="flex items-center text-xs text-gray-500">
                                  <Star className="h-3 w-3 text-yellow-400 fill-current mr-1" />
                                  {doctor.rating}
                                </div>
                              )}
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Date Selection */}
                  <div>
                    <Label>Select Date</Label>
                    <Input
                      type="date"
                      value={formData.date || ''}
                      onChange={(e) => handleFieldChange('date', e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                    />
                  </div>

                  {/* Time Selection */}
                  <div>
                    <Label>Select Time</Label>
                    <Select value={formData.time} onValueChange={(time) => handleFieldChange('time', time)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a time..." />
                      </SelectTrigger>
                      <SelectContent>
                        {availableSlots.map((slot) => (
                          <SelectItem key={slot.time} value={slot.time} disabled={!slot.available}>
                            {slot.time} {!slot.available && '(Unavailable)'}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Patient Information */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name *</Label>
                      <Input
                        value={formData.patientName || ''}
                        onChange={(e) => handleFieldChange('patientName', e.target.value)}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div>
                      <Label>Email *</Label>
                      <Input
                        type="email"
                        value={formData.patientEmail || ''}
                        onChange={(e) => handleFieldChange('patientEmail', e.target.value)}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div>
                      <Label>Phone *</Label>
                      <Input
                        type="tel"
                        value={formData.patientPhone || ''}
                        onChange={(e) => handleFieldChange('patientPhone', e.target.value)}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    <div>
                      <Label>CNIC (Optional)</Label>
                      <Input
                        value={formData.patientCnic || ''}
                        onChange={(e) => handleFieldChange('patientCnic', e.target.value)}
                        placeholder="12345-1234567-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Additional Notes (Optional)</Label>
                    <Textarea
                      value={formData.notes || ''}
                      onChange={(e) => handleFieldChange('notes', e.target.value)}
                      placeholder="Any additional information..."
                      rows={3}
                    />
                  </div>

                  {submitResult && (
                    <div className={`p-4 rounded-lg flex items-start space-x-3 ${
                      submitResult.success 
                        ? 'bg-green-50 text-green-800 border border-green-200' 
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                      {submitResult.success ? (
                        <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      )}
                      <div>
                        <p className="font-medium">
                          {submitResult.success ? 'Success!' : 'Error'}
                        </p>
                        <p className="text-sm mt-1">{submitResult.message}</p>
                        {submitResult.referenceNumber && (
                          <p className="text-sm mt-1 font-mono">
                            Reference: {submitResult.referenceNumber}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  <Button 
                    onClick={handleSubmit}
                    disabled={!canProceedFromStep(4) || isLoading}
                    className="w-full"
                    size="lg"
                    style={{ backgroundColor: config.colorScheme.primary }}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Booking...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        {config.content.ctaText}
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>
    );
  }

  // Multi-step layout
  return (
    <section 
      id="book-appointment" 
      className="py-16 relative overflow-hidden"
      style={{
        background: config.background.type === 'gradient' ? config.background.value : config.colorScheme.background,
        color: config.colorScheme.text
      }}
    >
      {config.background.overlay?.enabled && (
        <div 
          className="absolute inset-0"
          style={{
            backgroundColor: config.background.overlay.color,
            opacity: config.background.overlay.opacity
          }}
        />
      )}
      
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        <div className="text-center mb-12">
          <h2 
            className="text-4xl font-bold mb-4"
            style={{ color: config.colorScheme.primary }}
          >
            {config.content.title}
          </h2>
          <p 
            className="text-xl mb-6"
            style={{ color: config.colorScheme.secondary }}
          >
            {config.content.subtitle}
          </p>
          <p className="text-lg max-w-3xl mx-auto">
            {config.content.description}
          </p>
        </div>

        {/* Progress Indicator */}
        {config.booking.showProgress && currentStep <= totalSteps && (
          <div className="mb-8">
            <div className="flex items-center justify-center space-x-4 mb-4">
              {[1, 2, 3, 4].map((step) => (
                <div key={step} className="flex items-center">
                  <div 
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-medium transition-colors ${
                      step <= currentStep 
                        ? 'text-white' 
                        : 'text-gray-400'
                    }`}
                    style={{ 
                      backgroundColor: step <= currentStep ? config.colorScheme.primary : '#e5e7eb'
                    }}
                  >
                    {step < currentStep ? <Check className="h-5 w-5" /> : step}
                  </div>
                  {step < 4 && (
                    <div 
                      className="w-12 h-0.5 mx-2 transition-colors"
                      style={{ 
                        backgroundColor: step < currentStep ? config.colorScheme.primary : '#e5e7eb'
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <div className="text-center mt-2">
              <span className="text-sm text-gray-500">
                Step {currentStep} of {totalSteps}
              </span>
            </div>
          </div>
        )}

        {/* Booking Steps */}
        <Card className="shadow-2xl">
          <CardContent className="p-8">
            {currentStep === 1 && (
              <BookingStep
                title="Select Service"
                description="Choose the type of medical service you need"
                onNext={handleNext}
                canProceed={canProceedFromStep(1)}
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {services.map((service) => (
                    <ServiceCard
                      key={service.id}
                      service={service}
                      selected={formData.serviceId === service.id}
                      onClick={() => handleServiceSelect(service.id)}
                      showPricing={config.services.showPricing}
                      showDuration={config.services.showDuration}
                      showDescription={config.services.showDescription}
                    />
                  ))}
                </div>
              </BookingStep>
            )}

            {currentStep === 2 && (
              <BookingStep
                title="Choose Doctor"
                description="Select your preferred doctor for the appointment"
                onNext={handleNext}
                onPrevious={handlePrevious}
                canProceed={canProceedFromStep(2)}
              >
                <div className="space-y-4">
                  {availableDoctors.map((doctor) => (
                    <DoctorCard
                      key={doctor.id}
                      doctor={doctor}
                      selected={formData.doctorId === doctor.id}
                      onClick={() => handleDoctorSelect(doctor.id)}
                      showPhotos={config.doctors.showPhotos}
                      showSpecializations={config.doctors.showSpecializations}
                      showRatings={config.doctors.showRatings}
                    />
                  ))}
                </div>
              </BookingStep>
            )}

            {currentStep === 3 && (
              <BookingStep
                title="Select Date & Time"
                description="Choose your preferred appointment date and time"
                onNext={handleNext}
                onPrevious={handlePrevious}
                canProceed={canProceedFromStep(3)}
              >
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div>
                    <Label className="text-base font-medium mb-4 block">Select Date</Label>
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={handleDateSelect}
                      disabled={(date) => 
                        date < new Date() || 
                        date > new Date(Date.now() + config.booking.advanceBookingDays * 24 * 60 * 60 * 1000)
                      }
                      className="rounded-md border"
                    />
                  </div>
                  
                  <div>
                    <Label className="text-base font-medium mb-4 block">Available Times</Label>
                    {selectedDate && availableSlots.length > 0 ? (
                      <TimeSlotGrid
                        slots={availableSlots}
                        selectedTime={formData.time}
                        onTimeSelect={handleTimeSelect}
                      />
                    ) : (
                      <div className="text-center py-8 text-gray-500">
                        {!selectedDate ? 'Please select a date first' : 'No available time slots for this date'}
                      </div>
                    )}
                  </div>
                </div>
              </BookingStep>
            )}

            {currentStep === 4 && (
              <BookingStep
                title="Patient Information"
                description="Please provide your contact details"
                onPrevious={handlePrevious}
                canProceed={canProceedFromStep(4)}
                isLoading={isLoading}
              >
                <div className="space-y-6">
                  {/* Appointment Summary */}
                  <div className="bg-gray-50 p-6 rounded-lg">
                    <h4 className="font-medium mb-4">Appointment Summary</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Service:</span>
                        <span className="ml-2 font-medium">{selectedService?.name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Doctor:</span>
                        <span className="ml-2 font-medium">{selectedDoctor?.name}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Date:</span>
                        <span className="ml-2 font-medium">{formData.date}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Time:</span>
                        <span className="ml-2 font-medium">{formData.time}</span>
                      </div>
                      {config.services.showPricing && selectedService && (
                        <div>
                          <span className="text-gray-600">Fee:</span>
                          <span className="ml-2 font-medium">{selectedService.price} {selectedService.currency}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Patient Form */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <Label>Full Name *</Label>
                      <Input
                        value={formData.patientName || ''}
                        onChange={(e) => handleFieldChange('patientName', e.target.value)}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div>
                      <Label>Email Address *</Label>
                      <Input
                        type="email"
                        value={formData.patientEmail || ''}
                        onChange={(e) => handleFieldChange('patientEmail', e.target.value)}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div>
                      <Label>Phone Number *</Label>
                      <Input
                        type="tel"
                        value={formData.patientPhone || ''}
                        onChange={(e) => handleFieldChange('patientPhone', e.target.value)}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    <div>
                      <Label>CNIC (Optional)</Label>
                      <Input
                        value={formData.patientCnic || ''}
                        onChange={(e) => handleFieldChange('patientCnic', e.target.value)}
                        placeholder="12345-1234567-1"
                      />
                    </div>
                  </div>

                  <div>
                    <Label>Additional Notes (Optional)</Label>
                    <Textarea
                      value={formData.notes || ''}
                      onChange={(e) => handleFieldChange('notes', e.target.value)}
                      placeholder="Any additional information or special requirements..."
                      rows={3}
                    />
                  </div>

                  {submitResult && (
                    <div className={`p-4 rounded-lg flex items-start space-x-3 ${
                      submitResult.success 
                        ? 'bg-green-50 text-green-800 border border-green-200' 
                        : 'bg-red-50 text-red-800 border border-red-200'
                    }`}>
                      {submitResult.success ? (
                        <CheckCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="h-5 w-5 mt-0.5 flex-shrink-0" />
                      )}
                      <div>
                        <p className="font-medium">
                          {submitResult.success ? 'Success!' : 'Error'}
                        </p>
                        <p className="text-sm mt-1">{submitResult.message}</p>
                      </div>
                    </div>
                  )}

                  <Button 
                    onClick={handleSubmit}
                    disabled={!canProceedFromStep(4) || isLoading}
                    className="w-full"
                    size="lg"
                    style={{ backgroundColor: config.colorScheme.primary }}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Booking Appointment...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Confirm Booking
                      </>
                    )}
                  </Button>
                </div>
              </BookingStep>
            )}

            {currentStep === 5 && submitResult?.success && (
              <div className="text-center space-y-6">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="h-12 w-12 text-green-600" />
                </div>
                
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">
                    Appointment Confirmed!
                  </h3>
                  <p className="text-gray-600 mb-4">
                    {submitResult.message}
                  </p>
                  {submitResult.referenceNumber && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <CopyableText 
                        text={submitResult.referenceNumber}
                        label="Reference Number"
                        className="text-center"
                      />
                    </div>
                  )}
                </div>

                <div className="space-y-4">
                  <div className="bg-blue-50 p-4 rounded-lg text-left">
                    <h4 className="font-medium text-blue-900 mb-2">What's Next?</h4>
                    <ul className="text-sm text-blue-800 space-y-1">
                      <li>• You'll receive a confirmation email shortly</li>
                      <li>• Our staff will contact you to confirm details</li>
                      <li>• Please arrive 15 minutes before your appointment</li>
                      <li>• Bring a valid ID and any relevant documents</li>
                    </ul>
                  </div>

                  <Button 
                    onClick={resetForm}
                    variant="outline"
                    className="w-full"
                  >
                    Book Another Appointment
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
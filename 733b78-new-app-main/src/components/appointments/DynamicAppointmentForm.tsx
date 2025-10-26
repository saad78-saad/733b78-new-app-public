import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Clock, 
  User, 
  Mail, 
  Phone, 
  FileText, 
  Send,
  CheckCircle,
  AlertCircle,
  Loader2
} from 'lucide-react';
import { appointmentFieldService, AppointmentField } from '@/lib/appointment-fields';
import { clinicDataService } from '@/lib/clinic-data';
import { cloudIntegrationService } from '@/lib/cloud-integration';

interface FormData {
  [key: string]: any;
}

interface FormErrors {
  [key: string]: string;
}

export default function DynamicAppointmentForm() {
  const [fields, setFields] = useState<AppointmentField[]>([]);
  const [formData, setFormData] = useState<FormData>({});
  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitResult, setSubmitResult] = useState<{ success: boolean; message: string } | null>(null);
  const [doctors, setDoctors] = useState<string[]>([]);

  useEffect(() => {
    loadFields();
    loadDoctors();
    
    // Listen for field updates
    const handleFieldsUpdate = () => {
      loadFields();
    };

    window.addEventListener('appointmentFieldsUpdated', handleFieldsUpdate);
    return () => window.removeEventListener('appointmentFieldsUpdated', handleFieldsUpdate);
  }, []);

  const loadFields = () => {
    const visibleFields = appointmentFieldService.getVisibleFields();
    setFields(visibleFields);
    
    // Initialize form data with default values
    const initialData: FormData = {};
    visibleFields.forEach(field => {
      if (field.defaultValue) {
        initialData[field.name] = field.defaultValue;
      }
    });
    setFormData(initialData);
  };

  const loadDoctors = () => {
    try {
      const staff = clinicDataService.getStaff();
      const doctorList = staff
        .filter(member => member.role === 'doctor' && member.status === 'active')
        .map(doctor => doctor.name);
      
      if (doctorList.length === 0) {
        doctorList.push('Dr. Smith', 'Dr. Johnson', 'Dr. Williams');
      }
      
      setDoctors(doctorList);
    } catch (error) {
      console.error('Error loading doctors:', error);
      setDoctors(['Dr. Smith', 'Dr. Johnson', 'Dr. Williams']);
    }
  };

  const handleInputChange = (fieldName: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [fieldName]: value
    }));

    // Clear error when user starts typing
    if (errors[fieldName]) {
      setErrors(prev => ({
        ...prev,
        [fieldName]: ''
      }));
    }
  };

  const validateForm = (): boolean => {
    const validation = appointmentFieldService.validateFormData(formData);
    setErrors(validation.errors);
    return validation.isValid;
  };

  const generateReferenceNumber = (): string => {
    const timestamp = Date.now();
    const random = Math.floor(Math.random() * 1000);
    return `APT-${timestamp}-${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) {
      setSubmitResult({
        success: false,
        message: 'Please fix the errors above and try again.'
      });
      return;
    }

    setIsSubmitting(true);
    setSubmitResult(null);

    try {
      const referenceNumber = generateReferenceNumber();
      const clinicSettings = clinicDataService.getClinicSettings();
      
      // Prepare appointment data
      const appointmentData = {
        ...formData,
        referenceNumber,
        source: 'clinic_website',
        timestamp: new Date().toISOString(),
        clinicName: clinicSettings.name,
        clinicPhone: clinicSettings.whatsappNumber,
        clinicEmail: clinicSettings.email,
        clinicAddress: clinicSettings.address
      };

      // Save to local storage
      const appointment = clinicDataService.addAppointment({
        patientName: formData.patientName || '',
        patientEmail: formData.patientEmail || '',
        patientPhone: formData.patientPhone || '',
        patientCnic: formData.patientCnic,
        doctorId: 'doctor_1',
        doctorName: formData.doctorName || '',
        date: formData.appointmentDate || '',
        time: formData.appointmentTime || '',
        status: 'scheduled',
        notes: formData.notes,
        source: 'web'
      });

      // Send to webhook if configured
      const webhookUrl = localStorage.getItem('clinic_webhook_url');
      if (webhookUrl && webhookUrl.trim()) {
        try {
          const response = await fetch(webhookUrl, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(appointmentData)
          });

          if (!response.ok) {
            console.warn('Webhook failed:', response.status, response.statusText);
          }
        } catch (webhookError) {
          console.warn('Webhook error:', webhookError);
        }
      }

      // Send to cloud integration
      try {
        await cloudIntegrationService.sendToN8n(appointmentData);
      } catch (cloudError) {
        console.warn('Cloud integration error:', cloudError);
      }

      setSubmitResult({
        success: true,
        message: `Appointment booked successfully! Your reference number is: ${referenceNumber}`
      });

      // Reset form
      setFormData({});
      setErrors({});

    } catch (error) {
      console.error('Error submitting appointment:', error);
      setSubmitResult({
        success: false,
        message: 'Failed to book appointment. Please try again or contact us directly.'
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const renderField = (field: AppointmentField) => {
    const value = formData[field.name] || '';
    const error = errors[field.name];

    const commonProps = {
      id: field.id,
      value,
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => 
        handleInputChange(field.name, e.target.value),
      placeholder: field.placeholder,
      className: error ? 'border-red-500' : ''
    };

    switch (field.type) {
      case 'text':
        return <Input {...commonProps} type="text" />;
      
      case 'email':
        return <Input {...commonProps} type="email" />;
      
      case 'phone':
        return <Input {...commonProps} type="tel" />;
      
      case 'date':
        return (
          <Input
            {...commonProps}
            type="date"
            min={new Date().toISOString().split('T')[0]}
          />
        );
      
      case 'time':
        return <Input {...commonProps} type="time" />;
      
      case 'number':
        return (
          <Input
            {...commonProps}
            type="number"
            min={field.validation?.min}
            max={field.validation?.max}
          />
        );
      
      case 'textarea':
        return (
          <Textarea
            {...commonProps}
            rows={4}
            maxLength={field.validation?.maxLength}
          />
        );
      
      case 'select':
        let options = field.options || [];
        
        // Special handling for doctor selection
        if (field.name === 'doctorName') {
          options = [...doctors, 'Any Available'];
        }
        
        return (
          <Select
            value={value}
            onValueChange={(selectedValue) => handleInputChange(field.name, selectedValue)}
          >
            <SelectTrigger className={error ? 'border-red-500' : ''}>
              <SelectValue placeholder="Select an option..." />
            </SelectTrigger>
            <SelectContent>
              {options.map((option, index) => (
                <SelectItem key={index} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );
      
      case 'checkbox':
        return (
          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id={field.id}
              checked={!!value}
              onChange={(e) => handleInputChange(field.name, e.target.checked)}
              className="rounded"
            />
            <Label htmlFor={field.id} className="text-sm">
              {field.label}
            </Label>
          </div>
        );
      
      default:
        return <Input {...commonProps} type="text" />;
    }
  };

  const getFieldIcon = (type: string) => {
    switch (type) {
      case 'email': return <Mail className="h-4 w-4" />;
      case 'phone': return <Phone className="h-4 w-4" />;
      case 'date': return <Calendar className="h-4 w-4" />;
      case 'time': return <Clock className="h-4 w-4" />;
      case 'select': return <User className="h-4 w-4" />;
      case 'textarea': return <FileText className="h-4 w-4" />;
      default: return <User className="h-4 w-4" />;
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Calendar className="mr-2 h-6 w-6" />
            Book an Appointment
          </CardTitle>
          <CardDescription>
            Fill out the form below to schedule your appointment
          </CardDescription>
        </CardHeader>
        <CardContent>
          {submitResult && (
            <div className={`mb-6 p-4 rounded-lg flex items-start space-x-3 ${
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

          <form onSubmit={handleSubmit} className="space-y-6">
            {fields.map((field) => (
              <div key={field.id}>
                {field.type !== 'checkbox' && (
                  <Label htmlFor={field.id} className="flex items-center mb-2">
                    {getFieldIcon(field.type)}
                    <span className="ml-2">
                      {field.label}
                      {field.required && <span className="text-red-500 ml-1">*</span>}
                    </span>
                  </Label>
                )}
                
                {renderField(field)}
                
                {errors[field.name] && (
                  <p className="text-red-500 text-sm mt-1 flex items-center">
                    <AlertCircle className="h-4 w-4 mr-1" />
                    {errors[field.name]}
                  </p>
                )}
                
                {field.helpText && !errors[field.name] && (
                  <p className="text-gray-500 text-sm mt-1">{field.helpText}</p>
                )}
              </div>
            ))}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={isSubmitting}
              size="lg"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Booking Appointment...
                </>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Book Appointment
                </>
              )}
            </Button>
          </form>

          <div className="mt-6 p-4 bg-blue-50 rounded-lg">
            <h4 className="font-medium text-blue-900 mb-2">What happens next?</h4>
            <ul className="text-sm text-blue-800 space-y-1">
              <li>• You'll receive a confirmation email with your appointment details</li>
              <li>• Our staff will contact you to confirm the appointment</li>
              <li>• Please arrive 15 minutes before your scheduled time</li>
              <li>• Bring a valid ID and any relevant medical documents</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
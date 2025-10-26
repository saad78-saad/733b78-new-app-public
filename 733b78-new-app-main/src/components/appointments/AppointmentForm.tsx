import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  Calendar, 
  Clock, 
  User, 
  Phone, 
  Mail, 
  FileText, 
  Send,
  CheckCircle,
  AlertCircle,
  Cloud,
  Wifi,
  WifiOff
} from 'lucide-react';
import { clinicDataService } from '@/lib/clinic-data';
import { cloudIntegrationService, type AppointmentData } from '@/lib/cloud-integration';

interface AppointmentFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function AppointmentForm({ onSuccess, onCancel }: AppointmentFormProps) {
  const [formData, setFormData] = useState({
    patientName: '',
    patientEmail: '',
    patientPhone: '',
    patientCNIC: '',
    appointmentDate: '',
    appointmentTime: '',
    doctorName: '',
    serviceType: '',
    notes: ''
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [cloudStatus, setCloudStatus] = useState<'online' | 'offline' | 'syncing'>('online');
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [doctors, setDoctors] = useState<string[]>([]);
  const [services, setServices] = useState<string[]>([]);

  useEffect(() => {
    // Load doctors and services
    const staff = clinicDataService.getStaff();
    const doctorNames = staff.filter(s => s.role === 'doctor').map(s => s.name);
    setDoctors(doctorNames);

    // Load services from clinic data
    const clinicServices = [
      'General Consultation',
      'Follow-up Visit',
      'Vaccination',
      'Health Checkup',
      'Prescription Renewal',
      'Medical Certificate',
      'Blood Test',
      'X-Ray',
      'Ultrasound',
      'ECG',
      'Other'
    ];
    setServices(clinicServices);

    // Check cloud status
    checkCloudStatus();
  }, []);

  const checkCloudStatus = () => {
    const config = cloudIntegrationService.getConfig();
    if (config.n8n.enabled && config.n8n.webhookUrl) {
      setCloudStatus('online');
    } else {
      setCloudStatus('offline');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setValidationErrors([]);

    try {
      // Prepare appointment data
      const appointmentData: Partial<AppointmentData> = {
        ...formData,
        source: 'web'
      };

      // Validate data
      const validation = cloudIntegrationService.validateAppointmentData(appointmentData);
      if (!validation.valid) {
        setValidationErrors(validation.errors);
        setIsSubmitting(false);
        return;
      }

      setCloudStatus('syncing');

      // Create appointment with cloud sync
      const result = await cloudIntegrationService.createAppointment(appointmentData);

      if (result.success) {
        // Show success message
        const toast = document.createElement('div');
        toast.className = 'fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50';
        toast.innerHTML = `
          <div class="flex items-center">
            <svg class="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 20 20">
              <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clip-rule="evenodd"></path>
            </svg>
            <div>
              <div class="font-medium">Appointment Booked Successfully!</div>
              <div class="text-sm opacity-90">Reference: ${result.data?.referenceNumber || 'N/A'}</div>
            </div>
          </div>
        `;
        document.body.appendChild(toast);

        setTimeout(() => {
          if (document.body.contains(toast)) {
            document.body.removeChild(toast);
          }
        }, 5000);

        // Reset form
        setFormData({
          patientName: '',
          patientEmail: '',
          patientPhone: '',
          patientCNIC: '',
          appointmentDate: '',
          appointmentTime: '',
          doctorName: '',
          serviceType: '',
          notes: ''
        });

        if (onSuccess) {
          onSuccess();
        }
      } else {
        // Show error message
        alert(`Failed to book appointment: ${result.error || result.message}`);
      }

      setCloudStatus('online');
    } catch (error) {
      console.error('Error booking appointment:', error);
      alert('An error occurred while booking the appointment. Please try again.');
      setCloudStatus('offline');
    } finally {
      setIsSubmitting(false);
    }
  };

  const getMinDate = () => {
    const today = new Date();
    return today.toISOString().split('T')[0];
  };

  const getTimeSlots = () => {
    const slots = [];
    for (let hour = 9; hour <= 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        slots.push(time);
      }
    }
    return slots;
  };

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center">
              <Calendar className="mr-2 h-5 w-5" />
              Book Appointment
            </CardTitle>
            <CardDescription>
              Fill in the details below to book your appointment
            </CardDescription>
          </div>
          <div className="flex items-center space-x-2">
            {cloudStatus === 'online' && (
              <Badge variant="default" className="bg-green-500">
                <Wifi className="mr-1 h-3 w-3" />
                Online
              </Badge>
            )}
            {cloudStatus === 'offline' && (
              <Badge variant="destructive">
                <WifiOff className="mr-1 h-3 w-3" />
                Offline
              </Badge>
            )}
            {cloudStatus === 'syncing' && (
              <Badge variant="secondary">
                <Cloud className="mr-1 h-3 w-3" />
                Syncing
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {/* Validation Errors */}
        {validationErrors.length > 0 && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <div className="flex items-center mb-2">
              <AlertCircle className="h-4 w-4 text-red-600 mr-2" />
              <h4 className="text-sm font-medium text-red-800">Please fix the following errors:</h4>
            </div>
            <ul className="text-sm text-red-700 space-y-1">
              {validationErrors.map((error, index) => (
                <li key={index}>• {error}</li>
              ))}
            </ul>
          </div>
        )}

        {/* Required Fields Notice */}
        <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <div className="flex items-center mb-2">
            <FileText className="h-4 w-4 text-blue-600 mr-2" />
            <h4 className="text-sm font-medium text-blue-800">Required Information</h4>
          </div>
          <p className="text-sm text-blue-700">
            Fields marked with * are required for booking. Your appointment will be processed through our automated system and you'll receive confirmation via email and SMS.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Patient Information */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <User className="mr-2 h-5 w-5" />
              Patient Information
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="patientName">Full Name *</Label>
                <Input
                  id="patientName"
                  value={formData.patientName}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientName: e.target.value }))}
                  placeholder="Enter patient's full name"
                  required
                />
              </div>

              <div>
                <Label htmlFor="patientCNIC">CNIC (Optional)</Label>
                <Input
                  id="patientCNIC"
                  value={formData.patientCNIC}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientCNIC: e.target.value }))}
                  placeholder="12345-6789012-3"
                />
              </div>

              <div>
                <Label htmlFor="patientEmail">Email Address *</Label>
                <Input
                  id="patientEmail"
                  type="email"
                  value={formData.patientEmail}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientEmail: e.target.value }))}
                  placeholder="patient@example.com"
                  required
                />
              </div>

              <div>
                <Label htmlFor="patientPhone">Phone Number *</Label>
                <Input
                  id="patientPhone"
                  type="tel"
                  value={formData.patientPhone}
                  onChange={(e) => setFormData(prev => ({ ...prev, patientPhone: e.target.value }))}
                  placeholder="+92-XXX-XXXXXXX"
                  required
                />
              </div>
            </div>
          </div>

          {/* Appointment Details */}
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-4 flex items-center">
              <Calendar className="mr-2 h-5 w-5" />
              Appointment Details
            </h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="appointmentDate">Appointment Date *</Label>
                <Input
                  id="appointmentDate"
                  type="date"
                  value={formData.appointmentDate}
                  onChange={(e) => setFormData(prev => ({ ...prev, appointmentDate: e.target.value }))}
                  min={getMinDate()}
                  required
                />
              </div>

              <div>
                <Label htmlFor="appointmentTime">Appointment Time *</Label>
                <Select 
                  value={formData.appointmentTime} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, appointmentTime: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select time slot" />
                  </SelectTrigger>
                  <SelectContent>
                    {getTimeSlots().map((time) => (
                      <SelectItem key={time} value={time}>
                        {time}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="doctorName">Doctor *</Label>
                <Select 
                  value={formData.doctorName} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, doctorName: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select doctor" />
                  </SelectTrigger>
                  <SelectContent>
                    {doctors.map((doctor) => (
                      <SelectItem key={doctor} value={doctor}>
                        Dr. {doctor}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="serviceType">Service Type *</Label>
                <Select 
                  value={formData.serviceType} 
                  onValueChange={(value) => setFormData(prev => ({ ...prev, serviceType: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select service" />
                  </SelectTrigger>
                  <SelectContent>
                    {services.map((service) => (
                      <SelectItem key={service} value={service}>
                        {service}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Additional Notes */}
          <div>
            <Label htmlFor="notes">Additional Notes (Optional)</Label>
            <Textarea
              id="notes"
              value={formData.notes}
              onChange={(e) => setFormData(prev => ({ ...prev, notes: e.target.value }))}
              placeholder="Any additional information or special requests..."
              rows={3}
            />
          </div>

          {/* Cloud Integration Info */}
          <div className="p-4 bg-gray-50 rounded-lg">
            <div className="flex items-center mb-2">
              <Cloud className="h-4 w-4 text-gray-600 mr-2" />
              <h4 className="text-sm font-medium text-gray-800">Automated Processing</h4>
            </div>
            <p className="text-sm text-gray-600">
              Your appointment will be automatically processed through our n8n workflow and stored in Google Sheets. 
              You'll receive confirmation via email and SMS once the appointment is confirmed.
            </p>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end space-x-3 pt-4 border-t">
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
            <Button 
              type="submit" 
              disabled={isSubmitting}
              className="min-w-[120px]"
            >
              {isSubmitting ? (
                <div className="flex items-center">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />
                  Booking...
                </div>
              ) : (
                <>
                  <Send className="mr-2 h-4 w-4" />
                  Book Appointment
                </>
              )}
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}
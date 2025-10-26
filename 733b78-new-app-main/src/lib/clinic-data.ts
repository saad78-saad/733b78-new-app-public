// Clinic data management with localStorage persistence

export interface ClinicSettings {
  name: string;
  logo?: string;
  description: string;
  whatsappNumber: string;
  email: string;
  address: string;
  timings: {
    weekdays: string;
    weekends: string;
  };
  colors: {
    primary: string;
    secondary: string;
    accent: string;
  };
  heroBackground: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
  };
}

export interface Service {
  id: string;
  name: string;
  description: string;
  icon?: string;
  background?: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
  };
  size: {
    width: string;
    height: string;
  };
}

export interface ContactField {
  id: string;
  label: string;
  value: string;
  type: 'text' | 'email' | 'phone' | 'address';
}

export interface Patient {
  id: string;
  name: string;
  email: string;
  phone: string;
  cnic?: string;
  address?: string;
  dateOfBirth?: string;
  gender?: 'male' | 'female' | 'other';
  emergencyContact?: {
    name: string;
    phone: string;
    relationship: string;
  };
  medicalHistory?: string[];
  allergies?: string[];
  isNew?: boolean;
  lastVisit?: string;
  createdAt: string;
}

export interface Appointment {
  id: string;
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientCnic?: string;
  doctorId: string;
  doctorName: string;
  date: string;
  time: string;
  status: 'scheduled' | 'completed' | 'cancelled' | 'no-show';
  notes?: string;
  source: 'web' | 'whatsapp' | 'staff';
  createdAt: string;
}

export interface Prescription {
  id: string;
  patientName: string;
  patientAge: number;
  doctorName: string;
  date: string;
  medications: {
    name: string;
    dosage: string;
    frequency: string;
    duration: string;
  }[];
  diagnosis: string;
  notes?: string;
  createdAt?: string;
}

export interface Staff {
  id: string;
  name: string;
  email: string;
  role: string;
  phone: string;
  address: string;
  salary: number;
  joinDate: string;
  status: 'active' | 'inactive';
  performance: {
    rating: number;
    lastReview: string;
  };
}

export interface Attendance {
  id: string;
  staffId: string;
  date: string;
  checkIn: string;
  checkOut?: string;
  status: 'present' | 'absent' | 'late' | 'half-day';
  notes?: string;
}

// Storage utility functions
class StorageManager {
  private static readonly MAX_STORAGE_SIZE = 5 * 1024 * 1024; // 5MB limit
  private static readonly MAX_IMAGE_SIZE = 500 * 1024; // 500KB per image

  static getStorageUsage(): number {
    let total = 0;
    for (let key in localStorage) {
      if (localStorage.hasOwnProperty(key)) {
        total += localStorage[key].length + key.length;
      }
    }
    return total;
  }

  static isStorageAvailable(dataSize: number): boolean {
    const currentUsage = this.getStorageUsage();
    return (currentUsage + dataSize) < this.MAX_STORAGE_SIZE;
  }

  static compressImage(base64String: string, maxSize: number = this.MAX_IMAGE_SIZE): Promise<string> {
    return new Promise((resolve) => {
      if (!base64String.startsWith('data:image/')) {
        resolve(base64String);
        return;
      }

      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d')!;

        // Calculate new dimensions to reduce file size
        let { width, height } = img;
        const maxDimension = 800; // Max width or height

        if (width > height && width > maxDimension) {
          height = (height * maxDimension) / width;
          width = maxDimension;
        } else if (height > maxDimension) {
          width = (width * maxDimension) / height;
          height = maxDimension;
        }

        canvas.width = width;
        canvas.height = height;

        // Draw and compress
        ctx.drawImage(img, 0, 0, width, height);
        
        // Try different quality levels until size is acceptable
        let quality = 0.8;
        let compressedData = canvas.toDataURL('image/jpeg', quality);
        
        while (compressedData.length > maxSize && quality > 0.1) {
          quality -= 0.1;
          compressedData = canvas.toDataURL('image/jpeg', quality);
        }

        resolve(compressedData);
      };

      img.src = base64String;
    });
  }

  static async safeSetItem(key: string, value: string): Promise<boolean> {
    try {
      // Check if data is too large
      const dataSize = value.length + key.length;
      
      if (!this.isStorageAvailable(dataSize)) {
        // Try to free up space by removing old data
        this.cleanupOldData();
        
        // Check again after cleanup
        if (!this.isStorageAvailable(dataSize)) {
          throw new Error('Storage quota exceeded. Please clear browser data or use smaller images.');
        }
      }

      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      console.error('Storage error:', error);
      
      // Show user-friendly error message
      if (error instanceof DOMException && error.name === 'QuotaExceededError') {
        alert('Storage limit reached! Please:\n\n1. Use smaller images (under 500KB)\n2. Clear browser data\n3. Remove unused content\n\nTip: Compress images before uploading.');
      } else {
        alert('Failed to save data. Please try again with smaller files.');
      }
      
      return false;
    }
  }

  static cleanupOldData(): void {
    // Remove old appointments (older than 6 months)
    try {
      const appointments = JSON.parse(localStorage.getItem('clinic_appointments') || '[]');
      const sixMonthsAgo = new Date();
      sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
      
      const recentAppointments = appointments.filter((apt: Appointment) => 
        new Date(apt.createdAt) > sixMonthsAgo
      );
      
      if (recentAppointments.length < appointments.length) {
        localStorage.setItem('clinic_appointments', JSON.stringify(recentAppointments));
      }
    } catch (error) {
      console.warn('Failed to cleanup old appointments:', error);
    }

    // Remove old attendance records (older than 1 year)
    try {
      const attendance = JSON.parse(localStorage.getItem('clinic_attendance') || '[]');
      const oneYearAgo = new Date();
      oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
      
      const recentAttendance = attendance.filter((att: Attendance) => 
        new Date(att.date) > oneYearAgo
      );
      
      if (recentAttendance.length < attendance.length) {
        localStorage.setItem('clinic_attendance', JSON.stringify(recentAttendance));
      }
    } catch (error) {
      console.warn('Failed to cleanup old attendance:', error);
    }
  }

  static async optimizeDataForStorage(data: any): Promise<any> {
    const optimized = { ...data };

    // Compress images in the data
    if (optimized.logo && optimized.logo.startsWith('data:image/')) {
      optimized.logo = await this.compressImage(optimized.logo);
    }

    if (optimized.heroBackground?.type === 'image' && optimized.heroBackground.value.startsWith('data:image/')) {
      optimized.heroBackground.value = await this.compressImage(optimized.heroBackground.value);
    }

    // Handle services with images
    if (optimized.services) {
      for (let service of optimized.services) {
        if (service.icon && service.icon.startsWith('data:image/')) {
          service.icon = await this.compressImage(service.icon);
        }
        if (service.background?.type === 'image' && service.background.value.startsWith('data:image/')) {
          service.background.value = await this.compressImage(service.background.value);
        }
      }
    }

    return optimized;
  }
}

class ClinicDataService {
  private readonly CLINIC_SETTINGS_KEY = 'clinic_settings';
  private readonly SERVICES_KEY = 'clinic_services';
  private readonly CONTACT_FIELDS_KEY = 'clinic_contact_fields';
  private readonly PATIENTS_KEY = 'clinic_patients';
  private readonly APPOINTMENTS_KEY = 'clinic_appointments';
  private readonly PRESCRIPTIONS_KEY = 'clinic_prescriptions';
  private readonly STAFF_KEY = 'clinic_staff';
  private readonly ATTENDANCE_KEY = 'clinic_attendance';

  // Default data
  private defaultSettings: ClinicSettings = {
    name: 'CityCare Medical Center',
    description: 'CityCare Medical Center is a comprehensive healthcare facility dedicated to providing exceptional medical services to our community. Our team of experienced doctors and healthcare professionals is committed to delivering personalized care with compassion and expertise.',
    whatsappNumber: '+1234567890',
    email: 'info@citycare.com',
    address: '123 Medical Street, Healthcare City, HC 12345',
    timings: {
      weekdays: '9:00 AM - 8:00 PM',
      weekends: '10:00 AM - 6:00 PM'
    },
    colors: {
      primary: '#2563eb',
      secondary: '#1e40af',
      accent: '#3b82f6'
    },
    heroBackground: {
      type: 'gradient',
      value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }
  };

  private defaultServices: Service[] = [
    {
      id: '1',
      name: 'General Medicine',
      description: 'Comprehensive primary healthcare services for all ages',
      size: { width: '100%', height: 'auto' }
    },
    {
      id: '2',
      name: 'Cardiology',
      description: 'Specialized heart and cardiovascular care',
      size: { width: '100%', height: 'auto' }
    },
    {
      id: '3',
      name: 'Pediatrics',
      description: 'Dedicated healthcare services for children',
      size: { width: '100%', height: 'auto' }
    },
    {
      id: '4',
      name: 'Orthopedics',
      description: 'Bone, joint, and muscle treatment specialists',
      size: { width: '100%', height: 'auto' }
    }
  ];

  private defaultContactFields: ContactField[] = [
    { id: '1', label: 'Phone', value: '+1 (555) 123-4567', type: 'phone' },
    { id: '2', label: 'Email', value: 'info@citycare.com', type: 'email' },
    { id: '3', label: 'Address', value: '123 Medical Street, Healthcare City', type: 'address' },
    { id: '4', label: 'Emergency', value: '+1 (555) 911-0000', type: 'phone' }
  ];

  private defaultPatients: Patient[] = [
    {
      id: '1',
      name: 'John Doe',
      email: 'john.doe@email.com',
      phone: '+1234567890',
      cnic: '12345-1234567-1',
      address: '123 Main Street, City',
      dateOfBirth: '1990-01-15',
      gender: 'male',
      isNew: false,
      lastVisit: '2024-01-10',
      createdAt: '2023-12-01T00:00:00.000Z'
    },
    {
      id: '2',
      name: 'Jane Smith',
      email: 'jane.smith@email.com',
      phone: '+1234567891',
      cnic: '12345-1234567-2',
      address: '456 Oak Avenue, City',
      dateOfBirth: '1985-05-20',
      gender: 'female',
      isNew: true,
      lastVisit: '2024-01-15',
      createdAt: '2024-01-01T00:00:00.000Z'
    },
    {
      id: '3',
      name: 'Ahmed Ali',
      email: 'ahmed.ali@email.com',
      phone: '+1234567892',
      cnic: '12345-1234567-3',
      address: '789 Pine Street, City',
      dateOfBirth: '1992-08-10',
      gender: 'male',
      isNew: true,
      lastVisit: '2024-01-12',
      createdAt: '2024-01-05T00:00:00.000Z'
    }
  ];

  // Clinic Settings
  getClinicSettings(): ClinicSettings {
    try {
      const stored = localStorage.getItem(this.CLINIC_SETTINGS_KEY);
      return stored ? JSON.parse(stored) : this.defaultSettings;
    } catch {
      return this.defaultSettings;
    }
  }

  async updateClinicSettings(settings: Partial<ClinicSettings>): Promise<boolean> {
    try {
      const current = this.getClinicSettings();
      const updated = { ...current, ...settings };
      
      // Optimize data before saving
      const optimized = await StorageManager.optimizeDataForStorage(updated);
      
      // Safe save with error handling
      const success = await StorageManager.safeSetItem(
        this.CLINIC_SETTINGS_KEY, 
        JSON.stringify(optimized)
      );
      
      if (!success) {
        console.error('Failed to save clinic settings due to storage constraints');
        return false;
      }
      
      return true;
    } catch (error) {
      console.error('Error updating clinic settings:', error);
      return false;
    }
  }

  // Services
  getServices(): Service[] {
    try {
      const stored = localStorage.getItem(this.SERVICES_KEY);
      return stored ? JSON.parse(stored) : this.defaultServices;
    } catch {
      return this.defaultServices;
    }
  }

  async addService(service: Omit<Service, 'id'>): Promise<Service | null> {
    try {
      const services = this.getServices();
      const newService: Service = {
        ...service,
        id: Date.now().toString()
      };

      // Optimize service data
      const optimizedService = await StorageManager.optimizeDataForStorage(newService);
      services.push(optimizedService);

      const success = await StorageManager.safeSetItem(
        this.SERVICES_KEY, 
        JSON.stringify(services)
      );

      return success ? optimizedService : null;
    } catch (error) {
      console.error('Error adding service:', error);
      return null;
    }
  }

  async updateService(id: string, updates: Partial<Service>): Promise<boolean> {
    try {
      const services = this.getServices();
      const index = services.findIndex(s => s.id === id);
      
      if (index !== -1) {
        const updated = { ...services[index], ...updates };
        const optimized = await StorageManager.optimizeDataForStorage(updated);
        services[index] = optimized;
        
        return await StorageManager.safeSetItem(
          this.SERVICES_KEY, 
          JSON.stringify(services)
        );
      }
      
      return false;
    } catch (error) {
      console.error('Error updating service:', error);
      return false;
    }
  }

  deleteService(id: string): void {
    try {
      const services = this.getServices().filter(s => s.id !== id);
      localStorage.setItem(this.SERVICES_KEY, JSON.stringify(services));
    } catch (error) {
      console.error('Error deleting service:', error);
    }
  }

  // Contact Fields
  getContactFields(): ContactField[] {
    try {
      const stored = localStorage.getItem(this.CONTACT_FIELDS_KEY);
      return stored ? JSON.parse(stored) : this.defaultContactFields;
    } catch {
      return this.defaultContactFields;
    }
  }

  addContactField(field: Omit<ContactField, 'id'>): ContactField {
    const fields = this.getContactFields();
    const newField: ContactField = {
      ...field,
      id: Date.now().toString()
    };
    fields.push(newField);
    localStorage.setItem(this.CONTACT_FIELDS_KEY, JSON.stringify(fields));
    return newField;
  }

  updateContactField(id: string, updates: Partial<ContactField>): void {
    const fields = this.getContactFields();
    const index = fields.findIndex(f => f.id === id);
    if (index !== -1) {
      fields[index] = { ...fields[index], ...updates };
      localStorage.setItem(this.CONTACT_FIELDS_KEY, JSON.stringify(fields));
    }
  }

  deleteContactField(id: string): void {
    const fields = this.getContactFields().filter(f => f.id !== id);
    localStorage.setItem(this.CONTACT_FIELDS_KEY, JSON.stringify(fields));
  }

  // Patients
  getPatients(): Patient[] {
    try {
      const stored = localStorage.getItem(this.PATIENTS_KEY);
      return stored ? JSON.parse(stored) : this.defaultPatients;
    } catch {
      return this.defaultPatients;
    }
  }

  addPatient(patient: Omit<Patient, 'id' | 'createdAt'>): Patient {
    const patients = this.getPatients();
    const newPatient: Patient = {
      ...patient,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    patients.push(newPatient);
    localStorage.setItem(this.PATIENTS_KEY, JSON.stringify(patients));
    return newPatient;
  }

  updatePatient(id: string, updates: Partial<Patient>): void {
    const patients = this.getPatients();
    const index = patients.findIndex(p => p.id === id);
    if (index !== -1) {
      patients[index] = { ...patients[index], ...updates };
      localStorage.setItem(this.PATIENTS_KEY, JSON.stringify(patients));
    }
  }

  deletePatient(id: string): void {
    const patients = this.getPatients().filter(p => p.id !== id);
    localStorage.setItem(this.PATIENTS_KEY, JSON.stringify(patients));
  }

  searchPatients(query: string): Patient[] {
    const patients = this.getPatients();
    const searchTerm = query.toLowerCase();
    return patients.filter(patient => 
      patient.name.toLowerCase().includes(searchTerm) ||
      patient.email.toLowerCase().includes(searchTerm) ||
      patient.phone.includes(searchTerm) ||
      (patient.cnic && patient.cnic.includes(searchTerm))
    );
  }

  // Appointments
  getAppointments(): Appointment[] {
    try {
      const stored = localStorage.getItem(this.APPOINTMENTS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  addAppointment(appointment: Omit<Appointment, 'id' | 'createdAt'>): Appointment {
    const appointments = this.getAppointments();
    const newAppointment: Appointment = {
      ...appointment,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    appointments.push(newAppointment);
    localStorage.setItem(this.APPOINTMENTS_KEY, JSON.stringify(appointments));
    return newAppointment;
  }

  updateAppointment(id: string, updates: Partial<Appointment>): void {
    const appointments = this.getAppointments();
    const index = appointments.findIndex(a => a.id === id);
    if (index !== -1) {
      appointments[index] = { ...appointments[index], ...updates };
      localStorage.setItem(this.APPOINTMENTS_KEY, JSON.stringify(appointments));
    }
  }

  deleteAppointment(id: string): void {
    const appointments = this.getAppointments().filter(a => a.id !== id);
    localStorage.setItem(this.APPOINTMENTS_KEY, JSON.stringify(appointments));
  }

  // Prescriptions
  getPrescriptions(): Prescription[] {
    try {
      const stored = localStorage.getItem(this.PRESCRIPTIONS_KEY);
      const prescriptions = stored ? JSON.parse(stored) : [];
      // Ensure all prescriptions have createdAt
      return prescriptions.map((p: Prescription) => ({
        ...p,
        createdAt: p.createdAt || new Date().toISOString()
      }));
    } catch {
      return [];
    }
  }

  addPrescription(prescription: Omit<Prescription, 'id'>): Prescription {
    const prescriptions = this.getPrescriptions();
    const newPrescription: Prescription = {
      ...prescription,
      id: Date.now().toString(),
      createdAt: new Date().toISOString()
    };
    prescriptions.push(newPrescription);
    localStorage.setItem(this.PRESCRIPTIONS_KEY, JSON.stringify(prescriptions));
    return newPrescription;
  }

  updatePrescription(id: string, updates: Partial<Prescription>): void {
    const prescriptions = this.getPrescriptions();
    const index = prescriptions.findIndex(p => p.id === id);
    if (index !== -1) {
      prescriptions[index] = { ...prescriptions[index], ...updates };
      localStorage.setItem(this.PRESCRIPTIONS_KEY, JSON.stringify(prescriptions));
    }
  }

  deletePrescription(id: string): void {
    const prescriptions = this.getPrescriptions().filter(p => p.id !== id);
    localStorage.setItem(this.PRESCRIPTIONS_KEY, JSON.stringify(prescriptions));
  }

  searchPrescription(referenceNo: string): Prescription | null {
    const prescriptions = this.getPrescriptions();
    return prescriptions.find(p => p.id === referenceNo) || null;
  }

  // Staff Management
  getStaff(): Staff[] {
    try {
      const stored = localStorage.getItem(this.STAFF_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  addStaff(staff: Omit<Staff, 'id'>): Staff {
    const staffList = this.getStaff();
    const newStaff: Staff = {
      ...staff,
      id: Date.now().toString()
    };
    staffList.push(newStaff);
    localStorage.setItem(this.STAFF_KEY, JSON.stringify(staffList));
    return newStaff;
  }

  updateStaff(id: string, updates: Partial<Staff>): void {
    const staffList = this.getStaff();
    const index = staffList.findIndex(s => s.id === id);
    if (index !== -1) {
      staffList[index] = { ...staffList[index], ...updates };
      localStorage.setItem(this.STAFF_KEY, JSON.stringify(staffList));
    }
  }

  deleteStaff(id: string): void {
    const staffList = this.getStaff().filter(s => s.id !== id);
    localStorage.setItem(this.STAFF_KEY, JSON.stringify(staffList));
  }

  // Attendance
  getAttendance(): Attendance[] {
    try {
      const stored = localStorage.getItem(this.ATTENDANCE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  markAttendance(attendance: Omit<Attendance, 'id'>): Attendance {
    const attendanceList = this.getAttendance();
    const newAttendance: Attendance = {
      ...attendance,
      id: Date.now().toString()
    };
    attendanceList.push(newAttendance);
    localStorage.setItem(this.ATTENDANCE_KEY, JSON.stringify(attendanceList));
    return newAttendance;
  }

  updateAttendance(id: string, updates: Partial<Attendance>): void {
    const attendanceList = this.getAttendance();
    const index = attendanceList.findIndex(a => a.id === id);
    if (index !== -1) {
      attendanceList[index] = { ...attendanceList[index], ...updates };
      localStorage.setItem(this.ATTENDANCE_KEY, JSON.stringify(attendanceList));
    }
  }

  // Storage management utilities
  getStorageInfo(): { used: number; available: number; percentage: number } {
    const used = StorageManager.getStorageUsage();
    const total = 5 * 1024 * 1024; // 5MB
    return {
      used,
      available: total - used,
      percentage: Math.round((used / total) * 100)
    };
  }

  clearOldData(): void {
    StorageManager.cleanupOldData();
  }

  // Initialize default data if needed
  initializeDefaultData(): void {
    // Initialize patients if none exist
    if (this.getPatients().length === 0) {
      localStorage.setItem(this.PATIENTS_KEY, JSON.stringify(this.defaultPatients));
    }
  }
}

const clinicDataService = new ClinicDataService();

// Initialize default data immediately
clinicDataService.initializeDefaultData();

// Verify the function exists (for debugging)
if (typeof clinicDataService.getPatients !== 'function') {
  console.error('getPatients function is missing from clinicDataService');
} else {
  console.log(' clinicDataService.getPatients function is available');
}

export { clinicDataService };
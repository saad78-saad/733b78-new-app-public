// Cloud Integration Service for n8n and Google Sheets
export interface CloudConfig {
  n8n: {
    webhookUrl: string;
    apiKey?: string;
    enabled: boolean;
  };
  googleSheets: {
    spreadsheetId: string;
    sheetName: string;
    enabled: boolean;
  };
  sync: {
    autoSync: boolean;
    retryAttempts: number;
    retryDelay: number;
  };
}

export interface AppointmentData {
  // Required fields for appointment booking
  patientName: string;
  patientEmail: string;
  patientPhone: string;
  patientCNIC?: string;
  appointmentDate: string;
  appointmentTime: string;
  doctorName: string;
  serviceType: string;
  notes?: string;
  source: 'web' | 'whatsapp' | 'staff';
  
  // Auto-generated fields
  timestamp?: string;
  referenceNumber?: string;
  status?: 'pending' | 'confirmed' | 'cancelled';
}

export interface SyncResult {
  success: boolean;
  message: string;
  data?: any;
  error?: string;
  timestamp: string;
}

export interface SyncLog {
  id: string;
  timestamp: string;
  operation: 'appointment_create' | 'appointment_update' | 'test_connection';
  status: 'success' | 'failed' | 'pending';
  data: any;
  error?: string;
  retryCount: number;
}

class CloudIntegrationService {
  private readonly CONFIG_KEY = 'cloud_integration_config';
  private readonly SYNC_LOGS_KEY = 'cloud_sync_logs';
  private readonly OFFLINE_QUEUE_KEY = 'cloud_offline_queue';

  // Get cloud configuration
  getConfig(): CloudConfig {
    try {
      const stored = localStorage.getItem(this.CONFIG_KEY);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (error) {
      console.error('Error loading cloud config:', error);
    }

    // Default configuration
    return {
      n8n: {
        webhookUrl: '',
        apiKey: '',
        enabled: false
      },
      googleSheets: {
        spreadsheetId: '',
        sheetName: 'Appointments',
        enabled: false
      },
      sync: {
        autoSync: true,
        retryAttempts: 3,
        retryDelay: 5000
      }
    };
  }

  // Save cloud configuration
  saveConfig(config: CloudConfig): boolean {
    try {
      localStorage.setItem(this.CONFIG_KEY, JSON.stringify(config));
      return true;
    } catch (error) {
      console.error('Error saving cloud config:', error);
      return false;
    }
  }

  // Generate reference number for appointments
  generateReferenceNumber(): string {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const sequence = String(Math.floor(Math.random() * 1000)).padStart(3, '0');
    
    return `APT-${year}${month}${day}-${sequence}`;
  }

  // Validate appointment data
  validateAppointmentData(data: Partial<AppointmentData>): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    // Required fields validation
    if (!data.patientName?.trim()) {
      errors.push('Patient name is required');
    }
    if (!data.patientEmail?.trim()) {
      errors.push('Patient email is required');
    }
    if (!data.patientPhone?.trim()) {
      errors.push('Patient phone is required');
    }
    if (!data.appointmentDate?.trim()) {
      errors.push('Appointment date is required');
    }
    if (!data.appointmentTime?.trim()) {
      errors.push('Appointment time is required');
    }
    if (!data.doctorName?.trim()) {
      errors.push('Doctor name is required');
    }
    if (!data.serviceType?.trim()) {
      errors.push('Service type is required');
    }

    // Email validation
    if (data.patientEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.patientEmail)) {
      errors.push('Invalid email format');
    }

    // Phone validation (basic)
    if (data.patientPhone && !/^[\+]?[0-9\-\s\(\)]{10,}$/.test(data.patientPhone)) {
      errors.push('Invalid phone number format');
    }

    // Date validation
    if (data.appointmentDate) {
      const appointmentDate = new Date(data.appointmentDate);
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      
      if (appointmentDate < today) {
        errors.push('Appointment date cannot be in the past');
      }
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  // Send appointment to n8n webhook
  async sendToN8n(appointmentData: AppointmentData): Promise<SyncResult> {
    const config = this.getConfig();
    
    if (!config.n8n.enabled || !config.n8n.webhookUrl) {
      return {
        success: false,
        message: 'n8n integration is not configured or disabled',
        error: 'n8n webhook URL not set',
        timestamp: new Date().toISOString()
      };
    }

    try {
      const payload = {
        ...appointmentData,
        timestamp: new Date().toISOString(),
        referenceNumber: appointmentData.referenceNumber || this.generateReferenceNumber(),
        status: 'pending'
      };

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      if (config.n8n.apiKey) {
        headers['Authorization'] = `Bearer ${config.n8n.apiKey}`;
      }

      const response = await fetch(config.n8n.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();

      this.logSync({
        id: `sync_${Date.now()}`,
        timestamp: new Date().toISOString(),
        operation: 'appointment_create',
        status: 'success',
        data: payload,
        retryCount: 0
      });

      return {
        success: true,
        message: 'Appointment sent to n8n successfully',
        data: result,
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      this.logSync({
        id: `sync_${Date.now()}`,
        timestamp: new Date().toISOString(),
        operation: 'appointment_create',
        status: 'failed',
        data: appointmentData,
        error: errorMessage,
        retryCount: 0
      });

      return {
        success: false,
        message: 'Failed to send appointment to n8n',
        error: errorMessage,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Test n8n connection
  async testN8nConnection(): Promise<SyncResult> {
    const config = this.getConfig();
    
    if (!config.n8n.webhookUrl) {
      return {
        success: false,
        message: 'n8n webhook URL not configured',
        error: 'Webhook URL is required',
        timestamp: new Date().toISOString()
      };
    }

    try {
      const testPayload = {
        test: true,
        timestamp: new Date().toISOString(),
        message: 'Test connection from clinic management system'
      };

      const headers: Record<string, string> = {
        'Content-Type': 'application/json'
      };

      if (config.n8n.apiKey) {
        headers['Authorization'] = `Bearer ${config.n8n.apiKey}`;
      }

      const response = await fetch(config.n8n.webhookUrl, {
        method: 'POST',
        headers,
        body: JSON.stringify(testPayload)
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      this.logSync({
        id: `test_${Date.now()}`,
        timestamp: new Date().toISOString(),
        operation: 'test_connection',
        status: 'success',
        data: testPayload,
        retryCount: 0
      });

      return {
        success: true,
        message: 'n8n connection test successful',
        timestamp: new Date().toISOString()
      };

    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      
      this.logSync({
        id: `test_${Date.now()}`,
        timestamp: new Date().toISOString(),
        operation: 'test_connection',
        status: 'failed',
        data: { test: true },
        error: errorMessage,
        retryCount: 0
      });

      return {
        success: false,
        message: 'n8n connection test failed',
        error: errorMessage,
        timestamp: new Date().toISOString()
      };
    }
  }

  // Create appointment with cloud sync
  async createAppointment(appointmentData: Partial<AppointmentData>): Promise<SyncResult> {
    // Validate data
    const validation = this.validateAppointmentData(appointmentData);
    if (!validation.valid) {
      return {
        success: false,
        message: 'Appointment data validation failed',
        error: validation.errors.join(', '),
        timestamp: new Date().toISOString()
      };
    }

    // Prepare complete appointment data
    const completeData: AppointmentData = {
      ...appointmentData as AppointmentData,
      timestamp: new Date().toISOString(),
      referenceNumber: this.generateReferenceNumber(),
      status: 'pending',
      source: appointmentData.source || 'web'
    };

    const config = this.getConfig();

    // Store locally first
    this.storeAppointmentLocally(completeData);

    // Try to sync to cloud if enabled
    if (config.n8n.enabled && config.sync.autoSync) {
      const syncResult = await this.sendToN8n(completeData);
      
      if (!syncResult.success) {
        // Add to offline queue for retry
        this.addToOfflineQueue(completeData);
      }

      return syncResult;
    }

    return {
      success: true,
      message: 'Appointment created locally (cloud sync disabled)',
      data: completeData,
      timestamp: new Date().toISOString()
    };
  }

  // Store appointment locally
  private storeAppointmentLocally(appointment: AppointmentData): void {
    try {
      const appointments = this.getLocalAppointments();
      appointments.push(appointment);
      localStorage.setItem('local_appointments', JSON.stringify(appointments));
    } catch (error) {
      console.error('Error storing appointment locally:', error);
    }
  }

  // Get local appointments
  getLocalAppointments(): AppointmentData[] {
    try {
      const stored = localStorage.getItem('local_appointments');
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading local appointments:', error);
      return [];
    }
  }

  // Add to offline queue
  private addToOfflineQueue(appointment: AppointmentData): void {
    try {
      const queue = this.getOfflineQueue();
      queue.push({
        id: `offline_${Date.now()}`,
        data: appointment,
        timestamp: new Date().toISOString(),
        retryCount: 0
      });
      localStorage.setItem(this.OFFLINE_QUEUE_KEY, JSON.stringify(queue));
    } catch (error) {
      console.error('Error adding to offline queue:', error);
    }
  }

  // Get offline queue
  getOfflineQueue(): Array<{ id: string; data: AppointmentData; timestamp: string; retryCount: number }> {
    try {
      const stored = localStorage.getItem(this.OFFLINE_QUEUE_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading offline queue:', error);
      return [];
    }
  }

  // Process offline queue
  async processOfflineQueue(): Promise<SyncResult[]> {
    const queue = this.getOfflineQueue();
    const results: SyncResult[] = [];
    const config = this.getConfig();

    if (!config.n8n.enabled || queue.length === 0) {
      return results;
    }

    for (const item of queue) {
      if (item.retryCount >= config.sync.retryAttempts) {
        continue; // Skip items that have exceeded retry limit
      }

      const result = await this.sendToN8n(item.data);
      results.push(result);

      if (result.success) {
        // Remove from queue
        this.removeFromOfflineQueue(item.id);
      } else {
        // Increment retry count
        item.retryCount++;
        this.updateOfflineQueueItem(item);
      }

      // Add delay between retries
      if (queue.indexOf(item) < queue.length - 1) {
        await new Promise(resolve => setTimeout(resolve, config.sync.retryDelay));
      }
    }

    return results;
  }

  // Remove from offline queue
  private removeFromOfflineQueue(id: string): void {
    try {
      const queue = this.getOfflineQueue();
      const filtered = queue.filter(item => item.id !== id);
      localStorage.setItem(this.OFFLINE_QUEUE_KEY, JSON.stringify(filtered));
    } catch (error) {
      console.error('Error removing from offline queue:', error);
    }
  }

  // Update offline queue item
  private updateOfflineQueueItem(updatedItem: any): void {
    try {
      const queue = this.getOfflineQueue();
      const index = queue.findIndex(item => item.id === updatedItem.id);
      if (index !== -1) {
        queue[index] = updatedItem;
        localStorage.setItem(this.OFFLINE_QUEUE_KEY, JSON.stringify(queue));
      }
    } catch (error) {
      console.error('Error updating offline queue item:', error);
    }
  }

  // Log sync operation
  private logSync(log: SyncLog): void {
    try {
      const logs = this.getSyncLogs();
      logs.unshift(log); // Add to beginning
      
      // Keep only last 100 logs
      if (logs.length > 100) {
        logs.splice(100);
      }
      
      localStorage.setItem(this.SYNC_LOGS_KEY, JSON.stringify(logs));
    } catch (error) {
      console.error('Error logging sync operation:', error);
    }
  }

  // Get sync logs
  getSyncLogs(): SyncLog[] {
    try {
      const stored = localStorage.getItem(this.SYNC_LOGS_KEY);
      return stored ? JSON.parse(stored) : [];
    } catch (error) {
      console.error('Error loading sync logs:', error);
      return [];
    }
  }

  // Clear sync logs
  clearSyncLogs(): void {
    try {
      localStorage.removeItem(this.SYNC_LOGS_KEY);
    } catch (error) {
      console.error('Error clearing sync logs:', error);
    }
  }

  // Get sync statistics
  getSyncStats() {
    const logs = this.getSyncLogs();
    const queue = this.getOfflineQueue();
    
    const totalSyncs = logs.length;
    const successfulSyncs = logs.filter(log => log.status === 'success').length;
    const failedSyncs = logs.filter(log => log.status === 'failed').length;
    const pendingItems = queue.length;
    
    const successRate = totalSyncs > 0 ? (successfulSyncs / totalSyncs) * 100 : 0;
    
    return {
      totalSyncs,
      successfulSyncs,
      failedSyncs,
      pendingItems,
      successRate: Math.round(successRate),
      lastSync: logs.length > 0 ? logs[0].timestamp : null
    };
  }
}

// Export singleton instance
export const cloudIntegrationService = new CloudIntegrationService();

// Google Sheets Template Documentation
export const GOOGLE_SHEETS_TEMPLATE = {
  sheetName: 'Appointments',
  columns: [
    { column: 'A', name: 'Timestamp', description: 'Auto-generated timestamp' },
    { column: 'B', name: 'Reference Number', description: 'Unique appointment reference' },
    { column: 'C', name: 'Patient Name', description: 'Full name of the patient' },
    { column: 'D', name: 'Patient Email', description: 'Patient email address' },
    { column: 'E', name: 'Patient Phone', description: 'Patient phone number' },
    { column: 'F', name: 'Patient CNIC', description: 'Patient CNIC (optional)' },
    { column: 'G', name: 'Appointment Date', description: 'Date of appointment' },
    { column: 'H', name: 'Appointment Time', description: 'Time of appointment' },
    { column: 'I', name: 'Doctor Name', description: 'Assigned doctor' },
    { column: 'J', name: 'Service Type', description: 'Type of medical service' },
    { column: 'K', name: 'Notes', description: 'Additional notes' },
    { column: 'L', name: 'Source', description: 'Booking source (web/whatsapp/staff)' },
    { column: 'M', name: 'Status', description: 'Appointment status' }
  ],
  headerRow: 1,
  dataStartRow: 2
};

// n8n Workflow Template
export const N8N_WORKFLOW_TEMPLATE = {
  name: 'Clinic Appointment Booking',
  description: 'Process appointment bookings from clinic management system',
  nodes: [
    {
      name: 'Webhook Trigger',
      type: 'webhook',
      description: 'Receive appointment data from clinic system'
    },
    {
      name: 'Data Validation',
      type: 'function',
      description: 'Validate appointment data and format'
    },
    {
      name: 'Google Sheets',
      type: 'googleSheets',
      description: 'Add appointment to Google Sheets'
    },
    {
      name: 'Email Notification',
      type: 'email',
      description: 'Send confirmation email to patient'
    },
    {
      name: 'WhatsApp Message',
      type: 'whatsapp',
      description: 'Send WhatsApp confirmation (optional)'
    },
    {
      name: 'Response',
      type: 'response',
      description: 'Send success/error response back to clinic system'
    }
  ],
  requiredCredentials: [
    'Google Sheets API',
    'Email Service (SMTP)',
    'WhatsApp Business API (optional)'
  ]
};
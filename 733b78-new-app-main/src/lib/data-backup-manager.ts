import { dataSyncManager } from './data-sync-manager';

export interface BackupData {
  version: string;
  timestamp: string;
  clinic: {
    settings: any;
    staff: any[];
    appointments: any[];
    prescriptions: any[];
    patients: any[];
    checkins: any[];
    medicalRecords: any[];
    inventory: any[];
    schedule: any[];
  };
  backgrounds: {
    hero: any;
    services: any;
    contact: any;
  };
  metadata: {
    totalRecords: number;
    exportedBy: string;
    size: number;
  };
}

export interface ImportResult {
  success: boolean;
  imported: {
    settings?: boolean;
    staff?: number;
    appointments?: number;
    prescriptions?: number;
    patients?: number;
    checkins?: number;
    medicalRecords?: number;
    inventory?: number;
    schedule?: number;
    backgrounds?: boolean;
  };
  errors: string[];
  warnings: string[];
}

export class DataBackupManager {
  private static instance: DataBackupManager;

  static getInstance(): DataBackupManager {
    if (!DataBackupManager.instance) {
      DataBackupManager.instance = new DataBackupManager();
    }
    return DataBackupManager.instance;
  }

  // Create comprehensive backup
  async createBackup(includeBackgrounds = true): Promise<BackupData> {
    try {
      const timestamp = new Date().toISOString();
      const currentUser = JSON.parse(localStorage.getItem('clinic_auth') || '{}');

      const backupData: BackupData = {
        version: '1.0.0',
        timestamp,
        clinic: {
          settings: this.getData('clinic_settings'),
          staff: this.getData('clinic_staff') || [],
          appointments: this.getData('clinic_appointments') || [],
          prescriptions: this.getData('clinic_prescriptions') || [],
          patients: this.getData('clinic_patients') || [],
          checkins: this.getData('clinic_checkins') || [],
          medicalRecords: this.getData('clinic_medical_records') || [],
          inventory: this.getData('clinic_inventory') || [],
          schedule: this.getData('clinic_schedule') || []
        },
        backgrounds: includeBackgrounds ? {
          hero: this.getData('hero_responsive_backgrounds'),
          services: this.getData('services_responsive_backgrounds'),
          contact: this.getData('contact_responsive_backgrounds')
        } : {},
        metadata: {
          totalRecords: 0,
          exportedBy: currentUser.name || 'Unknown',
          size: 0
        }
      };

      // Calculate metadata
      backupData.metadata.totalRecords = Object.values(backupData.clinic)
        .filter(Array.isArray)
        .reduce((sum, arr) => sum + arr.length, 0);

      const jsonString = JSON.stringify(backupData, null, 2);
      backupData.metadata.size = new Blob([jsonString]).size;

      return backupData;
    } catch (error) {
      console.error('Error creating backup:', error);
      throw new Error('Failed to create backup');
    }
  }

  // Export backup as JSON file
  async exportBackupJSON(includeBackgrounds = true): Promise<void> {
    try {
      const backup = await this.createBackup(includeBackgrounds);
      const jsonString = JSON.stringify(backup, null, 2);
      
      const blob = new Blob([jsonString], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `clinic-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
      
      this.showNotification('Backup exported successfully!', 'success');
    } catch (error) {
      console.error('Error exporting backup:', error);
      this.showNotification('Failed to export backup', 'error');
    }
  }

  // Export specific data type as CSV
  async exportCSV(dataType: string): Promise<void> {
    try {
      let data: any[] = [];
      let filename = '';

      switch (dataType) {
        case 'staff':
          data = this.getData('clinic_staff') || [];
          filename = 'staff-export';
          break;
        case 'appointments':
          data = this.getData('clinic_appointments') || [];
          filename = 'appointments-export';
          break;
        case 'prescriptions':
          data = this.getData('clinic_prescriptions') || [];
          filename = 'prescriptions-export';
          break;
        case 'patients':
          data = this.getData('clinic_patients') || [];
          filename = 'patients-export';
          break;
        case 'inventory':
          data = this.getData('clinic_inventory') || [];
          filename = 'inventory-export';
          break;
        default:
          throw new Error('Invalid data type for CSV export');
      }

      if (data.length === 0) {
        this.showNotification(`No ${dataType} data to export`, 'warning');
        return;
      }

      const csv = this.convertToCSV(data);
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      
      const a = document.createElement('a');
      a.href = url;
      a.download = `${filename}-${new Date().toISOString().split('T')[0]}.csv`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      
      URL.revokeObjectURL(url);
      
      this.showNotification(`${dataType} exported as CSV successfully!`, 'success');
    } catch (error) {
      console.error('Error exporting CSV:', error);
      this.showNotification('Failed to export CSV', 'error');
    }
  }

  // Import backup from JSON
  async importBackup(file: File, options: {
    overwrite?: boolean;
    selectiveImport?: string[];
  } = {}): Promise<ImportResult> {
    try {
      const text = await file.text();
      const backupData: BackupData = JSON.parse(text);
      
      const result: ImportResult = {
        success: false,
        imported: {},
        errors: [],
        warnings: []
      };

      // Validate backup format
      if (!backupData.version || !backupData.clinic) {
        result.errors.push('Invalid backup file format');
        return result;
      }

      const { selectiveImport, overwrite = false } = options;

      // Import clinic settings
      if (!selectiveImport || selectiveImport.includes('settings')) {
        if (backupData.clinic.settings) {
          dataSyncManager.updateData('clinic_settings', backupData.clinic.settings);
          result.imported.settings = true;
        }
      }

      // Import data arrays
      const dataTypes = [
        'staff', 'appointments', 'prescriptions', 'patients', 
        'checkins', 'medicalRecords', 'inventory', 'schedule'
      ];

      for (const type of dataTypes) {
        if (!selectiveImport || selectiveImport.includes(type)) {
          const importData = backupData.clinic[type as keyof typeof backupData.clinic];
          if (Array.isArray(importData) && importData.length > 0) {
            const storageKey = this.getStorageKey(type);
            
            if (overwrite) {
              dataSyncManager.updateData(storageKey, importData);
              result.imported[type as keyof typeof result.imported] = importData.length;
            } else {
              // Merge with existing data
              const existing = this.getData(storageKey) || [];
              const merged = this.mergeData(existing, importData);
              dataSyncManager.updateData(storageKey, merged);
              result.imported[type as keyof typeof result.imported] = importData.length;
              
              if (merged.length !== existing.length + importData.length) {
                result.warnings.push(`Some ${type} records were skipped due to duplicates`);
              }
            }
          }
        }
      }

      // Import backgrounds
      if ((!selectiveImport || selectiveImport.includes('backgrounds')) && backupData.backgrounds) {
        if (backupData.backgrounds.hero) {
          dataSyncManager.updateData('hero_responsive_backgrounds', backupData.backgrounds.hero);
        }
        if (backupData.backgrounds.services) {
          dataSyncManager.updateData('services_responsive_backgrounds', backupData.backgrounds.services);
        }
        if (backupData.backgrounds.contact) {
          dataSyncManager.updateData('contact_responsive_backgrounds', backupData.backgrounds.contact);
        }
        result.imported.backgrounds = true;
      }

      result.success = true;
      this.showNotification('Backup imported successfully!', 'success');
      
      return result;
    } catch (error) {
      console.error('Error importing backup:', error);
      return {
        success: false,
        imported: {},
        errors: ['Failed to import backup: ' + (error as Error).message],
        warnings: []
      };
    }
  }

  // Import CSV data
  async importCSV(file: File, dataType: string): Promise<ImportResult> {
    try {
      const text = await file.text();
      const data = this.parseCSV(text);
      
      if (data.length === 0) {
        return {
          success: false,
          imported: {},
          errors: ['No data found in CSV file'],
          warnings: []
        };
      }

      const storageKey = this.getStorageKey(dataType);
      const existing = this.getData(storageKey) || [];
      
      // Validate and transform CSV data
      const validatedData = this.validateCSVData(data, dataType);
      
      // Merge with existing data
      const merged = this.mergeData(existing, validatedData);
      dataSyncManager.updateData(storageKey, merged);

      this.showNotification(`${dataType} CSV imported successfully!`, 'success');

      return {
        success: true,
        imported: { [dataType]: validatedData.length },
        errors: [],
        warnings: []
      };
    } catch (error) {
      console.error('Error importing CSV:', error);
      return {
        success: false,
        imported: {},
        errors: ['Failed to import CSV: ' + (error as Error).message],
        warnings: []
      };
    }
  }

  // Schedule automatic backups
  scheduleAutoBackup(frequency: 'daily' | 'weekly'): void {
    const interval = frequency === 'daily' ? 24 * 60 * 60 * 1000 : 7 * 24 * 60 * 60 * 1000;
    
    // Clear existing interval
    const existingInterval = localStorage.getItem('auto_backup_interval');
    if (existingInterval) {
      clearInterval(parseInt(existingInterval));
    }

    // Set new interval
    const intervalId = setInterval(async () => {
      try {
        await this.exportBackupJSON(true);
        console.log('Automatic backup completed');
      } catch (error) {
        console.error('Automatic backup failed:', error);
      }
    }, interval);

    localStorage.setItem('auto_backup_interval', intervalId.toString());
    localStorage.setItem('auto_backup_frequency', frequency);
    
    this.showNotification(`Automatic ${frequency} backup scheduled`, 'success');
  }

  // Cloud backup integration
  async backupToCloud(provider: 'googledrive' | 'dropbox' | 'email'): Promise<void> {
    try {
      const backup = await this.createBackup(true);
      const jsonString = JSON.stringify(backup, null, 2);

      switch (provider) {
        case 'email':
          await this.emailBackup(jsonString);
          break;
        case 'googledrive':
          // Placeholder for Google Drive integration
          this.showNotification('Google Drive integration coming soon', 'info');
          break;
        case 'dropbox':
          // Placeholder for Dropbox integration
          this.showNotification('Dropbox integration coming soon', 'info');
          break;
      }
    } catch (error) {
      console.error('Error backing up to cloud:', error);
      this.showNotification('Cloud backup failed', 'error');
    }
  }

  private async emailBackup(data: string): Promise<void> {
    const subject = `Clinic Backup - ${new Date().toLocaleDateString()}`;
    const body = `Please find your clinic backup attached.\n\nBackup created on: ${new Date().toLocaleString()}\n\nTo restore, use the import function in your clinic management system.`;
    
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    // Create mailto link with attachment (limited browser support)
    const mailtoLink = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
    window.open(mailtoLink);
    
    // Also trigger download for manual attachment
    const a = document.createElement('a');
    a.href = url;
    a.download = `clinic-backup-${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    
    URL.revokeObjectURL(url);
    this.showNotification('Backup prepared for email', 'success');
  }

  private getData(key: string): any {
    return dataSyncManager.getData(key);
  }

  private getStorageKey(dataType: string): string {
    const keyMap: Record<string, string> = {
      staff: 'clinic_staff',
      appointments: 'clinic_appointments',
      prescriptions: 'clinic_prescriptions',
      patients: 'clinic_patients',
      checkins: 'clinic_checkins',
      medicalRecords: 'clinic_medical_records',
      inventory: 'clinic_inventory',
      schedule: 'clinic_schedule'
    };
    return keyMap[dataType] || `clinic_${dataType}`;
  }

  private convertToCSV(data: any[]): string {
    if (data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        if (value === null || value === undefined) return '';
        if (typeof value === 'object') return JSON.stringify(value);
        return `"${String(value).replace(/"/g, '""')}"`;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }

  private parseCSV(text: string): any[] {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const values = this.parseCSVLine(lines[i]);
      if (values.length === headers.length) {
        const row: any = {};
        headers.forEach((header, index) => {
          row[header] = values[index];
        });
        data.push(row);
      }
    }

    return data;
  }

  private parseCSVLine(line: string): string[] {
    const result = [];
    let current = '';
    let inQuotes = false;

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        result.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    result.push(current.trim());
    return result;
  }

  private validateCSVData(data: any[], dataType: string): any[] {
    // Add validation logic based on data type
    return data.map(item => ({
      ...item,
      id: item.id || Date.now().toString() + Math.random().toString(36).substr(2, 9),
      createdAt: item.createdAt || new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }));
  }

  private mergeData(existing: any[], newData: any[]): any[] {
    const existingIds = new Set(existing.map(item => item.id));
    const uniqueNewData = newData.filter(item => !existingIds.has(item.id));
    return [...existing, ...uniqueNewData];
  }

  private showNotification(message: string, type: 'success' | 'error' | 'warning' | 'info'): void {
    const colors = {
      success: 'bg-green-500',
      error: 'bg-red-500',
      warning: 'bg-yellow-500',
      info: 'bg-blue-500'
    };

    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 ${colors[type]} text-white px-4 py-2 rounded-lg shadow-lg z-50`;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
      if (document.body.contains(notification)) {
        document.body.removeChild(notification);
      }
    }, 3000);
  }
}

export const dataBackupManager = DataBackupManager.getInstance();
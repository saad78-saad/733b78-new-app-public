// Environment-aware storage service for managing data across development and production environments

export interface EnvironmentInfo {
  env: 'development' | 'production' | 'preview';
  keyCount: number;
  prefix: string;
}

export interface DataSyncResult {
  success: boolean;
  message: string;
  syncedKeys?: string[];
  errors?: string[];
}

class EnvironmentStorageService {
  private currentEnv: EnvironmentInfo['env'];
  
  constructor() {
    this.currentEnv = this.detectEnvironment();
  }

  // Detect current environment based on hostname and protocol
  private detectEnvironment(): EnvironmentInfo['env'] {
    try {
      const hostname = window.location.hostname;
      const protocol = window.location.protocol;
      
      // Development environment detection
      if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname.includes('dev')) {
        return 'development';
      }
      
      // Preview environment detection
      if (hostname.includes('preview') || hostname.includes('staging')) {
        return 'preview';
      }
      
      // Production environment (default)
      return 'production';
    } catch (error) {
      console.warn('Error detecting environment:', error);
      return 'development';
    }
  }

  // Get storage prefix for current environment
  getStoragePrefix(): string {
    return `clinic_${this.currentEnv}_`;
  }

  // Get current environment
  getCurrentEnvironment(): EnvironmentInfo['env'] {
    return this.currentEnv;
  }

  // Get all environments with their data counts
  getAllEnvironments(): EnvironmentInfo[] {
    const environments: EnvironmentInfo[] = [];
    const envs: EnvironmentInfo['env'][] = ['development', 'production', 'preview'];
    
    envs.forEach(env => {
      const prefix = `clinic_${env}_`;
      let keyCount = 0;
      
      // Count keys for this environment
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
          keyCount++;
        }
      }
      
      environments.push({
        env,
        keyCount,
        prefix
      });
    });
    
    return environments;
  }

  // Get all keys for a specific environment
  private getEnvironmentKeys(env: EnvironmentInfo['env']): string[] {
    const prefix = `clinic_${env}_`;
    const keys: string[] = [];
    
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith(prefix)) {
        keys.push(key);
      }
    }
    
    return keys;
  }

  // Sync data between environments
  syncBetweenEnvironments(fromEnv: EnvironmentInfo['env'], toEnv: EnvironmentInfo['env']): DataSyncResult {
    try {
      const fromPrefix = `clinic_${fromEnv}_`;
      const toPrefix = `clinic_${toEnv}_`;
      const syncedKeys: string[] = [];
      const errors: string[] = [];
      
      // Get all keys from source environment
      const sourceKeys = this.getEnvironmentKeys(fromEnv);
      
      if (sourceKeys.length === 0) {
        return {
          success: false,
          message: `No data found in ${fromEnv} environment`
        };
      }
      
      // Copy data from source to target environment
      sourceKeys.forEach(sourceKey => {
        try {
          const data = localStorage.getItem(sourceKey);
          if (data) {
            // Convert key to target environment
            const baseKey = sourceKey.replace(fromPrefix, '');
            const targetKey = toPrefix + baseKey;
            
            localStorage.setItem(targetKey, data);
            syncedKeys.push(baseKey);
          }
        } catch (error) {
          errors.push(`Failed to sync ${sourceKey}: ${error}`);
        }
      });
      
      // Log sync operation
      this.logSyncOperation('sync', {
        fromEnv,
        toEnv,
        syncedKeys,
        errors,
        timestamp: new Date().toISOString()
      });
      
      return {
        success: errors.length === 0,
        message: errors.length === 0 
          ? `Successfully synced ${syncedKeys.length} items from ${fromEnv} to ${toEnv}`
          : `Synced ${syncedKeys.length} items with ${errors.length} errors`,
        syncedKeys,
        errors: errors.length > 0 ? errors : undefined
      };
    } catch (error) {
      return {
        success: false,
        message: `Sync failed: ${error}`
      };
    }
  }

  // Clean up environment data
  cleanupEnvironment(env: EnvironmentInfo['env']): DataSyncResult {
    try {
      const keys = this.getEnvironmentKeys(env);
      const deletedKeys: string[] = [];
      const errors: string[] = [];
      
      keys.forEach(key => {
        try {
          localStorage.removeItem(key);
          deletedKeys.push(key.replace(`clinic_${env}_`, ''));
        } catch (error) {
          errors.push(`Failed to delete ${key}: ${error}`);
        }
      });
      
      // Log cleanup operation
      this.logSyncOperation('cleanup', {
        env,
        deletedKeys,
        errors,
        timestamp: new Date().toISOString()
      });
      
      return {
        success: errors.length === 0,
        message: errors.length === 0
          ? `Successfully cleaned ${deletedKeys.length} items from ${env} environment`
          : `Cleaned ${deletedKeys.length} items with ${errors.length} errors`,
        syncedKeys: deletedKeys,
        errors: errors.length > 0 ? errors : undefined
      };
    } catch (error) {
      return {
        success: false,
        message: `Cleanup failed: ${error}`
      };
    }
  }

  // Export environment data
  exportEnvironmentData(env?: EnvironmentInfo['env']): string {
    const targetEnv = env || this.currentEnv;
    const keys = this.getEnvironmentKeys(targetEnv);
    const data: Record<string, any> = {};
    
    keys.forEach(key => {
      try {
        const value = localStorage.getItem(key);
        if (value) {
          const baseKey = key.replace(`clinic_${targetEnv}_`, '');
          data[baseKey] = JSON.parse(value);
        }
      } catch (error) {
        console.warn(`Failed to export ${key}:`, error);
      }
    });
    
    return JSON.stringify({
      environment: targetEnv,
      exportedAt: new Date().toISOString(),
      data
    }, null, 2);
  }

  // Import environment data
  importEnvironmentData(jsonData: string): DataSyncResult {
    try {
      const importData = JSON.parse(jsonData);
      const prefix = this.getStoragePrefix();
      const importedKeys: string[] = [];
      const errors: string[] = [];
      
      if (!importData.data) {
        return {
          success: false,
          message: 'Invalid import data format'
        };
      }
      
      Object.entries(importData.data).forEach(([key, value]) => {
        try {
          const fullKey = prefix + key;
          localStorage.setItem(fullKey, JSON.stringify(value));
          importedKeys.push(key);
        } catch (error) {
          errors.push(`Failed to import ${key}: ${error}`);
        }
      });
      
      // Log import operation
      this.logSyncOperation('import', {
        importedKeys,
        errors,
        timestamp: new Date().toISOString()
      });
      
      return {
        success: errors.length === 0,
        message: errors.length === 0
          ? `Successfully imported ${importedKeys.length} items`
          : `Imported ${importedKeys.length} items with ${errors.length} errors`,
        syncedKeys: importedKeys,
        errors: errors.length > 0 ? errors : undefined
      };
    } catch (error) {
      return {
        success: false,
        message: `Import failed: ${error}`
      };
    }
  }

  // Initialize default data for current environment
  initializeDefaultData(): void {
    try {
      const prefix = this.getStoragePrefix();
      
      // Check if data already exists
      const existingKeys = this.getEnvironmentKeys(this.currentEnv);
      if (existingKeys.length > 0) {
        console.log(`Environment ${this.currentEnv} already has data, skipping initialization`);
        return;
      }
      
      // Initialize with basic clinic data
      const defaultData = {
        clinic_settings: {
          name: 'CityCare Medical Center',
          description: 'Professional healthcare services',
          whatsappNumber: '+1234567890',
          email: 'info@citycare.com',
          address: '123 Medical Street',
          timings: {
            weekdays: '9:00 AM - 8:00 PM',
            weekends: '10:00 AM - 6:00 PM'
          }
        },
        clinic_patients: [],
        clinic_appointments: [],
        clinic_prescriptions: [],
        clinic_staff: []
      };
      
      Object.entries(defaultData).forEach(([key, value]) => {
        localStorage.setItem(prefix + key, JSON.stringify(value));
      });
      
      console.log(`Initialized default data for ${this.currentEnv} environment`);
    } catch (error) {
      console.error('Error initializing default data:', error);
    }
  }

  // Log sync operations
  private logSyncOperation(operation: string, details: any): void {
    try {
      const logs = this.getSyncLogs();
      logs.push({
        operation,
        details,
        timestamp: new Date().toISOString()
      });
      
      // Keep only last 50 logs
      if (logs.length > 50) {
        logs.splice(0, logs.length - 50);
      }
      
      localStorage.setItem('clinic_sync_logs', JSON.stringify(logs));
    } catch (error) {
      console.warn('Failed to log sync operation:', error);
    }
  }

  // Get sync logs
  getSyncLogs(): any[] {
    try {
      const logs = localStorage.getItem('clinic_sync_logs');
      return logs ? JSON.parse(logs) : [];
    } catch (error) {
      console.warn('Failed to get sync logs:', error);
      return [];
    }
  }

  // Clear sync logs
  clearSyncLogs(): void {
    try {
      localStorage.removeItem('clinic_sync_logs');
    } catch (error) {
      console.warn('Failed to clear sync logs:', error);
    }
  }
}

// Create and export service instance
export const environmentStorageService = new EnvironmentStorageService();

// Initialize default data on service creation
environmentStorageService.initializeDefaultData();
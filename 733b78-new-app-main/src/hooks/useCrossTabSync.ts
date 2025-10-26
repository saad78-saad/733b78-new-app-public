import { useState, useEffect } from 'react';
import { dataSyncManager } from '@/lib/data-sync-manager';

interface UseCrossTabSyncOptions {
  key: string;
  initialData?: any;
  onDataChange?: (data: any) => void;
}

export function useCrossTabSync<T>({ key, initialData, onDataChange }: UseCrossTabSyncOptions) {
  const [data, setData] = useState<T>(() => {
    try {
      const stored = dataSyncManager.getData(key);
      return stored || initialData;
    } catch (error) {
      console.warn('Error loading initial data:', error);
      return initialData;
    }
  });

  const [isLoading, setIsLoading] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  useEffect(() => {
    // Subscribe to data changes with error handling
    const unsubscribe = dataSyncManager.subscribe(key, (newData: T) => {
      try {
        setData(newData || initialData);
        setLastUpdated(new Date());
        
        // Call external change handler if provided
        if (onDataChange) {
          onDataChange(newData);
        }
      } catch (error) {
        console.warn('Error handling data change:', error);
      }
    });

    // Load initial data if not already loaded
    try {
      const currentData = dataSyncManager.getData(key);
      if (currentData && currentData !== data) {
        setData(currentData);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.warn('Error loading current data:', error);
    }

    return unsubscribe;
  }, [key, onDataChange, initialData]);

  const updateData = (newData: T) => {
    setIsLoading(true);
    try {
      dataSyncManager.updateData(key, newData);
      setData(newData);
      setLastUpdated(new Date());
    } catch (error) {
      console.error('Error updating data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const refreshData = () => {
    try {
      const currentData = dataSyncManager.getData(key);
      if (currentData) {
        setData(currentData);
        setLastUpdated(new Date());
      }
    } catch (error) {
      console.warn('Error refreshing data:', error);
    }
  };

  return {
    data: data || initialData,
    updateData,
    refreshData,
    isLoading,
    lastUpdated
  };
}

// Hook for authentication state synchronization
export function useAuthSync() {
  return useCrossTabSync({
    key: 'clinic_auth',
    initialData: null,
    onDataChange: (authData) => {
      try {
        // Handle authentication state changes
        if (!authData) {
          // User logged out in another tab
          window.location.href = '/login';
        }
      } catch (error) {
        console.warn('Error handling auth change:', error);
      }
    }
  });
}

// Hook for clinic settings synchronization with safe defaults
export function useClinicSettingsSync() {
  const defaultSettings = {
    name: 'Your Clinic Name',
    description: 'Professional healthcare services',
    whatsappNumber: '+1234567890',
    logo: '',
    timings: {
      weekdays: '9:00 AM - 6:00 PM',
      weekends: '10:00 AM - 4:00 PM'
    },
    colors: {
      primary: '#3b82f6',
      secondary: '#1e40af',
      accent: '#2563eb'
    },
    heroBackground: {
      type: 'gradient',
      value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
    }
  };

  return useCrossTabSync({
    key: 'clinic_settings',
    initialData: defaultSettings,
    onDataChange: (settingsData) => {
      try {
        // Validate settings data structure
        if (settingsData && typeof settingsData === 'object') {
          // Ensure required properties exist
          if (!settingsData.timings) {
            settingsData.timings = defaultSettings.timings;
          }
          if (!settingsData.colors) {
            settingsData.colors = defaultSettings.colors;
          }
          if (!settingsData.heroBackground) {
            settingsData.heroBackground = defaultSettings.heroBackground;
          }
        }
      } catch (error) {
        console.warn('Error validating settings data:', error);
      }
    }
  });
}

// Hook for staff data synchronization
export function useStaffSync() {
  return useCrossTabSync({
    key: 'clinic_staff',
    initialData: []
  });
}

// Hook for appointments synchronization
export function useAppointmentsSync() {
  return useCrossTabSync({
    key: 'clinic_appointments',
    initialData: []
  });
}

// Hook for prescriptions synchronization
export function usePrescriptionsSync() {
  return useCrossTabSync({
    key: 'clinic_prescriptions',
    initialData: []
  });
}

// Hook for patients synchronization
export function usePatientsSync() {
  return useCrossTabSync({
    key: 'clinic_patients',
    initialData: []
  });
}

// Hook for inventory synchronization
export function useInventorySync() {
  return useCrossTabSync({
    key: 'clinic_inventory',
    initialData: []
  });
}

// Hook for medical records synchronization
export function useMedicalRecordsSync() {
  return useCrossTabSync({
    key: 'clinic_medical_records',
    initialData: []
  });
}

// Hook for responsive backgrounds synchronization with validation
export function useResponsiveBackgroundSync(storageKey: string) {
  const defaultBackground = {
    desktop: { type: 'gradient', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 1 },
    tablet: { type: 'gradient', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 1 },
    mobile: { type: 'gradient', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', opacity: 1 }
  };

  return useCrossTabSync({
    key: storageKey,
    initialData: defaultBackground,
    onDataChange: (backgroundData) => {
      try {
        // Validate background data structure
        if (backgroundData && typeof backgroundData === 'object') {
          // Ensure all device types exist
          if (!backgroundData.desktop) {
            backgroundData.desktop = defaultBackground.desktop;
          }
          if (!backgroundData.tablet) {
            backgroundData.tablet = defaultBackground.tablet;
          }
          if (!backgroundData.mobile) {
            backgroundData.mobile = defaultBackground.mobile;
          }
        }
      } catch (error) {
        console.warn('Error validating background data:', error);
      }
    }
  });
}

// Hook for real-time connection status
export function useConnectionStatus() {
  const [isOnline, setIsOnline] = useState(() => {
    try {
      return navigator.onLine;
    } catch (error) {
      console.warn('Error checking online status:', error);
      return true; // Assume online if check fails
    }
  });
  const [lastSync, setLastSync] = useState<Date | null>(null);

  useEffect(() => {
    const handleOnline = () => {
      try {
        setIsOnline(true);
        setLastSync(new Date());
        // Force sync when coming back online
        dataSyncManager.forceSyncAll();
      } catch (error) {
        console.warn('Error handling online event:', error);
      }
    };

    const handleOffline = () => {
      try {
        setIsOnline(false);
      } catch (error) {
        console.warn('Error handling offline event:', error);
      }
    };

    const handleDataSync = () => {
      try {
        setLastSync(new Date());
      } catch (error) {
        console.warn('Error handling data sync event:', error);
      }
    };

    // Add event listeners with error handling
    try {
      window.addEventListener('online', handleOnline);
      window.addEventListener('offline', handleOffline);
      window.addEventListener('storage', handleDataSync);
    } catch (error) {
      console.warn('Error adding event listeners:', error);
    }

    return () => {
      try {
        window.removeEventListener('online', handleOnline);
        window.removeEventListener('offline', handleOffline);
        window.removeEventListener('storage', handleDataSync);
      } catch (error) {
        console.warn('Error removing event listeners:', error);
      }
    };
  }, []);

  return {
    isOnline,
    lastSync
  };
}
// Data synchronization manager for cross-tab communication and data consistency

interface DataChangeListener {
  (data: any): void;
}

interface SyncEvent {
  key: string;
  data: any;
  timestamp: number;
  source: string;
}

class DataSyncManager {
  private listeners: Map<string, Set<DataChangeListener>> = new Map();
  private lastSyncTimes: Map<string, number> = new Map();
  private syncQueue: SyncEvent[] = [];
  private isProcessingQueue = false;

  constructor() {
    this.initializeStorageListener();
    this.initializeVisibilityListener();
  }

  // Initialize storage event listener for cross-tab sync
  private initializeStorageListener() {
    try {
      window.addEventListener('storage', (event) => {
        if (event.key && event.newValue) {
          try {
            // Check if this is a sync event
            if (event.key.startsWith('clinic_sync_')) {
              const syncData = JSON.parse(event.newValue);
              this.handleSyncEvent(syncData);
            } else if (event.key.startsWith('clinic_')) {
              // Direct data change
              const data = JSON.parse(event.newValue);
              this.notifyListeners(event.key, data);
            }
          } catch (error) {
            console.warn('Error handling storage event:', error);
          }
        }
      });
    } catch (error) {
      console.warn('Error initializing storage listener:', error);
    }
  }

  // Initialize visibility change listener for sync on tab focus
  private initializeVisibilityListener() {
    try {
      document.addEventListener('visibilitychange', () => {
        if (!document.hidden) {
          // Tab became visible, sync all data
          this.syncAllFromStorage();
        }
      });
    } catch (error) {
      console.warn('Error initializing visibility listener:', error);
    }
  }

  // Subscribe to data changes for a specific key
  subscribe(key: string, listener: DataChangeListener): () => void {
    try {
      if (!this.listeners.has(key)) {
        this.listeners.set(key, new Set());
      }
      
      const listeners = this.listeners.get(key)!;
      listeners.add(listener);
      
      // Return unsubscribe function
      return () => {
        listeners.delete(listener);
        if (listeners.size === 0) {
          this.listeners.delete(key);
        }
      };
    } catch (error) {
      console.warn('Error subscribing to data changes:', error);
      return () => {}; // Return no-op function
    }
  }

  // Get data from localStorage with error handling
  getData(key: string): any {
    try {
      const stored = localStorage.getItem(key);
      return stored ? JSON.parse(stored) : null;
    } catch (error) {
      console.warn(`Error getting data for key ${key}:`, error);
      return null;
    }
  }

  // Update data and notify listeners
  updateData(key: string, data: any): void {
    try {
      // Save to localStorage
      localStorage.setItem(key, JSON.stringify(data));
      
      // Update last sync time
      this.lastSyncTimes.set(key, Date.now());
      
      // Notify local listeners immediately
      this.notifyListeners(key, data);
      
      // Create sync event for other tabs
      const syncEvent: SyncEvent = {
        key,
        data,
        timestamp: Date.now(),
        source: this.getTabId()
      };
      
      // Broadcast sync event
      this.broadcastSyncEvent(syncEvent);
    } catch (error) {
      console.error(`Error updating data for key ${key}:`, error);
    }
  }

  // Notify all listeners for a specific key
  private notifyListeners(key: string, data: any): void {
    try {
      const listeners = this.listeners.get(key);
      if (listeners) {
        listeners.forEach(listener => {
          try {
            listener(data);
          } catch (error) {
            console.warn('Error in data change listener:', error);
          }
        });
      }
    } catch (error) {
      console.warn('Error notifying listeners:', error);
    }
  }

  // Handle sync events from other tabs
  private handleSyncEvent(syncEvent: SyncEvent): void {
    try {
      // Don't process events from the same tab
      if (syncEvent.source === this.getTabId()) {
        return;
      }
      
      // Check if this event is newer than our last sync
      const lastSync = this.lastSyncTimes.get(syncEvent.key) || 0;
      if (syncEvent.timestamp > lastSync) {
        // Update our data and notify listeners
        this.lastSyncTimes.set(syncEvent.key, syncEvent.timestamp);
        this.notifyListeners(syncEvent.key, syncEvent.data);
      }
    } catch (error) {
      console.warn('Error handling sync event:', error);
    }
  }

  // Broadcast sync event to other tabs
  private broadcastSyncEvent(syncEvent: SyncEvent): void {
    try {
      const syncKey = `clinic_sync_${syncEvent.key}_${syncEvent.timestamp}`;
      localStorage.setItem(syncKey, JSON.stringify(syncEvent));
      
      // Clean up sync event after a short delay
      setTimeout(() => {
        try {
          localStorage.removeItem(syncKey);
        } catch (error) {
          console.warn('Error cleaning up sync event:', error);
        }
      }, 1000);
    } catch (error) {
      console.warn('Error broadcasting sync event:', error);
    }
  }

  // Get unique tab identifier
  private getTabId(): string {
    try {
      if (!window.tabId) {
        window.tabId = `tab_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
      }
      return window.tabId;
    } catch (error) {
      console.warn('Error getting tab ID:', error);
      return 'unknown_tab';
    }
  }

  // Sync all data from localStorage (useful when tab becomes visible)
  private syncAllFromStorage(): void {
    try {
      const keys = Array.from(this.listeners.keys());
      keys.forEach(key => {
        try {
          const data = this.getData(key);
          if (data !== null) {
            this.notifyListeners(key, data);
          }
        } catch (error) {
          console.warn(`Error syncing data for key ${key}:`, error);
        }
      });
    } catch (error) {
      console.warn('Error syncing all data from storage:', error);
    }
  }

  // Force sync all data (public method)
  forceSyncAll(): void {
    this.syncAllFromStorage();
  }

  // Remove data and notify listeners
  removeData(key: string): void {
    try {
      localStorage.removeItem(key);
      this.lastSyncTimes.delete(key);
      this.notifyListeners(key, null);
      
      // Broadcast removal event
      const syncEvent: SyncEvent = {
        key,
        data: null,
        timestamp: Date.now(),
        source: this.getTabId()
      };
      
      this.broadcastSyncEvent(syncEvent);
    } catch (error) {
      console.error(`Error removing data for key ${key}:`, error);
    }
  }

  // Clear all data for keys matching a pattern
  clearDataPattern(pattern: string): void {
    try {
      const keysToRemove: string[] = [];
      
      // Find all keys matching the pattern
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.includes(pattern)) {
          keysToRemove.push(key);
        }
      }
      
      // Remove all matching keys
      keysToRemove.forEach(key => {
        this.removeData(key);
      });
    } catch (error) {
      console.error('Error clearing data pattern:', error);
    }
  }

  // Get all keys with a specific prefix
  getKeysWithPrefix(prefix: string): string[] {
    try {
      const keys: string[] = [];
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith(prefix)) {
          keys.push(key);
        }
      }
      return keys;
    } catch (error) {
      console.warn('Error getting keys with prefix:', error);
      return [];
    }
  }

  // Export all data for backup
  exportAllData(): { [key: string]: any } {
    try {
      const data: { [key: string]: any } = {};
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('clinic_')) {
          try {
            const value = localStorage.getItem(key);
            if (value) {
              data[key] = JSON.parse(value);
            }
          } catch (error) {
            console.warn(`Error exporting data for key ${key}:`, error);
          }
        }
      }
      
      return data;
    } catch (error) {
      console.error('Error exporting all data:', error);
      return {};
    }
  }

  // Import data from backup
  importAllData(data: { [key: string]: any }): void {
    try {
      Object.entries(data).forEach(([key, value]) => {
        try {
          this.updateData(key, value);
        } catch (error) {
          console.warn(`Error importing data for key ${key}:`, error);
        }
      });
    } catch (error) {
      console.error('Error importing all data:', error);
    }
  }

  // Get sync statistics
  getSyncStats(): { totalKeys: number; lastSyncTimes: { [key: string]: number } } {
    try {
      return {
        totalKeys: this.listeners.size,
        lastSyncTimes: Object.fromEntries(this.lastSyncTimes)
      };
    } catch (error) {
      console.warn('Error getting sync stats:', error);
      return { totalKeys: 0, lastSyncTimes: {} };
    }
  }

  // Clean up old sync events
  cleanupSyncEvents(): void {
    try {
      const keysToRemove: string[] = [];
      
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('clinic_sync_')) {
          keysToRemove.push(key);
        }
      }
      
      keysToRemove.forEach(key => {
        try {
          localStorage.removeItem(key);
        } catch (error) {
          console.warn(`Error removing sync event ${key}:`, error);
        }
      });
    } catch (error) {
      console.warn('Error cleaning up sync events:', error);
    }
  }
}

// Extend Window interface for tab ID
declare global {
  interface Window {
    tabId?: string;
  }
}

// Create and export singleton instance
export const dataSyncManager = new DataSyncManager();

// Clean up sync events on page load
try {
  dataSyncManager.cleanupSyncEvents();
} catch (error) {
  console.warn('Error during initial cleanup:', error);
}
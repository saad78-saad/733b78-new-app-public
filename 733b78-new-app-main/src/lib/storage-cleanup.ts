// Storage cleanup utility to fix quota issues
export function clearStorageAndReload() {
  try {
    // Clear all clinic-related localStorage
    const keysToRemove = [];
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('clinic_')) {
        keysToRemove.push(key);
      }
    }
    
    keysToRemove.forEach(key => localStorage.removeItem(key));
    
    // Show success message
    alert('Storage cleared successfully! The page will reload to apply changes.');
    
    // Reload the page
    window.location.reload();
  } catch (error) {
    console.error('Error clearing storage:', error);
    alert('Failed to clear storage. Please manually clear your browser data.');
  }
}

// Add this to window for easy access in console
(window as any).clearClinicStorage = clearStorageAndReload;
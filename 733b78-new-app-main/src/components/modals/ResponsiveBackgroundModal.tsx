import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { ResponsiveBackgroundManager } from '@/components/admin/ResponsiveBackgroundManager';
import { X, Save } from 'lucide-react';
import { ErrorBoundary, SafeComponent } from '@/components/ErrorBoundary';

interface BackgroundConfig {
  desktop: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
    position?: string;
    size?: string;
  };
  tablet: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
    position?: string;
    size?: string;
  };
  mobile: {
    type: 'color' | 'gradient' | 'image' | 'video';
    value: string;
    opacity?: number;
    position?: string;
    size?: string;
  };
}

interface ResponsiveBackgroundModalProps {
  sectionId: string;
  currentBackground: BackgroundConfig | null;
  onSave: (background: BackgroundConfig) => void;
  onClose: () => void;
}

const DEFAULT_BACKGROUND_CONFIG: BackgroundConfig = {
  desktop: { 
    type: 'gradient', 
    value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
    opacity: 1,
    position: 'center',
    size: 'cover'
  },
  tablet: { 
    type: 'gradient', 
    value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
    opacity: 1,
    position: 'center',
    size: 'cover'
  },
  mobile: { 
    type: 'gradient', 
    value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
    opacity: 1,
    position: 'center',
    size: 'cover'
  }
};

function validateBackgroundConfig(config: any): BackgroundConfig {
  if (!config || typeof config !== 'object') {
    return DEFAULT_BACKGROUND_CONFIG;
  }

  const validateItem = (item: any) => {
    if (!item || typeof item !== 'object') {
      return DEFAULT_BACKGROUND_CONFIG.desktop;
    }
    return {
      type: ['color', 'gradient', 'image', 'video'].includes(item.type) ? item.type : 'gradient',
      value: typeof item.value === 'string' ? item.value : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      opacity: typeof item.opacity === 'number' ? Math.max(0, Math.min(1, item.opacity)) : 1,
      position: typeof item.position === 'string' ? item.position : 'center',
      size: typeof item.size === 'string' ? item.size : 'cover'
    };
  };

  return {
    desktop: validateItem(config.desktop),
    tablet: validateItem(config.tablet),
    mobile: validateItem(config.mobile)
  };
}

export function ResponsiveBackgroundModal({
  sectionId,
  currentBackground,
  onSave,
  onClose
}: ResponsiveBackgroundModalProps) {
  const [backgrounds, setBackgrounds] = useState<BackgroundConfig>(() => 
    validateBackgroundConfig(currentBackground)
  );
  const [hasChanges, setHasChanges] = useState(false);

  const [currentScreenSize, setCurrentScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>(() => {
    if (typeof window === 'undefined') return 'desktop';
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  });

  useEffect(() => {
    const handleResize = () => {
      try {
        const width = window.innerWidth;
        if (width < 768) setCurrentScreenSize('mobile');
        else if (width < 1024) setCurrentScreenSize('tablet');
        else setCurrentScreenSize('desktop');
      } catch (error) {
        console.error('Error handling resize:', error);
      }
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const validatedBackground = validateBackgroundConfig(currentBackground);
    setBackgrounds(validatedBackground);
  }, [currentBackground]);

  const handleUpdate = (size: 'mobile' | 'tablet' | 'desktop', background: any) => {
    try {
      if (!background || typeof background !== 'object') {
        console.warn('Invalid background data received:', background);
        return;
      }

      const validatedBackground = {
        type: ['color', 'gradient', 'image', 'video'].includes(background.type) ? background.type : 'gradient',
        value: typeof background.value === 'string' ? background.value : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        opacity: typeof background.opacity === 'number' ? Math.max(0, Math.min(1, background.opacity)) : 1,
        position: typeof background.position === 'string' ? background.position : 'center',
        size: typeof background.size === 'string' ? background.size : 'cover'
      };

      setBackgrounds(prev => {
        const updated = {
          ...prev,
          [size]: validatedBackground
        };
        setHasChanges(true);
        return updated;
      });
    } catch (error) {
      console.error('Error updating background:', error);
    }
  };

  const handleSave = () => {
    try {
      const validatedBackgrounds = validateBackgroundConfig(backgrounds);
      onSave(validatedBackgrounds);
      setHasChanges(false);
    } catch (error) {
      console.error('Error saving backgrounds:', error);
      alert('Error saving backgrounds. Please try again.');
    }
  };

  const handleClose = () => {
    try {
      if (hasChanges) {
        const confirmClose = window.confirm('You have unsaved changes. Are you sure you want to close?');
        if (!confirmClose) return;
      }
      onClose();
    } catch (error) {
      console.error('Error closing modal:', error);
      onClose();
    }
  };

  return (
    <ErrorBoundary>
      <Dialog open={true} onOpenChange={handleClose}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <SafeComponent fallback={
            <div className="text-center py-8">
              <p className="text-gray-500 mb-4">Unable to load background manager</p>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          }>
            <DialogHeader>
              <DialogTitle className="flex items-center justify-between">
                <span>Background Manager - {sectionId}</span>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClose}
                  className="h-6 w-6 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </DialogTitle>
            </DialogHeader>

            <div className="mt-6">
              <ResponsiveBackgroundManager
                backgrounds={backgrounds}
                onUpdate={handleUpdate}
                currentScreenSize={currentScreenSize}
              />
            </div>

            <div className="flex justify-between items-center mt-6 pt-4 border-t">
              <div className="text-sm text-gray-500">
                {hasChanges && (
                  <span className="text-orange-600">• Unsaved changes</span>
                )}
              </div>
              
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={handleClose}
                >
                  Cancel
                </Button>
                
                <Button
                  onClick={handleSave}
                  disabled={!hasChanges}
                  className="flex items-center gap-2"
                >
                  <Save className="h-4 w-4" />
                  Save Changes
                </Button>
              </div>
            </div>
          </SafeComponent>
        </DialogContent>
      </Dialog>
    </ErrorBoundary>
  );
}
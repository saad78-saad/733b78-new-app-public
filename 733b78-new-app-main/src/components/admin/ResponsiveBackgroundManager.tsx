import { useState, useCallback } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Monitor, 
  Tablet, 
  Smartphone, 
  Upload, 
  Palette, 
  Image, 
  Video,
  Eye,
  Save,
  RotateCcw,
  AlertCircle,
  CheckCircle,
  X
} from 'lucide-react';
import { ErrorBoundary, SafeComponent } from '@/components/ErrorBoundary';

interface ResponsiveBackground {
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

interface ResponsiveBackgroundManagerProps {
  backgrounds?: ResponsiveBackground | null;
  onUpdate?: (size: 'mobile' | 'tablet' | 'desktop', background: any) => void;
  currentScreenSize?: 'mobile' | 'tablet' | 'desktop';
}

// Default background configuration
const DEFAULT_BACKGROUND_CONFIG: ResponsiveBackground = {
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

// Gradient presets
const GRADIENT_PRESETS = [
  { name: 'Blue Purple', value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' },
  { name: 'Pink Red', value: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)' },
  { name: 'Blue Cyan', value: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' },
  { name: 'Green Teal', value: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)' },
  { name: 'Orange Red', value: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)' },
  { name: 'Purple Pink', value: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)' },
  { name: 'Dark Blue', value: 'linear-gradient(135deg, #2c3e50 0%, #3498db 100%)' },
  { name: 'Sunset', value: 'linear-gradient(135deg, #ff7e5f 0%, #feb47b 100%)' }
];

// Color presets
const COLOR_PRESETS = [
  '#667eea', '#f093fb', '#4facfe', '#43e97b', '#fa709a', '#a8edea', '#2c3e50', '#ff7e5f',
  '#ffffff', '#f8f9fa', '#e9ecef', '#dee2e6', '#ced4da', '#adb5bd', '#6c757d', '#495057'
];

// Position options
const POSITION_OPTIONS = [
  { value: 'center', label: 'Center' },
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'top left', label: 'Top Left' },
  { value: 'top right', label: 'Top Right' },
  { value: 'bottom left', label: 'Bottom Left' },
  { value: 'bottom right', label: 'Bottom Right' }
];

// Size options
const SIZE_OPTIONS = [
  { value: 'cover', label: 'Cover' },
  { value: 'contain', label: 'Contain' },
  { value: 'auto', label: 'Auto' },
  { value: '100% 100%', label: 'Stretch' }
];

// Safe background item validator
function validateBackgroundItem(item: any) {
  try {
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
  } catch (error) {
    console.warn('Error validating background item:', error);
    return DEFAULT_BACKGROUND_CONFIG.desktop;
  }
}

// Safe backgrounds validator
function validateBackgrounds(backgrounds: any): ResponsiveBackground {
  try {
    if (!backgrounds || typeof backgrounds !== 'object') {
      return DEFAULT_BACKGROUND_CONFIG;
    }

    return {
      desktop: validateBackgroundItem(backgrounds.desktop),
      tablet: validateBackgroundItem(backgrounds.tablet),
      mobile: validateBackgroundItem(backgrounds.mobile)
    };
  } catch (error) {
    console.warn('Error validating backgrounds:', error);
    return DEFAULT_BACKGROUND_CONFIG;
  }
}

export function ResponsiveBackgroundManager({ 
  backgrounds: propBackgrounds, 
  onUpdate, 
  currentScreenSize = 'desktop'
}: ResponsiveBackgroundManagerProps) {
  const [activeTab, setActiveTab] = useState<'mobile' | 'tablet' | 'desktop'>(currentScreenSize);
  const [previewMode, setPreviewMode] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<{ [key: string]: 'idle' | 'uploading' | 'success' | 'error' }>({});

  // Safely validate and use backgrounds
  const safeBackgrounds: ResponsiveBackground = validateBackgrounds(propBackgrounds);

  const handleBackgroundUpdate = useCallback((
    size: 'mobile' | 'tablet' | 'desktop',
    type: 'color' | 'gradient' | 'image' | 'video',
    value: string,
    opacity: number = 1,
    position: string = 'center',
    backgroundSize: string = 'cover'
  ) => {
    try {
      console.log('🎨 Background Update:', { size, type, value, opacity, position, backgroundSize });
      
      if (onUpdate && typeof onUpdate === 'function') {
        const backgroundData = { 
          type, 
          value, 
          opacity: Math.max(0, Math.min(1, opacity)),
          position,
          size: backgroundSize
        };
        
        console.log('📤 Calling onUpdate with:', backgroundData);
        onUpdate(size, backgroundData);
        
        // Force immediate re-render
        setTimeout(() => {
          window.dispatchEvent(new CustomEvent('backgroundChanged', { 
            detail: { size, background: backgroundData } 
          }));
        }, 10);
      } else {
        console.warn('⚠️ onUpdate function not available');
      }
    } catch (error) {
      console.error('❌ Error updating background:', error);
    }
  }, [onUpdate]);

  const handleFileUpload = useCallback(async (
    size: 'mobile' | 'tablet' | 'desktop',
    type: 'image' | 'video',
    file: File
  ) => {
    const uploadKey = `${size}-${type}`;
    
    try {
      console.log('📁 File Upload Started:', { size, type, fileName: file.name, fileSize: file.size });
      setUploadStatus(prev => ({ ...prev, [uploadKey]: 'uploading' }));

      // Validate file size (10MB limit)
      if (file.size > 10 * 1024 * 1024) {
        throw new Error('File size too large! Please use files smaller than 10MB.');
      }

      // Validate file type
      const validImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/gif', 'image/webp'];
      const validVideoTypes = ['video/mp4', 'video/webm', 'video/ogg'];
      
      if (type === 'image' && !validImageTypes.includes(file.type)) {
        throw new Error('Invalid image format! Please use JPEG, PNG, GIF, or WebP.');
      }
      
      if (type === 'video' && !validVideoTypes.includes(file.type)) {
        throw new Error('Invalid video format! Please use MP4, WebM, or OGG.');
      }

      const reader = new FileReader();
      
      reader.onload = (e) => {
        const result = e.target?.result as string;
        if (result) {
          console.log('✅ File Read Successfully, updating background...');
          const currentBg = safeBackgrounds[size];
          handleBackgroundUpdate(
            size, 
            type, 
            result, 
            currentBg.opacity, 
            currentBg.position, 
            currentBg.size
          );
          setUploadStatus(prev => ({ ...prev, [uploadKey]: 'success' }));
          
          // Clear success status after 3 seconds
          setTimeout(() => {
            setUploadStatus(prev => ({ ...prev, [uploadKey]: 'idle' }));
          }, 3000);
        }
      };
      
      reader.onerror = () => {
        throw new Error('Error reading file. Please try again.');
      };
      
      reader.readAsDataURL(file);
    } catch (error) {
      console.error('❌ Error uploading file:', error);
      setUploadStatus(prev => ({ ...prev, [uploadKey]: 'error' }));
      alert(error instanceof Error ? error.message : 'Error uploading file. Please try again.');
      
      // Clear error status after 5 seconds
      setTimeout(() => {
        setUploadStatus(prev => ({ ...prev, [uploadKey]: 'idle' }));
      }, 5000);
    }
  }, [safeBackgrounds, handleBackgroundUpdate]);

  const getDeviceIcon = (size: string) => {
    switch (size) {
      case 'mobile': return <Smartphone className="h-4 w-4" />;
      case 'tablet': return <Tablet className="h-4 w-4" />;
      case 'desktop': return <Monitor className="h-4 w-4" />;
      default: return <Monitor className="h-4 w-4" />;
    }
  };

  const getDeviceLabel = (size: string) => {
    switch (size) {
      case 'mobile': return 'Mobile (< 768px)';
      case 'tablet': return 'Tablet (768px - 1024px)';
      case 'desktop': return 'Desktop (> 1024px)';
      default: return 'Desktop';
    }
  };

  const getUploadStatus = (size: string, type: string) => {
    const status = uploadStatus[`${size}-${type}`];
    switch (status) {
      case 'uploading':
        return <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600" />;
      case 'success':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'error':
        return <AlertCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Upload className="h-4 w-4" />;
    }
  };

  const renderBackgroundControls = (size: 'mobile' | 'tablet' | 'desktop') => {
    try {
      const background = validateBackgroundItem(safeBackgrounds?.[size]);
      
      return (
        <SafeComponent fallback={
          <div className="text-center py-8 text-gray-500">
            <p>Unable to load background configuration</p>
            <Button 
              variant="outline" 
              onClick={() => window.location.reload()}
              className="mt-2"
            >
              Refresh Page
            </Button>
          </div>
        }>
          <div className="space-y-6">
            {/* Background Type Selector */}
            <div>
              <Label className="text-base font-medium">Background Type</Label>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-2 mt-3">
                {[
                  { type: 'color', icon: Palette, label: 'Color' },
                  { type: 'gradient', icon: Palette, label: 'Gradient' },
                  { type: 'image', icon: Image, label: 'Image' },
                  { type: 'video', icon: Video, label: 'Video' }
                ].map(({ type, icon: Icon, label }) => (
                  <Button
                    key={type}
                    variant={background.type === type ? 'default' : 'outline'}
                    size="sm"
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      console.log('🎯 Background Type Button Clicked:', type);
                      
                      try {
                        if (type === 'color') {
                          handleBackgroundUpdate(size, type as any, '#667eea', background.opacity, background.position, background.size);
                        } else if (type === 'gradient') {
                          handleBackgroundUpdate(size, type as any, 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', background.opacity, background.position, background.size);
                        } else if (type === 'image') {
                          // Set empty image initially, user will upload or enter URL
                          handleBackgroundUpdate(size, type as any, '', background.opacity, background.position, background.size);
                        } else if (type === 'video') {
                          // Set empty video initially, user will upload or enter URL
                          handleBackgroundUpdate(size, type as any, '', background.opacity, background.position, background.size);
                        }
                      } catch (error) {
                        console.error('Error setting background type:', error);
                      }
                    }}
                    className="flex flex-col items-center gap-1 h-auto py-3 cursor-pointer"
                    style={{ pointerEvents: 'auto' }}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="text-xs">{label}</span>
                  </Button>
                ))}
              </div>
            </div>

            {/* Background Value Input */}
            <div>
              <Label className="text-base font-medium">Background Configuration</Label>
              
              {background.type === 'color' && (
                <div className="space-y-3 mt-3">
                  <div className="flex gap-2">
                    <Input
                      type="color"
                      value={background.value || '#667eea'}
                      onChange={(e) => {
                        try {
                          handleBackgroundUpdate(size, 'color', e.target.value, background.opacity, background.position, background.size);
                        } catch (error) {
                          console.error('Error updating color:', error);
                        }
                      }}
                      className="w-16 h-10 p-1 border rounded cursor-pointer"
                      style={{ pointerEvents: 'auto' }}
                    />
                    <Input
                      type="text"
                      value={background.value || '#667eea'}
                      onChange={(e) => {
                        try {
                          handleBackgroundUpdate(size, 'color', e.target.value, background.opacity, background.position, background.size);
                        } catch (error) {
                          console.error('Error updating color text:', error);
                        }
                      }}
                      placeholder="#667eea"
                      className="flex-1"
                    />
                  </div>
                  
                  {/* Color Presets */}
                  <div className="grid grid-cols-8 gap-2">
                    {COLOR_PRESETS.map((color) => (
                      <button
                        key={color}
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          handleBackgroundUpdate(size, 'color', color, background.opacity, background.position, background.size);
                        }}
                        className="w-8 h-8 rounded border-2 border-gray-300 hover:border-gray-500 transition-colors cursor-pointer"
                        style={{ backgroundColor: color, pointerEvents: 'auto' }}
                        title={color}
                      />
                    ))}
                  </div>
                </div>
              )}

              {background.type === 'gradient' && (
                <div className="space-y-3 mt-3">
                  <Input
                    type="text"
                    value={background.value || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}
                    onChange={(e) => {
                      try {
                        handleBackgroundUpdate(size, 'gradient', e.target.value, background.opacity, background.position, background.size);
                      } catch (error) {
                        console.error('Error updating gradient:', error);
                      }
                    }}
                    placeholder="linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                  />
                  
                  {/* Gradient Presets */}
                  <div className="grid grid-cols-2 gap-2">
                    {GRADIENT_PRESETS.map(({ name, value }) => (
                      <Button
                        key={name}
                        variant="outline"
                        size="sm"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          try {
                            handleBackgroundUpdate(size, 'gradient', value, background.opacity, background.position, background.size);
                          } catch (error) {
                            console.error('Error setting gradient preset:', error);
                          }
                        }}
                        className="text-xs cursor-pointer"
                        style={{ pointerEvents: 'auto' }}
                      >
                        {name}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {(background.type === 'image' || background.type === 'video') && (
                <div className="space-y-3 mt-3">
                  <Input
                    type="text"
                    value={background.value || ''}
                    onChange={(e) => {
                      try {
                        handleBackgroundUpdate(size, background.type, e.target.value, background.opacity, background.position, background.size);
                      } catch (error) {
                        console.error('Error updating media URL:', error);
                      }
                    }}
                    placeholder={`Enter ${background.type} URL`}
                  />
                  
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <input
                        id={`${size}-${background.type}-upload`}
                        type="file"
                        accept={background.type === 'image' ? 'image/*' : 'video/*'}
                        onChange={(e) => {
                          console.log('📁 File Input Changed:', e.target.files);
                          
                          try {
                            const file = e.target.files?.[0];
                            if (file) {
                              console.log('📁 Processing file:', file.name);
                              handleFileUpload(size, background.type as 'image' | 'video', file);
                            }
                          } catch (error) {
                            console.error('Error handling file upload:', error);
                          }
                          
                          // Reset the input value to allow re-uploading the same file
                          e.target.value = '';
                        }}
                        className="hidden"
                      />
                      <Button 
                        type="button"
                        variant="outline" 
                        size="sm" 
                        className="flex items-center gap-2 cursor-pointer"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          console.log('🎯 Upload Button Clicked for:', background.type);
                          
                          // Trigger file input click
                          const fileInput = document.getElementById(`${size}-${background.type}-upload`) as HTMLInputElement;
                          if (fileInput) {
                            console.log('📁 Triggering file input click');
                            fileInput.click();
                          } else {
                            console.error('❌ File input not found');
                          }
                        }}
                      >
                        {getUploadStatus(size, background.type)}
                        Upload {background.type}
                      </Button>
                    </div>
                    
                    {uploadStatus[`${size}-${background.type}`] === 'success' && (
                      <span className="text-sm text-green-600">Upload successful!</span>
                    )}
                    {uploadStatus[`${size}-${background.type}`] === 'error' && (
                      <span className="text-sm text-red-600">Upload failed</span>
                    )}
                  </div>

                  {/* Position and Size Controls for Images */}
                  {background.type === 'image' && (
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-sm">Position</Label>
                        <Select
                          value={background.position || 'center'}
                          onValueChange={(value) => {
                            handleBackgroundUpdate(size, background.type, background.value, background.opacity, value, background.size);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {POSITION_OPTIONS.map(({ value, label }) => (
                              <SelectItem key={value} value={value}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label className="text-sm">Size</Label>
                        <Select
                          value={background.size || 'cover'}
                          onValueChange={(value) => {
                            handleBackgroundUpdate(size, background.type, background.value, background.opacity, background.position, value);
                          }}
                        >
                          <SelectTrigger>
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {SIZE_OPTIONS.map(({ value, label }) => (
                              <SelectItem key={value} value={value}>{label}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Opacity Control */}
            <div>
              <Label className="text-base font-medium">
                Opacity: {Math.round((background.opacity || 1) * 100)}%
              </Label>
              <div className="mt-3">
                <Slider
                  value={[background.opacity || 1]}
                  onValueChange={([value]) => {
                    try {
                      handleBackgroundUpdate(size, background.type, background.value, value, background.position, background.size);
                    } catch (error) {
                      console.error('Error updating opacity:', error);
                    }
                  }}
                  max={1}
                  min={0}
                  step={0.1}
                  className="w-full"
                />
              </div>
            </div>

            {/* Preview */}
            <div>
              <Label className="text-base font-medium">Preview</Label>
              <div className="mt-3 relative">
                <div
                  className="h-32 w-full border rounded-lg overflow-hidden"
                  style={{
                    background: background.type === 'gradient' ? (background.value || 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)') :
                               background.type === 'color' ? (background.value || '#667eea') : 'transparent',
                    backgroundImage: background.type === 'image' && background.value ? `url(${background.value})` : 'none',
                    backgroundSize: background.size || 'cover',
                    backgroundPosition: background.position || 'center',
                    opacity: background.opacity || 1
                  }}
                >
                  {background.type === 'video' && background.value && (
                    <video
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="w-full h-full object-cover"
                      style={{ opacity: background.opacity || 1 }}
                      onError={() => console.warn('Video preview failed to load')}
                    >
                      <source src={background.value} type="video/mp4" />
                    </video>
                  )}
                </div>
              </div>
            </div>
          </div>
        </SafeComponent>
      );
    } catch (error) {
      console.error('Error rendering background controls:', error);
      return (
        <div className="text-center py-8 text-red-500">
          <p>Error loading background controls</p>
          <Button 
            variant="outline" 
            onClick={() => window.location.reload()}
            className="mt-2"
          >
            Refresh Page
          </Button>
        </div>
      );
    }
  };

  return (
    <ErrorBoundary>
      <SafeComponent fallback={
        <Card>
          <CardContent className="text-center py-8">
            <p className="text-gray-500">Unable to load background manager</p>
            <Button 
              variant="outline" 
              onClick={() => window.location.reload()}
              className="mt-2"
            >
              Refresh Page
            </Button>
          </CardContent>
        </Card>
      }>
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="h-5 w-5" />
              Responsive Background Manager
            </CardTitle>
            <CardDescription>
              Configure different backgrounds for mobile, tablet, and desktop devices
            </CardDescription>
            <div className="flex items-center gap-2">
              <Badge variant="outline" className="flex items-center gap-1">
                {getDeviceIcon(currentScreenSize)}
                Current: {getDeviceLabel(currentScreenSize)}
              </Badge>
            </div>
          </CardHeader>
          
          <CardContent>
            <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="mobile" className="flex items-center gap-2">
                  <Smartphone className="h-4 w-4" />
                  Mobile
                </TabsTrigger>
                <TabsTrigger value="tablet" className="flex items-center gap-2">
                  <Tablet className="h-4 w-4" />
                  Tablet
                </TabsTrigger>
                <TabsTrigger value="desktop" className="flex items-center gap-2">
                  <Monitor className="h-4 w-4" />
                  Desktop
                </TabsTrigger>
              </TabsList>

              <TabsContent value="mobile" className="mt-6">
                {renderBackgroundControls('mobile')}
              </TabsContent>

              <TabsContent value="tablet" className="mt-6">
                {renderBackgroundControls('tablet')}
              </TabsContent>

              <TabsContent value="desktop" className="mt-6">
                {renderBackgroundControls('desktop')}
              </TabsContent>
            </Tabs>

            {/* Action Buttons */}
            <div className="flex justify-between items-center mt-6 pt-4 border-t">
              <Button
                variant="outline"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  try {
                    // Reset to default backgrounds
                    const defaultBg = {
                      type: 'gradient' as const,
                      value: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                      opacity: 1,
                      position: 'center',
                      size: 'cover'
                    };
                    if (onUpdate && typeof onUpdate === 'function') {
                      onUpdate('mobile', defaultBg);
                      onUpdate('tablet', defaultBg);
                      onUpdate('desktop', defaultBg);
                    }
                  } catch (error) {
                    console.error('Error resetting backgrounds:', error);
                  }
                }}
                style={{ pointerEvents: 'auto' }}
              >
                <RotateCcw className="h-4 w-4 mr-2" />
                Reset All
              </Button>

              <div className="flex gap-2">
                <Button
                  variant="outline"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    try {
                      setPreviewMode(!previewMode);
                    } catch (error) {
                      console.error('Error toggling preview mode:', error);
                    }
                  }}
                  style={{ pointerEvents: 'auto' }}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  {previewMode ? 'Exit Preview' : 'Preview'}
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </SafeComponent>
    </ErrorBoundary>
  );
}
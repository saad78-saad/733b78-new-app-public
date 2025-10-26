import { useState, useEffect, useCallback } from 'react';

interface BackgroundStyle {
  backgroundColor?: string;
  background?: string;
  backgroundImage?: string;
  backgroundSize?: string;
  backgroundPosition?: string;
  backgroundRepeat?: string;
  opacity?: number;
}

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

interface UseResponsiveBackgroundProps {
  storageKey: string;
  defaultBackground?: ResponsiveBackground;
}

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

export function useResponsiveBackground({ storageKey, defaultBackground }: UseResponsiveBackgroundProps) {
  const [screenSize, setScreenSize] = useState<'mobile' | 'tablet' | 'desktop'>('desktop');
  const [backgrounds, setBackgrounds] = useState<ResponsiveBackground>(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        return validateAndFixBackgroundConfig(parsed);
      }
    } catch (error) {
      console.warn('Error loading background config from localStorage:', error);
    }
    
    return defaultBackground ? validateAndFixBackgroundConfig(defaultBackground) : DEFAULT_BACKGROUND_CONFIG;
  });

  const [backgroundKey, setBackgroundKey] = useState(0);

  function validateAndFixBackgroundConfig(config: any): ResponsiveBackground {
    if (!config || typeof config !== 'object') {
      return DEFAULT_BACKGROUND_CONFIG;
    }

    const validatedConfig: ResponsiveBackground = {
      desktop: validateBackgroundItem(config.desktop),
      tablet: validateBackgroundItem(config.tablet),
      mobile: validateBackgroundItem(config.mobile)
    };

    return validatedConfig;
  }

  function validateBackgroundItem(item: any) {
    if (!item || typeof item !== 'object') {
      return DEFAULT_BACKGROUND_CONFIG.desktop;
    }

    return {
      type: ['color', 'gradient', 'image', 'video'].includes(item.type) ? item.type : 'gradient',
      value: typeof item.value === 'string' ? item.value : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      opacity: typeof item.opacity === 'number' ? item.opacity : 1,
      position: typeof item.position === 'string' ? item.position : 'center',
      size: typeof item.size === 'string' ? item.size : 'cover'
    };
  }

  const updateScreenSize = useCallback(() => {
    try {
      const width = window.innerWidth;
      if (width < 768) {
        setScreenSize('mobile');
      } else if (width < 1024) {
        setScreenSize('tablet');
      } else {
        setScreenSize('desktop');
      }
    } catch (error) {
      console.warn('Error detecting screen size:', error);
      setScreenSize('desktop'); 
    }
  }, []);

  useEffect(() => {
    updateScreenSize();
    window.addEventListener('resize', updateScreenSize);
    return () => window.removeEventListener('resize', updateScreenSize);
  }, [updateScreenSize]);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(storageKey);
      if (stored) {
        const parsedBackgrounds = JSON.parse(stored);
        const validatedBackgrounds = validateAndFixBackgroundConfig(parsedBackgrounds);
        setBackgrounds(validatedBackgrounds);
        setBackgroundKey(prev => prev + 1);
      }
    } catch (error) {
      console.warn('Error loading responsive backgrounds:', error);
    }
  }, [storageKey]);

  useEffect(() => {
    const handleBackgroundUpdate = (event: CustomEvent) => {
      if (event.detail?.storageKey === storageKey) {
        setBackgrounds(event.detail.backgrounds);
        setBackgroundKey(prev => prev + 1);
      }
    };

    const handleBackgroundChanged = () => {
      console.log(' Background changed event received, forcing re-render');
      setBackgroundKey(prev => prev + 1);
    };

    window.addEventListener('responsiveBackgroundUpdated', handleBackgroundUpdate as EventListener);
    window.addEventListener('backgroundChanged', handleBackgroundChanged);
    
    return () => {
      window.removeEventListener('responsiveBackgroundUpdated', handleBackgroundUpdate as EventListener);
      window.removeEventListener('backgroundChanged', handleBackgroundChanged);
    };
  }, [storageKey]);

  const saveBackgrounds = useCallback((newBackgrounds: ResponsiveBackground) => {
    try {
      console.log('Saving backgrounds:', newBackgrounds);
      const validatedBackgrounds = validateAndFixBackgroundConfig(newBackgrounds);
      localStorage.setItem(storageKey, JSON.stringify(validatedBackgrounds));
      setBackgrounds(validatedBackgrounds);
      setBackgroundKey(prev => prev + 1);
      
      window.dispatchEvent(new CustomEvent('responsiveBackgroundUpdated', {
        detail: { storageKey, backgrounds: validatedBackgrounds }
      }));

      setTimeout(() => {
        setBackgroundKey(prev => prev + 1);
        window.dispatchEvent(new CustomEvent('backgroundChanged'));
      }, 10);
      
      setTimeout(() => {
        setBackgroundKey(prev => prev + 1);
      }, 100);
      
      console.log('Backgrounds saved and events dispatched');
    } catch (error) {
      console.error('Error saving responsive backgrounds:', error);
    }
  }, [storageKey]);

  const updateBackground = useCallback((
    size: 'mobile' | 'tablet' | 'desktop',
    background: { 
      type: 'color' | 'gradient' | 'image' | 'video'; 
      value: string; 
      opacity?: number;
      position?: string;
      size?: string;
    }
  ) => {
    try {
      console.log('updateBackground called:', { size, background });
      const validatedBackground = validateBackgroundItem(background);
      const newBackgrounds = {
        ...backgrounds,
        [size]: validatedBackground
      };
      console.log('New backgrounds object:', newBackgrounds);
      saveBackgrounds(newBackgrounds);
    } catch (error) {
      console.error('Error updating background:', error);
    }
  }, [backgrounds, saveBackgrounds]);

  const getCurrentBackground = useCallback(() => {
    try {
      if (!backgrounds || typeof backgrounds !== 'object') {
        return DEFAULT_BACKGROUND_CONFIG.desktop;
      }

      const current = backgrounds[screenSize];
      if (!current || typeof current !== 'object') {
        return DEFAULT_BACKGROUND_CONFIG.desktop;
      }

      return validateBackgroundItem(current);
    } catch (error) {
      console.warn('Error getting current background:', error);
      return DEFAULT_BACKGROUND_CONFIG.desktop;
    }
  }, [backgrounds, screenSize]);

  const getBackgroundStyles = useCallback(() => {
    const backgroundData = getCurrentBackground();
    let style: BackgroundStyle = {};

    console.log('Getting background styles for:', backgroundData);

    switch (backgroundData.type) {
      case 'color':
        style.backgroundColor = backgroundData.value;
        style.opacity = backgroundData.opacity;
        break;
      case 'gradient':
        style.background = backgroundData.value;
        style.opacity = backgroundData.opacity;
        break;
      case 'image':
        style.backgroundImage = `url(${backgroundData.value})`;
        style.backgroundSize = backgroundData.size || 'cover';
        style.backgroundPosition = backgroundData.position || 'center';
        style.backgroundRepeat = 'no-repeat';
        style.opacity = backgroundData.opacity;
        break;
      case 'video':
        style.backgroundColor = 'transparent';
        break;
      default:
        style = {};
    }

    console.log('Generated styles:', style);
    return style;
  }, [getCurrentBackground]);

  const resetBackgrounds = useCallback(() => {
    try {
      localStorage.removeItem(storageKey);
      setBackgrounds(DEFAULT_BACKGROUND_CONFIG);
      setBackgroundKey(prev => prev + 1);
      
      window.dispatchEvent(new CustomEvent('responsiveBackgroundUpdated', {
        detail: { storageKey, backgrounds: DEFAULT_BACKGROUND_CONFIG }
      }));
    } catch (error) {
      console.error('Error resetting backgrounds:', error);
    }
  }, [storageKey]);

  return {
    screenSize,
    backgrounds: backgrounds || DEFAULT_BACKGROUND_CONFIG,
    currentBackground: getCurrentBackground(),
    backgroundKey,
    updateBackground,
    saveBackgrounds,
    resetBackgrounds,
    getBackgroundStyles
  };
}
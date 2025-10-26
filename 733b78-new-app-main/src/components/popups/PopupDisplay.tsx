import { useState, useEffect } from 'react';

interface PopupConfig {
  id: string;
  title: string;
  content: Array<{
    type: 'text' | 'image' | 'video' | 'html';
    value: string;
    style?: any;
  }>;
  position: 'center' | 'top' | 'bottom' | 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  size: 'small' | 'medium' | 'large' | 'fullscreen';
  trigger: 'immediate' | 'delay' | 'scroll' | 'exit' | 'click';
  triggerValue?: string;
  schedule?: {
    startDate?: string;
    endDate?: string;
    startTime?: string;
    endTime?: string;
    days?: string[];
  };
  display: {
    showOnce?: boolean;
    showOncePerSession?: boolean;
    showOncePerDay?: boolean;
    maxDisplays?: number;
  };
  style: {
    backgroundColor?: string;
    borderColor?: string;
    borderRadius?: string;
    padding?: string;
    overlay?: boolean;
    overlayColor?: string;
  };
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export function PopupDisplay() {
  const [activePopup, setActivePopup] = useState<PopupConfig | null>(null);
  const [displayedPopups, setDisplayedPopups] = useState<Set<string>>(new Set());
  const [sessionPopups, setSessionPopups] = useState<Set<string>>(new Set());

  useEffect(() => {
    const loadPopups = () => {
      const savedPopups = localStorage.getItem('clinic_popups');
      if (!savedPopups) return;

      const popups: PopupConfig[] = JSON.parse(savedPopups);
      const activePopups = popups.filter(popup => popup.isActive && shouldShowPopup(popup));

      if (activePopups.length > 0) {
        // Sort by priority (immediate first, then by creation date)
        const sortedPopups = activePopups.sort((a, b) => {
          if (a.trigger === 'immediate' && b.trigger !== 'immediate') return -1;
          if (b.trigger === 'immediate' && a.trigger !== 'immediate') return 1;
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        });

        // Show the first eligible popup
        for (const popup of sortedPopups) {
          if (canShowPopup(popup)) {
            showPopup(popup);
            break;
          }
        }
      }
    };

    const shouldShowPopup = (popup: PopupConfig): boolean => {
      const now = new Date();
      const currentDate = now.toISOString().split('T')[0];
      const currentTime = now.toTimeString().slice(0, 5);

      // Check date range
      if (popup.schedule?.startDate && currentDate < popup.schedule.startDate) return false;
      if (popup.schedule?.endDate && currentDate > popup.schedule.endDate) return false;

      // Check time range
      if (popup.schedule?.startTime && currentTime < popup.schedule.startTime) return false;
      if (popup.schedule?.endTime && currentTime > popup.schedule.endTime) return false;

      // Check day of week
      if (popup.schedule?.days && popup.schedule.days.length > 0) {
        const dayNames = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
        const currentDay = dayNames[now.getDay()];
        if (!popup.schedule.days.includes(currentDay)) return false;
      }

      return true;
    };

    const canShowPopup = (popup: PopupConfig): boolean => {
      // Check if already displayed based on display rules
      if (popup.display.showOnce && displayedPopups.has(popup.id)) return false;
      if (popup.display.showOncePerSession && sessionPopups.has(popup.id)) return false;
      
      if (popup.display.showOncePerDay) {
        const lastShown = localStorage.getItem(`popup_last_shown_${popup.id}`);
        if (lastShown) {
          const lastShownDate = new Date(lastShown).toDateString();
          const today = new Date().toDateString();
          if (lastShownDate === today) return false;
        }
      }

      return true;
    };

    const showPopup = (popup: PopupConfig) => {
      switch (popup.trigger) {
        case 'immediate':
          setActivePopup(popup);
          markPopupShown(popup);
          break;
        case 'delay':
          const delay = parseInt(popup.triggerValue || '5') * 1000;
          setTimeout(() => {
            setActivePopup(popup);
            markPopupShown(popup);
          }, delay);
          break;
        case 'scroll':
          const scrollPercentage = parseInt(popup.triggerValue || '50');
          const handleScroll = () => {
            const scrolled = (window.scrollY / (document.documentElement.scrollHeight - window.innerHeight)) * 100;
            if (scrolled >= scrollPercentage) {
              setActivePopup(popup);
              markPopupShown(popup);
              window.removeEventListener('scroll', handleScroll);
            }
          };
          window.addEventListener('scroll', handleScroll);
          break;
        case 'exit':
          const handleMouseLeave = (e: MouseEvent) => {
            if (e.clientY <= 0) {
              setActivePopup(popup);
              markPopupShown(popup);
              document.removeEventListener('mouseleave', handleMouseLeave);
            }
          };
          document.addEventListener('mouseleave', handleMouseLeave);
          break;
        case 'click':
          if (popup.triggerValue) {
            const element = document.querySelector(popup.triggerValue);
            if (element) {
              const handleClick = () => {
                setActivePopup(popup);
                markPopupShown(popup);
                element.removeEventListener('click', handleClick);
              };
              element.addEventListener('click', handleClick);
            }
          }
          break;
      }
    };

    const markPopupShown = (popup: PopupConfig) => {
      setDisplayedPopups(prev => new Set([...prev, popup.id]));
      setSessionPopups(prev => new Set([...prev, popup.id]));
      
      if (popup.display.showOnce) {
        localStorage.setItem(`popup_shown_${popup.id}`, 'true');
      }
      
      if (popup.display.showOncePerDay) {
        localStorage.setItem(`popup_last_shown_${popup.id}`, new Date().toISOString());
      }
    };

    // Load displayed popups from localStorage
    const loadDisplayedPopups = () => {
      const displayed = new Set<string>();
      const keys = Object.keys(localStorage);
      keys.forEach(key => {
        if (key.startsWith('popup_shown_')) {
          const popupId = key.replace('popup_shown_', '');
          displayed.add(popupId);
        }
      });
      setDisplayedPopups(displayed);
    };

    loadDisplayedPopups();
    loadPopups();

    // Listen for popup updates
    const handlePopupUpdate = () => {
      loadPopups();
    };

    window.addEventListener('popupsUpdated', handlePopupUpdate);

    return () => {
      window.removeEventListener('popupsUpdated', handlePopupUpdate);
    };
  }, []);

  const closePopup = () => {
    setActivePopup(null);
  };

  const getPopupSizeClass = (size: string) => {
    switch (size) {
      case 'small': return 'max-w-sm';
      case 'medium': return 'max-w-md';
      case 'large': return 'max-w-2xl';
      case 'fullscreen': return 'max-w-full h-full';
      default: return 'max-w-md';
    }
  };

  const getPopupPositionClass = (position: string) => {
    switch (position) {
      case 'center': return 'items-center justify-center';
      case 'top': return 'items-start justify-center pt-8';
      case 'bottom': return 'items-end justify-center pb-8';
      case 'top-left': return 'items-start justify-start p-8';
      case 'top-right': return 'items-start justify-end p-8';
      case 'bottom-left': return 'items-end justify-start p-8';
      case 'bottom-right': return 'items-end justify-end p-8';
      default: return 'items-center justify-center';
    }
  };

  const renderContent = (content: PopupConfig['content']) => {
    return content.map((block, index) => {
      switch (block.type) {
        case 'text':
          return (
            <div
              key={index}
              style={block.style}
              className="mb-3"
            >
              {block.value}
            </div>
          );
        case 'image':
          return (
            <img
              key={index}
              src={block.value}
              alt="Popup content"
              className="max-w-full h-auto mb-3 rounded"
            />
          );
        case 'video':
          return (
            <video
              key={index}
              src={block.value}
              controls
              className="max-w-full h-auto mb-3 rounded"
            />
          );
        case 'html':
          return (
            <div
              key={index}
              dangerouslySetInnerHTML={{ __html: block.value }}
              className="mb-3"
            />
          );
        default:
          return null;
      }
    });
  };

  if (!activePopup) return null;

  return (
    <div 
      className={`fixed inset-0 z-[9999] flex ${getPopupPositionClass(activePopup.position)}`}
      style={{ 
        backgroundColor: activePopup.style.overlay ? activePopup.style.overlayColor : 'transparent' 
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          closePopup();
        }
      }}
    >
      <div 
        className={`${getPopupSizeClass(activePopup.size)} mx-4 rounded-lg border shadow-xl relative animate-in fade-in-0 zoom-in-95 duration-300`}
        style={{
          backgroundColor: activePopup.style.backgroundColor,
          borderColor: activePopup.style.borderColor,
          borderRadius: activePopup.style.borderRadius,
          padding: activePopup.style.padding
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={closePopup}
          className="absolute top-2 right-2 w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center transition-colors z-10"
          aria-label="Close popup"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>

        {/* Content */}
        <div className="pr-8">
          {activePopup.title && (
            <h3 className="text-lg font-semibold mb-4">{activePopup.title}</h3>
          )}
          <div>
            {renderContent(activePopup.content)}
          </div>
        </div>
      </div>
    </div>
  );
}
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { MessageCircle, Phone, Calendar, Plus, X } from 'lucide-react';

interface FloatingActionButtonProps {
  onWhatsApp?: () => void;
  onCall?: () => void;
  onBookAppointment?: () => void;
}

export function FloatingActionButton({ 
  onWhatsApp, 
  onCall, 
  onBookAppointment 
}: FloatingActionButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  const toggleMenu = () => {
    setIsOpen(!isOpen);
  };

  const handleAction = (action?: () => void) => {
    action?.();
    setIsOpen(false);
  };

  return (
    <div className="fixed bottom-6 right-6 z-40">
      {isOpen && (
        <div className="absolute bottom-16 right-0 flex flex-col gap-3 animate-in slide-in-from-bottom-2 duration-200">
          {onWhatsApp && (
            <Button
              onClick={() => handleAction(onWhatsApp)}
              className="bg-green-500 hover:bg-green-600 text-white rounded-full w-12 h-12 p-0 shadow-lg"
              title="Chat on WhatsApp"
            >
              <MessageCircle className="h-5 w-5" />
            </Button>
          )}

          {onCall && (
            <Button
              onClick={() => handleAction(onCall)}
              className="bg-blue-500 hover:bg-blue-600 text-white rounded-full w-12 h-12 p-0 shadow-lg"
              title="Call Now"
            >
              <Phone className="h-5 w-5" />
            </Button>
          )}

          {onBookAppointment && (
            <Button
              onClick={() => handleAction(onBookAppointment)}
              className="bg-purple-500 hover:bg-purple-600 text-white rounded-full w-12 h-12 p-0 shadow-lg"
              title="Book Appointment"
            >
              <Calendar className="h-5 w-5" />
            </Button>
          )}
        </div>
      )}

      <Button
        onClick={toggleMenu}
        className={`rounded-full w-14 h-14 p-0 shadow-lg transition-all duration-300 hover:scale-110 ${
          isOpen 
            ? 'bg-red-500 hover:bg-red-600 rotate-45' 
            : 'bg-blue-600 hover:bg-blue-700'
        }`}
        title={isOpen ? 'Close menu' : 'Quick actions'}
      >
        {isOpen ? (
          <X className="h-6 w-6 text-white" />
        ) : (
          <Plus className="h-6 w-6 text-white" />
        )}
      </Button>
    </div>
  );
}
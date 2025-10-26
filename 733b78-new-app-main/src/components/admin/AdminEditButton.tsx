import { Edit3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { authService } from '@/lib/auth';
import { cn } from '@/lib/utils';

interface AdminEditButtonProps {
  onClick: (e: React.MouseEvent) => void;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'default' | 'outline' | 'ghost';
  title?: string;
}

export function AdminEditButton({ 
  onClick, 
  className, 
  size = 'sm',
  variant = 'outline',
  title = 'Edit'
}: AdminEditButtonProps) {
  const user = authService.getCurrentUser();
  
  // Only show edit button for admin users
  if (!user || user.role !== 'admin') {
    return null;
  }

  const handleClick = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    console.log('AdminEditButton clicked'); // Debug log
    onClick(e);
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleClick}
      title={title}
      className={cn(
        'absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200 z-20',
        'bg-white/90 hover:bg-white border-gray-300 text-gray-700 hover:text-gray-900',
        'shadow-sm hover:shadow-md cursor-pointer',
        'pointer-events-auto', // Ensure button can receive clicks
        className
      )}
      style={{ pointerEvents: 'auto' }} // Force pointer events
    >
      <Edit3 className="h-3 w-3" />
    </Button>
  );
}
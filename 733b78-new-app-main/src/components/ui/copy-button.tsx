import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Check, Copy } from 'lucide-react';
import { cn } from '@/lib/utils';

interface CopyButtonProps {
  text: string;
  label?: string;
  variant?: 'default' | 'outline' | 'ghost' | 'link' | 'destructive' | 'secondary';
  size?: 'default' | 'sm' | 'lg' | 'icon';
  className?: string;
  showIcon?: boolean;
  showText?: boolean;
}

export function CopyButton({ 
  text, 
  label = 'Copy', 
  variant = 'outline',
  size = 'sm',
  className,
  showIcon = true,
  showText = true
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      // Modern clipboard API
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        // Fallback for older browsers
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
      // Show error feedback
      alert('Failed to copy to clipboard');
    }
  };

  return (
    <Button
      variant={variant}
      size={size}
      onClick={handleCopy}
      className={cn(
        'transition-all duration-200',
        copied && 'bg-green-50 border-green-200 text-green-700',
        className
      )}
      title={copied ? 'Copied!' : `Copy ${label}`}
    >
      {showIcon && (
        copied ? (
          <Check className="h-4 w-4" />
        ) : (
          <Copy className="h-4 w-4" />
        )
      )}
      {showText && (
        <span className={cn(showIcon && 'ml-1')}>
          {copied ? 'Copied!' : label}
        </span>
      )}
    </Button>
  );
}

interface CopyableTextProps {
  text: string;
  label?: string;
  className?: string;
  showLabel?: boolean;
  truncate?: boolean;
  maxLength?: number;
}

export function CopyableText({ 
  text, 
  label, 
  className,
  showLabel = true,
  truncate = false,
  maxLength = 50
}: CopyableTextProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement('textarea');
        textArea.value = text;
        textArea.style.position = 'fixed';
        textArea.style.left = '-999999px';
        textArea.style.top = '-999999px';
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        document.execCommand('copy');
        textArea.remove();
      }
      
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy text:', error);
    }
  };

  const displayText = truncate && text.length > maxLength 
    ? `${text.substring(0, maxLength)}...` 
    : text;

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <div className="flex-1 min-w-0">
        {showLabel && label && (
          <div className="text-xs text-gray-500 mb-1">{label}</div>
        )}
        <div 
          className="font-mono text-sm bg-gray-50 px-2 py-1 rounded border cursor-pointer hover:bg-gray-100 transition-colors"
          onClick={handleCopy}
          title={truncate ? text : 'Click to copy'}
        >
          {displayText}
        </div>
      </div>
      <Button
        variant="ghost"
        size="sm"
        onClick={handleCopy}
        className={cn(
          'flex-shrink-0 h-8 w-8 p-0',
          copied && 'text-green-600'
        )}
        title={copied ? 'Copied!' : 'Copy to clipboard'}
      >
        {copied ? (
          <Check className="h-3 w-3" />
        ) : (
          <Copy className="h-3 w-3" />
        )}
      </Button>
    </div>
  );
}
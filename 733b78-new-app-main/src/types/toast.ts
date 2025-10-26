export interface ToastProps {
  id: string
  variant?: "default" | "destructive"
  title?: any
  description?: any
  action?: any
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
}

export type CustomToastActionElement = any
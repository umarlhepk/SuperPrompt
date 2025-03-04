import {
  Toast,
  ToastClose,
  ToastDescription,
  ToastProvider,
  ToastTitle,
  ToastViewport,
} from "./toast"
import { useToast } from "./toast-hook"
import { CheckCircle, AlertCircle, Info } from "lucide-react"

export function Toaster() {
  const { toasts } = useToast()

  return (
    <ToastProvider>
      {toasts.map(function ({ id, title, description, action, variant, ...props }) {
        // Determine icon based on variant
        let Icon = Info
        let iconClass = "text-blue-500"
        
        if (variant === "destructive") {
          Icon = AlertCircle
          iconClass = "text-destructive"
        } else if (variant === "success") {
          Icon = CheckCircle
          iconClass = "text-green-600 dark:text-green-400"
        } else if (variant === "default") {
          Icon = Info
          iconClass = "text-primary"
        }
        
        return (
          <Toast key={id} variant={variant} {...props}>
            <div className="flex items-start gap-3">
              <Icon className={`h-5 w-5 ${iconClass}`} />
              <div className="grid gap-1 flex-1">
                {title && <ToastTitle className="text-sm font-medium">{title}</ToastTitle>}
                {description && (
                  <ToastDescription className="text-xs opacity-90">
                    {description}
                  </ToastDescription>
                )}
              </div>
            </div>
            {action}
            <ToastClose />
          </Toast>
        )
      })}
      <ToastViewport className="p-4 md:p-6" />
    </ToastProvider>
  )
} 
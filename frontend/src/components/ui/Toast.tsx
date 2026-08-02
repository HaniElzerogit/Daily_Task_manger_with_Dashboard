import { useState, useCallback, useEffect, createContext, useContext, type ReactNode } from 'react'

type ToastType = 'success' | 'error' | 'info' | 'warning'

interface Toast {
  id: string
  message: string
  type: ToastType
}

interface ToastContextValue {
  showToast: (message: string, type?: ToastType) => void
}

const ToastContext = createContext<ToastContextValue>({ showToast: () => {} })

export function useToast() { return useContext(ToastContext) }

const icons: Record<ToastType, string> = {
  success: '✓', error: '✕', info: 'ℹ', warning: '⚠'
}

const colors: Record<ToastType, { bg: string; border: string; icon: string; text: string }> = {
  success: { bg: '#F0FDF4', border: '#BBF7D0', icon: '#22C55E', text: '#166534' },
  error:   { bg: '#FEF2F2', border: '#FECACA', icon: '#EF4444', text: '#991B1B' },
  info:    { bg: '#E8F5FD', border: '#BAE6FD', icon: '#2AA6E8', text: '#1A7DB5' },
  warning: { bg: '#FFFBEB', border: '#FDE68A', icon: '#F59E0B', text: '#92400E' },
}

function ToastItem({ toast, onDismiss }: { toast: Toast; onDismiss: (id: string) => void }) {
  const c = colors[toast.type]
  useEffect(() => {
    const t = setTimeout(() => onDismiss(toast.id), 3500)
    return () => clearTimeout(t)
  }, [toast.id, onDismiss])

  return (
    <div style={{
      display: 'flex', alignItems: 'flex-start', gap: 10,
      background: c.bg, border: `1px solid ${c.border}`, borderRadius: 10,
      padding: '12px 14px', boxShadow: '0 4px 16px rgba(14,42,61,0.10)',
      minWidth: 280, maxWidth: 360, animation: 'toastIn 0.2s ease',
    }}>
      <style>{`@keyframes toastIn{from{transform:translateX(16px);opacity:0}to{transform:translateX(0);opacity:1}}`}</style>
      <span style={{ fontSize: 14, fontWeight: 700, color: c.icon, flexShrink: 0, lineHeight: 1.4 }}>{icons[toast.type]}</span>
      <span style={{ fontSize: 13.5, color: c.text, lineHeight: 1.5, flex: 1 }}>{toast.message}</span>
      <button onClick={() => onDismiss(toast.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: c.icon, opacity: 0.6, padding: 0, fontSize: 14, flexShrink: 0, lineHeight: 1 }}>✕</button>
    </div>
  )
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([])

  const showToast = useCallback((message: string, type: ToastType = 'info') => {
    const id = Math.random().toString(36).slice(2)
    setToasts(prev => [...prev, { id, message, type }])
  }, [])

  const dismiss = useCallback((id: string) => {
    setToasts(prev => prev.filter(t => t.id !== id))
  }, [])

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div style={{ position: 'fixed', bottom: 80, right: 24, zIndex: 2000, display: 'flex', flexDirection: 'column', gap: 8 }}>
        {toasts.map(t => <ToastItem key={t.id} toast={t} onDismiss={dismiss} />)}
      </div>
    </ToastContext.Provider>
  )
}

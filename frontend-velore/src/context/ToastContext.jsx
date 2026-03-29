import { createContext, useCallback, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { CheckCircle2, AlertTriangle, Info, X } from 'lucide-react'

export const ToastContext = createContext(null)

const iconMap = {
  success: CheckCircle2,
  error: AlertTriangle,
  info: Info,
}

function ToastCard({ toast, onClose }) {
  const Icon = iconMap[toast.type] || Info
  const tone =
    toast.type === 'success'
      ? 'border-emerald-400/30 bg-emerald-400/10 text-emerald-100'
      : toast.type === 'error'
        ? 'border-rose-400/30 bg-rose-400/10 text-rose-100'
        : 'border-sky-300/30 bg-sky-300/10 text-sky-100'

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 24, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 16, scale: 0.96 }}
      transition={{ duration: 0.22 }}
      className={`flex items-start gap-3 rounded-[1.35rem] border px-4 py-4 shadow-2xl shadow-slate-950/40 backdrop-blur-xl ${tone}`}
    >
      <Icon className="mt-0.5 h-5 w-5 shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.description ? <p className="mt-1 text-sm opacity-90">{toast.description}</p> : null}
      </div>
      <button type="button" onClick={() => onClose(toast.id)} className="rounded-full p-1 opacity-80 transition hover:bg-white/10 hover:opacity-100">
        <X className="h-4 w-4" />
      </button>
    </motion.div>
  )
}

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([])

  const removeToast = useCallback((id) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const pushToast = useCallback((payload) => {
    const id = `${Date.now()}-${Math.random().toString(16).slice(2)}`
    const toast = { id, type: 'info', ...payload }
    setToasts((current) => [...current, toast])
    window.setTimeout(() => removeToast(id), payload.duration ?? 3200)
  }, [removeToast])

  const value = useMemo(() => ({ pushToast }), [pushToast])

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[100] flex w-[min(26rem,calc(100vw-2rem))] flex-col gap-3">
        <AnimatePresence>
          {toasts.map((toast) => (
            <div key={toast.id} className="pointer-events-auto">
              <ToastCard toast={toast} onClose={removeToast} />
            </div>
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  )
}

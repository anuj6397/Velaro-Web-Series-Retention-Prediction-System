import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BrainCircuit, Check, LockKeyhole, Mail, Radar, ShieldCheck, Sparkles } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import AuthShell from '../../components/AuthShell'
import BrandLoader from '../../components/ui/BrandLoader'

function LoginPage() {
  const { login, backendUnavailable, authError } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [adminCheckout, setAdminCheckout] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await login(form, { adminOnly: adminCheckout })
      pushToast({
        type: 'success',
        title: adminCheckout ? 'Admin access granted' : 'Signed in',
        description: adminCheckout ? 'Control room session opened successfully.' : 'Workspace session restored successfully.',
      })
      navigate(adminCheckout ? '/admin' : '/')
    } catch (err) {
      setError(err.message)
      pushToast({ type: 'error', title: adminCheckout ? 'Admin sign in failed' : 'Sign in failed', description: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <>
      {loading ? (
        <BrandLoader
          fullscreen
          size="xl"
          label={adminCheckout ? 'Opening admin workspace' : 'Signing you in'}
          copy="Verifying credentials and preparing your Velora session."
        />
      ) : null}
      <AuthShell
        badge="Velora Intelligence"
        badgeIcon={Sparkles}
        title="Retention intelligence built like a premium streaming operator console."
        description="Browse live catalog data, simulate tracked watch sessions, score return intent, and inspect retention analytics through one cinematic full-stack workflow."
        highlights={[
          { label: 'ML stack', value: 'Cross-validated ensemble pipeline', icon: Radar },
          { label: 'Backend', value: 'FastAPI scoring contract', icon: ShieldCheck },
          { label: 'Frontend', value: 'Operator-grade watch workspace', icon: BrainCircuit },
        ]}
        formLabel={adminCheckout ? 'Admin checkout' : 'Sign in'}
        formTitle={adminCheckout ? 'Open admin access' : 'Welcome back'}
        formDescription={adminCheckout ? 'Turn on admin checkout when you want this same login form to open the control room for authorized admin accounts.' : 'Use your workspace account to continue browsing, tracked watch sessions, predictions, and analytics.'}
        status={
          <>
            {backendUnavailable ? <p className="mt-4 rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">{authError}</p> : null}
            {error ? <p className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</p> : null}
          </>
        }
        formContent={(accent) => (
          <form onSubmit={handleSubmit} className={loading ? 'pointer-events-none opacity-55' : ''}>
            <div className="space-y-4">
              <label className="glass-panel-soft flex items-center gap-3 rounded-2xl border border-white/8 px-4 py-4 focus-within:border-sky-300/30 focus-within:bg-sky-300/8">
                <Mail className="h-5 w-5 text-slate-400" />
                <input
                  className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                  type="email"
                  placeholder={adminCheckout ? 'Admin email' : 'Workspace email'}
                  value={form.email}
                  onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
                  autoComplete="email"
                  required
                />
              </label>
              <label className="glass-panel-soft flex items-center gap-3 rounded-2xl border border-white/8 px-4 py-4 focus-within:border-sky-300/30 focus-within:bg-sky-300/8">
                <LockKeyhole className="h-5 w-5 text-slate-400" />
                <input
                  className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                  type="password"
                  placeholder="Password"
                  value={form.password}
                  onChange={(event) => setForm((current) => ({ ...current, password: event.target.value }))}
                  autoComplete="current-password"
                  required
                />
              </label>
            </div>
            <label className={`mb-5 mt-5 w-50 flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-4 transition ${adminCheckout ? 'border-emerald-300/35 bg-emerald-300/10 shadow-[0_0_28px_rgba(74,222,128,0.12)]' : 'border-white/10 bg-white/5 hover:border-sky-300/25 hover:bg-sky-300/8'}`}>
              <input
                type="checkbox"
                checked={adminCheckout}
                onChange={(event) => setAdminCheckout(event.target.checked)}
                className="sr-only"
              />
              <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${adminCheckout ? 'border-emerald-300 bg-emerald-300 text-slate-950' : 'border-slate-500 bg-transparent text-transparent'}`}>
                <Check className="h-3.5 w-3.5" />
              </span>
              <span className="min-w-0">
                <span className="block text-xs uppercase tracking-[0.26em] text-slate-400">Admin access</span>
              </span>
            </label>

            <motion.button
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              className={`mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r px-4 py-4 font-semibold shadow-lg disabled:cursor-not-allowed disabled:opacity-70 ${accent.cta}`}
              type="submit"
              disabled={loading}
            >
              <span>{loading ? (adminCheckout ? 'Opening admin...' : 'Signing in...') : (adminCheckout ? 'Open admin workspace' : 'Sign in')}</span>
              <ArrowRight className="h-4 w-4" />
            </motion.button>
          </form>
        )}
        footer={
          <>
            <div className="flex items-center justify-between text-sm text-slate-300">
              <Link to="/signup" className="hover:text-white">Create account</Link>
              <Link to="/forgot-password" className="hover:text-white">Forgot password?</Link>
            </div>
          </>
        }
      />
    </>
  )
}

export default LoginPage

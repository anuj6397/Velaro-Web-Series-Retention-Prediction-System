import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, BrainCircuit, LockKeyhole, Mail, ShieldPlus, Sparkles } from 'lucide-react'
import { useAuth } from '../../hooks/useAuth'
import { useToast } from '../../hooks/useToast'
import AuthShell from '../../components/AuthShell'

function SignupPage() {
  const { signup } = useAuth()
  const { pushToast } = useToast()
  const navigate = useNavigate()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setLoading(true)
    setError('')
    try {
      await signup(form)
      pushToast({ type: 'success', title: 'Workspace ready', description: 'Account created and signed in successfully.' })
      navigate('/')
    } catch (err) {
      setError(err.message)
      pushToast({ type: 'error', title: 'Signup failed', description: err.message })
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      badge="Create Workspace"
      badgeIcon={Sparkles}
      title="Set up a new Velora operator account with a sharper streaming control experience."
      description="One login unlocks browsing, watch telemetry capture, retention predictions, and analytics reporting. Build your workspace once and continue from any new session."
      highlights={[
        { label: 'Persistent auth', value: 'Session reconnects after restart', icon: ShieldPlus },
        { label: 'Scoring', value: 'Prediction-ready watch workflow', icon: BrainCircuit },
        { label: 'Access', value: 'Browse, watch, analytics in one login', icon: Sparkles },
      ]}
      formLabel="Create account"
      formTitle="Open a new workspace"
      formDescription="Use a valid email and a strong password to create your Velora account and land directly inside the app."
      status={error ? <p className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</p> : null}
      formContent={(accent) => (
        <form onSubmit={handleSubmit}>
          <div className="space-y-4">
            <label className="glass-panel-soft flex items-center gap-3 rounded-2xl border border-white/8 px-4 py-4 focus-within:border-sky-300/30 focus-within:bg-sky-300/8">
              <Mail className="h-5 w-5 text-slate-400" />
              <input
                className="w-full bg-transparent text-white outline-none placeholder:text-slate-500"
                type="email"
                placeholder="Email"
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
                autoComplete="new-password"
                required
              />
            </label>
          </div>
          <motion.button whileHover={{ y: -2, scale: 1.01 }} whileTap={{ scale: 0.98 }} className={`mt-8 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r px-4 py-4 font-semibold shadow-lg ${accent.cta}`} type="submit" disabled={loading}>
            <span>{loading ? 'Creating account...' : 'Create account'}</span>
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </form>
      )}
      footer={
        <p className="text-sm text-slate-300">
          Already registered? <Link to="/login" className="text-sky-300 hover:text-sky-200">Sign in</Link>
        </p>
      }
    />
  )
}

export default SignupPage

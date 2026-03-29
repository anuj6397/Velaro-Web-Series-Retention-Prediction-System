import { useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { KeyRound, LockKeyhole, Mail, RotateCcw } from 'lucide-react'
import { forgotPassword, resetPassword } from '../../services/api'
import { MotionPage } from '../../components/ui/motion'
import { useToast } from '../../hooks/useToast'

function ForgotPasswordPage() {
  const { pushToast } = useToast()
  const [email, setEmail] = useState('')
  const [resetCode, setResetCode] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [status, setStatus] = useState('')
  const [error, setError] = useState('')

  const handleGenerate = async (event) => {
    event.preventDefault()
    setError('')
    try {
      const response = await forgotPassword({ email })
      setStatus(
        response.reset_code
          ? `Reset code generated. Demo code: ${response.reset_code}`
          : 'Reset code generated. Check the configured delivery channel or backend logs for the code.'
      )
      pushToast({
        type: 'success',
        title: 'Reset code generated',
        description: response.reset_code
          ? 'Use the demo reset code to set a new password.'
          : 'Use the delivered reset code to set a new password.',
      })
    } catch (err) {
      setError(err.message)
      pushToast({ type: 'error', title: 'Recovery failed', description: err.message })
    }
  }

  const handleReset = async (event) => {
    event.preventDefault()
    setError('')
    try {
      await resetPassword({ email, reset_code: resetCode, new_password: newPassword })
      setStatus('Password updated successfully. You can sign in now.')
      pushToast({ type: 'success', title: 'Password updated', description: 'You can sign in with the new password now.' })
    } catch (err) {
      setError(err.message)
      pushToast({ type: 'error', title: 'Reset failed', description: err.message })
    }
  }

  return (
    <MotionPage className="flex min-h-screen items-center justify-center px-4 py-10 text-white sm:px-6">
      <div className="grid w-full max-w-5xl gap-8 lg:grid-cols-2">
        <motion.form initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleGenerate} className="glass-panel rounded-[2.25rem] p-8">
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">Recovery</p>
          <h1 className="mt-4 text-3xl font-semibold">Reset workspace access</h1>
          <p className="mt-3 text-sm leading-6 text-slate-300">Generate a reset code for your operator account and then apply the new password with that code.</p>
          <label className="glass-panel-soft mt-6 flex items-center gap-3 rounded-2xl px-4 py-3">
            <Mail className="h-5 w-5 text-slate-400" />
            <input className="w-full bg-transparent outline-none" type="email" placeholder="Email" value={email} onChange={(event) => setEmail(event.target.value)} required />
          </label>
          <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-300 to-cyan-300 px-4 py-3 font-semibold text-slate-950" type="submit">
            <RotateCcw className="h-4 w-4" />
            Generate reset code
          </button>
        </motion.form>

        <motion.form initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} onSubmit={handleReset} className="glass-panel rounded-[2.25rem] p-8">
          <h2 className="text-3xl font-semibold">Apply new password</h2>
          <div className="mt-6 space-y-4">
            <label className="glass-panel-soft flex items-center gap-3 rounded-2xl px-4 py-3">
              <KeyRound className="h-5 w-5 text-slate-400" />
              <input className="w-full bg-transparent outline-none" placeholder="Reset code" value={resetCode} onChange={(event) => setResetCode(event.target.value)} required />
            </label>
            <label className="glass-panel-soft flex items-center gap-3 rounded-2xl px-4 py-3">
              <LockKeyhole className="h-5 w-5 text-slate-400" />
              <input className="w-full bg-transparent outline-none" type="password" placeholder="New password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} required />
            </label>
          </div>
          <button className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 font-semibold text-white transition hover:bg-white/15" type="submit">
            <RotateCcw className="h-4 w-4" />
            Update password
          </button>
          {status ? <p className="mt-4 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 px-4 py-3 text-sm text-emerald-100">{status}</p> : null}
          {error ? <p className="mt-4 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</p> : null}
          <Link to="/login" className="mt-6 inline-block text-sm text-sky-300 hover:text-sky-200">Back to login</Link>
        </motion.form>
      </div>
    </MotionPage>
  )
}

export default ForgotPasswordPage

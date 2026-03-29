import { useState } from 'react'
import { NavLink, Outlet } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { BarChart3, History, Home, LogOut, Menu, UserCircle2, X, Sparkles } from 'lucide-react'
import { useAuth } from '../hooks/useAuth'
import logoImage from '../assets/logo.png'

const particlePalette = [
  'rgba(125, 211, 252, 0.8)',
  'rgba(34, 211, 238, 0.74)',
  'rgba(244, 114, 182, 0.68)',
  'rgba(192, 132, 252, 0.66)',
  'rgba(250, 204, 21, 0.62)',
  'rgba(74, 222, 128, 0.6)',
]

const globalParticles = Array.from({ length: 60 }, (_, index) => ({
  left: `${2 + ((index * 11) % 96)}%`,
  top: `${4 + ((index * 17) % 90)}%`,
  size: 4 + (index % 8),
  duration: 5 + (index % 8) * 0.8,
  delay: (index % 10) * 0.26,
  color: particlePalette[index % particlePalette.length],
}))

const navParticles = Array.from({ length: 16 }, (_, index) => ({
  left: `${4 + ((index * 13) % 92)}%`,
  top: `${18 + ((index * 19) % 60)}%`,
  size: 3 + (index % 5),
  duration: 3.8 + (index % 5) * 0.55,
  delay: (index % 6) * 0.22,
  color: particlePalette[(index + 1) % particlePalette.length],
}))

function AppShell() {
  const { user, logout } = useAuth()
  const [mobileOpen, setMobileOpen] = useState(false)
  const navItems = [
    { to: '/', label: 'Browse', icon: Home },
    { to: '/analytics', label: 'Analytics', icon: BarChart3 },
    { to: '/history', label: 'History', icon: History },
    { to: '/profile', label: 'Profile', icon: UserCircle2 },
  ]

  return (
    <div className="relative flex min-h-screen flex-col overflow-hidden bg-slate-950 text-white">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.14),transparent_28%),radial-gradient(circle_at_80%_14%,rgba(236,72,153,0.1),transparent_24%),radial-gradient(circle_at_bottom,rgba(56,189,248,0.08),transparent_34%)]" />
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1, 1.08, 1], opacity: [0.16, 0.24, 0.16], x: [0, 36, 0], y: [0, -18, 0] }}
        transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute -left-24 top-28 h-80 w-80 rounded-full bg-sky-300/12 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ scale: [1.02, 1, 1.06], opacity: [0.1, 0.18, 0.12], x: [0, -28, 0], y: [0, 24, 0] }}
        transition={{ duration: 16, repeat: Infinity, ease: 'easeInOut' }}
        className="pointer-events-none absolute right-[-6rem] top-12 h-[26rem] w-[26rem] rounded-full bg-fuchsia-300/10 blur-3xl"
      />
      <motion.div
        aria-hidden="true"
        animate={{ rotate: 360 }}
        transition={{ duration: 28, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute left-[12%] top-[18%] hidden h-56 w-56 rounded-full border border-white/5 md:block"
      />
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {globalParticles.map((particle, index) => (
          <motion.span
            key={`global-particle-${index}`}
            aria-hidden="true"
            className="absolute rounded-full"
            style={{
              left: particle.left,
              top: particle.top,
              width: particle.size,
              height: particle.size,
              background: particle.color,
              boxShadow: `0 0 24px ${particle.color}`,
              filter: index % 3 === 0 ? 'blur(0.4px)' : 'none',
            }}
            animate={{
              y: [0, -16 - (index % 5) * 3, 0],
              x: [0, index % 2 === 0 ? 9 : -9, 0],
              opacity: [0.28, 0.95, 0.34],
              scale: [0.9, 1.28, 0.96],
            }}
            transition={{ duration: particle.duration, delay: particle.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <motion.div
        aria-hidden="true"
        animate={{ x: ['-12%', '112%'] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute top-0 z-20 hidden h-px w-56 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.9),transparent)] md:block"
      />
      <header className="sticky top-0 z-40 border-b border-white/8 bg-slate-950/70 backdrop-blur-2xl">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          {navParticles.map((particle, index) => (
            <motion.span
              key={`nav-particle-${index}`}
              aria-hidden="true"
              className="absolute rounded-full"
              style={{
                left: particle.left,
                top: particle.top,
                width: particle.size,
                height: particle.size,
                background: particle.color,
                boxShadow: `0 0 18px ${particle.color}`,
              }}
              animate={{
                y: [0, -10 - (index % 4) * 2, 0],
                x: [0, index % 2 === 0 ? 6 : -6, 0],
                opacity: [0.2, 0.78, 0.24],
                scale: [0.92, 1.2, 0.96],
              }}
              transition={{ duration: particle.duration, delay: particle.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
        </div>
        <div className="mx-auto flex max-w-[90rem] items-center justify-between gap-4 px-4 py-4 sm:px-6">
          <div className="flex items-center gap-3 lg:gap-10">
            <NavLink to="/" className="group flex items-center gap-3">
              <motion.span
                whileHover={{ rotate: -6, scale: 1.04 }}
                className="flex h-12 w-12 items-center justify-center rounded-2xl border border-sky-300/25 bg-gradient-to-br from-sky-300/28 via-cyan-300/14 to-fuchsia-300/10 text-sm font-semibold tracking-[0.24em] text-sky-100"
              >
                <img src={logoImage} alt="Velora Logo" className="h-7 w-7 object-contain" />
              </motion.span>
              <div>
                <div className="text-lg font-semibold tracking-[0.18em] text-white">VELORA</div>
                <div className="text-[0.68rem] uppercase tracking-[0.34em] text-slate-400">Streaming Intelligence</div>
              </div>
            </NavLink>

            <nav className="relative hidden items-center gap-2 overflow-hidden rounded-l-lg rounded-r-lg border border-white/10 bg-white/5 p-1.5 md:flex">
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-110%', '110%'] }}
                transition={{ duration: 8, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-y-1 left-0 w-28 rounded-full bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.14),transparent)]"
              />
              {navItems.map((item) => {
                const Icon = item.icon
                return (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      `flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm transition ${
                        isActive
                          ? 'bg-sky-300 text-slate-950 shadow-lg shadow-sky-400/20 ring-1 ring-sky-100/40'
                          : 'text-slate-300 hover:bg-white/5 hover:text-white'
                      }`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <motion.span
                          animate={isActive ? { y: [0, -1.5, 0] } : { y: 0 }}
                          transition={{ duration: 1.6, repeat: isActive ? Infinity : 0, ease: 'easeInOut' }}
                        >
                          <Icon className="h-4 w-4" />
                        </motion.span>
                        <span>{item.label}</span>
                      </>
                    )}
                  </NavLink>
                )
              })}
            </nav>
          </div>

          <div className="hidden items-center gap-3 md:flex">
            <div className="glass-panel-soft glow-ring hidden rounded-[1.4rem] px-4 py-3 text-right text-xs text-slate-300 lg:block">
              <div className="flex items-center justify-end gap-2 text-sky-200">
                <Sparkles className="h-4 w-4" />
                <span className="font-medium text-white">{user?.email}</span>
              </div>
              <div className="mt-1 uppercase tracking-[0.22em] text-[0.64rem] text-slate-400">Analyst Workspace</div>
            </div>
            <motion.button
              whileHover={{ y: -2, scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              type="button"
              onClick={logout}
              className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white hover:border-rose-300/40 hover:bg-rose-300/10"
            >
              <LogOut className="h-4 w-4" />
              <span>Logout</span>
            </motion.button>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((current) => !current)}
            className="flex h-11 w-11 items-center justify-center rounded-2xl border border-white/10 bg-white/5 md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        <AnimatePresence>
          {mobileOpen ? (
            <motion.div
              initial={{ opacity: 0, y: -16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="border-t border-white/8 px-4 py-4 md:hidden"
            >
              <div className="mx-auto flex max-w-[90rem] flex-col gap-3">
                {navItems.map((item) => {
                  const Icon = item.icon
                  return (
                    <NavLink
                      key={item.to}
                      to={item.to}
                      onClick={() => setMobileOpen(false)}
                      className={({ isActive }) =>
                        `flex items-center justify-between rounded-2xl border px-4 py-3 ${
                          isActive
                            ? 'border-sky-300/30 bg-sky-300/10 text-sky-100'
                            : 'border-white/10 bg-white/5 text-slate-200'
                        }`
                      }
                    >
                      <div className="flex items-center gap-3">
                        <Icon className="h-4 w-4" />
                        <span>{item.label}</span>
                      </div>
                    </NavLink>
                  )
                })}
                <div className="glass-panel-soft rounded-[1.4rem] px-4 py-3 text-sm text-slate-300">
                  <div className="font-medium text-white">{user?.email}</div>
                  <div className="mt-1 text-xs uppercase tracking-[0.24em] text-slate-500">Analyst Workspace</div>
                </div>
                <button
                  type="button"
                  onClick={logout}
                  className="flex items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-white"
                >
                  <LogOut className="h-4 w-4" />
                  <span>Logout</span>
                </button>
              </div>
            </motion.div>
          ) : null}
        </AnimatePresence>
      </header>

      <div className="pointer-events-none absolute inset-x-0 top-20 z-10 hidden h-24 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.08),transparent_65%)] md:block" />
      <main className="relative z-10 flex-1">
        <Outlet />
      </main>
      <footer className="relative z-10 mt-12 overflow-hidden border-t border-white/8 bg-slate-950/65 backdrop-blur-xl">
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/80 to-transparent" />
        <div className="pointer-events-none absolute -left-16 top-8 h-40 w-40 rounded-full bg-sky-300/12 blur-3xl" />
        <div className="pointer-events-none absolute right-0 top-10 h-40 w-40 rounded-full bg-fuchsia-300/10 blur-3xl" />

        <div className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6">
          <div className="glass-panel-soft rounded-[2rem] p-6 sm:p-8">
            <div className="grid gap-8 lg:grid-cols-[1.2fr_0.9fr_0.9fr]">
              <div>
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-sky-300/25 bg-gradient-to-br from-sky-300/28 via-cyan-300/14 to-fuchsia-300/10 text-base font-semibold tracking-[0.24em] text-sky-100">
                    <img src={logoImage} alt="Velora Logo" className="h-8 w-8 object-contain" />
                  </div>
                  <div>
                    <div className="text-2xl font-semibold tracking-[0.18em] text-white">VELORA</div>
                    <div className="text-[0.68rem] uppercase tracking-[0.34em] text-slate-400">Streaming Intelligence</div>
                  </div>
                </div>

                <p className="mt-5 max-w-xl text-sm leading-7 text-slate-300">
                  Production-style retention intelligence workspace built for watch behavior analytics, ensemble scoring, confidence-led predictions, and full-stack OTT experimentation.
                </p>

                <div className="mt-6 flex flex-wrap gap-3">
                  {[
                    'Ensemble ML',
                    'Watch Lab',
                    'Behavior Analytics',
                    'Retention Scoring',
                  ].map((item) => (
                    <span
                      key={item}
                      className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.18em] text-slate-200"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-sky-300">Platform Flow</p>
                <div className="mt-4 space-y-3">
                  {[
                    ['01', 'Browse catalog'],
                    ['02', 'Open watch lab'],
                    ['03', 'Track viewer signals'],
                    ['04', 'Generate retention score'],
                  ].map(([step, label]) => (
                    <div key={step} className="flex items-center gap-3 rounded-2xl border border-white/8 bg-slate-950/45 px-4 py-3">
                      <span className="flex h-9 w-9 items-center justify-center rounded-full border border-sky-300/25 bg-sky-300/10 text-xs font-semibold text-sky-200">
                        {step}
                      </span>
                      <span className="text-sm text-slate-200">{label}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-xs uppercase tracking-[0.3em] text-sky-300">Workspace Pulse</p>
                <div className="mt-4 grid gap-3">
                  <div className="rounded-2xl border border-white/8 bg-slate-950/45 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Active analyst</p>
                    <p className="mt-2 text-sm font-medium text-white">{user?.email || 'Active user'}</p>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-slate-950/45 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">System state</p>
                    <p className="mt-2 text-sm font-medium text-white">Model bundle loaded • UI live • API connected</p>
                  </div>
                  <div className="rounded-2xl border border-white/8 bg-slate-950/45 px-4 py-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Signature</p>
                    <p className="mt-2 text-sm font-medium text-white">{new Date().getFullYear()} Velora Intelligence</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-3 border-t border-white/8 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center sm:justify-between">
              <p>Web Series Retention Prediction using an Ensemble ML Model</p>
              <p>Designed for portfolio, interviews, and production-style demos.</p>
            </div>
          </div>
        </div>
      </footer>
    </div>
  )
}

export default AppShell

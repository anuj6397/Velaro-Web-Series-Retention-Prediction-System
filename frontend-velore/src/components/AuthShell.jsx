import { motion } from 'framer-motion'
import { MotionPage } from './ui/motion'
import heroImage from '../assets/hero.png'
import logoImage from '../assets/logo.png'

const particlePalette = [
  'rgba(125, 211, 252, 0.8)',
  'rgba(34, 211, 238, 0.74)',
  'rgba(244, 114, 182, 0.68)',
  'rgba(192, 132, 252, 0.66)',
  'rgba(250, 204, 21, 0.62)',
  'rgba(74, 222, 128, 0.6)',
]

const authParticles = Array.from({ length: 44 }, (_, index) => ({
  left: `${2 + ((index * 13) % 96)}%`,
  top: `${4 + ((index * 17) % 88)}%`,
  size: 4 + (index % 7),
  duration: 4.8 + (index % 6) * 0.8,
  delay: (index % 9) * 0.24,
  color: particlePalette[index % particlePalette.length],
}))

function AuthShell({
  badge,
  badgeIcon: BadgeIcon,
  title,
  description,
  highlights = [],
  accent = 'sky',
  formLabel,
  formTitle,
  formDescription,
  status,
  formContent,
  footer,
}) {
  const accentStyles = accent === 'emerald'
    ? {
        badge: 'border-emerald-300/20 bg-emerald-300/10 text-emerald-200',
        icon: 'bg-emerald-300/10 text-emerald-200',
        cta: 'from-emerald-300 to-cyan-300 text-slate-950 shadow-emerald-400/20',
      }
    : {
        badge: 'border-sky-300/20 bg-sky-300/10 text-sky-200',
        icon: 'bg-sky-300/10 text-sky-200',
        cta: 'from-sky-300 to-cyan-300 text-slate-950 shadow-sky-400/20',
      }

  return (
    <div className="relative overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.14),transparent_28%),radial-gradient(circle_at_80%_14%,rgba(236,72,153,0.1),transparent_24%),radial-gradient(circle_at_bottom,rgba(56,189,248,0.08),transparent_34%)]" />
      <div className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {authParticles.map((particle, index) => (
          <motion.span
            key={`auth-particle-${index}`}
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
              opacity: [0.26, 0.92, 0.32],
              scale: [0.92, 1.22, 0.98],
            }}
            transition={{ duration: particle.duration, delay: particle.delay, repeat: Infinity, ease: 'easeInOut' }}
          />
        ))}
      </div>
      <motion.div
        aria-hidden="true"
        animate={{ x: ['-12%', '112%'] }}
        transition={{ duration: 12, repeat: Infinity, ease: 'linear' }}
        className="pointer-events-none absolute top-10 z-20 hidden h-px w-56 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.9),transparent)] md:block"
      />

      <MotionPage className="relative z-10 flex min-h-screen items-center justify-center px-4 py-10 text-white sm:px-6">
        <div className="glass-panel relative w-full max-w-[94rem] overflow-hidden rounded-[2.8rem] p-4 shadow-[0_34px_90px_rgba(2,6,23,0.5)] sm:p-5">
          <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
          <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
            <section className="glass-panel relative overflow-hidden rounded-[2.4rem] p-8 lg:p-10">
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_center,rgba(125,211,252,0.16),transparent_62%)] lg:block" />
            <motion.div
              aria-hidden="true"
              animate={{ x: ['-18%', '110%'] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute inset-y-0 left-0 hidden w-40 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.08),transparent)] lg:block"
            />
            <div className="pointer-events-none absolute -left-10 top-20 hidden h-40 w-40 rounded-full border border-sky-300/15 lg:block" />
            <div className="pointer-events-none absolute right-20 top-16 hidden h-3 w-3 rounded-full bg-sky-300/80 shadow-[0_0_24px_rgba(125,211,252,0.85)] lg:block" />
            <div
              className="pointer-events-none absolute inset-0 opacity-22"
              style={{
                backgroundImage: `linear-gradient(90deg, rgba(2, 6, 23, 0.94) 0%, rgba(2, 6, 23, 0.72) 48%, rgba(2, 6, 23, 0.35) 100%), url(${heroImage})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center',
              }}
            />
            <div className="pointer-events-none absolute inset-x-6 bottom-6 hidden h-40 rounded-[2rem] border border-white/8 bg-slate-950/38 backdrop-blur-[2px] lg:block" />

            <div className="relative">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-[1.6rem] border border-sky-300/25 bg-gradient-to-br from-sky-300/28 via-cyan-300/14 to-fuchsia-300/10">
                  <img src={logoImage} alt="Velora Logo" className="h-10 w-10 object-contain" />
                </div>
                <div>
                  <div className="text-2xl font-semibold tracking-[0.18em] text-white">VELORA</div>
                  <div className="text-[0.72rem] uppercase tracking-[0.34em] text-slate-400">Streaming Intelligence</div>
                </div>
              </div>
              <div className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs uppercase tracking-[0.3em] ${accentStyles.badge}`}>
                {BadgeIcon ? <BadgeIcon className="h-4 w-4" /> : null}
                <span>{badge}</span>
              </div>
              <h1 className="mt-6 max-w-4xl text-5xl font-semibold leading-[1.06] text-white lg:text-6xl">{title}</h1>
              <p className="mt-6 max-w-3xl text-base leading-8 text-slate-300">{description}</p>
              <div className="mt-10 grid gap-4 sm:grid-cols-3">
                {highlights.map(({ label, value, icon: Icon }) => (
                  <motion.article key={label} whileHover={{ y: -4 }} className="glass-panel-soft relative overflow-hidden rounded-[1.7rem] p-5">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                    <div className={`flex h-12 w-12 items-center justify-center rounded-2xl ${accentStyles.icon}`}>
                      <Icon className="h-5 w-5" />
                    </div>
                    <p className="mt-4 text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
                    <strong className="mt-3 block text-xl leading-8 text-white">{value}</strong>
                  </motion.article>
                ))}
              </div>
            </div>
            </section>

            <motion.section
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              className="glass-panel relative overflow-hidden rounded-[2.4rem] p-8 shadow-2xl shadow-slate-950/50"
            >
              <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
              <p className="text-sm font-semibold uppercase tracking-[0.32em] text-slate-400">{formLabel}</p>
              <h2 className="mt-4 text-4xl font-semibold text-white">{formTitle}</h2>
              <p className="mt-4 max-w-xl text-sm leading-7 text-slate-300">{formDescription}</p>
              {status}
              <div className="mt-8">{formContent(accentStyles)}</div>
              {footer ? <div className="mt-6">{footer}</div> : null}
            </motion.section>
          </div>
        </div>
      </MotionPage>
    </div>
  )
}

export default AuthShell

import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { BrainCircuit, Film, Gauge, RefreshCw, ShieldCheck, UserCircle2 } from 'lucide-react'
import { fetchProfileOverview } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { FadeItem, MotionPage, StaggerGroup } from '../../components/ui/motion'
import LoadingSkeleton from '../../components/ui/LoadingSkeleton'

function ProfilePage() {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadProfile() {
      try {
        const response = await fetchProfileOverview(token)
        if (active) {
          setData(response)
          setError('')
        }
      } catch (err) {
        if (active) {
          setError(err.message)
        }
      }
    }

    loadProfile()
    return () => {
      active = false
    }
  }, [token])

  if (!data) {
    return (
      <MotionPage className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6">
        {error ? (
          <section className="rounded-[2rem] border border-amber-400/25 bg-amber-400/10 p-6 text-amber-100">
            <h1 className="text-2xl font-semibold">Profile data temporarily unavailable</h1>
            <p className="mt-3 text-sm leading-7">{error}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 text-sm font-semibold text-white hover:bg-white/15"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Retry</span>
            </button>
          </section>
        ) : (
          <div className="space-y-6">
            <LoadingSkeleton className="h-72 w-full rounded-[2rem]" />
            <div className="grid gap-4 md:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => <LoadingSkeleton key={index} className="h-36 w-full rounded-[2rem]" />)}
            </div>
          </div>
        )}
      </MotionPage>
    )
  }

  const projectSummary = [
    { label: 'Project title', value: 'Web Series Retention Prediction using an Ensemble ML Model', icon: BrainCircuit },
    { label: 'Primary objective', value: 'Identify whether a viewer is likely to continue watching based on behavior and engagement patterns', icon: Gauge },
    { label: 'Skills', value: 'Python, Scikit-learn, Data Preprocessing, Ensemble Methods, FastAPI, React', icon: ShieldCheck },
  ]

  const statIcons = [Film, Gauge, BrainCircuit, UserCircle2]

  return (
    <MotionPage className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8">
      <StaggerGroup className="space-y-8">
        <FadeItem>
          <section className="glass-panel relative overflow-hidden rounded-[2.35rem] p-6 sm:p-8">
            <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_center,rgba(125,211,252,0.16),transparent_62%)] lg:block" />
            <motion.div
              aria-hidden="true"
              animate={{ x: ['-18%', '110%'] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute inset-y-0 left-0 hidden w-40 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.08),transparent)] lg:block"
            />
            <div className="pointer-events-none absolute -left-10 top-16 hidden h-40 w-40 rounded-full border border-sky-300/15 lg:block" />
            <div className="pointer-events-none absolute right-20 top-14 hidden h-3 w-3 rounded-full bg-sky-300/80 shadow-[0_0_24px_rgba(125,211,252,0.85)] lg:block" />
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -right-10 bottom-8 hidden h-44 w-44 rounded-full border border-fuchsia-300/12 lg:block"
            />
            <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-sky-200">
                  <UserCircle2 className="h-4 w-4" />
                  <span>Project profile</span>
                </div>
                <h1 className="mt-5 text-4xl font-semibold">{data.email}</h1>
                <p className="mt-4 max-w-3xl text-sm leading-8 text-slate-300">
                  This workspace presents the project as a production-style retention intelligence platform, focused on full-stack ML delivery, behavior analytics, and operator-friendly reporting.
                </p>
              </div>
              <div className="grid gap-4">
                {projectSummary.map((item) => {
                  const Icon = item.icon
                  return (
                    <motion.article key={item.label} whileHover={{ y: -4 }} className="glass-panel-soft relative overflow-hidden rounded-[1.5rem] p-5">
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-300/10 text-sky-200">
                          <Icon className="h-5 w-5" />
                        </div>
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
                      </div>
                      <p className="mt-3 text-sm leading-7 text-slate-200">{item.value}</p>
                    </motion.article>
                  )
                })}
              </div>
            </div>
          </section>
        </FadeItem>

        <FadeItem>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              ['Total sessions', data.total_sessions, 'All watch sessions started in this workspace.'],
              ['Completed sessions', data.completed_sessions, 'Sessions that reached final retention scoring.'],
              ['Retained predictions', data.retained_sessions, 'Predictions classified as likely to return.'],
              ['Average confidence', `${(data.average_confidence * 100).toFixed(1)}%`, 'Mean confidence across completed sessions.'],
            ].map(([label, value, helper], index) => {
              const Icon = statIcons[index] || Gauge
              return (
                <motion.article key={label} whileHover={{ y: -6 }} className="glass-panel-soft relative overflow-hidden rounded-[1.75rem] p-5">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm text-slate-400">{label}</span>
                    <Icon className="h-4 w-4 text-sky-300" />
                  </div>
                  <strong className="mt-3 block text-4xl">{value}</strong>
                  <p className="mt-3 text-sm text-slate-300">{helper}</p>
                </motion.article>
              )
            })}
          </section>
        </FadeItem>

        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr]">
          <FadeItem>
            <section className="glass-panel-soft relative overflow-hidden rounded-[2rem] p-6">
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-25%', '125%'] }}
                transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.08),transparent)]"
              />
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">Project statement</p>
              <div className="mt-5 space-y-4">
                {[
                  'Design and develop a predictive system that identifies viewer retention for web series using machine learning.',
                  'Apply ensemble learning models to improve retention prediction accuracy and reliability.',
                  'Analyze viewing behavior and engagement data to identify major drivers affecting audience retention.',
                  'Preprocess and engineer relevant features from streaming-style watch-session data.',
                  'Evaluate and compare model performance using accuracy, precision, recall, F1-score, and ROC-AUC.',
                ].map((item) => (
                  <motion.article key={item} whileHover={{ x: 4 }} className="rounded-[1.35rem] border border-white/10 bg-slate-950/45 p-4 text-sm leading-7 text-slate-300">
                    {item}
                  </motion.article>
                ))}
              </div>
            </section>
          </FadeItem>

          <FadeItem>
            <section className="glass-panel-soft relative overflow-hidden rounded-[2rem] p-6">
              <motion.div
                aria-hidden="true"
                animate={{ rotate: 360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full border border-fuchsia-300/10"
              />
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-semibold">Recent sessions</h2>
                <span className="text-sm text-slate-400">{data.recent_sessions.length} shown</span>
              </div>
              <div className="mt-6 grid gap-4">
                {data.recent_sessions.map((session) => (
                  <motion.article key={session.id} whileHover={{ y: -4 }} className="rounded-[1.5rem] border border-white/10 bg-slate-950/50 p-5">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <strong className="text-lg">{session.title}</strong>
                        <p className="mt-2 text-sm text-slate-300">{session.media_type} • {session.watch_time_minutes.toFixed(1)} min watched</p>
                      </div>
                      <span className={`rounded-full px-3 py-1 text-xs font-semibold ${session.prediction === 'Retained' ? 'bg-emerald-400/15 text-emerald-200' : 'bg-slate-800 text-slate-200'}`}>
                        {session.prediction || 'In progress'}
                      </span>
                    </div>
                    <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                      <span className="rounded-full border border-white/10 px-2.5 py-1">Pause {session.pause_count}</span>
                      <span className="rounded-full border border-white/10 px-2.5 py-1">Skip {session.skip_count}</span>
                      <span className="rounded-full border border-white/10 px-2.5 py-1">Click {session.click_count}</span>
                      <span className="rounded-full border border-white/10 px-2.5 py-1">Watch ratio {(session.watch_ratio * 100).toFixed(0)}%</span>
                    </div>
                    {session.confidence !== null && session.confidence !== undefined ? <p className="mt-3 text-sm text-slate-400">Confidence {(session.confidence * 100).toFixed(1)}%</p> : null}
                  </motion.article>
                ))}
                {!data.recent_sessions.length ? (
                  <article className="rounded-[1.5rem] border border-dashed border-white/10 bg-slate-950/35 p-5 text-sm text-slate-400">
                    No tracked sessions yet. Open a title, start a watch session, then complete the prediction flow.
                  </article>
                ) : null}
              </div>
            </section>
          </FadeItem>
        </div>
      </StaggerGroup>
    </MotionPage>
  )
}

export default ProfilePage

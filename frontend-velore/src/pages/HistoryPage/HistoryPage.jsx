import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowRight, Clock3, Film, PlayCircle, RefreshCw, Sparkles, TimerReset } from 'lucide-react'
import { fetchWatchHistory } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { FadeItem, MotionPage, StaggerGroup } from '../../components/ui/motion'
import LoadingSkeleton from '../../components/ui/LoadingSkeleton'

function formatDateTime(value) {
  if (!value) {
    return 'No activity yet'
  }

  return new Intl.DateTimeFormat('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  }).format(new Date(value))
}

function HistoryPage() {
  const { token } = useAuth()
  const [sessions, setSessions] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true

    async function loadHistory() {
      try {
        const response = await fetchWatchHistory(token)
        if (!active) {
          return
        }
        setSessions(response.sessions || [])
        setError('')
      } catch (err) {
        if (!active) {
          return
        }
        setError(err.message)
        setSessions([])
      }
    }

    loadHistory()
    return () => {
      active = false
    }
  }, [token])

  const summary = useMemo(() => {
    const historySessions = sessions || []
    const completed = historySessions.filter((session) => session.completed)
    const retained = completed.filter((session) => session.prediction === 'Retained')
    const totalMinutes = historySessions.reduce((sum, session) => sum + (session.watch_time_minutes || 0), 0)
    const averageRatio = completed.length
      ? completed.reduce((sum, session) => sum + (session.watch_ratio || 0), 0) / completed.length
      : 0

    return {
      total: historySessions.length,
      completed: completed.length,
      retained: retained.length,
      totalMinutes,
      averageRatio,
    }
  }, [sessions])

  if (!sessions) {
    return (
      <MotionPage className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8">
        <div className="space-y-6">
          <LoadingSkeleton className="h-72 w-full rounded-[2.2rem]" />
          <div className="grid gap-4 md:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => <LoadingSkeleton key={index} className="h-36 w-full rounded-[1.8rem]" />)}
          </div>
          <LoadingSkeleton className="h-[28rem] w-full rounded-[2.2rem]" />
        </div>
      </MotionPage>
    )
  }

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
            <div className="grid gap-8 lg:grid-cols-[1.08fr_0.92fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-sky-200">
                  <TimerReset className="h-4 w-4" />
                  <span>Viewer history</span>
                </div>
                <h1 className="mt-5 text-4xl font-semibold text-white sm:text-5xl">Playback history timeline</h1>
                <p className="mt-4 max-w-3xl text-sm leading-8 text-slate-300">
                  Review every tracked session, completed prediction, watch-time burst, and confidence result in one same-themed workspace.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {['Recent sessions', 'Watch-time logs', 'Retention outcomes', 'Session replay'].map((item) => (
                    <span key={item} className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.18em] text-slate-200">
                      {item}
                    </span>
                  ))}
                </div>
              </div>

              <div className="grid gap-4">
                {[
                  ['Latest update', sessions[0] ? formatDateTime(sessions[0].updated_at) : 'No sessions yet', Clock3],
                  ['Completed predictions', `${summary.completed} completed`, Sparkles],
                  ['Total watch time', `${summary.totalMinutes.toFixed(1)} min watched`, PlayCircle],
                ].map(([label, value, Icon]) => (
                  <motion.article key={label} whileHover={{ y: -4 }} className="glass-panel-soft relative overflow-hidden rounded-[1.5rem] p-5">
                    <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                    <div className="flex items-center gap-3">
                      <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-300/10 text-sky-200">
                        <Icon className="h-5 w-5" />
                      </div>
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-slate-200">{value}</p>
                  </motion.article>
                ))}
              </div>
            </div>
          </section>
        </FadeItem>

        <FadeItem>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
            {[
              ['Tracked sessions', summary.total, 'All sessions recorded in this workspace.', Clock3],
              ['Completed runs', summary.completed, 'Sessions that reached final retention scoring.', PlayCircle],
              ['Retained calls', summary.retained, 'Completed sessions classified as retained.', Sparkles],
              ['Avg watch ratio', `${(summary.averageRatio * 100).toFixed(1)}%`, 'Average completion ratio across completed sessions.', Film],
            ].map(([label, value, helper, Icon]) => (
              <motion.article key={label} whileHover={{ y: -6 }} className="glass-panel-soft relative overflow-hidden rounded-[1.75rem] p-5">
                <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                <div className="flex items-center justify-between gap-3">
                  <span className="text-sm text-slate-400">{label}</span>
                  <Icon className="h-4 w-4 text-sky-300" />
                </div>
                <strong className="mt-3 block text-4xl text-white">{value}</strong>
                <p className="mt-3 text-sm text-slate-300">{helper}</p>
              </motion.article>
            ))}
          </section>
        </FadeItem>

        <FadeItem>
          <section className="glass-panel-soft relative overflow-hidden rounded-[2rem] p-6">
            <motion.div
              aria-hidden="true"
              animate={{ x: ['-25%', '125%'] }}
              transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.08),transparent)]"
            />
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">Session ledger</p>
                <h2 className="mt-3 text-2xl font-semibold text-white">Recent playback activity</h2>
              </div>
              <span className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.22em] text-slate-300">
                {sessions.length} entries
              </span>
            </div>

            {error ? (
              <div className="mt-6 rounded-[1.5rem] border border-amber-400/25 bg-amber-400/10 p-5 text-sm text-amber-100">
                <p>{error}</p>
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="mt-4 inline-flex items-center gap-2 rounded-2xl border border-white/10 bg-white/10 px-4 py-3 font-semibold text-white hover:bg-white/15"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Retry</span>
                </button>
              </div>
            ) : null}

            <div className="mt-6 grid gap-4">
              {sessions.map((session) => (
                <motion.article key={session.id} whileHover={{ y: -4 }} className="relative overflow-hidden rounded-[1.65rem] border border-white/10 bg-slate-950/50 p-5">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                  <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
                    <div className="flex min-w-0 gap-4">
                      <div className="h-24 w-16 shrink-0 overflow-hidden rounded-[1rem] border border-white/10 bg-slate-900/70">
                        {session.poster_url ? (
                          <img src={session.poster_url} alt={session.title} className="h-full w-full object-cover" />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-slate-500">
                            <Film className="h-5 w-5" />
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <strong className="text-xl text-white">{session.title}</strong>
                          <span className="rounded-full border border-white/10 px-2.5 py-1 text-[0.68rem] uppercase tracking-[0.22em] text-slate-300">
                            {session.media_type}
                          </span>
                          <span className={`rounded-full px-2.5 py-1 text-[0.68rem] font-semibold uppercase tracking-[0.22em] ${session.prediction === 'Retained' ? 'bg-emerald-400/15 text-emerald-200' : session.prediction === 'Not Retained' ? 'bg-rose-400/15 text-rose-200' : 'bg-slate-800 text-slate-200'}`}>
                            {session.prediction || 'In progress'}
                          </span>
                        </div>
                        <p className="mt-2 text-sm text-slate-300">
                          Started {formatDateTime(session.started_at)} • Last update {formatDateTime(session.updated_at)}
                        </p>
                        <div className="mt-4 flex flex-wrap gap-2 text-xs text-slate-400">
                          <span className="rounded-full border border-white/10 px-2.5 py-1">{session.watch_time_minutes.toFixed(1)} min watched</span>
                          <span className="rounded-full border border-white/10 px-2.5 py-1">{(session.watch_ratio * 100).toFixed(0)}% watch ratio</span>
                          <span className="rounded-full border border-white/10 px-2.5 py-1">Pause {session.pause_count}</span>
                          <span className="rounded-full border border-white/10 px-2.5 py-1">Skip {session.skip_count}</span>
                          <span className="rounded-full border border-white/10 px-2.5 py-1">Click {session.click_count}</span>
                          <span className="rounded-full border border-white/10 px-2.5 py-1">Binge {session.binge_sessions_last_7d}</span>
                        </div>
                      </div>
                    </div>

                    <div className="w-full max-w-sm rounded-[1.35rem] border border-white/8 bg-white/[0.03] p-4">
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Session signal</p>
                      <div className="mt-3 space-y-3">
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-slate-300">Engagement index</span>
                          <span className="font-medium text-white">{session.engagement_index.toFixed(2)}</span>
                        </div>
                        <div className="flex items-center justify-between gap-3 text-sm">
                          <span className="text-slate-300">Confidence</span>
                          <span className="font-medium text-white">{session.confidence !== null && session.confidence !== undefined ? `${(session.confidence * 100).toFixed(1)}%` : 'Pending'}</span>
                        </div>
                        <Link
                          to={`/details/${session.media_type}/${session.tmdb_id}`}
                          className="mt-2 inline-flex items-center gap-2 text-sm font-medium text-sky-200 hover:text-sky-100"
                        >
                          <span>Open title details</span>
                          <ArrowRight className="h-4 w-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              ))}

              {!sessions.length ? (
                <article className="rounded-[1.65rem] border border-dashed border-white/10 bg-slate-950/35 p-8 text-center">
                  <Clock3 className="mx-auto h-10 w-10 text-sky-300" />
                  <h3 className="mt-4 text-xl font-semibold text-white">No watch history yet</h3>
                  <p className="mt-3 text-sm leading-7 text-slate-400">
                    Start a watch session from any movie or series page, finish the playback flow, and your history timeline will appear here.
                  </p>
                  <Link
                    to="/"
                    className="mt-5 inline-flex items-center gap-2 rounded-2xl border border-sky-300/25 bg-sky-300/10 px-4 py-3 text-sm font-semibold text-sky-100 hover:bg-sky-300/15"
                  >
                    <span>Browse titles</span>
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </article>
              ) : null}
            </div>
          </section>
        </FadeItem>
      </StaggerGroup>
    </MotionPage>
  )
}

export default HistoryPage

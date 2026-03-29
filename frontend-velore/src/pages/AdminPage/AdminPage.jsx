import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, BarChart3, Clock3, ShieldCheck, TrendingUp, Users } from 'lucide-react'
import { FadeItem, MotionPage, StaggerGroup } from '../../components/ui/motion'
import LoadingSkeleton from '../../components/ui/LoadingSkeleton'
import { useAuth } from '../../hooks/useAuth'
import { fetchAdminOverview } from '../../services/api'

function TrendBars({ trend }) {
  const maxSessions = Math.max(...trend.map((item) => item.sessions), 1)
  const maxWatchTime = Math.max(...trend.map((item) => item.watch_time_minutes), 1)

  return (
    <div className="grid gap-4 md:grid-cols-7">
      {trend.map((point) => (
        <article key={point.label} className="glass-panel-soft rounded-[1.5rem] p-4">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs uppercase tracking-[0.24em] text-slate-400">{point.label}</span>
            <span className="text-xs text-slate-500">{point.active_users} users</span>
          </div>
          <div className="mt-5 flex h-40 items-end gap-3">
            <div className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-28 items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max((point.sessions / maxSessions) * 100, 8)}%` }}
                  className="w-8 rounded-t-2xl bg-gradient-to-t from-sky-500 to-cyan-300"
                />
              </div>
              <span className="text-xs text-slate-300">{point.sessions} sess</span>
            </div>
            <div className="flex flex-1 flex-col items-center gap-2">
              <div className="flex h-28 items-end">
                <motion.div
                  initial={{ height: 0 }}
                  animate={{ height: `${Math.max((point.watch_time_minutes / maxWatchTime) * 100, 8)}%` }}
                  className="w-8 rounded-t-2xl bg-gradient-to-t from-emerald-500 to-lime-300"
                />
              </div>
              <span className="text-xs text-slate-300">{point.watch_time_minutes.toFixed(0)} min</span>
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

function AdminPage() {
  const { token, user } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchAdminOverview(token)
      .then((response) => {
        if (active) {
          setData(response)
          setError('')
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message)
        }
      })
    return () => {
      active = false
    }
  }, [token])

  return (
    <MotionPage className="mx-auto max-w-[90rem] px-4 py-6 text-white sm:px-6 sm:py-8">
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

            <div className="relative flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
              <div className="max-w-4xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-sky-200">
                  <ShieldCheck className="h-4 w-4" />
                  <span>Admin Control Room</span>
                </div>
                <h1 className="mt-5 text-4xl font-semibold sm:text-5xl lg:text-6xl">Platform activity dashboard</h1>
                <p className="mt-4 max-w-3xl text-base leading-8 text-slate-300">
                  Track all users, total watch time, session volume, retention outcomes, and latest platform activity from one dedicated admin page.
                </p>
                <div className="mt-6 flex flex-wrap gap-3">
                  {['Platform telemetry', 'User audit trail', 'Session intelligence', 'Retention ops'].map((tag) => (
                    <span key={tag} className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-xs uppercase tracking-[0.18em] text-slate-200">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
              <div className="glass-panel-soft glow-ring rounded-[1.5rem] px-5 py-4 text-sm text-slate-300">
                <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Signed in as</p>
                <p className="mt-2 font-medium text-white">{user?.email}</p>
              </div>
            </div>
          </section>
        </FadeItem>

        {!data ? (
          <FadeItem>
            {error ? (
              <div className="rounded-[2rem] border border-rose-400/30 bg-rose-400/10 p-6 text-rose-100">{error}</div>
            ) : (
              <div className="space-y-6">
                <LoadingSkeleton className="h-40 w-full rounded-[2rem]" />
                <div className="grid gap-4 md:grid-cols-5">
                  {Array.from({ length: 5 }).map((_, index) => <LoadingSkeleton key={index} className="h-32 w-full rounded-[2rem]" />)}
                </div>
              </div>
            )}
          </FadeItem>
        ) : (
          <>
            <FadeItem>
              <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
                {data.stats.map((item, index) => {
                  const icons = [Users, Activity, Clock3, TrendingUp, BarChart3]
                  const Icon = icons[index] || Activity
                  return (
                    <motion.article key={item.label} whileHover={{ y: -6 }} className="glass-panel-soft relative overflow-hidden rounded-[1.7rem] p-5">
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                      <div className="flex items-center justify-between gap-3">
                        <span className="text-sm text-slate-400">{item.label}</span>
                        <Icon className="h-4 w-4 text-sky-300" />
                      </div>
                      <strong className="mt-4 block text-3xl text-white">{item.value}</strong>
                      <p className="mt-3 text-sm leading-6 text-slate-300">{item.helper}</p>
                    </motion.article>
                  )
                })}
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
                <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">7 day trend</p>
                    <h2 className="mt-2 text-3xl font-semibold">Sessions and watch time graph</h2>
                  </div>
                  <p className="text-sm text-slate-400">Blue bars show sessions, green bars show watch time.</p>
                </div>
                <div className="mt-6">
                  <TrendBars trend={data.trend} />
                </div>
              </section>
            </FadeItem>

            <div className="grid gap-8 xl:grid-cols-[1.2fr_0.8fr]">
              <FadeItem>
                <section className="glass-panel-soft relative overflow-hidden rounded-[2rem] p-6">
                  <div className="pointer-events-none absolute -right-8 top-8 h-32 w-32 rounded-full bg-sky-300/8 blur-3xl" />
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-2xl font-semibold">User activity</h2>
                      <p className="mt-2 text-sm text-slate-400">Every user's session count, watch time, retention output, and last seen activity.</p>
                    </div>
                    <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300">{data.users.length} users</span>
                  </div>
                  <div className="mt-6 overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="text-slate-400">
                        <tr className="border-b border-white/10">
                          <th className="px-4 py-3 font-medium">User</th>
                          <th className="px-4 py-3 font-medium">Sessions</th>
                          <th className="px-4 py-3 font-medium">Watch Time</th>
                          <th className="px-4 py-3 font-medium">Retention</th>
                          <th className="px-4 py-3 font-medium">Confidence</th>
                          <th className="px-4 py-3 font-medium">Last Activity</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.users.map((item) => (
                          <tr key={item.user_id} className="border-b border-white/6 align-top">
                            <td className="px-4 py-4">
                              <div className="font-medium text-white">{item.email}</div>
                              <div className="mt-1 text-xs text-slate-500">
                                {item.is_admin ? 'Admin account' : 'Viewer account'}
                              </div>
                            </td>
                            <td className="px-4 py-4 text-slate-300">
                              <div>{item.total_sessions} total</div>
                              <div className="mt-1 text-xs text-slate-500">{item.completed_sessions} completed</div>
                            </td>
                            <td className="px-4 py-4 text-slate-300">{item.total_watch_time_minutes.toFixed(1)} min</td>
                            <td className="px-4 py-4 text-slate-300">
                              <div>{item.retained_sessions} retained</div>
                              <div className="mt-1 text-xs text-slate-500">{(item.average_watch_ratio * 100).toFixed(1)}% avg ratio</div>
                            </td>
                            <td className="px-4 py-4 text-slate-300">{(item.average_confidence * 100).toFixed(1)}%</td>
                            <td className="px-4 py-4 text-slate-300">
                              {item.last_activity_at ? new Date(item.last_activity_at).toLocaleString() : 'No activity yet'}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
                    <div>
                      <h2 className="text-2xl font-semibold">Recent platform activity</h2>
                      <p className="mt-2 text-sm text-slate-400">Latest watch sessions and predictions across all users.</p>
                    </div>
                  </div>
                  <div className="mt-6 space-y-4">
                    {data.recent_activity.map((item) => (
                      <article key={item.session_id} className="rounded-[1.5rem] border border-white/10 bg-slate-950/45 p-4">
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <p className="font-medium text-white">{item.title}</p>
                            <p className="mt-1 text-sm text-slate-400">{item.user_email}</p>
                          </div>
                          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.prediction === 'Retained' ? 'bg-emerald-400/15 text-emerald-200' : 'bg-white/5 text-slate-200'}`}>
                            {item.prediction || (item.completed ? 'Completed' : 'In progress')}
                          </span>
                        </div>
                        <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                          <span className="rounded-full border border-white/10 px-2.5 py-1">{item.media_type}</span>
                          <span className="rounded-full border border-white/10 px-2.5 py-1">{item.watch_time_minutes.toFixed(1)} min</span>
                          <span className="rounded-full border border-white/10 px-2.5 py-1">
                            {item.confidence !== null ? `${(item.confidence * 100).toFixed(1)}% confidence` : 'Pending confidence'}
                          </span>
                        </div>
                        <p className="mt-3 text-xs text-slate-500">{new Date(item.happened_at).toLocaleString()}</p>
                      </article>
                    ))}
                  </div>
                </section>
              </FadeItem>
            </div>
          </>
        )}
      </StaggerGroup>
    </MotionPage>
  )
}

export default AdminPage

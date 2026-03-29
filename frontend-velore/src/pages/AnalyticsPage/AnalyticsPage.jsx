import { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Activity, BarChart3, Database, Gauge, ShieldCheck, Workflow } from 'lucide-react'
import { fetchAnalyticsOverview } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { FadeItem, MotionPage, StaggerGroup } from '../../components/ui/motion'
import LoadingSkeleton from '../../components/ui/LoadingSkeleton'

function metricLabel(key) {
  return key.replace('_', ' ')
}

const sourceIcons = [Database, Activity, ShieldCheck]

function AnalyticsPage() {
  const { token } = useAuth()
  const [data, setData] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    fetchAnalyticsOverview(token)
      .then((response) => active && setData(response))
      .catch((err) => active && setError(err.message))
    return () => {
      active = false
    }
  }, [token])

  if (!data) {
    return (
      <MotionPage className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6">
        {error ? (
          <div className="rounded-[2rem] border border-rose-400/30 bg-rose-400/10 p-6 text-rose-100">{error}</div>
        ) : (
          <div className="space-y-6">
            <LoadingSkeleton className="h-56 w-full rounded-[2rem]" />
            <div className="grid gap-4 md:grid-cols-3">
              {Array.from({ length: 3 }).map((_, index) => <LoadingSkeleton key={index} className="h-40 w-full rounded-[2rem]" />)}
            </div>
          </div>
        )}
      </MotionPage>
    )
  }

  const maxTrendSessions = Math.max(...data.trend.map((point) => point.sessions), 1)

  return (
    <MotionPage className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8">
      <StaggerGroup className="space-y-8">
        <FadeItem>
          <section className="glass-panel relative overflow-hidden rounded-[2.3rem] p-6 sm:p-8">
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
            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <div>
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-sky-200">
                  <BarChart3 className="h-4 w-4" />
                  <span>Model Dashboard</span>
                </div>
                <h1 className="mt-5 text-4xl font-semibold text-white sm:text-5xl">Retention analytics</h1>
                <p className="mt-5 max-w-3xl text-base leading-8 text-slate-300">
                  A dual-source analytics workspace combining live session telemetry from the database and holdout model evaluation from the saved training artifact.
                </p>
              </div>
              <div className="grid gap-4">
                {data.data_sources.map((item, index) => {
                  const Icon = sourceIcons[index] || Database
                  return (
                    <motion.article key={item.label} whileHover={{ y: -4 }} className="glass-panel-soft relative overflow-hidden rounded-[1.6rem] p-5">
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-300/10 text-sky-200">
                          <Icon className="h-5 w-5" />
                        </div>
                        <div>
                          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
                          <strong className="mt-2 block text-xl text-white">{item.value}</strong>
                        </div>
                      </div>
                      <p className="mt-3 text-sm leading-6 text-slate-300">{item.helper}</p>
                    </motion.article>
                  )
                })}
              </div>
            </div>
          </section>
        </FadeItem>

        <FadeItem>
          <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-5">
            {data.stats.map((item, index) => {
              const icons = [Activity, ShieldCheck, Workflow, Gauge, BarChart3]
              const Icon = icons[index] || Gauge
              return (
                <motion.article key={item.label} whileHover={{ y: -6 }} className="glass-panel-soft relative overflow-hidden rounded-[1.75rem] p-5">
                  <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                  <div className="flex items-center justify-between gap-3">
                    <p className="text-sm text-slate-400">{item.label}</p>
                    <Icon className="h-4 w-4 text-sky-300" />
                  </div>
                  <strong className="mt-4 block text-3xl">{item.value}</strong>
                  <p className="mt-3 text-sm leading-6 text-slate-300">{item.helper}</p>
                </motion.article>
              )
            })}
          </section>
        </FadeItem>

        <div className="grid gap-8 lg:grid-cols-[0.9fr_1.1fr]">
          <FadeItem>
            <section className="glass-panel-soft relative overflow-hidden rounded-[2rem] p-6">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-semibold">Holdout metrics</h2>
                <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-sky-300">{data.selected_model}</span>
              </div>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                {Object.entries(data.holdout_metrics).map(([key, value]) => (
                  <motion.article key={key} whileHover={{ y: -4 }} className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                    <span className="text-sm uppercase tracking-[0.2em] text-slate-400">{metricLabel(key)}</span>
                    <strong className="mt-2 block text-3xl">{(value * 100).toFixed(1)}%</strong>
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
              <h2 className="text-2xl font-semibold">Model comparison</h2>
              <div className="mt-6 space-y-4">
                {data.model_comparison.map((item) => (
                  <motion.article key={item.model_name} whileHover={{ y: -4 }} className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <strong className="text-lg">{item.model_name}</strong>
                      <span className="text-sm text-slate-300">ROC-AUC {(item.cv_roc_auc * 100).toFixed(1)}%</span>
                    </div>
                    <div className="mt-4 space-y-3">
                      {[
                        ['Accuracy', item.cv_accuracy],
                        ['Precision', item.cv_precision],
                        ['Recall', item.cv_recall],
                        ['F1', item.cv_f1],
                      ].map(([label, value]) => (
                        <div key={label}>
                          <div className="mb-1 flex items-center justify-between text-sm text-slate-300">
                            <span>{label}</span>
                            <span>{(value * 100).toFixed(1)}%</span>
                          </div>
                          <div className="h-2.5 rounded-full bg-white/5">
                            <motion.div
                              initial={{ width: 0 }}
                              animate={{ width: `${value * 100}%` }}
                              transition={{ duration: 0.7, ease: 'easeOut' }}
                              className="h-2.5 rounded-full bg-gradient-to-r from-sky-300 via-cyan-300 to-fuchsia-300"
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </motion.article>
                ))}
              </div>
            </section>
          </FadeItem>
        </div>

        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <FadeItem>
            <section className="glass-panel-soft relative overflow-hidden rounded-[2rem] p-6">
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-25%', '125%'] }}
                transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.08),transparent)]"
              />
              <div className="flex items-center justify-between gap-4">
                <h2 className="text-2xl font-semibold">Recent session trend</h2>
                <span className="text-sm text-slate-400">Last 7 tracked dates</span>
              </div>
              <div className="mt-6 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {data.trend.map((point) => (
                  <motion.article key={point.label} whileHover={{ y: -4 }} className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                    <div className="flex items-center justify-between gap-3">
                      <p className="text-sm text-slate-400">{point.label}</p>
                      <span className="text-xs uppercase tracking-[0.22em] text-slate-500">Live DB</span>
                    </div>
                    <strong className="mt-3 block text-3xl text-white">{point.sessions}</strong>
                    <p className="mt-2 text-sm text-slate-300">{point.retained} retained predictions</p>
                    <div className="mt-4 h-2.5 rounded-full bg-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${(point.sessions / maxTrendSessions) * 100}%` }}
                        transition={{ duration: 0.75, ease: 'easeOut' }}
                        className="h-2.5 rounded-full bg-gradient-to-r from-sky-300 to-cyan-400"
                      />
                    </div>
                  </motion.article>
                ))}
              </div>
            </section>
          </FadeItem>

          <FadeItem>
            <section className="glass-panel-soft rounded-[2rem] p-6">
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">Methodology</p>
              <h2 className="mt-4 text-3xl font-semibold">How the ML block is evaluated</h2>
              <div className="mt-6 space-y-5">
                <article className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Label definition</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">{data.label_definition}</p>
                </article>
                <article className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Training footprint</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    {data.dataset_rows} historical session rows with a positive retention rate of {(data.positive_rate * 100).toFixed(1)}%.
                  </p>
                </article>
                <article className="rounded-2xl border border-white/10 bg-slate-950/50 p-5">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Decision policy</p>
                  <p className="mt-3 text-sm leading-7 text-slate-300">
                    Prediction threshold is {(data.prediction_threshold * 100).toFixed(1)}%, selected during training to optimize the decision boundary.
                  </p>
                </article>
              </div>
            </section>
          </FadeItem>
        </div>
      </StaggerGroup>
    </MotionPage>
  )
}

export default AnalyticsPage

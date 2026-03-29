import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Activity, ArrowRight, BrainCircuit, Clapperboard, Radar, Search, Sparkles, TrendingUp } from 'lucide-react'
import { fetchHome, searchMedia } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { FadeItem, MotionPage, StaggerGroup } from '../../components/ui/motion'
import LoadingSkeleton from '../../components/ui/LoadingSkeleton'
import { useToast } from '../../hooks/useToast'

function MediaCard({ item }) {
  return (
    <motion.div className="depth-stage" whileHover={{ y: -10, scale: 1.018, rotateX: 4, rotateY: -4 }} whileTap={{ scale: 0.99 }}>
      <Link
        to={`/details/${item.media_type}/${item.tmdb_id}`}
        className="glass-panel-soft tilt-panel group block overflow-hidden rounded-[1.9rem]"
      >
        <div className="relative aspect-[4/5] overflow-hidden">
          <div
            className="h-full w-full bg-cover bg-center transition duration-500 group-hover:scale-110"
            style={{ backgroundImage: item.poster_url ? `linear-gradient(180deg, rgba(2, 6, 23, 0.02), rgba(2, 6, 23, 0.85)), url(${item.poster_url})` : undefined }}
          />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-slate-950 via-slate-950/80 to-transparent" />
          <div className="neon-orb right-4 top-4 h-20 w-20 bg-sky-300/50" />
          <div className="absolute right-4 top-4 rounded-full border border-white/10 bg-slate-950/60 px-3 py-1 text-[0.68rem] uppercase tracking-[0.24em] text-slate-200">
            {item.media_type}
          </div>
        </div>
        <div className="space-y-3 p-5">
          <div className="flex items-center justify-between gap-3">
            <h3 className="line-clamp-1 text-lg font-semibold text-white">{item.title}</h3>
            <ArrowRight className="h-4 w-4 text-sky-300 opacity-0 transition group-hover:translate-x-1 group-hover:opacity-100" />
          </div>
          <p className="line-clamp-3 text-sm leading-6 text-slate-300">{item.overview}</p>
        </div>
      </Link>
    </motion.div>
  )
}

function HomePage() {
  const { token } = useAuth()
  const { pushToast } = useToast()
  const [payload, setPayload] = useState(null)
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(true)
  const [searching, setSearching] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    setLoading(true)
    fetchHome(token)
      .then((response) => {
        if (active) {
          setPayload(response)
          setError('')
        }
      })
      .catch((err) => active && setError(err.message))
      .finally(() => active && setLoading(false))

    return () => {
      active = false
    }
  }, [token])

  const handleSearch = async (event) => {
    event.preventDefault()
    if (!query.trim()) {
      setResults([])
      return
    }

    setSearching(true)
    try {
      const response = await searchMedia(token, query)
      setResults(response)
      pushToast({
        type: 'success',
        title: 'Search refreshed',
        description: `${response.length} titles surfaced for "${query}".`,
      })
    } catch (err) {
      setError(err.message)
      pushToast({ type: 'error', title: 'Search failed', description: err.message })
    } finally {
      setSearching(false)
    }
  }

  const hero = payload?.featured
  const highlights = [
    { label: 'Prediction Domain', value: 'Viewer retention for web series and OTT-style titles', icon: Clapperboard },
    { label: 'Modeling Stack', value: 'FastAPI, React, ensemble ML, feature engineering', icon: BrainCircuit },
    { label: 'Business Output', value: 'Retained vs Not Retained with calibrated confidence', icon: TrendingUp },
  ]
  const liveSignals = [
    'Watch ratio streaming',
    'Pause friction monitored',
    'Skip intent captured',
    'Binge momentum scored',
    'Confidence calibrated',
    'Session telemetry active',
  ]
  const heroMetrics = [
    { label: 'Live signals', value: '12+' },
    { label: 'Models compared', value: '3' },
    { label: 'Prediction mode', value: 'Real-time' },
  ]
  const objectives = [
    'Predict whether a viewer is likely to continue into the next episode inside a defined future window.',
    'Compare Logistic Regression, Random Forest, and Gradient Boosting on the same evaluation footprint.',
    'Track engagement through watch ratio, pauses, skips, clicks, binge behavior, and user history.',
  ]
  const particlePalette = [
    'rgba(125, 211, 252, 0.78)',
    'rgba(34, 211, 238, 0.72)',
    'rgba(244, 114, 182, 0.68)',
    'rgba(192, 132, 252, 0.68)',
    'rgba(250, 204, 21, 0.64)',
    'rgba(74, 222, 128, 0.62)',
  ]
  const heroParticles = Array.from({ length: 38 }, (_, index) => ({
    left: `${4 + ((index * 13) % 92)}%`,
    top: `${8 + ((index * 17) % 78)}%`,
    size: 4 + (index % 7),
    duration: 4.8 + (index % 6) * 0.75,
    delay: (index % 9) * 0.28,
    color: particlePalette[index % particlePalette.length],
  }))
  const ambientParticles = Array.from({ length: 24 }, (_, index) => ({
    left: `${3 + ((index * 19) % 94)}%`,
    top: `${6 + ((index * 23) % 82)}%`,
    size: 3 + (index % 5),
    duration: 5.2 + (index % 7) * 0.7,
    delay: (index % 8) * 0.32,
    color: particlePalette[(index + 2) % particlePalette.length],
  }))

  return (
    <MotionPage className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8">
      <StaggerGroup className="space-y-8">
        <FadeItem>
          <section
            className="glass-panel relative isolate overflow-hidden rounded-[2.4rem] border-white/6 p-6 sm:p-8 lg:p-10"
            style={{
              backgroundImage: hero?.backdrop_url
                ? `linear-gradient(100deg, rgba(2, 6, 23, 0.97), rgba(2, 6, 23, 0.78) 46%, rgba(2, 6, 23, 0.3)), url(${hero.backdrop_url})`
                : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundRepeat: 'no-repeat',
              backgroundClip: 'padding-box',
              boxShadow: '0 24px 80px rgba(2, 6, 23, 0.34)',
            }}
          >
            <div className="absolute inset-y-0 right-0 hidden w-1/3 bg-[radial-gradient(circle_at_center,rgba(125,211,252,0.18),transparent_60%)] lg:block" />
            {heroParticles.map((dot, index) => (
              <motion.span
                key={`${dot.left}-${dot.top}-${index}`}
                aria-hidden="true"
                className="pointer-events-none absolute rounded-full"
                style={{
                  left: dot.left,
                  top: dot.top,
                  width: dot.size,
                  height: dot.size,
                  background: dot.color,
                  boxShadow: `0 0 18px ${dot.color}`,
                }}
                animate={{
                  y: [0, -16 - (index % 6) * 2, 0],
                  x: [0, index % 2 === 0 ? 8 : -8, 0],
                  opacity: [0.2, 0.9, 0.28],
                  scale: [0.9, 1.18, 0.92],
                }}
                transition={{ duration: dot.duration, delay: dot.delay, repeat: Infinity, ease: 'easeInOut' }}
              />
            ))}
            <motion.div
              aria-hidden="true"
              animate={{ x: ['-12%', '108%'] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'linear' }}
              className="absolute inset-y-0 left-0 hidden w-40 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.08),transparent)] lg:block"
            />
            <div className="pointer-events-none absolute -left-10 top-20 hidden h-40 w-40 rounded-full border border-sky-300/15 lg:block" />
            <div className="pointer-events-none absolute left-20 top-32 hidden h-3 w-3 rounded-full bg-sky-300/80 shadow-[0_0_24px_rgba(125,211,252,0.85)] lg:block" />
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              className="pointer-events-none absolute -right-12 bottom-8 hidden h-52 w-52 rounded-full border border-fuchsia-300/10 lg:block"
            />
            <div className="relative grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:items-end">
              <div className="max-w-4xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-sky-200">
                  <Sparkles className="h-4 w-4" />
                  <span>Major Project Workspace</span>
                </div>
                <h1 className="mt-6 text-4xl font-semibold leading-tight text-white sm:text-5xl lg:text-6xl">
                  Web Series Retention Prediction using an Ensemble ML Model
                </h1>
                <p className="mt-5 max-w-3xl text-base leading-8 text-slate-200">
                  A full-stack predictive platform that transforms viewing behavior into engagement signals, compares multiple machine learning models, and estimates return intent through a production-style OTT experience.
                </p>
                <form onSubmit={handleSearch} className="mt-8 flex flex-col gap-3 sm:flex-row">
                  <label className="glass-panel-soft flex min-w-0 flex-1 items-center gap-3 rounded-2xl px-4 py-3">
                    <Search className="h-5 w-5 text-slate-400" />
                    <input
                      className="min-w-0 flex-1 bg-transparent text-white outline-none placeholder:text-slate-500"
                      placeholder="Search movies or web series"
                      value={query}
                      onChange={(event) => setQuery(event.target.value)}
                    />
                  </label>
                  <motion.button
                    whileHover={{ y: -2, scale: 1.01 }}
                    whileTap={{ scale: 0.98 }}
                    className="rounded-2xl bg-gradient-to-r from-sky-300 to-cyan-300 px-5 py-3 font-semibold text-slate-950 shadow-lg shadow-sky-400/20"
                    type="submit"
                  >
                    {searching ? 'Searching...' : 'Explore catalog'}
                  </motion.button>
                </form>

                <div className="mt-8 grid gap-3 sm:grid-cols-3">
                  {heroMetrics.map((item, index) => (
                    <motion.article
                      key={item.label}
                      initial={{ opacity: 0, y: 18 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.12 * index }}
                      whileHover={{ y: -4 }}
                      className="glass-panel-soft relative overflow-hidden rounded-[1.4rem] px-4 py-4"
                    >
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                      <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
                      <strong className="mt-2 block text-2xl text-white">{item.value}</strong>
                    </motion.article>
                  ))}
                </div>
              </div>

              <div className="grid gap-4">
                {highlights.map((item) => {
                  const Icon = item.icon
                  return (
                    <motion.article key={item.label} whileHover={{ y: -4 }} className="glass-panel-soft relative overflow-hidden rounded-[1.6rem] p-5">
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                      <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-300/10 text-sky-200">
                          <Icon className="h-5 w-5" />
                        </div>
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
                      </div>
                      <p className="mt-4 text-sm leading-7 text-slate-200">{item.value}</p>
                    </motion.article>
                  )
                })}
              </div>
            </div>

            <div className="relative mt-8 overflow-hidden rounded-[1.6rem] border border-white/10 bg-slate-950/45 p-3">
              <div className="mb-3 flex items-center gap-2 px-2 text-xs uppercase tracking-[0.28em] text-sky-200">
                <Radar className="h-4 w-4" />
                <span>Live Signal Stream</span>
              </div>
              <motion.div
                animate={{ x: ['0%', '-50%'] }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
                className="flex min-w-max gap-3"
              >
                {[...liveSignals, ...liveSignals].map((signal, index) => (
                  <div
                    key={`${signal}-${index}`}
                    className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-slate-200"
                  >
                    <Activity className="h-4 w-4 text-sky-300" />
                    <span>{signal}</span>
                  </div>
                ))}
              </motion.div>
            </div>
          </section>
        </FadeItem>

        <div className="relative grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          {ambientParticles.map((node, index) => (
            <motion.span
              key={`${node.left}-${node.top}-${index}`}
              aria-hidden="true"
              className="pointer-events-none absolute hidden rounded-full lg:block"
              style={{
                left: node.left,
                top: node.top,
                width: node.size,
                height: node.size,
                background: node.color,
                boxShadow: `0 0 16px ${node.color}`,
              }}
              animate={{
                y: [0, -10 - (index % 5) * 2, 0],
                x: [0, index % 2 === 0 ? 6 : -6, 0],
                opacity: [0.18, 0.78, 0.22],
                scale: [0.92, 1.14, 0.95],
              }}
              transition={{ duration: node.duration, delay: node.delay, repeat: Infinity, ease: 'easeInOut' }}
            />
          ))}
          <FadeItem>
            <section className="glass-panel-soft relative overflow-hidden rounded-[2rem] p-6">
              <motion.div
                aria-hidden="true"
                animate={{ x: ['-25%', '125%'] }}
                transition={{ duration: 11, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-[linear-gradient(90deg,transparent,rgba(125,211,252,0.08),transparent)]"
              />
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">Project objectives</p>
              <div className="mt-5 space-y-4">
                {objectives.map((item, index) => (
                  <motion.article key={item} whileHover={{ x: 4 }} className="rounded-[1.35rem] border border-white/10 bg-slate-950/45 p-4">
                    <div className="flex items-start gap-4">
                      <span className="flex h-10 w-10 items-center justify-center rounded-full border border-sky-300/25 bg-sky-300/10 text-sm font-semibold text-sky-200">
                        0{index + 1}
                      </span>
                      <p className="text-sm leading-7 text-slate-300">{item}</p>
                    </div>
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
              <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">Featured content</p>
              <h2 className="mt-4 text-3xl font-semibold text-white">{hero?.title || 'Catalog highlight'}</h2>
              <p className="mt-4 line-clamp-5 text-sm leading-7 text-slate-300">
                {hero?.overview || 'Browse the catalog, open a title, start a tracked watch session, and generate retention predictions backed by the trained model bundle.'}
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                {['Ensemble Models', 'Behavior Analytics', 'Streaming UX', 'Retention ML'].map((tag) => (
                  <span key={tag} className="rounded-full border border-white/10 bg-white/[0.04] px-4 py-2 text-sm text-slate-200">
                    {tag}
                  </span>
                ))}
              </div>
            </section>
          </FadeItem>
        </div>

        {error ? <FadeItem><p className="rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</p></FadeItem> : null}

        {loading ? (
          <FadeItem>
            <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div key={index} className="glass-panel-soft overflow-hidden rounded-[1.9rem] p-4">
                  <LoadingSkeleton className="aspect-[4/5] w-full rounded-[1.5rem]" />
                  <LoadingSkeleton className="mt-4 h-6 w-2/3" />
                  <LoadingSkeleton className="mt-3 h-4 w-full" />
                  <LoadingSkeleton className="mt-2 h-4 w-5/6" />
                </div>
              ))}
            </section>
          </FadeItem>
        ) : null}

        {results.length ? (
          <FadeItem>
            <section>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">Search results</h2>
                  <p className="mt-1 text-sm text-slate-400">Dynamic titles pulled through the live browse API.</p>
                </div>
                <button type="button" className="rounded-full border border-white/10 px-4 py-2 text-sm text-cyan-300 hover:bg-white/5" onClick={() => setResults([])}>
                  Clear
                </button>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {results.map((item) => <MediaCard key={`${item.media_type}-${item.tmdb_id}`} item={item} />)}
              </div>
            </section>
          </FadeItem>
        ) : null}

        {payload?.sections.map((section) => (
          <FadeItem key={section.key}>
            <section>
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-semibold">{section.title}</h2>
                  <p className="mt-1 text-sm text-slate-400">Curated browse surfaces for the retention workflow.</p>
                </div>
                <span className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-400">{section.items.length} titles</span>
              </div>
              <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {section.items.map((item) => <MediaCard key={`${section.key}-${item.tmdb_id}`} item={item} />)}
              </div>
            </section>
          </FadeItem>
        ))}
      </StaggerGroup>
    </MotionPage>
  )
}

export default HomePage

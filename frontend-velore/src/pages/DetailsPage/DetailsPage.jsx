import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ArrowLeft, Clapperboard, PlayCircle, Sparkles, TimerReset, TrendingUp, Tv } from 'lucide-react'
import { fetchMediaDetails, fetchRecommendations } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { FadeItem, MotionPage, StaggerGroup } from '../../components/ui/motion'
import LoadingSkeleton from '../../components/ui/LoadingSkeleton'

function DetailsPage() {
  const { mediaType, tmdbId } = useParams()
  const { token } = useAuth()
  const [detail, setDetail] = useState(null)
  const [recommendations, setRecommendations] = useState([])
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true

    async function loadDetails() {
      setLoading(true)
      setError('')
      setDetail(null)
      setRecommendations([])

      const [detailResult, recommendationResult] = await Promise.allSettled([
        fetchMediaDetails(token, mediaType, tmdbId),
        fetchRecommendations(token, mediaType, tmdbId),
      ])

      if (!active) {
        return
      }

      if (detailResult.status === 'fulfilled') {
        setDetail(detailResult.value)
      } else {
        setDetail(null)
        setError(detailResult.reason?.message || 'Movie details load nahi ho paayi.')
      }

      if (recommendationResult.status === 'fulfilled') {
        setRecommendations(recommendationResult.value)
      } else {
        setRecommendations([])
      }

      setLoading(false)
    }

    loadDetails()

    return () => {
      active = false
    }
  }, [mediaType, tmdbId, token])

  if (loading) {
    return (
      <MotionPage className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6">
        <div className="grid gap-8 lg:grid-cols-[0.72fr_1.28fr]">
          <LoadingSkeleton className="aspect-[4/5] w-full rounded-[1.8rem]" />
          <LoadingSkeleton className="h-[32rem] w-full rounded-[2rem]" />
        </div>
      </MotionPage>
    )
  }

  if (!detail) {
    return (
      <MotionPage className="mx-auto max-w-[90rem] px-4 py-8 sm:px-6">
        <div className="rounded-[2rem] border border-rose-400/30 bg-rose-400/10 p-6 text-rose-100">{error || 'Movie details load nahi ho paayi.'}</div>
      </MotionPage>
    )
  }

  const pillars = [
    { label: 'Prediction flow', value: 'Session-first scoring', icon: PlayCircle },
    { label: 'Model lifecycle', value: 'Startup-loaded bundle', icon: Sparkles },
    { label: 'Primary KPI', value: 'Return intent', icon: TrendingUp },
  ]
  const runtimeLabel = detail.media_type === 'tv' ? `${detail.duration_minutes} min total story arc` : `${detail.duration_minutes} min runtime`

  return (
    <MotionPage className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8">
      <StaggerGroup className="space-y-10">
        <FadeItem>
          <section
            className="glass-panel depth-stage tilt-panel relative overflow-hidden rounded-[2.3rem]"
            style={{
              backgroundImage: detail.backdrop_url
                ? `linear-gradient(105deg, rgba(2, 6, 23, 0.97), rgba(2, 6, 23, 0.84) 42%, rgba(2, 6, 23, 0.45)), url(${detail.backdrop_url})`
                : undefined,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
            }}
          >
            <div className="neon-orb -left-8 top-8 h-40 w-40 bg-sky-300/35" />
            <div className="neon-orb right-6 top-10 h-32 w-32 bg-fuchsia-300/24" />
            <div className="grid gap-8 p-5 sm:p-6 lg:grid-cols-[0.62fr_1.38fr] lg:gap-10 lg:p-10">
              <motion.div
                whileHover={{ y: -8, rotate: -1.2, scale: 1.015 }}
                className="tilt-float mx-auto w-full max-w-[20rem] overflow-hidden rounded-[1.8rem] border border-white/10 shadow-2xl shadow-slate-950/50 lg:mx-0 lg:max-w-[32rem]"
              >
                {detail.poster_url ? (
                  <img
                    src={detail.poster_url}
                    alt={detail.title}
                    className="h-auto w-full object-contain"
                  />
                ) : (
                  <div className="min-h-[28rem] w-full bg-slate-900/70" />
                )}
              </motion.div>

              <div className="tilt-float">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-sky-200">
                  {detail.media_type === 'tv' ? <Tv className="h-4 w-4" /> : <Clapperboard className="h-4 w-4" />}
                  <span>{detail.media_type}</span>
                </div>
                <h1 className="mt-5 max-w-4xl text-4xl font-semibold leading-[1.02] text-white sm:text-5xl lg:text-6xl">{detail.title}</h1>
                <p className="mt-5 max-w-2xl text-base leading-8 text-slate-200">{detail.overview}</p>

                <div className="mt-6 flex flex-wrap gap-3 text-sm text-slate-300">
                  <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.05] px-4 py-2">
                    <TimerReset className="h-4 w-4 text-sky-300" />
                    {runtimeLabel}
                  </span>
                  {detail.genres.map((genre) => (
                    <span key={genre} className="rounded-full border border-white/10 bg-white/[0.05] px-4 py-2">
                      {genre}
                    </span>
                  ))}
                </div>

                <div className="mt-8 grid gap-4 md:grid-cols-3">
                  {pillars.map((item) => {
                    const Icon = item.icon
                    return (
                      <motion.article key={item.label} whileHover={{ y: -5, scale: 1.01 }} className="glass-panel-soft min-h-[10.5rem] rounded-[1.5rem] p-5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-sky-300/10 text-sky-200">
                            <Icon className="h-4 w-4" />
                          </div>
                          <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{item.label}</p>
                        </div>
                        <strong className="mt-5 block max-w-[14rem] text-2xl leading-tight text-white">{item.value}</strong>
                      </motion.article>
                    )
                  })}
                </div>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Link to={`/watch/${detail.media_type}/${detail.tmdb_id}`} className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-300 to-cyan-300 px-5 py-3.5 font-semibold text-slate-950 shadow-lg shadow-sky-400/20 sm:w-auto">
                      <PlayCircle className="h-5 w-5" />
                      <span>Open watch lab</span>
                    </Link>
                  </motion.div>
                  <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }}>
                    <Link to="/" className="inline-flex w-full items-center justify-center gap-2 rounded-2xl border border-white/10 bg-white/5 px-5 py-3.5 font-semibold text-white sm:w-auto">
                      <ArrowLeft className="h-4 w-4" />
                      <span>Back to browse</span>
                    </Link>
                  </motion.div>
                </div>

                {error ? <p className="mt-6 rounded-2xl border border-rose-400/30 bg-rose-400/10 px-4 py-3 text-sm text-rose-100">{error}</p> : null}
              </div>
            </div>
          </section>
        </FadeItem>

        <FadeItem>
          <section>
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold">Recommended next</h2>
                <p className="mt-1 text-sm text-slate-400">Adjacent titles to continue the simulated retention funnel.</p>
              </div>
            </div>
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
              {recommendations.map((item) => (
                <motion.div key={`${item.media_type}-${item.tmdb_id}`} className="depth-stage" whileHover={{ y: -8, scale: 1.015, rotateX: 4, rotateY: -4 }} whileTap={{ scale: 0.99 }}>
                  <Link to={`/details/${item.media_type}/${item.tmdb_id}`} className="glass-panel-soft tilt-panel block rounded-[1.75rem] p-4">
                    <div
                      className="aspect-[16/9] rounded-2xl bg-cover bg-center"
                      style={{ backgroundImage: item.backdrop_url ? `linear-gradient(180deg, rgba(2, 6, 23, 0.05), rgba(2, 6, 23, 0.55)), url(${item.backdrop_url})` : undefined }}
                    />
                    <h3 className="mt-4 text-lg font-semibold">{item.title}</h3>
                    <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-300">{item.overview}</p>
                  </Link>
                </motion.div>
              ))}
            </div>
          </section>
        </FadeItem>
      </StaggerGroup>
    </MotionPage>
  )
}

export default DetailsPage

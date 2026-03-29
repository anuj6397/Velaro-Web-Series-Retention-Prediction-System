import { useEffect, useRef, useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart3, CirclePause, Clapperboard, MousePointerClick, PlayCircle, SkipForward, Sparkles, Tv, Zap } from 'lucide-react'
import { useParams } from 'react-router-dom'
import { endSession, fetchMediaDetails, fetchWatchHistory, startSession } from '../../services/api'
import { useAuth } from '../../hooks/useAuth'
import { FadeItem, MotionPage, StaggerGroup } from '../../components/ui/motion'
import { useToast } from '../../hooks/useToast'

function MetricCard({ label, helper, active = false, icon: Icon }) {
  return (
    <motion.article
      whileHover={{ y: -3, scale: 1.01 }}
      className={`glass-panel-soft rounded-2xl px-4 py-3 text-sm font-medium text-white ${active ? 'border-sky-300/30 bg-sky-300/10' : ''}`}
    >
      <div className="flex items-center justify-between gap-3">
        <span>{label}</span>
        {Icon ? <Icon className="h-4 w-4 text-sky-300" /> : null}
      </div>
      <p className="mt-2 text-xs text-slate-400">{helper}</p>
    </motion.article>
  )
}

function tmdbUrl(detail) {
  return `https://www.themoviedb.org/${detail.media_type === 'tv' ? 'tv' : 'movie'}/${detail.tmdb_id}`
}

function youtubeSearchUrl(title) {
  return `https://www.youtube.com/results?search_query=${encodeURIComponent(`${title} official trailer`)}`
}

function WatchPage() {
  const { mediaType, tmdbId } = useParams()
  const { token } = useAuth()
  const { pushToast } = useToast()
  const videoRef = useRef(null)
  const [detail, setDetail] = useState(null)
  const [history, setHistory] = useState([])
  const [session, setSession] = useState(null)
  const [status, setStatus] = useState('Ready to start tracking')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [loading, setLoading] = useState(true)
  const [result, setResult] = useState(null)
  const [playbackRunning, setPlaybackRunning] = useState(false)
  const [metrics, setMetrics] = useState({
    watch_time_minutes: 0,
    pause_count: 0,
    skip_count: 0,
    click_count: 0,
    binge_sessions_last_7d: 0,
  })

  useEffect(() => {
    let active = true

    async function loadWatchLab() {
      setLoading(true)
      setError('')

      const [detailResult, historyResult] = await Promise.allSettled([
        fetchMediaDetails(token, mediaType, tmdbId),
        fetchWatchHistory(token),
      ])

      if (!active) {
        return
      }

      if (detailResult.status === 'fulfilled') {
        setDetail(detailResult.value)
      } else {
        setDetail(null)
        setError(detailResult.reason?.message || 'Unable to load watch details.')
      }

      if (historyResult.status === 'fulfilled') {
        setHistory(historyResult.value.sessions)
      } else {
        setHistory([])
        setError((current) => current || 'Watch history could not be loaded. You can still start a session.')
      }

      setLoading(false)
    }

    loadWatchLab()

    return () => {
      active = false
    }
  }, [mediaType, tmdbId, token])

  useEffect(() => {
    if (!session || !detail || !playbackRunning) {
      return undefined
    }

    const timer = window.setInterval(() => {
      setMetrics((current) => ({
        ...current,
        watch_time_minutes: Number(Math.min(detail.duration_minutes, current.watch_time_minutes + 0.2).toFixed(1)),
      }))
    }, 5000)

    return () => window.clearInterval(timer)
  }, [session, detail, playbackRunning])

  useEffect(() => {
    if (!session || !detail || !playbackRunning) {
      return undefined
    }

    const signalTimer = window.setInterval(() => {
      setMetrics((current) => {
        const progress = detail.duration_minutes > 0 ? current.watch_time_minutes / detail.duration_minutes : 0
        const next = { ...current }

        if (progress > 0.08 && Math.random() < 0.38) {
          next.click_count += 1
        }
        if (progress > 0.18 && Math.random() < 0.2) {
          next.pause_count += 1
        }
        if (progress > 0.3 && Math.random() < 0.12) {
          next.skip_count += 1
        }
        if (progress > 0.55 && Math.random() < 0.14) {
          next.binge_sessions_last_7d += 1
        }

        return next
      })
    }, 9000)

    return () => window.clearInterval(signalTimer)
  }, [session, detail, playbackRunning])

  const startTracking = async () => {
    if (session || !detail) {
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const response = await startSession(token, {
        tmdb_id: detail.tmdb_id,
        media_type: detail.media_type,
        title: detail.title,
        poster_url: detail.poster_url,
        total_duration_minutes: detail.duration_minutes,
      })
      setSession(response.session)
      setPlaybackRunning(true)
      setStatus('Session started. Playback simulator is running and watch time will now progress.')
      pushToast({ type: 'success', title: 'Session started', description: 'Live telemetry capture has started for this title.' })
      if (videoRef.current?.paused) {
        await videoRef.current.play().catch(() => undefined)
      }
    } catch (err) {
      setError(err.message)
      pushToast({ type: 'error', title: 'Session failed to start', description: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  const completeTracking = async () => {
    if (!session) {
      setError('Start the session first by pressing Play & start session.')
      return
    }
    setSubmitting(true)
    setError('')
    try {
      const response = await endSession(token, {
        session_id: session.id,
        ...metrics,
      })
      setPlaybackRunning(false)
      setResult(response.result)
      setHistory((current) => [response.session, ...current.filter((item) => item.id !== response.session.id)])
      setStatus('Prediction generated from the completed session.')
      pushToast({ type: 'success', title: 'Prediction generated', description: `${response.result.prediction} at ${(response.result.confidence * 100).toFixed(1)}% confidence.` })
    } catch (err) {
      setError(err.message)
      pushToast({ type: 'error', title: 'Prediction failed', description: err.message })
    } finally {
      setSubmitting(false)
    }
  }

  const handleTimeUpdate = () => {
    if (!videoRef.current || !detail) return
    const ratio = videoRef.current.duration ? videoRef.current.currentTime / videoRef.current.duration : 0
    const mappedMinutes = Number((ratio * detail.duration_minutes).toFixed(1))
    setMetrics((current) => ({ ...current, watch_time_minutes: Math.max(current.watch_time_minutes, mappedMinutes) }))
  }

  const togglePlayback = async () => {
    if (!session) {
      setError('Start the session first by pressing Play & start session.')
      return
    }

    const nextPlaybackState = !playbackRunning
    setPlaybackRunning(nextPlaybackState)
    setStatus(
      nextPlaybackState
        ? 'Playback resumed. Watch time is progressing again.'
        : 'Playback paused. Watch time is frozen until you resume.'
    )

    if (!nextPlaybackState) {
      setMetrics((current) => ({ ...current, pause_count: current.pause_count + 1 }))
    }

    if (videoRef.current) {
      if (nextPlaybackState) {
        await videoRef.current.play?.().catch(() => undefined)
      } else {
        videoRef.current.pause?.()
      }
    }
  }

  const isEmbeddedTrailer = Boolean(detail?.preview_url && detail.preview_url.includes('youtube.com/embed'))
  const watchRatio = detail ? Math.min(metrics.watch_time_minutes / detail.duration_minutes, 1) : 0

  if (loading) {
    return (
      <MotionPage className="mx-auto max-w-[90rem] px-6 py-12 text-sm text-slate-300">Loading watch lab...</MotionPage>
    )
  }

  if (!detail) {
    return (
      <MotionPage className="mx-auto max-w-4xl px-6 py-12">
        <div className="rounded-[2rem] border border-rose-400/20 bg-rose-400/10 p-6 text-rose-100">
          <h1 className="text-2xl font-semibold">Watch lab unavailable</h1>
          <p className="mt-3 text-sm">{error || 'This title could not be loaded right now.'}</p>
        </div>
      </MotionPage>
    )
  }

  return (
    <MotionPage className="mx-auto max-w-[90rem] px-4 py-6 sm:px-6 sm:py-8">
      <StaggerGroup className="space-y-8">
        <FadeItem>
          <section className="glass-panel depth-stage tilt-panel relative overflow-hidden rounded-[2.25rem] p-6 sm:p-8">
            <div className="neon-orb -left-8 top-6 h-36 w-36 bg-sky-300/45" />
            <div className="neon-orb right-10 top-12 h-28 w-28 bg-fuchsia-300/30" />
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
              <div className="tilt-float max-w-3xl">
                <div className="inline-flex items-center gap-2 rounded-full border border-sky-300/20 bg-sky-300/10 px-4 py-2 text-xs uppercase tracking-[0.28em] text-sky-200">
                  <Clapperboard className="h-4 w-4" />
                  <span>Watch lab</span>
                </div>
                <h1 className="mt-4 text-4xl font-semibold text-white sm:text-5xl">{detail.title}</h1>
                <p className="mt-4 text-base leading-7 text-slate-300">
                  Simulate a real playback session, capture live interaction signals, and generate a retention prediction with the trained ensemble pipeline.
                </p>
              </div>
              <div className="tilt-float grid gap-4 sm:grid-cols-3">
                {[
                  ['Session state', session ? (playbackRunning ? 'Live' : 'Paused') : 'Idle'],
                  ['Runtime', `${detail.duration_minutes} min`],
                  ['History', `${history.length} sessions`],
                ].map(([label, value], index) => {
                  const icons = [Tv, Sparkles, BarChart3]
                  const Icon = icons[index] || Tv
                  return (
                    <article key={label} className="glass-panel-soft relative overflow-hidden rounded-[1.5rem] p-4">
                      <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/70 to-transparent" />
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs uppercase tracking-[0.24em] text-slate-400">{label}</p>
                        <Icon className="h-4 w-4 text-sky-300" />
                      </div>
                      <strong className="mt-3 block text-xl text-white">{value}</strong>
                    </article>
                  )
                })}
              </div>
            </div>
          </section>
        </FadeItem>

        <div className="grid gap-8 lg:grid-cols-[1.25fr_0.75fr]">
          <div className="space-y-6">
            <FadeItem>
              <div className="glass-panel depth-stage tilt-panel relative overflow-hidden rounded-[2rem]">
                <div className="neon-orb -right-8 top-8 h-40 w-40 bg-cyan-300/35" />
                <div className="aspect-video bg-black">
                  {isEmbeddedTrailer ? (
                    <iframe
                      className="h-full w-full"
                      src={detail.preview_url}
                      title={detail.title}
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  ) : detail.preview_url ? (
                    <video ref={videoRef} className="h-full w-full" controls poster={detail.backdrop_url || detail.poster_url || ''} onTimeUpdate={handleTimeUpdate}>
                      <source src={detail.preview_url} type="video/mp4" />
                    </video>
                  ) : (
                    <div
                      className="relative flex h-full items-end bg-cover bg-center"
                      style={{ backgroundImage: detail.backdrop_url ? `linear-gradient(180deg, rgba(2, 6, 23, 0.15), rgba(2, 6, 23, 0.92)), url(${detail.backdrop_url})` : undefined }}
                    >
                      <div className="grid w-full gap-6 p-8 md:grid-cols-[0.74fr_1.26fr]">
                        <div className="min-h-64 rounded-[1.5rem] border border-white/10 bg-slate-950/70 bg-cover bg-center" style={{ backgroundImage: detail.poster_url ? `url(${detail.poster_url})` : undefined }} />
                        <div className="self-end">
                          <p className="text-sm font-semibold uppercase tracking-[0.28em] text-sky-300">Trailer fallback</p>
                          <h2 className="mt-3 text-3xl font-semibold text-white">Playable trailer nahi mila, but experience dead nahi hoga.</h2>
                          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
                            TMDB ne is title ke liye embeddable preview return nahi kiya. Isliye yahan rich fallback diya gaya hai taaki page blank na lage.
                          </p>
                          <div className="mt-6 flex flex-wrap gap-3">
                            <a href={youtubeSearchUrl(detail.title)} target="_blank" rel="noreferrer" className="rounded-2xl bg-gradient-to-r from-sky-300 to-cyan-300 px-5 py-3 font-semibold text-slate-950">
                              Search trailer on YouTube
                            </a>
                            <a href={tmdbUrl(detail)} target="_blank" rel="noreferrer" className="rounded-2xl border border-white/10 bg-white/5 px-5 py-3 font-semibold text-white hover:bg-white/10">
                              Open on TMDB
                            </a>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                <div className="tilt-float space-y-4 p-6">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">Playback control</p>
                      <h2 className="mt-2 text-3xl font-semibold">Session control panel</h2>
                    </div>
                    <div className="rounded-full border border-white/10 px-4 py-2 text-sm text-slate-300">{detail.duration_minutes} minutes</div>
                  </div>
                  <p className="text-sm text-slate-300">{status}</p>
                  {session ? (
                    <div className="rounded-2xl border border-sky-300/20 bg-sky-300/10 px-4 py-3 text-sm text-sky-100">
                      Playback simulator is {playbackRunning ? 'running' : 'paused'}. Watch time is now fully auto-tracked. Manual dragging is disabled.
                    </div>
                  ) : null}
                  {error ? <p className="rounded-2xl border border-amber-400/30 bg-amber-400/10 px-4 py-3 text-sm text-amber-100">{error}</p> : null}
                  <div className="grid gap-4 sm:grid-cols-3">
                    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} type="button" onClick={startTracking} disabled={submitting || Boolean(session)} className="rounded-2xl bg-gradient-to-r from-sky-300 to-cyan-300 px-4 py-3 font-semibold text-slate-950 shadow-lg shadow-sky-400/20 disabled:cursor-not-allowed disabled:opacity-60">
                      {session ? 'Session started' : 'Play & start session'}
                    </motion.button>
                    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} type="button" onClick={togglePlayback} disabled={submitting || !session} className="rounded-2xl border border-sky-300/30 bg-sky-300/10 px-4 py-3 font-semibold text-sky-100 disabled:cursor-not-allowed disabled:opacity-50">
                      {playbackRunning ? 'Pause playback' : 'Resume playback'}
                    </motion.button>
                    <motion.button whileHover={{ y: -2 }} whileTap={{ scale: 0.98 }} type="button" onClick={completeTracking} disabled={submitting} className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3 font-semibold text-white hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60">
                      {submitting ? 'Submitting...' : 'End session & predict'}
                    </motion.button>
                  </div>
                </div>
              </div>
            </FadeItem>

            <FadeItem>
              <div className="glass-panel-soft depth-stage tilt-panel relative overflow-hidden rounded-[2rem] p-6">
                <div className="neon-orb -left-10 bottom-2 h-32 w-32 bg-sky-300/30" />
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-2xl font-semibold">Session signals</h2>
                  <span className="text-sm text-slate-400">Signals are event-driven, watch time is auto-progressed</span>
                </div>
                <div className="tilt-float mt-6">
                  <div className="mb-3 flex items-center justify-between text-sm text-slate-300">
                    <span>Watch time: {metrics.watch_time_minutes.toFixed(1)} min</span>
                    <span>{(watchRatio * 100).toFixed(1)}% completion</span>
                  </div>
                  <div className="glass-panel-soft rounded-[1.6rem] px-4 py-4">
                    <div className="flex items-center justify-between gap-3 text-xs uppercase tracking-[0.24em] text-slate-400">
                      <span>Auto playback progress</span>
                      <span>{playbackRunning ? 'Streaming' : 'Standing by'}</span>
                    </div>
                    <div className="mt-4 h-3 rounded-full bg-white/5">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${watchRatio * 100}%` }}
                        className="holo-bar h-3 rounded-full bg-gradient-to-r from-sky-300 via-cyan-300 to-fuchsia-300"
                      />
                    </div>
                    <div className="mt-3 flex items-center justify-between text-sm text-slate-400">
                      <span>0 min</span>
                      <span>{detail.duration_minutes} min</span>
                    </div>
                  </div>
                  <div className="mt-4 h-2 rounded-full bg-white/5">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${watchRatio * 100}%` }}
                      className="h-2 rounded-full bg-gradient-to-r from-sky-300/90 via-cyan-300/90 to-fuchsia-300/90"
                    />
                  </div>
                </div>
                <div className="tilt-float mt-6 grid gap-5 md:grid-cols-2">
                  <MetricCard
                    label={`Pause events (${metrics.pause_count})`}
                    helper={session ? 'Auto-generated from playback friction patterns' : 'Starts auto-tracking after session start'}
                    active={playbackRunning}
                    icon={CirclePause}
                  />
                  <MetricCard
                    label={`Skip events (${metrics.skip_count})`}
                    helper={session ? 'Auto-generated when engagement dips during playback' : 'Starts auto-tracking after session start'}
                    active={playbackRunning}
                    icon={SkipForward}
                  />
                  <MetricCard
                    label={`Click interactions (${metrics.click_count})`}
                    helper={session ? 'Auto-generated as exploratory interaction signals' : 'Starts auto-tracking after session start'}
                    active={playbackRunning}
                    icon={MousePointerClick}
                  />
                  <MetricCard
                    label={`Binge momentum (${metrics.binge_sessions_last_7d})`}
                    helper={session ? 'Auto-generated when late-session engagement stays high' : 'Starts auto-tracking after session start'}
                    active={playbackRunning}
                    icon={Zap}
                  />
                </div>
              </div>
            </FadeItem>
          </div>

          <div className="space-y-6">
            <FadeItem>
              <section className="glass-panel-soft depth-stage tilt-panel rounded-[2rem] p-6">
                <p className="text-sm font-semibold uppercase tracking-[0.3em] text-sky-300">Prediction</p>
                {result ? (
                  <div className="mt-4 space-y-5">
                    <div className="flex items-center justify-between gap-4">
                      <div>
                        <h2 className="text-3xl font-semibold">{result.prediction}</h2>
                        <p className="mt-2 text-sm text-slate-300">Model: {result.model_name}</p>
                      </div>
                      <div className="tilt-float rounded-full bg-gradient-to-r from-sky-300 to-cyan-300 px-4 py-3 text-lg font-semibold text-slate-950">
                        {(result.confidence * 100).toFixed(1)}%
                      </div>
                    </div>
                    <div className="rounded-[1.6rem] border border-white/10 bg-slate-950/45 p-4">
                      <div className="mb-2 flex items-center justify-between text-sm text-slate-300">
                        <span>Confidence bar</span>
                        <span>{(result.confidence * 100).toFixed(1)}%</span>
                      </div>
                      <div className="h-3 rounded-full bg-white/5">
                        <motion.div initial={{ width: 0 }} animate={{ width: `${result.confidence * 100}%` }} transition={{ duration: 0.8, ease: 'easeOut' }} className="h-3 rounded-full bg-gradient-to-r from-sky-300 via-cyan-300 to-fuchsia-300" />
                      </div>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2">
                      <article className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"><span className="text-sm text-slate-400">Watch ratio</span><strong className="mt-2 block text-2xl">{(result.feature_summary.watch_ratio * 100).toFixed(1)}%</strong></article>
                      <article className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"><span className="text-sm text-slate-400">Engagement</span><strong className="mt-2 block text-2xl">{result.feature_summary.engagement_index.toFixed(1)}</strong></article>
                      <article className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"><span className="text-sm text-slate-400">Pause rate</span><strong className="mt-2 block text-2xl">{result.feature_summary.pause_rate.toFixed(3)}</strong></article>
                      <article className="rounded-2xl border border-white/10 bg-slate-950/50 p-4"><span className="text-sm text-slate-400">Skip rate</span><strong className="mt-2 block text-2xl">{result.feature_summary.skip_rate.toFixed(3)}</strong></article>
                    </div>
                  </div>
                ) : (
                  <p className="mt-4 text-sm text-slate-300">Prediction remains empty until the session is completed.</p>
                )}
              </section>
            </FadeItem>

            <FadeItem>
              <section className="glass-panel-soft depth-stage tilt-panel rounded-[2rem] p-6">
                <div className="flex items-center justify-between gap-4">
                  <h2 className="text-2xl font-semibold">Recent sessions</h2>
                  <span className="text-sm text-slate-400">{history.length} tracked</span>
                </div>
                <div className="mt-5 space-y-4">
                  {history.slice(0, 6).map((item) => (
                    <motion.article key={item.id} whileHover={{ y: -4 }} className="rounded-2xl border border-white/10 bg-slate-950/50 p-4">
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <h3 className="font-semibold">{item.title}</h3>
                          <p className="mt-1 text-sm text-slate-400">{item.media_type} • {item.watch_time_minutes.toFixed(1)} min watched</p>
                        </div>
                        <span className={`rounded-full px-3 py-1 text-xs font-semibold ${item.prediction === 'Retained' ? 'bg-emerald-400/15 text-emerald-200' : 'bg-slate-800 text-slate-200'}`}>
                          {item.prediction || 'In progress'}
                        </span>
                      </div>
                      <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-400">
                        <span className="rounded-full border border-white/10 px-2.5 py-1">Pause {item.pause_count}</span>
                        <span className="rounded-full border border-white/10 px-2.5 py-1">Skip {item.skip_count}</span>
                        <span className="rounded-full border border-white/10 px-2.5 py-1">Click {item.click_count}</span>
                      </div>
                      {item.confidence !== null && item.confidence !== undefined ? <p className="mt-3 text-sm text-slate-300">Confidence {(item.confidence * 100).toFixed(1)}%</p> : null}
                    </motion.article>
                  ))}
                </div>
              </section>
            </FadeItem>
          </div>
        </div>
      </StaggerGroup>
    </MotionPage>
  )
}

export default WatchPage

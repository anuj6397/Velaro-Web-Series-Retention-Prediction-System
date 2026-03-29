import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { expect, test, vi } from 'vitest'
import { AuthContext } from '../../context/AuthContext'
import { ToastProvider } from '../../context/ToastContext'
import WatchPage from './WatchPage'

vi.mock('../../services/api', () => ({
  fetchMediaDetails: vi.fn(async () => ({
    tmdb_id: 7,
    media_type: 'tv',
    title: 'Signal Point',
    overview: 'Test overview',
    duration_minutes: 50,
    preview_url: null,
    poster_url: null,
    backdrop_url: null,
    genres: ['Thriller'],
  })),
  fetchWatchHistory: vi.fn(async () => ({ sessions: [] })),
  startSession: vi.fn(async () => ({
    session: {
      id: 21,
      tmdb_id: 7,
      media_type: 'tv',
      title: 'Signal Point',
      poster_url: null,
      total_duration_minutes: 50,
      watch_time_minutes: 0,
      pause_count: 0,
      skip_count: 0,
      click_count: 0,
      binge_sessions_last_7d: 0,
      prior_completed_sessions: 0,
      watch_ratio: 0,
      engagement_index: 0,
      prediction: null,
      confidence: null,
      completed: false,
      started_at: '2026-03-28T00:00:00Z',
      updated_at: '2026-03-28T00:00:00Z',
    },
  })),
  endSession: vi.fn(async () => ({
    session: {
      id: 21,
      tmdb_id: 7,
      media_type: 'tv',
      title: 'Signal Point',
      poster_url: null,
      total_duration_minutes: 50,
      watch_time_minutes: 30,
      pause_count: 1,
      skip_count: 0,
      click_count: 0,
      binge_sessions_last_7d: 0,
      prior_completed_sessions: 0,
      watch_ratio: 0.6,
      engagement_index: 64,
      prediction: 'Retained',
      confidence: 0.78,
      completed: true,
      started_at: '2026-03-28T00:00:00Z',
      updated_at: '2026-03-28T00:10:00Z',
    },
    result: {
      prediction: 'Retained',
      confidence: 0.78,
      model_name: 'Logistic Regression',
      evaluated_at: '2026-03-28T00:10:00Z',
      feature_summary: { watch_ratio: 0.6, engagement_index: 64, pause_rate: 0.02, skip_rate: 0 },
    },
  })),
}))

const authValue = {
  token: 'token',
  user: { email: 'test@example.com' },
  loading: false,
  backendUnavailable: false,
  authError: '',
  isAuthenticated: true,
}

test('starts session only after the play button is clicked and renders backend prediction fields', async () => {
  const api = await import('../../services/api')

  render(
    <AuthContext.Provider value={authValue}>
      <ToastProvider>
        <MemoryRouter initialEntries={['/watch/tv/7']}>
          <Routes>
            <Route path="/watch/:mediaType/:tmdbId" element={<WatchPage />} />
          </Routes>
        </MemoryRouter>
      </ToastProvider>
    </AuthContext.Provider>
  )

  await screen.findByText('Signal Point')
  expect(api.startSession).not.toHaveBeenCalled()

  fireEvent.click(screen.getByText('Play & start session'))
  await waitFor(() => expect(api.startSession).toHaveBeenCalledTimes(1))

  fireEvent.click(screen.getByText('End session & predict'))
  const confidenceMatches = await screen.findAllByText('78.0%')
  expect(confidenceMatches.length).toBeGreaterThan(0)
  expect(screen.getByText('Engagement')).toBeInTheDocument()
})

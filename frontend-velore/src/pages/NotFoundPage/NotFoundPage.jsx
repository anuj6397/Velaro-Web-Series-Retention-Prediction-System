import { Link } from 'react-router-dom'

function NotFoundPage() {
  return (
    <main className="flex min-h-screen items-center justify-center px-6 text-white">
      <section className="w-full max-w-xl rounded-[2rem] border border-white/10 bg-white/5 p-10 text-center">
        <p className="text-sm font-semibold uppercase tracking-[0.3em] text-cyan-300">404</p>
        <h1 className="mt-4 text-4xl font-semibold">This route is not part of the cleaned app shell.</h1>
        <p className="mt-4 text-slate-300">Head back to the browse page and continue with the retention workflow.</p>
        <Link to="/" className="mt-8 inline-flex rounded-2xl bg-cyan-400 px-5 py-3 font-semibold text-slate-950 transition hover:bg-cyan-300">
          Return home
        </Link>
      </section>
    </main>
  )
}

export default NotFoundPage

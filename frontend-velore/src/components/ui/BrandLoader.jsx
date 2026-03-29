import { motion } from 'framer-motion'
import logoImage from '../../assets/logo.png'

function BrandLoader({
  label = 'Loading workspace',
  copy = 'Preparing the next view.',
  size = 'lg',
  fullscreen = false,
  inline = false,
}) {
  const sizeClasses = size === 'xl'
    ? 'h-28 w-28 rounded-[2rem]'
    : size === 'md'
      ? 'h-16 w-16 rounded-[1.35rem]'
      : 'h-20 w-20 rounded-[1.6rem]'

  const imageClasses = size === 'xl'
    ? 'h-16 w-16'
    : size === 'md'
      ? 'h-10 w-10'
      : 'h-12 w-12'

  const containerClass = fullscreen
    ? 'fixed inset-0 z-[90] flex items-center justify-center bg-slate-950/80 px-6 backdrop-blur-xl'
    : inline
      ? 'flex min-h-[32vh] w-full items-center justify-center px-4'
      : 'flex items-center justify-center'

  return (
    <div className={containerClass}>
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        className={`glass-panel relative overflow-hidden ${inline ? 'w-full max-w-xl rounded-[2.1rem] p-6 text-center' : 'w-full max-w-lg rounded-[2.2rem] p-8 text-center'}`}
      >
        <div className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-sky-300/80 to-transparent" />
        <div className="flex flex-col items-center">
          <div className="relative">
            <motion.div
              aria-hidden="true"
              animate={{ rotate: 360 }}
              transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
              className={`absolute inset-[-10px] rounded-[2rem] border border-sky-300/25 ${size === 'xl' ? 'inset-[-12px]' : ''}`}
            />
            <motion.div
              aria-hidden="true"
              animate={{ rotate: -360 }}
              transition={{ duration: 4.8, repeat: Infinity, ease: 'linear' }}
              className={`absolute inset-[-18px] rounded-[2.4rem] border border-fuchsia-300/12 ${size === 'xl' ? 'inset-[-20px]' : ''}`}
            />
            <motion.div
              animate={{ scale: [1, 1.05, 1], boxShadow: ['0 0 0 rgba(56,189,248,0.12)', '0 0 32px rgba(56,189,248,0.25)', '0 0 0 rgba(56,189,248,0.12)'] }}
              transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
              className={`relative flex items-center justify-center border border-sky-300/25 bg-gradient-to-br from-sky-300/28 via-cyan-300/14 to-fuchsia-300/10 ${sizeClasses}`}
            >
              <img src={logoImage} alt="Velora Logo" className={`${imageClasses} object-contain`} />
            </motion.div>
          </div>

          <div className="mt-7">
            <p className="text-xs font-semibold uppercase tracking-[0.32em] text-sky-300">Velora Loader</p>
            <h2 className="mt-3 text-2xl font-semibold text-white">{label}</h2>
            <p className="mt-3 max-w-xl text-sm leading-7 text-slate-300">{copy}</p>
          </div>
        </div>
      </motion.div>
    </div>
  )
}

export default BrandLoader

import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { cn } from '../../lib/utils'

const DIRECTIONS = ['TOP', 'LEFT', 'BOTTOM', 'RIGHT']

const MOVING_MAP = {
  TOP: 'radial-gradient(20.7% 50% at 50% 0%, #4f46e5 0%, rgba(79, 70, 229, 0) 100%)',
  LEFT: 'radial-gradient(16.6% 43.1% at 0% 50%, #0ea5e9 0%, rgba(14, 165, 233, 0) 100%)',
  BOTTOM: 'radial-gradient(20.7% 50% at 50% 100%, #6366f1 0%, rgba(99, 102, 241, 0) 100%)',
  RIGHT: 'radial-gradient(16.2% 41.2% at 100% 50%, #38bdf8 0%, rgba(56, 189, 248, 0) 100%)',
}

const HIGHLIGHT =
  'radial-gradient(75% 181.16% at 50% 50%, #4f46e5 0%, rgba(79, 70, 229, 0) 100%)'

export function HoverBorderGradient({
  children,
  containerClassName,
  className,
  as: Tag = 'button',
  duration = 1.2,
  ...props
}) {
  const [hovered, setHovered] = useState(false)
  const [direction, setDirection] = useState('TOP')

  useEffect(() => {
    if (hovered) return undefined
    const interval = setInterval(() => {
      setDirection((prev) => {
        const idx = DIRECTIONS.indexOf(prev)
        return DIRECTIONS[(idx + 1) % DIRECTIONS.length]
      })
    }, duration * 1000)
    return () => clearInterval(interval)
  }, [hovered, duration])

  return (
    <Tag
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      className={cn(
        'relative inline-flex w-fit items-center justify-center overflow-hidden rounded-xl border border-indigo-200 bg-indigo-100/70 p-[1.5px] transition duration-300',
        containerClassName,
      )}
      {...props}
    >
      <div
        className={cn(
          'relative z-10 inline-flex items-center gap-2 rounded-[10px] bg-[var(--accent)] px-5 py-2.5 text-sm font-medium text-[var(--accent-foreground)] transition-colors hover:bg-[var(--accent-hover)]',
          className,
        )}
      >
        {children}
      </div>
      <motion.div
        className="pointer-events-none absolute inset-0 z-0 rounded-[inherit]"
        style={{ filter: 'blur(2px)' }}
        initial={{ background: MOVING_MAP[direction] }}
        animate={{
          background: hovered ? [MOVING_MAP[direction], HIGHLIGHT] : MOVING_MAP[direction],
        }}
        transition={{ ease: 'linear', duration }}
      />
    </Tag>
  )
}

import React from 'react'
import { motion } from 'motion/react'
import { cn } from '../../lib/utils'

const BEAM_PATHS = [
  'M-380 -189C-380 -189 -312 216 152 343C616 470 684 875 684 875',
  'M-352 -205C-352 -205 -284 200 180 327C644 454 712 859 712 859',
  'M-310 -229C-310 -229 -242 176 222 303C686 430 754 835 754 835',
  'M-268 -253C-268 -253 -200 152 264 279C728 406 796 811 796 811',
  'M-226 -277C-226 -277 -158 128 306 255C770 382 838 787 838 787',
  'M-184 -301C-184 -301 -116 104 348 231C812 358 880 763 880 763',
  'M-142 -325C-142 -325 -74 80 390 207C854 334 922 739 922 739',
  'M-100 -349C-100 -349 -32 56 432 183C896 310 964 715 964 715',
  'M-58 -373C-58 -373 10 32 474 159C938 286 1006 691 1006 691',
  'M-16 -397C-16 -397 52 8 516 135C980 262 1048 667 1048 667',
]

export const BackgroundBeams = React.memo(function BackgroundBeams({ className }) {
  return (
    <div
      className={cn(
        'pointer-events-none absolute inset-0 flex h-full w-full items-center justify-center overflow-hidden [mask-repeat:no-repeat] [mask-size:40px]',
        className,
      )}
    >
      <svg
        className="pointer-events-none absolute z-0 h-full w-full"
        width="100%"
        height="100%"
        viewBox="0 0 696 316"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {BEAM_PATHS.map((d, index) => (
          <path
            key={d}
            d={d}
            stroke={`url(#beam-grad-${index})`}
            strokeOpacity="0.35"
            strokeWidth="0.8"
          />
        ))}
        <defs>
          {BEAM_PATHS.map((_, index) => (
            <motion.linearGradient
              id={`beam-grad-${index}`}
              key={index}
              initial={{ x1: '0%', x2: '0%', y1: '0%', y2: '0%' }}
              animate={{
                x1: ['0%', '100%'],
                x2: ['0%', '95%'],
                y1: ['0%', '100%'],
                y2: ['0%', `${90 + (index % 5) * 2}%`],
              }}
              transition={{
                duration: 12 + (index % 4) * 3,
                ease: 'easeInOut',
                repeat: Infinity,
                delay: index * 0.4,
              }}
            >
              <stop stopColor="#4f46e5" stopOpacity="0" />
              <stop stopColor="#4f46e5" />
              <stop offset="35%" stopColor="#0ea5e9" />
              <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
            </motion.linearGradient>
          ))}
        </defs>
      </svg>
    </div>
  )
})

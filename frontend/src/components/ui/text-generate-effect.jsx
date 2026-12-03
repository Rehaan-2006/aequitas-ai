import { useEffect } from 'react'
import { motion, stagger, useAnimate } from 'motion/react'
import { cn } from '../../lib/utils'

export function TextGenerateEffect({ words, className, duration = 0.4 }) {
  const [scope, animate] = useAnimate()
  const wordsArray = words.split(' ')

  useEffect(() => {
    animate(
      'span',
      { opacity: 1, filter: 'blur(0px)' },
      { duration, delay: stagger(0.06) },
    )
  }, [animate, duration, words])

  return (
    <div ref={scope} className={cn('font-bold', className)}>
      {wordsArray.map((word, idx) => (
        <motion.span
          key={`${word}-${idx}`}
          style={{ opacity: 0, filter: 'blur(4px)' }}
          className="inline-block"
        >
          {word}
          {idx < wordsArray.length - 1 ? '\u00A0' : ''}
        </motion.span>
      ))}
    </div>
  )
}

import React from 'react'
import { useReveal } from '../hooks/use-reveal'

/**
 * Example usage of useReveal hook for scroll-triggered animations.
 * 
 * Elements animate in when they enter the viewport, with configurable
 * direction, duration, and delay for staggered effects.
 */
export function RevealExample() {
  const { reveal } = useReveal()

  return (
    <div>
      <div {...reveal({ direction: 'up', duration: 500, delay: 0 })}>
        First item animates up
      </div>
      <div {...reveal({ direction: 'up', duration: 500, delay: 100 })}>
        Second item animates up with delay
      </div>
      <div {...reveal({ direction: 'left', duration: 300, delay: 200 })}>
        Third item slides in from left
      </div>
    </div>
  )
}


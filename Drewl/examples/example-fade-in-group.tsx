import React from 'react'
import { useFadeInEffect, useFadeInGroup } from '../hooks/use-fade-in-effect'

/**
 * Example usage of useFadeInGroup for sequential animations.
 * 
 * Elements fade in one after another based on priority, creating
 * a cascading animation effect.
 */
export function FadeInGroupExample() {
  const group = useFadeInGroup()
  const primary = group.primary()
  const second = group.register(1)
  const third = group.register(2)

  return (
    <div>
      <div {...useFadeInEffect(primary)}>
        Primary element (animates first)
      </div>
      <div {...useFadeInEffect(second)}>
        Second element (animates after primary)
      </div>
      <div {...useFadeInEffect(third)}>
        Third element (animates after second)
      </div>
    </div>
  )
}


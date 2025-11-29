import React from 'react'
import { usePageTransition } from '../hooks/use-page-transition'
import styles from './PageTransition.module.css'

/**
 * Example usage of usePageTransition hook.
 * 
 * This component demonstrates coordinated page transitions that wait for
 * both route changes and data updates before completing the animation.
 */
export function PageTransitionExample({ children }: { children: React.ReactNode }) {
  const { ref, children: transitionChildren } = usePageTransition<HTMLDivElement>({
    styleIn: styles.animationIn,
    styleInActive: styles.animationInActive,
    styleOut: styles.animationOut,
    styleOutActive: styles.animationOutActive,
    delay: 200,
    children,
  })

  return (
    <div
      ref={ref}
      style={{ '--delay': '200ms' } as React.CSSProperties}
    >
      {transitionChildren}
    </div>
  )
}


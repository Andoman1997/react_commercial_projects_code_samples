import { CSSProperties, Ref, useEffect, useRef, useState } from 'react'

type Direction = 'up' | 'down' | 'left' | 'right'

interface UseRevealInProps {
  direction: Direction
  duration: number
  delay?: number
}

interface RevealProps<T> {
  style?: CSSProperties
  ref: Ref<T>
}

interface UseRevealProps {
  reveal: <T extends HTMLElement>(opts: UseRevealInProps) => RevealProps<T>
  ref: (el: HTMLElement | null) => void
}

/**
 * Custom hook for scroll-triggered reveal animations using Intersection Observer.
 * 
 * Manages multiple elements with a single observer instance, applying
 * directional transforms and opacity transitions when elements enter viewport.
 * 
 * The hook uses a controlled set to track which elements are being animated,
 * and a primary ref to determine when the first element enters viewport.
 */
export function useReveal(): UseRevealProps {
  const [active, setActive] = useState(false)
  const controlled = useRef<Set<HTMLElement>>(new Set())
  const ref = useRef<HTMLElement>()
  const exactRef = useRef<HTMLElement>()

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry], obs) => {
        if (entry && entry.isIntersecting) {
          setActive(true)
          obs.disconnect()
        }
      },
      { threshold: 0, root: null, rootMargin: '0px' }
    )
    
    if (exactRef.current) {
      observer.observe(exactRef.current)
    } else if (ref.current) {
      observer.observe(ref.current)
    }

    return () => {
      observer.disconnect()
    }
  }, [])

  return {
    ref: el => {
      if (el) {
        exactRef.current = el
      }
    },
    reveal: opts => ({
      style: active ? makeDoneStyle(opts) : makeBaseStyle(opts),
      ref: el => {
        if (!el) {
          return
        }

        if (!controlled.current.has(el)) {
          controlled.current.add(el)

          if (!ref.current) {
            ref.current = el
          }
        }
      },
    }),
  }
}

function makeBaseStyle(input: UseRevealInProps): CSSProperties {
  const map: Record<Direction, string> = {
    up: 'translateY(3rem)',
    down: 'translateY(-3rem)',
    left: 'translateX(3rem)',
    right: 'translateX(-3rem)',
  }
  const delay = input.delay ?? 0
  return {
    opacity: '0',
    transform: map[input.direction],
    transition: `opacity ${input.duration}ms ${delay}ms, transform ${input.duration}ms ${delay}ms`,
  }
}

function makeDoneStyle(input: UseRevealInProps): CSSProperties {
  const delay = input.delay ?? 0
  return {
    transition: `opacity ${input.duration}ms ${delay}ms, transform ${input.duration}ms ${delay}ms`,
  }
}


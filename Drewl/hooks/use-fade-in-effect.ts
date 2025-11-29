import { CSSProperties, Ref, useEffect, useRef, useState } from 'react'

interface UseFadeInEffectProps<T> {
  ref: Ref<T> | undefined
  style: CSSProperties
}

const delay = 300
const doneStyle = {
  opacity: '1',
  transform: 'translateY(0)',
  transition: `opacity ${delay}ms, transform ${delay}ms`,
}
const baseStyle = {
  opacity: '0',
  transform: 'translateY(5rem)',
  transition: `opacity ${delay}ms, transform ${delay}ms`,
}

interface FadeInGroupProps {
  ready: boolean
  onDone: () => void
}

/**
 * Custom hook for sequential fade-in animations with priority-based coordination.
 * 
 * Supports grouped animations where elements animate in priority order.
 * When an element finishes animating, it triggers the next element in the sequence.
 * 
 * Uses Intersection Observer to detect when elements enter viewport, then
 * applies CSS transitions for smooth fade-in effects.
 */
export function useFadeInEffect<T extends HTMLElement>(
  group?: FadeInGroupProps
): UseFadeInEffectProps<T> {
  const ref = useRef<T>(null)
  const [ready, setReady] = useState(group ? group.ready : true)
  const [style, setStyle] = useState<CSSProperties>(() => baseStyle)

  const groupSaved = useRef(group)
  useEffect(() => {
    groupSaved.current = group
  }, [group])

  useEffect(() => {
    if (!ready && group) {
      if (group.ready) {
        setReady(true)
      }
    }
  }, [ready, group])

  useEffect(() => {
    if (!ready) {
      return
    }

    // If element isn't mounted, trigger next animation immediately
    if (!ref.current) {
      if (groupSaved.current) {
        groupSaved.current.onDone()
      }
      return
    }

    const observer = new IntersectionObserver(
      ([entry], obs) => {
        if (entry && entry.target === ref.current && entry.isIntersecting) {
          obs.disconnect()
          setStyle(doneStyle)

          if (groupSaved.current) {
            setTimeout(() => groupSaved.current?.onDone(), delay)
          }
        }
      },
      { threshold: 0, root: null, rootMargin: '0px' }
    )
    observer.observe(ref.current)

    return () => {
      observer.disconnect()
    }
  }, [ready])

  return {
    style,
    ref,
  }
}

interface UseFadeInGroupProps {
  register: (priority: number) => FadeInGroupProps
  primary: () => FadeInGroupProps
}

/**
 * Manages a group of fade-in animations with priority-based sequencing.
 * 
 * Elements register with a priority number. When an element completes,
 * the next highest priority element is enabled. This creates a cascading
 * animation effect.
 */
export function useFadeInGroup(): UseFadeInGroupProps {
  const [readyList, setReadyList] = useState<Record<number, boolean>>({})
  const registered = useRef<Record<number, boolean>>({})

  function makeDone(priority: number): () => void {
    return () => {
      const keys = Object.keys(registered.current).sort((a, b) => Number(a) - Number(b))
      for (const key of keys) {
        if (Number(key) > priority) {
          setReadyList(s => ({ ...s, [Number(key)]: true }))
          return
        }
      }
    }
  }

  return {
    primary: () => ({
      ready: true,
      onDone: makeDone(0),
    }),
    register: priority => {
      if (priority <= 0) {
        throw new Error('Priority should be more than 0')
      }

      registered.current[priority] = false
      return {
        ready: readyList[priority] || false,
        onDone: makeDone(priority),
      }
    },
  }
}


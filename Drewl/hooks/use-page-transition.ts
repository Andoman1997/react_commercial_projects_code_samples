import { useRouter } from 'next/router'
import React, { useRef, useEffect, useState } from 'react'

interface UsePageTransitionOpts {
  styleIn: string
  styleInActive: string
  styleOut: string
  styleOutActive: string
  delay: number
  children: React.ReactNode
}

interface UsePageTransitionProps<T> {
  ref: React.RefObject<T>
  children: React.ReactNode
}

const emptySync = { updated: false, routed: false, waited: false }
type SyncInfo = typeof emptySync

/**
 * Fixes a Next.js issue where style elements with media="x" attribute
 * can cause rendering issues during transitions.
 */
const fixStyleElements = (): void => {
  const allStyleElems = document.querySelectorAll('style[media="x"]')
  allStyleElems.forEach(elem => {
    elem.removeAttribute('media')
  })
}

/**
 * Custom hook for managing page transitions with coordinated async state.
 * 
 * Handles the complex timing of:
 * - Route change start (initiate transition in)
 * - Route change complete (wait for data update)
 * - Component update (sync with new children)
 * 
 * Uses a promise chain to coordinate these async events and ensure
 * transitions happen in the correct order.
 */
export function usePageTransition<T extends HTMLElement>({
  styleIn,
  styleInActive,
  styleOut,
  styleOutActive,
  delay,
  children: incomingChildren,
}: UsePageTransitionOpts): UsePageTransitionProps<T> {
  const [children, setChildren] = useState(() => incomingChildren)
  const router = useRouter()
  const ref = useRef<T>(null)

  // Promise chain to coordinate async events
  const thread = useRef<Promise<SyncInfo>>()

  /**
   * Forces a reflow to ensure CSS transitions trigger properly.
   */
  function reflow(): void {
    if (ref.current) {
      // Accessing scrollTop forces a layout recalculation
      // eslint-disable-next-line @typescript-eslint/no-unused-expressions
      ref.current.scrollTop
    }
  }

  function classesAction(func: 'add' | 'remove', ...cls: string[]): void {
    if (ref.current) {
      ref.current.classList[func](...cls)
    }
  }

  function initIn(): void {
    classesAction('remove', styleOutActive, styleOut)
    classesAction('add', styleInActive, styleIn)
  }

  function completeIn(): void {
    classesAction('remove', styleInActive, styleIn)
  }

  function initOut(): void {
    classesAction('add', styleOut)
    reflow()
    classesAction('add', styleOutActive)
  }

  function completeOut(): void {
    classesAction('remove', styleOut)
  }

  /**
   * Updates the sync state and triggers transition when all conditions are met.
   * Uses a state machine pattern to coordinate: waited -> updated -> routed
   */
  function updateState(key: keyof SyncInfo, sync: SyncInfo): SyncInfo {
    const newSync = { ...sync, [key]: true }
    
    // All three conditions must be true before transitioning
    if (newSync.updated && newSync.waited && newSync.routed) {
      setChildren(incomingChildren)
      completeIn()
      initOut()
      completeOut()
    }

    return newSync
  }

  useEffect(() => {
    const complete = (): void => {
      fixStyleElements()
      if (thread.current) {
        thread.current = thread.current.then(r => updateState('routed', r))
      }
    }
    
    const start = (): void => {
      fixStyleElements()
      thread.current = (async () => {
        initIn()
        await sleep(delay)
        return { waited: true, updated: false, routed: false }
      })()
    }
    
    router.events.on('routeChangeComplete', complete)
    router.events.on('routeChangeError', complete)
    router.events.on('routeChangeStart', start)

    return () => {
      router.events.off('routeChangeComplete', complete)
      router.events.off('routeChangeError', complete)
      router.events.off('routeChangeStart', start)
    }
  }, [router.events, delay])

  useEffect(() => {
    if (thread.current) {
      thread.current = thread.current.then(r => updateState('updated', r))
    }
  }, [incomingChildren])

  return {
    ref,
    children,
  }
}

function sleep(delay: number): Promise<void> {
  return new Promise(r => setTimeout(r, delay))
}


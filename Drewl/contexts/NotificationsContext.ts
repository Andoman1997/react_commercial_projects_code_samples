import { createContainer } from '../lib/unstated'
import { useRef, useState } from 'react'

export interface NotificationProps {
  id: number
  msg: string
  variant: 'success' | 'error' | 'info' | 'warning'
  duration: number
  visible: boolean
}

export interface NotificationsValueProps {
  queue: readonly NotificationProps[]
}

type EnqueMsg = Pick<NotificationProps, 'msg' | 'variant' | 'duration'>

interface NotificationsContextProps extends NotificationsValueProps {
  enqueue: (msg: EnqueMsg) => void
  clear: () => void
  remove: (id: NotificationProps['id']) => void
}

/**
 * Notification system with automatic cleanup and duration-based auto-dismiss.
 * 
 * Features:
 * - Queue-based notification management
 * - Automatic dismissal based on duration
 * - Lazy cleanup that only runs when queue is empty
 * - Timeout management to prevent memory leaks
 * 
 * The cleanup mechanism waits 1 second after all notifications are hidden
 * before actually clearing the queue, preventing flicker from rapid show/hide.
 */
export const NotificationsContext = createContainer<
  NotificationsContextProps,
  NotificationsValueProps
>((initial = { queue: [] }) => {
  const [queue, setQueue] = useState(initial.queue)
  const cleanupTimeout = useRef<NodeJS.Timeout>()
  const durationTimeouts = useRef(new Map<number, NodeJS.Timeout | undefined>())

  /**
   * Schedules cleanup to run 1 second after all notifications are hidden.
   * This delay prevents flicker from rapid show/hide cycles.
   */
  function scheduleCleanup(): void {
    if (cleanupTimeout.current) {
      clearTimeout(cleanupTimeout.current)
    }
    cleanupTimeout.current = setTimeout(() => {
      setQueue(s => {
        // Check if any notifications are still visible
        for (const item of s) {
          if (item.visible) {
            return s
          }
        }

        // All hidden - clear all timeouts and empty queue
        for (const timer of durationTimeouts.current.values()) {
          if (timer) {
            clearTimeout(timer)
          }
        }
        durationTimeouts.current = new Map()

        return []
      })
      cleanupTimeout.current = undefined
    }, 1000)
  }

  function remove(id: number): void {
    setQueue(s => {
      if (s[id]) {
        s[id].visible = false
      }
      return [...s]
    })
    scheduleCleanup()
  }

  function enqueue(msg: EnqueMsg): void {
    setQueue(s => {
      const duration = msg.duration ?? Infinity
      const id = s.length

      // Set up auto-dismiss timer if duration is finite
      if (duration !== Infinity) {
        durationTimeouts.current.set(
          id,
          setTimeout(() => {
            remove(id)
            durationTimeouts.current.set(id, undefined)
          }, duration)
        )
      }

      return [
        ...s,
        {
          ...msg,
          id,
          duration,
          visible: true,
        },
      ]
    })
  }

  function clear(): void {
    setQueue([])
  }

  return {
    queue,
    clear,
    enqueue,
    remove,
  }
})


import React from 'react'
import { NotificationsContext } from '../contexts/NotificationsContext'

/**
 * Example usage of NotificationsContext.
 * 
 * Demonstrates enqueueing notifications with auto-dismiss and manual removal.
 */
export function NotificationsExample() {
  const { enqueue, remove, queue } = NotificationsContext.useContainer()

  const showSuccess = () => {
    enqueue({
      msg: 'Operation completed successfully',
      variant: 'success',
      duration: 3000, // Auto-dismiss after 3 seconds
    })
  }

  const showError = () => {
    enqueue({
      msg: 'Something went wrong',
      variant: 'error',
      duration: 5000,
    })
  }

  const showPersistent = () => {
    enqueue({
      msg: 'This notification stays until manually dismissed',
      variant: 'info',
      duration: Infinity,
    })
  }

  return (
    <div>
      <button onClick={showSuccess}>Show Success</button>
      <button onClick={showError}>Show Error</button>
      <button onClick={showPersistent}>Show Persistent</button>
      
      <div>
        {queue.map(notification => (
          <div key={notification.id}>
            {notification.msg}
            <button onClick={() => remove(notification.id)}>Dismiss</button>
          </div>
        ))}
      </div>
    </div>
  )
}


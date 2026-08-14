'use client'

import { useState } from 'react'

/**
 * Requests notification permission and registers a web-push subscription.
 * When the VAPID public key is not configured yet, it explains what's needed
 * instead of failing silently.
 */
export function PushNotificationsButton() {
  const [state, setState] = useState<'idle' | 'busy' | 'done' | 'error'>('idle')
  const [message, setMessage] = useState('')

  const vapidKey = process.env.NEXT_PUBLIC_WEB_PUSH_VAPID_PUBLIC_KEY

  async function enable() {
    setState('busy')
    setMessage('')

    if (!('Notification' in window)) {
      setState('error')
      setMessage('This browser does not support notifications.')
      return
    }

    if (!vapidKey) {
      setState('error')
      setMessage(
        'Web push isn\u2019t configured yet. Add NEXT_PUBLIC_WEB_PUSH_VAPID_PUBLIC_KEY and WEB_PUSH_VAPID_PRIVATE_KEY to enable it.'
      )
      return
    }

    try {
      const permission = await Notification.requestPermission()
      if (permission !== 'granted') {
        setState('error')
        setMessage('Permission denied — enable notifications in your browser settings.')
        return
      }

      if (!('serviceWorker' in navigator)) {
        setState('error')
        setMessage('This browser does not support service workers.')
        return
      }

      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: vapidKey,
      })

      const res = await fetch('/api/notifications/subscribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(subscription),
      })
      const data = (await res.json()) as { ok?: boolean; error?: string }
      if (res.ok && data.ok) {
        setState('done')
      } else {
        setState('error')
        setMessage(data.error ?? 'Could not save the subscription.')
      }
    } catch {
      setState('error')
      setMessage('Could not enable notifications.')
    }
  }

  if (state === 'done') {
    return (
      <p className="text-[13px] text-link">✓ Notifications are enabled on this device.</p>
    )
  }

  return (
    <div>
      <button
        onClick={enable}
        disabled={state === 'busy'}
        className="border border-link/50 px-4 py-2 text-[11px] font-bold uppercase tracking-wider text-link transition-colors hover:bg-link hover:text-white disabled:opacity-50"
      >
        {state === 'busy' ? 'Enabling…' : 'Enable push notifications'}
      </button>
      {state === 'error' && <p className="mt-2 text-[12px] text-accent">{message}</p>}
    </div>
  )
}

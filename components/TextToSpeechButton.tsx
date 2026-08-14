'use client'

import { useEffect, useState } from 'react'

type Props = {
  title: string
  text: string
}

/** Reads the article aloud using the browser's SpeechSynthesis API. */
export function TextToSpeechButton({ title, text }: Props) {
  const [speaking, setSpeaking] = useState(false)
  // Defaults to true so the server and client render the same initial markup;
  // browsers without speechSynthesis hide the button on mount.
  const [supported] = useState(
    () => typeof window === 'undefined' || 'speechSynthesis' in window
  )

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) window.speechSynthesis.cancel()
    }
  }, [])

  if (!supported) return null

  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel()
      setSpeaking(false)
      return
    }
    const utterance = new SpeechSynthesisUtterance(`${title}. ${text}`)
    utterance.rate = 1
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)
    window.speechSynthesis.cancel()
    window.speechSynthesis.speak(utterance)
    setSpeaking(true)
  }

  return (
    <button
      onClick={toggle}
      className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-2 text-[12px] font-medium transition-colors ${
        speaking
          ? 'bg-accent text-white'
          : 'bg-paper-section text-ink hover:bg-rule'
      }`}
      aria-pressed={speaking}
    >
      <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
      {speaking ? 'Stop' : 'Listen'}
    </button>
  )
}

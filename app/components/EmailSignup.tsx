'use client'

import { useState } from 'react'
import styles from './EmailSignup.module.css'

export default function EmailSignup({ topic }: { topic: 'wrapped' | 'trends' }) {
  const [open, setOpen] = useState(false)
  const formUrl = topic === 'wrapped'
    ? process.env.NEXT_PUBLIC_WRAPPED_SIGNUP_URL
    : process.env.NEXT_PUBLIC_TRENDS_SIGNUP_URL
  if (!formUrl) return null

  let url: URL
  try {
    url = new URL(formUrl)
  } catch {
    return null
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port ||
      !/^(?:[a-z0-9-]+\.)*sibforms\.com$/i.test(url.hostname)) return null

  const wrapped = topic === 'wrapped'
  const title = wrapped ? 'Get a reminder for the next Wrapped' : 'Get the weekly TikTok Trends roundup'
  const description = wrapped
    ? 'We’ll email you when the next edition is ready.'
    : 'Get a short weekly email with rising hashtags and ideas for your next video.'

  return (
    <section className={styles.card} aria-label={title}>
      <h2>{title}</h2>
      <p>{description} Unsubscribe at any time.</p>
      {!open ? (
        <button type="button" className={styles.button} onClick={() => setOpen(true)}>
          {wrapped ? 'Get the reminder' : 'Sign up'}
        </button>
      ) : (
        <>
          <iframe
            className={styles.form}
            title={title}
            src={url.href}
            referrerPolicy="no-referrer"
          />
          <a href={url.href} target="_blank" rel="noopener noreferrer">Open the signup form in a new tab</a>
        </>
      )}
    </section>
  )
}

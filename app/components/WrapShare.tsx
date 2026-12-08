'use client'

import { useEffect, useId, useRef, useState } from 'react'
import { trackWrapPlatformClick, trackWrapSharing } from '@/lib/analytics'
import type { Locale } from '@/lib/i18n/config'
import { wrapShareCopy } from '@/lib/i18n/wrap-share-copy'
import type { WrapShareCard } from '@/lib/wrap-share-card'
import styles from './WrapShare.module.css'

type ShareImage = { file: File; url: string; canShare: boolean }
const platforms = [
  { destination: 'instagram', name: 'Instagram', href: 'https://www.instagram.com/' },
  { destination: 'facebook', name: 'Facebook', href: 'https://www.facebook.com/' },
  { destination: 'tiktok', name: 'TikTok', href: 'https://www.tiktok.com/' },
] as const

function canShareImage(file: File) {
  try {
    return typeof navigator.share === 'function' && navigator.canShare?.({ files: [file] }) === true
  } catch {
    return false
  }
}

export default function WrapShare({ card, locale }: { card: WrapShareCard; locale: Locale }) {
  const copy = wrapShareCopy[locale]
  const dialogRef = useRef<HTMLDialogElement>(null)
  const launchRef = useRef<HTMLButtonElement>(null)
  const titleId = useId()
  const [open, setOpen] = useState(false)
  const [attempt, setAttempt] = useState(0)
  const [image, setImage] = useState<ShareImage | 'error' | null>(null)
  const [shareError, setShareError] = useState(false)

  useEffect(() => {
    if (!open) return

    let active = true
    let url: string | undefined

    async function prepareImage() {
      try {
        const { renderWrapShareCard } = await import('@/lib/wrap-share-card')
        const blob = await renderWrapShareCard(card)
        if (!active) return

        const file = new File([blob], 'ttwrapper-story.jpg', { type: blob.type })
        url = URL.createObjectURL(file)
        setImage({ file, url, canShare: canShareImage(file) })
      } catch {
        if (active) setImage('error')
      }
    }

    void prepareImage()
    return () => {
      active = false
      if (url) URL.revokeObjectURL(url)
    }
  }, [open, attempt, card])

  function showPreview() {
    const dialog = dialogRef.current
    if (!dialog || dialog.open) return

    if (typeof dialog.showModal === 'function') dialog.showModal()
    else {
      dialog.setAttribute('open', '')
      dialog.querySelector('button')?.focus()
    }
    setOpen(true)
  }

  function dismiss() {
    setOpen(false)
    setImage(null)
    setShareError(false)
    launchRef.current?.focus({ preventScroll: true })
  }

  function closePreview() {
    const dialog = dialogRef.current
    if (typeof dialog?.close === 'function') dialog.close()
    else {
      dialog?.removeAttribute('open')
      dismiss()
    }
  }

  async function shareImage(file: File) {
    setShareError(false)
    const trackedClick = trackWrapSharing('wrap_share_clicked')
    try {
      // The file is ready before the click so the system sheet can use that gesture.
      const handoff = navigator.share({ files: [file] })
      if (!handoff) throw new Error('Sharing unavailable')
      await handoff
      if (trackedClick) trackWrapSharing('wrap_share_handoff')
    } catch (error) {
      if (error instanceof DOMException && error.name === 'AbortError') return
      if (dialogRef.current?.open) setShareError(true)
    }
  }

  const readyImage = image && image !== 'error' ? image : null

  return (
    <div className={styles.launchRow}>
      <button ref={launchRef} className={styles.launch} type="button" aria-haspopup="dialog" onClick={showPreview}>
        <span aria-hidden="true">↗</span> {copy.title}
      </button>
      <dialog ref={dialogRef} className={styles.dialog} aria-labelledby={titleId} onClose={dismiss}>
        <header className={styles.heading}>
          <h2 id={titleId}>{copy.title}</h2>
          <button type="button" className={styles.close} aria-label={copy.close} onClick={closePreview}>×</button>
        </header>
        {open && (
          <div className={styles.body}>
            {readyImage ? (
              <img
                className={styles.preview}
                src={readyImage.url}
                alt={[
                  card.title,
                  ...card.stats.map(({ value, label }) => `${value} ${label}`),
                  card.rank && `${card.rank.label} ${card.rank.title}`,
                ].filter(Boolean).join('. ')}
                width={1080}
                height={1920}
              />
            ) : (
              <div className={styles.placeholder} role="status">
                {image === 'error' ? copy.generationError : copy.preparing}
              </div>
            )}
            {readyImage && (
              <div className={styles.controls}>
                <div className={styles.actions}>
                  {readyImage.canShare && (
                    <button type="button" className={styles.primary} onClick={() => void shareImage(readyImage.file)}>
                      {copy.share}
                    </button>
                  )}
                  <a className={readyImage.canShare ? styles.secondary : styles.primary}
                    href={readyImage.url} download={readyImage.file.name}
                    onClick={() => trackWrapSharing('wrap_save_clicked')}>{copy.download}</a>
                </div>
                {shareError && <p className={styles.error} role="status">{copy.shareError}</p>}
                <div className={styles.platforms}>
                  <p>{copy.openAppTip}</p>
                  <ul>
                    {platforms.map(({ destination, name, href }) => (
                      <li key={destination}>
                        <a href={href} target="_blank" rel="noopener noreferrer"
                          onClick={() => trackWrapPlatformClick(destination)}>
                          {name} <span aria-hidden="true">↗</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
                <details className={styles.instructions} open={!readyImage.canShare}>
                  <summary>{copy.instructions}</summary>
                  <ul>
                    <li>{copy.instagram}</li>
                    <li>{copy.facebook}</li>
                    <li>{copy.tiktok}</li>
                  </ul>
                  <p>{copy.saveTip}</p>
                </details>
              </div>
            )}
            {image === 'error' && (
              <button type="button" className={styles.secondary} onClick={() => {
                setImage(null)
                setAttempt((value) => value + 1)
              }}>{copy.retry}</button>
            )}
          </div>
        )}
      </dialog>
    </div>
  )
}

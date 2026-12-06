'use client'

import { useEffect, useId, useRef, useState, type RefObject } from 'react'
import type { Locale } from '@/lib/i18n/config'
import styles from './WrapTrendsPrompt.module.css'

const STORAGE_KEY = 'ttw-wrap-trends-prompt-shown'
const SCROLL_THRESHOLD = 0.75
let shownInPage = false

const copy = {
  en: {
    title: 'Want to start growing your TikTok account?',
    description: 'Check out our TikTok Trends tool powered by official live data from TikTok.',
    action: 'Explore TikTok Trends',
    dismiss: 'Dismiss TikTok Trends suggestion',
  },
  pl: {
    title: 'Chcesz rozwinąć swoje konto na TikToku?',
    description: 'Sprawdź nasze narzędzie TikTok Trends, które korzysta z aktualnych, oficjalnych danych TikToka.',
    action: 'Zobacz TikTok Trends',
    dismiss: 'Zamknij sugestię TikTok Trends',
  },
  es: {
    title: '¿Quieres empezar a hacer crecer tu cuenta de TikTok?',
    description: 'Prueba nuestra herramienta TikTok Trends con datos oficiales de TikTok en directo.',
    action: 'Explorar TikTok Trends',
    dismiss: 'Cerrar la sugerencia de TikTok Trends',
  },
  pt: {
    title: 'Quer começar a crescer no TikTok?',
    description: 'Confira nossa ferramenta TikTok Trends, com dados oficiais e atualizados do TikTok.',
    action: 'Explorar o TikTok Trends',
    dismiss: 'Fechar a sugestão do TikTok Trends',
  },
  fr: {
    title: 'Envie de développer ton compte TikTok ?',
    description: 'Découvre notre outil TikTok Trends, alimenté par les données officielles de TikTok mises à jour en continu.',
    action: 'Découvrir TikTok Trends',
    dismiss: 'Fermer la suggestion TikTok Trends',
  },
  it: {
    title: 'Vuoi far crescere il tuo account TikTok?',
    description: 'Prova il nostro strumento TikTok Trends, basato sui dati ufficiali e aggiornati di TikTok.',
    action: 'Esplora TikTok Trends',
    dismiss: 'Chiudi il suggerimento su TikTok Trends',
  },
  de: {
    title: 'Möchtest du deinen TikTok-Account ausbauen?',
    description: 'Entdecke unser TikTok-Trends-Tool mit aktuellen, offiziellen Daten von TikTok.',
    action: 'TikTok Trends entdecken',
    dismiss: 'Hinweis zu TikTok Trends schließen',
  },
  uk: {
    title: 'Хочеш розвивати свій акаунт у TikTok?',
    description: 'Спробуй наш інструмент TikTok Trends, який використовує актуальні офіційні дані TikTok.',
    action: 'Переглянути TikTok Trends',
    dismiss: 'Закрити пропозицію TikTok Trends',
  },
  sv: {
    title: 'Vill du få ditt TikTok-konto att växa?',
    description: 'Testa vårt verktyg TikTok Trends med aktuella, officiella data från TikTok.',
    action: 'Utforska TikTok Trends',
    dismiss: 'Stäng förslaget om TikTok Trends',
  },
  cs: {
    title: 'Chceš rozvíjet svůj účet na TikToku?',
    description: 'Vyzkoušej náš nástroj TikTok Trends s aktuálními oficiálními daty z TikToku.',
    action: 'Prozkoumat TikTok Trends',
    dismiss: 'Zavřít doporučení TikTok Trends',
  },
  el: {
    title: 'Θες να αναπτύξεις τον λογαριασμό σου στο TikTok;',
    description: 'Δοκίμασε το εργαλείο μας TikTok Trends με ενημερωμένα, επίσημα δεδομένα από το TikTok.',
    action: 'Εξερεύνησε το TikTok Trends',
    dismiss: 'Κλείσε την πρόταση για το TikTok Trends',
  },
} satisfies Record<Locale, { title: string; description: string; action: string; dismiss: string }>

export default function WrapTrendsPrompt({ locale, resultsRef }: { locale: Locale; resultsRef: RefObject<HTMLElement> }) {
  const [visible, setVisible] = useState(false)
  const titleId = useId()
  const promptRef = useRef<HTMLElement>(null)
  const text = copy[locale]

  useEffect(() => {
    const results = resultsRef.current
    if (!results || shownInPage) return

    try {
      if (window.sessionStorage.getItem(STORAGE_KEY)) return
    } catch {
      // The in-page flag still protects remounts when session storage is disabled.
    }

    let frame: number | null = null
    let lastScroll = window.scrollY
    let scrolledDown = false

    function checkDepth() {
      frame = null
      if (!scrolledDown || !results) return

      const bounds = results.getBoundingClientRect()
      const viewportHeight = window.innerHeight
      const scrollY = window.scrollY
      const maxScroll = document.documentElement.scrollHeight - viewportHeight
      const resultTop = bounds.top + scrollY
      // Measure the scrollable range of the recap. A short recap can be seen in one viewport.
      const start = Math.min(resultTop, maxScroll)
      const end = Math.min(Math.max(resultTop + bounds.height - viewportHeight, start), maxScroll)
      if (scrollY < start + (end - start) * SCROLL_THRESHOLD) return

      stopWatching()
      shownInPage = true
      try {
        window.sessionStorage.setItem(STORAGE_KEY, '1')
      } catch {
        // The prompt still works when storage is disabled.
      }
      setVisible(true)
    }

    function scheduleCheck() {
      if (scrolledDown && frame === null) frame = window.requestAnimationFrame(checkDepth)
    }

    function onScroll() {
      const scrollY = window.scrollY
      if (scrollY > lastScroll) scrolledDown = true
      lastScroll = scrollY
      scheduleCheck()
    }

    function stopWatching() {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', scheduleCheck)
      observer?.disconnect()
      if (frame !== null) window.cancelAnimationFrame(frame)
    }

    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scheduleCheck)
    observer?.observe(results)
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', scheduleCheck)

    return stopWatching
  }, [resultsRef])

  function dismiss() {
    if (promptRef.current?.contains(document.activeElement)) resultsRef.current?.focus({ preventScroll: true })
    setVisible(false)
  }

  return (
    <>
      <div role="status" className={styles.announcement}>{visible ? text.title : ''}</div>
      {visible && (
        <aside
          ref={promptRef}
          className={styles.prompt}
          aria-labelledby={titleId}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              event.stopPropagation()
              dismiss()
            }
          }}
        >
          <div className={styles.heading}>
            <h2 id={titleId}>{text.title}</h2>
            <button type="button" className={styles.close} aria-label={text.dismiss} onClick={dismiss}>
              <span aria-hidden="true">×</span>
            </button>
          </div>
          <p>{text.description}</p>
          <a className={styles.action} href="/trends" onClick={dismiss}>{text.action} <span aria-hidden="true">→</span></a>
        </aside>
      )}
    </>
  )
}

'use client'

import { useEffect, useRef, useState } from 'react'
import { feeds, markets, periods, type Feed, type Market, type Period, type TrendResponse } from '@/lib/trends/markets'
import styles from './trends.module.css'

const feedInfo: Record<Feed, {
  name: string
  icon: string
  heading: string
  description: string
  source: string
  sourceLabel: string
}> = {
  hashtags: {
    name: 'Hashtags',
    icon: '#',
    heading: 'Trending hashtags',
    description: 'Explore the hashtags TikTok ranks highest for this market and time period.',
    source: 'https://ads.tiktok.com/business/creativecenter/inspiration/popular/hashtag/pc/en',
    sourceLabel: 'TikTok Creative Center',
  },
  music: {
    name: 'Music',
    icon: '♫',
    heading: 'Trending music',
    description: 'Preview popular tracks from TikTok’s Commercial Music Library to choose music for your next TikTok post.',
    source: 'https://ads.tiktok.com/business/creativecenter/inspiration/popular/music/pc/en',
    sourceLabel: 'TikTok’s live music charts',
  },
  topics: {
    name: 'Search topics',
    icon: '⌕',
    heading: 'Trending search topics',
    description: 'See the searches TikTok is surfacing right now. TikTok supplies one list for this feed.',
    source: 'https://www.tiktok.com/csi',
    sourceLabel: 'TikTok Creator Search Insights',
  },
  ideas: {
    name: 'Content ideas',
    icon: '✧',
    heading: 'Content ideas from search',
    description: 'Explore related searches suggested by TikTok.',
    source: 'https://www.tiktok.com/csi',
    sourceLabel: 'TikTok Creator Search Insights',
  },
}

const MAX_INITIAL_ROWS = 20
const marketEntries = Object.entries(markets) as [Market, string][]
const periodEntries = Object.entries(periods) as [Period, string][]
const compact = new Intl.NumberFormat('en', { notation: 'compact', maximumFractionDigits: 1 })

type Loaded = { key: string; data: TrendResponse }
type PreviewPlayer = { rowId: string; audio: HTMLAudioElement; playAttempt: number }
type PreviewState = { rowId: string; status: 'playing' | 'error' }

function releaseAudio(audio: HTMLAudioElement) {
  audio.onpause = null
  audio.onended = null
  audio.onerror = null
  audio.pause()
  audio.removeAttribute('src')
  audio.load()
}

function MissingRank() {
  return <><span aria-hidden="true">—</span><span className={styles.srOnly}>Unavailable</span></>
}

function DailyRankChange({ change }: { change: number }) {
  const movement = Math.abs(change)
  const symbol = change > 0 ? '↑ ' : change < 0 ? '↓ ' : ''
  const description = change > 0 ? `Up ${movement}` : change < 0 ? `Down ${movement}` : 'Unchanged'

  return (
    <span className={change > 0 ? styles.rankGain : change < 0 ? styles.rankLoss : undefined}>
      <span aria-hidden="true">{symbol}{movement}</span>
      <span className={styles.srOnly}>{description}</span>
    </span>
  )
}

export default function TrendsDashboard({
  initialMarket,
  initialFeed,
  initialPeriod,
}: {
  initialMarket: Market
  initialFeed: Feed
  initialPeriod: Period
}) {
  const [market, setMarket] = useState(initialMarket)
  const [feed, setFeed] = useState(initialFeed)
  const [period, setPeriod] = useState(initialPeriod)
  const [filter, setFilter] = useState('')
  const [visibleCount, setVisibleCount] = useState(MAX_INITIAL_ROWS)
  const [loaded, setLoaded] = useState<Loaded | null>(null)
  const [retry, setRetry] = useState(0)
  const [preview, setPreview] = useState<PreviewState | null>(null)
  const previewPlayer = useRef<PreviewPlayer | null>(null)
  const isRegional = feed === 'hashtags' || feed === 'music'
  const info = feedInfo[feed]
  const request = new URLSearchParams({ feed, country: isRegional ? market : 'US', period: isRegional ? period : '7DAY' })
  const requestUrl = '/api/trends?' + request.toString()
  const key = requestUrl + '|' + retry
  const result = loaded?.key === key ? loaded.data : null
  const search = filter.trim().replace(/^#/, '').toLocaleLowerCase('en')

  useEffect(() => {
    const controller = new AbortController()

    async function getTrends() {
      try {
        const response = await fetch(requestUrl, { signal: controller.signal })
        const data: TrendResponse = response.ok ? await response.json() : { status: 'error' }
        if (!controller.signal.aborted) setLoaded({ key, data })
      } catch {
        if (!controller.signal.aborted) setLoaded({ key, data: { status: 'error' } })
      }
    }

    void getTrends()
    return () => controller.abort()
  }, [key, requestUrl])

  useEffect(() => {
    const url = new URL(window.location.href)
    const choices = { feed, country: market, period }
    const defaults = { feed: 'hashtags', country: 'US', period: '7DAY' }
    for (const setting of Object.keys(choices) as (keyof typeof choices)[]) {
      if (choices[setting] === defaults[setting]) url.searchParams.delete(setting)
      else url.searchParams.set(setting, choices[setting])
    }
    if (url.href !== window.location.href) window.history.replaceState(window.history.state, '', url.href)
  }, [feed, market, period])

  useEffect(() => {
    setPreview(null)
    return () => {
      const current = previewPlayer.current
      previewPlayer.current = null
      if (current) releaseAudio(current.audio)
    }
  }, [key, search])

  function changeFeed(value: Feed) {
    setFeed(value)
    setFilter('')
    setVisibleCount(MAX_INITIAL_ROWS)
  }

  function showPreviewError(player: PreviewPlayer) {
    if (previewPlayer.current !== player) return

    previewPlayer.current = null
    releaseAudio(player.audio)
    setPreview({ rowId: player.rowId, status: 'error' })
  }

  function togglePreview(rowId: string, previewUrl: string) {
    let player = previewPlayer.current

    if (player?.rowId === rowId && !player.audio.paused && !player.audio.ended) {
      player.playAttempt++
      player.audio.pause()
      setPreview(null)
      return
    }

    if (player?.rowId !== rowId) {
      if (player) releaseAudio(player.audio)

      const audio = new Audio()
      const nextPlayer: PreviewPlayer = { rowId, audio, playAttempt: 0 }
      previewPlayer.current = nextPlayer
      const clearPlaying = () => {
        if (previewPlayer.current === nextPlayer && (audio.paused || audio.ended)) setPreview(null)
      }

      audio.preload = 'none'
      audio.onpause = clearPlaying
      audio.onended = clearPlaying
      audio.onerror = () => showPreviewError(nextPlayer)
      audio.src = previewUrl
      player = nextPlayer
    }

    const activePlayer = player
    const attempt = ++activePlayer.playAttempt
    setPreview({ rowId, status: 'playing' })
    void activePlayer.audio.play().catch(() => {
      if (activePlayer.playAttempt === attempt) showPreviewError(activePlayer)
    })
  }

  const rows = result?.status === 'ready'
    ? result.rows.filter((row) => [row.title, row.subtitle].some((value) => value?.toLocaleLowerCase('en').includes(search)))
    : []
  const visibleRows = rows.slice(0, visibleCount)
  const hasMusicRankHistory = feed === 'music' && result?.status === 'ready' &&
    result.rows.some((row) => row.dailyRankChange !== undefined || row.bestDailyRank !== undefined)
  const rowListClass = [styles.rows, feed === 'hashtags' && styles.hashtagRows, hasMusicRankHistory && styles.musicRows]
    .filter(Boolean).join(' ')

  return (
    <section className={styles.workspace} id="trends-workspace" aria-labelledby="trends-feed-heading">
      <nav className={styles.feedNav} aria-label="Trend type">
        {feeds.map((item) => (
          <button key={item} type="button" className={styles.feedButton} aria-pressed={feed === item}
            aria-controls="trends-feed" onClick={() => changeFeed(item)}>
            <span className={styles.feedIcon} aria-hidden="true">{feedInfo[item].icon}</span>
            {feedInfo[item].name}
          </button>
        ))}
      </nav>

      <div id="trends-feed" className={styles.feed}>
        <div className={styles.feedHeader}>
          <div>
            <h2 id="trends-feed-heading">{info.heading}</h2>
            <p>{info.description}</p>
          </div>
          {isRegional && (
            <div className={styles.filters}>
              <label>
                <span>Country</span>
                <select value={market} onChange={(event) => {
                  setMarket(event.target.value as Market)
                  setVisibleCount(MAX_INITIAL_ROWS)
                }}>
                  {marketEntries.map(([id, name]) => <option value={id} key={id}>{name}</option>)}
                </select>
              </label>
              <label>
                <span>Time period</span>
                <select value={period} onChange={(event) => {
                  setPeriod(event.target.value as Period)
                  setVisibleCount(MAX_INITIAL_ROWS)
                }}>
                  {periodEntries.map(([id, name]) => <option value={id} key={id}>{name}</option>)}
                </select>
              </label>
            </div>
          )}
        </div>

        <div aria-busy={!result}>
          {!result && (
            <>
              <p className={styles.statusLine} role="status">Loading {info.name.toLowerCase()}…</p>
              <div className={styles.skeleton} aria-hidden="true">
                <div /><div /><div /><div /><div />
              </div>
            </>
          )}

          {result?.status === 'unavailable' && (
            <div className={styles.empty}>
              <strong>{feed === 'ideas' ? 'Find content gaps on TikTok' : 'Explore this feed on TikTok'}</strong>
              <p>{feed === 'ideas'
                ? 'Open Creator Search Insights and choose Content gap to find searches with fewer videos.'
                : 'The in-tool feed is unavailable. You can browse the latest data directly on TikTok.'}</p>
              <a className={styles.action} href={info.source} target="_blank" rel="noopener noreferrer">
                Open {info.sourceLabel} <span aria-hidden="true">↗</span>
              </a>
            </div>
          )}

          {result?.status === 'error' && (
            <div className={styles.empty}>
              <strong>We couldn’t load the latest data</strong>
              <p>Try again or visit TikTok for this feed.</p>
              <div className={styles.emptyActions}>
                <button className={styles.action} type="button" onClick={() => setRetry((value) => value + 1)}>Try again</button>
                <a className={styles.sourceLink} href={info.source} target="_blank" rel="noopener noreferrer">
                  {info.sourceLabel} <span aria-hidden="true">↗</span>
                </a>
              </div>
            </div>
          )}

          {result?.status === 'ready' && (
            <>
              <div className={styles.listTools}>
                <div className={styles.resultMeta} role="status">
                  <span className={styles.liveDot} aria-hidden="true" />
                  <span>{isRegional ? markets[market] : 'TikTok Search'}</span>
                  <span className={styles.metaDivider} aria-hidden="true">·</span>
                  <span>{rows.length} {rows.length === 1 ? 'result' : 'results'}</span>
                </div>
                {result.rows.length > 0 && (
                  <label className={styles.search}>
                    <span className={styles.srOnly}>Filter {info.name.toLowerCase()}</span>
                    <span className={styles.searchIcon} aria-hidden="true">⌕</span>
                    <input type="search" value={filter} placeholder={'Filter ' + info.name.toLowerCase()}
                      onChange={(event) => {
                        setFilter(event.target.value)
                        setVisibleCount(MAX_INITIAL_ROWS)
                      }} />
                  </label>
                )}
              </div>
              {result.seed && <p className={styles.seed}>Suggestions related to <strong>{result.seed}</strong></p>}
              {feed === 'ideas' && rows.length > 0 && (
                <p className={styles.seed}>
                  To find topics with fewer videos, use the Content gap filter in{' '}
                  <a className={styles.sourceLink} href={info.source} target="_blank" rel="noopener noreferrer">
                    {info.sourceLabel} <span aria-hidden="true">↗</span>
                  </a>.
                </p>
              )}
              {rows.length === 0 ? (
                <div className={styles.empty}>
                  <strong>{filter ? 'No matching results' : 'TikTok returned no results for this feed'}</strong>
                  {filter ? (
                    <button className={styles.action} type="button" onClick={() => setFilter('')}>Clear filter</button>
                  ) : (
                    <a className={styles.action} href={info.source} target="_blank" rel="noopener noreferrer">
                      Open {info.sourceLabel} <span aria-hidden="true">↗</span>
                    </a>
                  )}
                </div>
              ) : (
                <>
                  {hasMusicRankHistory && (
                    <p className={styles.seed}>Daily change uses each track’s latest two consecutive chart dates. Best rank covers up to 30 days.</p>
                  )}
                  <ul className={rowListClass} aria-label={info.heading}>
                    {feed === 'hashtags' && (
                      <li aria-hidden="true" className={styles.columns}>
                        <span>Rank</span><span>Hashtag</span><span>Views</span><span>Posts</span><span />
                      </li>
                    )}
                    {hasMusicRankHistory && (
                      <li aria-hidden="true" className={styles.musicColumns}>
                        <div className={styles.columns}>
                          <span>Rank</span><span>Track</span><span>Daily change</span><span>Best rank</span><span />
                        </div>
                      </li>
                    )}
                    {visibleRows.map((row) => {
                      const previewUrl = feed === 'music' ? row.previewUrl : undefined
                      const rowPreview = preview?.rowId === row.id ? preview : null
                      const playing = rowPreview?.status === 'playing'

                      return (
                        <li key={row.id} className={previewUrl || hasMusicRankHistory ? styles.previewRow : undefined}>
                          <a className={styles.row} href={row.href} target="_blank" rel="noopener noreferrer">
                            <span className={styles.rank}><span className={styles.srOnly}>Rank </span>{row.rank}</span>
                            <span className={styles.rowTitle}>
                              <strong>{feed === 'hashtags' ? '#' : ''}{row.title}</strong>
                              {row.subtitle && <span>{row.subtitle}</span>}
                            </span>
                            {feed === 'hashtags' && (
                              <>
                                <span className={styles.metric}>
                                  <span className={styles.metricName}>Views</span> {row.views === undefined ? '—' : compact.format(row.views)}
                                </span>
                                <span className={styles.metric}>
                                  <span className={styles.metricName}>Posts</span> {row.posts === undefined ? '—' : compact.format(row.posts)}
                                </span>
                              </>
                            )}
                            {hasMusicRankHistory && (
                              <span className={styles.musicMetrics}>
                                <span className={styles.metric}>
                                  <span className={styles.metricName}>Daily change</span>{' '}
                                  {row.dailyRankChange === undefined ? <MissingRank /> : <DailyRankChange change={row.dailyRankChange} />}
                                </span>
                                <span className={styles.metric}>
                                  <span className={styles.metricName}>Best rank</span>{' '}
                                  {row.bestDailyRank ?? <MissingRank />}
                                </span>
                              </span>
                            )}
                            <span className={styles.rowArrow} aria-hidden="true">↗</span>
                          </a>
                          {previewUrl && (
                            <button className={styles.previewButton} type="button"
                              aria-label={`${playing ? 'Pause' : 'Play'} preview of ${row.title}`}
                              onClick={() => togglePreview(row.id, previewUrl)}>
                              <span aria-hidden="true">{playing ? 'Ⅱ' : '▶'}</span>
                            </button>
                          )}
                          {previewUrl && rowPreview?.status === 'error' && (
                            <p className={styles.previewError} role="status">Preview unavailable. Use the track link to listen on TikTok.</p>
                          )}
                        </li>
                      )
                    })}
                  </ul>
                  {visibleCount < rows.length && (
                    <div className={styles.showMore}>
                      <button className={styles.action} type="button"
                        onClick={() => setVisibleCount((value) => value + MAX_INITIAL_ROWS)}>
                        Show {Math.min(MAX_INITIAL_ROWS, rows.length - visibleCount)} more
                      </button>
                    </div>
                  )}
                </>
              )}
              <p className={styles.updated}>Source: TikTok Discovery API · Updated{' '}
                <time dateTime={result.updatedAt}>
                  {new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' }).format(new Date(result.updatedAt))}
                </time>
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

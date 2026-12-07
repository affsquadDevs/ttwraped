export const markets = {
  AR: 'Argentina',
  AU: 'Australia',
  AT: 'Austria',
  BE: 'Belgium',
  BR: 'Brazil',
  CA: 'Canada',
  CL: 'Chile',
  CO: 'Colombia',
  CZ: 'Czechia',
  DK: 'Denmark',
  EG: 'Egypt',
  FI: 'Finland',
  FR: 'France',
  DE: 'Germany',
  GR: 'Greece',
  HU: 'Hungary',
  IN: 'India',
  ID: 'Indonesia',
  IE: 'Ireland',
  IL: 'Israel',
  IT: 'Italy',
  JP: 'Japan',
  MY: 'Malaysia',
  MX: 'Mexico',
  NL: 'Netherlands',
  NZ: 'New Zealand',
  NO: 'Norway',
  PE: 'Peru',
  PH: 'Philippines',
  PL: 'Poland',
  PT: 'Portugal',
  RO: 'Romania',
  SA: 'Saudi Arabia',
  SG: 'Singapore',
  ZA: 'South Africa',
  KR: 'South Korea',
  ES: 'Spain',
  SE: 'Sweden',
  CH: 'Switzerland',
  TH: 'Thailand',
  TR: 'Türkiye',
  UA: 'Ukraine',
  AE: 'United Arab Emirates',
  GB: 'United Kingdom',
  US: 'United States',
  VN: 'Vietnam',
} as const

export type Market = keyof typeof markets

export function isMarket(value: string): value is Market {
  return Object.prototype.hasOwnProperty.call(markets, value)
}

export const periods = { '1DAY': 'Last 24 hours', '7DAY': 'Last 7 days', '30DAY': 'Last 30 days' } as const
export type Period = keyof typeof periods

export function isPeriod(value: string): value is Period {
  return Object.prototype.hasOwnProperty.call(periods, value)
}

export const feeds = ['hashtags', 'music', 'topics', 'ideas'] as const
export type Feed = (typeof feeds)[number]

export interface TrendRow {
  id: string
  rank: number
  title: string
  subtitle?: string
  previewUrl?: string
  dailyRankChange?: number
  bestDailyRank?: number
  views?: number
  posts?: number
  href: string
}

export type TrendResponse =
  | { status: 'ready'; updatedAt: string; rows: TrendRow[]; seed?: string }
  | { status: 'unavailable' | 'error' }

import { NextResponse, type NextRequest } from 'next/server'
import { getTrends } from '@/lib/trends/discovery'
import { feeds, isMarket, isPeriod, type TrendResponse } from '@/lib/trends/markets'

const FILTERS = ['feed', 'country', 'period']
const NO_CACHE = { 'Cache-Control': 'private, no-store' }

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const feed = feeds.find((value) => value === (params.get('feed') ?? 'hashtags'))
  const country = params.get('country') ?? 'US'
  const period = params.get('period') ?? '7DAY'

  if (
    !feed || !isMarket(country) || !isPeriod(period) ||
    Array.from(params.keys()).some((key) => !FILTERS.includes(key) || params.getAll(key).length !== 1)
  ) {
    return NextResponse.json({ status: 'error' }, { status: 400, headers: NO_CACHE })
  }

  let result: TrendResponse
  try {
    result = await getTrends(feed, country, period)
  } catch {
    return NextResponse.json({ status: 'error' }, { status: 502, headers: NO_CACHE })
  }

  return NextResponse.json(result, {
    headers: result.status === 'ready'
      ? { 'Cache-Control': 'public, max-age=0, s-maxage=60' }
      : NO_CACHE,
  })
}

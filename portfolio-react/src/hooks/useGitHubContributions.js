import useSWR from 'swr'

const API = 'https://github-contributions-api.jogruber.de/v4'
const FIRST_YEAR = 2021

async function fetchJson(url, options) {
  const response = await fetch(url, options)
  if (!response.ok) throw new Error('GitHub activity unavailable')
  return response.json()
}

async function fetchLive(url) {
  const { contributions } = await fetchJson(url, { signal: AbortSignal.timeout(10_000) })
  if (!Array.isArray(contributions) || !contributions.every((day) =>
    /^\d{4}-\d{2}-\d{2}$/.test(day?.date) && Number.isInteger(day.count) && Number.isInteger(day.level),
  )) {
    throw new Error('GitHub activity missing contribution days')
  }

  const now = new Date()
  const fetchedAt = now.toISOString()
  const today = fetchedAt.slice(0, 10)
  const currentYear = now.getUTCFullYear()
  now.setUTCFullYear(currentYear - 1)
  const cutoff = now.toISOString().slice(0, 10)
  const last = { label: 'Last 12 months', total: 0, contributions: [] }
  const years = { last }

  for (const { date, count, level } of contributions.sort((a, b) => a.date.localeCompare(b.date))) {
    const year = Number(date.slice(0, 4))
    if (year < FIRST_YEAR || year > currentYear) continue
    const day = { date, count, level }
    const entry = years[year] ??= { label: String(year), total: 0, contributions: [] }
    entry.contributions.push(day)
    entry.total += count

    if (date > cutoff && date <= today) {
      last.contributions.push(day)
      last.total += count
    }
  }
  if (!last.contributions.length) throw new Error('GitHub activity missing recent contribution days')

  const availableYears = ['last', ...Object.keys(years).filter((key) => key !== 'last').map(Number).sort((a, b) => b - a)]
  const user = decodeURIComponent(new URL(url).pathname.split('/').pop())
  return { user, fetchedAt, defaultYear: 'last', availableYears, years }
}

export default function useGitHubContributions(
  username = 'himanshu-nakrani',
  src = 'gh-contributions.json',
) {
  const snapshot = useSWR(`${import.meta.env.BASE_URL}${src}`, fetchJson, { revalidateOnFocus: false })
  const live = useSWR(
    snapshot.data || snapshot.error ? `${API}/${encodeURIComponent(username)}?y=all` : null,
    fetchLive,
    { shouldRetryOnError: false },
  )

  return { data: live.data ?? snapshot.data, error: snapshot.error && live.error }
}

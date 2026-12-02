function formatDate(value: string | null | undefined) {
  if (!value) return 'Not available'
  return new Intl.DateTimeFormat('en-PH', { dateStyle: 'medium' }).format(new Date(value))
}

function formatDateTime(value: string | null | undefined) {
  if (!value) return 'Not available'
  return new Intl.DateTimeFormat('en-PH', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value))
}

function formatRelativeTime(value: string | null | undefined) {
  if (!value) return 'Time unavailable'

  const timestamp = new Date(value).getTime()
  if (!Number.isFinite(timestamp)) return 'Time unavailable'

  const elapsedSeconds = Math.round((timestamp - Date.now()) / 1_000)
  const formatter = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
  const ranges: Array<[number, Intl.RelativeTimeFormatUnit]> = [
    [60, 'second'],
    [60, 'minute'],
    [24, 'hour'],
    [7, 'day'],
  ]

  let amount = elapsedSeconds
  for (const [range, unit] of ranges) {
    if (Math.abs(amount) < range) return formatter.format(amount, unit)
    amount = Math.round(amount / range)
  }
  if (Math.abs(amount) < 4) return formatter.format(amount, 'week')
  const months = Math.round(elapsedSeconds / (60 * 60 * 24 * 30.44))
  if (Math.abs(months) < 12) return formatter.format(months, 'month')
  return formatter.format(Math.round(months / 12), 'year')
}

function humanize(value: string) {
  return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase())
}

export { formatDate, formatDateTime, formatRelativeTime, humanize }

const calendarDate = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  timeZone: 'UTC',
});

const axisDay = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});

const marketTimestamp = new Intl.DateTimeFormat('en-IN', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
  hour12: true,
  timeZone: 'Asia/Kolkata',
});

export function formatObservationDate(iso: string): string {
  const milliseconds = Date.parse(iso + 'T00:00:00.000Z');
  return Number.isNaN(milliseconds) ? iso : calendarDate.format(milliseconds);
}

export function formatAxisDay(unixSeconds: number): string {
  return axisDay.format(unixSeconds * 1000);
}

export function formatTimestamp(iso: string): string {
  const milliseconds = Date.parse(iso);
  if (Number.isNaN(milliseconds)) return 'Unavailable';

  return marketTimestamp.formatToParts(milliseconds)
    .map(({ type, value }) => type === 'dayPeriod' ? value.toUpperCase() : value)
    .join('')
    .replace(/[\u00a0\u202f]/g, ' ');
}

export function formatDateRange(from: string, to: string): string {
  if (from && to) return formatObservationDate(from) + ' to ' + formatObservationDate(to);
  if (from) return 'from ' + formatObservationDate(from);
  if (to) return 'up to ' + formatObservationDate(to);
  return 'all recorded dates';
}


/** Format a remaining duration as `HH:MM:SS`, or `Nd HH:MM:SS` for 24h and up. */
export function formatCountdown(ms: number): string {
  const total = Math.max(0, Math.ceil(ms / 1000));
  const days = Math.floor(total / 86_400);
  const hours = Math.floor((total % 86_400) / 3_600);
  const minutes = Math.floor((total % 3_600) / 60);
  const seconds = total % 60;
  const pad = (n: number) => String(n).padStart(2, '0');
  const clock = `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  return days > 0 ? `${days}d ${clock}` : clock;
}

/** Plain-English wait, e.g. `5 hours 12 minutes`, `1 day 3 hours`, `less than a minute`. */
export function formatWait(ms: number): string {
  const totalMinutes = Math.max(0, Math.ceil(ms / 60_000));
  if (totalMinutes < 1) return 'less than a minute';
  const days = Math.floor(totalMinutes / 1_440);
  const hours = Math.floor((totalMinutes % 1_440) / 60);
  const minutes = totalMinutes % 60;
  const unit = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`;
  const parts: string[] = [];
  if (days > 0) {
    parts.push(unit(days, 'day'));
    if (hours > 0) parts.push(unit(hours, 'hour'));
  } else if (hours > 0) {
    parts.push(unit(hours, 'hour'));
    if (minutes > 0) parts.push(unit(minutes, 'minute'));
  } else {
    parts.push(unit(minutes, 'minute'));
  }
  return parts.join(' ');
}

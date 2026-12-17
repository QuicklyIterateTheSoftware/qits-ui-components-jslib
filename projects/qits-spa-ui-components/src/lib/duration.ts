/**
 * The duration helpers the step track and the test-results view share, in one place, so the
 * spelling of a span (`4m 12s`) cannot drift between them.
 */

/** `value` held between `low` and `high`, both ends included. */
export function clamp(value: number, low: number, high: number): number {
  return Math.min(high, Math.max(low, value));
}

function pad(value: number): string {
  return value.toString().padStart(2, '0');
}

/**
 * `41s`, `4m 12s`, `1h 04m` — a span, at the precision worth reading at that length.
 *
 * A **copy** of the platform's `formatElapsed`, character for character, rather than an import:
 * this package depends on no qits module, and a duration must read the same everywhere a reader
 * sees it. Copying is the policy; drifting is not.
 *
 * <p>Negative input is zero rather than a minus sign. Only two things produce one — a clock skewed
 * against the service's, and a step whose `startedAt` is a moment in this browser's future — and
 * `-0s` says nothing true about either.
 */
export function formatElapsed(millis: number): string {
  const total = Math.max(0, Math.round(millis / 1000));
  const seconds = total % 60;
  const minutes = Math.floor(total / 60) % 60;
  const hours = Math.floor(total / 3600);
  if (hours > 0) return `${hours}h ${pad(minutes)}m`;
  if (minutes > 0) return `${minutes}m ${pad(seconds)}s`;
  return `${seconds}s`;
}

/** An ISO instant as epoch milliseconds — `undefined` for absent, empty or unparseable. */
export function instantMs(iso: string | undefined | null): number | undefined {
  if (!iso) return undefined;
  const millis = Date.parse(iso);
  return Number.isNaN(millis) ? undefined : millis;
}

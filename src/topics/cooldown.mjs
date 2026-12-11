/**
 * Checks whether a recent publish is within the cooldown window to prevent double-posts.
 */
export function shouldSkipByCooldown(
  used = [],
  { cooldownMinutes = 120, forceRun = false, now = new Date() } = {},
) {
  if (forceRun || !Array.isArray(used) || used.length === 0) {
    return { skip: false, minutesSinceLast: null };
  }

  const lastEntry = used[used.length - 1];
  const lastMs = Date.parse(lastEntry?.publishedAt || '');
  if (Number.isNaN(lastMs)) {
    return { skip: false, minutesSinceLast: null };
  }

  const minutesSinceLast = Math.round((now.getTime() - lastMs) / 60000);
  const skip = minutesSinceLast >= 0 && minutesSinceLast < cooldownMinutes;
  return { skip, minutesSinceLast };
}

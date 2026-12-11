/**
 * Loads and validates runtime configuration from environment variables.
 * @param {NodeJS.ProcessEnv} [env]
 */
export function loadConfig(env = process.env) {
  const dryRun = env.DRY_RUN === 'true';
  const targetRepo = (env.TARGET_GITHUB_REPO || '').trim();
  const rawKeys = [
    env.GEMINI_API_KEY, env.GEMINI_API_KEY1, env.GEMINI_API_KEY2,
    env.GEMINI_API_KEY3, env.GEMINI_API_KEY4,
  ].flatMap((v) => String(v || '').split(',')).map((k) => k.trim()).filter(Boolean);
  const geminiApiKey = [...new Set(rawKeys)].join(',');
  const linkedInToken = (env.LINKEDIN_ACCESS_TOKEN || '').trim();
  const targetToken = (env.TARGET_GITHUB_TOKEN || '').trim();

  if (!geminiApiKey) {
    throw new Error('Missing required env var: GEMINI_API_KEY');
  }
  if (!dryRun && !linkedInToken) {
    throw new Error('Missing required env var: LINKEDIN_ACCESS_TOKEN');
  }
  if (!dryRun && targetRepo && !targetToken) {
    throw new Error('TARGET_GITHUB_TOKEN is required when TARGET_GITHUB_REPO is set');
  }

  return {
    dryRun,
    forceRun: env.FORCE_RUN === 'true',
    cooldownMinutes: Number(env.COOLDOWN_MINUTES) || 120,
    geminiApiKey,
    geminiModel: (env.GEMINI_MODEL || '').trim() || 'gemini-3.5-flash-lite',
    linkedInToken,
    linkedInPersonUrn: (env.LINKEDIN_PERSON_URN || '').trim(),
    linkedInApiVersion: (env.LINKEDIN_API_VERSION || '').trim() || '202610',
    targetGithubRepo: targetRepo,
    targetGithubBranch: (env.TARGET_GITHUB_BRANCH || '').trim() || 'main',
    targetGithubToken: targetToken,
    currentGithubRepo: (env.GITHUB_REPOSITORY || '').trim(),
  };
}

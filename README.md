# Auto Blog Publisher (₹0 LinkedIn + GitHub Automation)

Zero-cost, zero-dependency Node 22 + GitHub Actions workflow that writes
technical blogs with Gemini Free Tier, pushes them to GitHub, and posts
them to LinkedIn automatically.

## Schedule

Runs via `.github/workflows/daily-publish.yml` 3 times daily in IST:
- `10:00 AM IST` (`04:30 UTC`)
- `2:00 PM IST` (`08:30 UTC`)
- `5:00 PM IST` (`11:30 UTC`)

## How It Works

1. Picks the next topic from `topics.json` (auto-refills via Gemini when empty).
2. Generates a Markdown blog + plain-text LinkedIn post via `gemini-3.5-flash-lite`.
3. Pushes the `.md` blog to `TARGET_GITHUB_REPO` (or commits to `blogs/` in this repo).
4. Publishes to LinkedIn `/rest/posts` with the GitHub blog link.

## Local Commands

```powershell
npm test       # Run unit tests (mocked APIs)
npm run auth   # Local OAuth helper to get 60-day LinkedIn token
npm run dry-run # Preview generated blog & post without publishing
npm start      # Live run using .env
```

See [docs/SETUP.md](./docs/SETUP.md) for the complete ₹0 setup guide.

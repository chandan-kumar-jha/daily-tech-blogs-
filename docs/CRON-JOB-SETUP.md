# ₹0 Exact-Time Trigger Setup (cron-job.org + GitHub Backup)

GitHub's backup cron runs at **10:22 AM, 2:22 PM, 5:22 PM IST** (`:52` off-peak).
To fire on the **exact dot (10:00 AM, 2:00 PM, 5:00 PM IST)** with 0% misses:

## 1. Create a Minimal GitHub Fine-Grained PAT
1. Open [GitHub Fine-grained Tokens](https://github.com/settings/personal-access-tokens/new).
2. Name: `cron-job-blog-trigger`, Expiration: `90 days` (or max allowed).
3. Repository access -> **Only select repositories** -> `daily-tech-blogs-`.
4. Permissions -> **Repository permissions** -> **Actions: Read and write**.
5. Click **Generate token** and copy it.

## 2. Create 1 Free Cron Job on cron-job.org
1. Sign up free at [cron-job.org](https://cron-job.org) -> **Create Cronjob**.
2. **Title:** `Daily Blog & LinkedIn Publisher`
3. **URL:**
   `https://api.github.com/repos/chandan-kumar-jha/daily-tech-blogs-/actions/workflows/daily-publish.yml/dispatches`
4. **Execution schedule -> Custom:**
   - Timezone: `Asia/Kolkata`
   - Hours: `10`, `14`, `17` | Minutes: `0` | Every day
5. **Advanced tab:**
   - **Request method:** `POST`
   - **Headers:**
     - `Authorization`: `Bearer YOUR_GITHUB_PAT`
     - `Accept`: `application/vnd.github+json`
     - `X-GitHub-Api-Version`: `2022-11-28`
     - `Content-Type`: `application/json`
   - **Request body:** `{"ref":"main"}`
6. Save -> click **TEST RUN** (HTTP `204 No Content` = Success!).

## Double-Post Protection
If `cron-job.org` fires at 10:00 AM, the 10:22 AM GitHub backup sees the 2-hour
cooldown in `topics.json` and exits cleanly without posting twice.

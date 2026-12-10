# ₹0 Setup Guide (Google Gemini + LinkedIn + GitHub Actions)

## 1. Free Gemini API Key
1. Open [Google AI Studio](https://aistudio.google.com/apikey) and sign in.
2. Click **Create API Key** (free tier, no billing card required).

## 2. Free LinkedIn Developer App & 60-Day Token
1. Go to [LinkedIn Developers](https://www.linkedin.com/developers/apps) -> **Create App**.
2. Open the **Products** tab and request/add:
   - **Share on LinkedIn** (`w_member_social`)
   - **Sign In with LinkedIn using OpenID Connect** (`openid`, `profile`)
3. Open the **Auth** tab -> add Authorized Redirect URL: `http://localhost:3456/callback`.
4. Copy `.env.example` to `.env`, paste `LINKEDIN_CLIENT_ID` & `LINKEDIN_CLIENT_SECRET`.
5. Run `npm run auth`, open the printed URL, approve access, and copy:
   - `LINKEDIN_ACCESS_TOKEN`
   - `LINKEDIN_PERSON_URN`
*(Refresh every ~60 days by running `npm run auth` again.)*

## 3. Push Code & Add GitHub Secrets
1. Push `auto-blog-publisher/` as a GitHub repository.
2. Go to **Repo Settings -> Secrets and variables -> Actions -> New repository secret**:
   - **Required:** `GEMINI_API_KEY`, `LINKEDIN_ACCESS_TOKEN`, `LINKEDIN_PERSON_URN`
   - **Optional (to push blogs into a DIFFERENT selected repo):**
     - `TARGET_GITHUB_REPO` (e.g. `yourname/tech-blogs`)
     - `TARGET_GITHUB_BRANCH` (e.g. `main`)
     - `TARGET_GITHUB_TOKEN` (Fine-grained PAT with **Contents: Read & Write** on that repo)

## 4. Test Live in GitHub Actions
Open **Actions -> Daily LinkedIn & GitHub Blog Publisher -> Run workflow**.

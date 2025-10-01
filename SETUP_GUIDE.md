# DepSync Setup Guide

This guide will help you get DepSync up and running locally.

## Prerequisites

- Node.js 18+ and pnpm installed
- GitHub account
- Convex account (sign up at https://convex.dev)

## Step 1: Environment Setup

1. **Clone and install dependencies:**
   ```bash
   cd depsync
   pnpm install
   ```

2. **Copy environment template:**
   ```bash
   cp env.template .env.local
   ```

3. **Configure Convex:**
   ```bash
   pnpm convex:dev
   ```
   This will:
   - Create a new Convex project (or link to existing)
   - Generate your `CONVEX_DEPLOYMENT` and `NEXT_PUBLIC_CONVEX_URL`
   - Update your `.env.local` automatically

## Step 2: GitHub OAuth App Setup

1. **Create a GitHub OAuth App:**
   - Go to https://github.com/settings/developers
   - Click "New OAuth App"
   - Fill in the details:
     - **Application name:** DepSync (or your preferred name)
     - **Homepage URL:** `http://localhost:3000`
     - **Authorization callback URL:** `http://localhost:3000/api/auth/callback/github`
   - Click "Register application"

2. **Copy credentials to `.env.local`:**
   ```env
   GITHUB_CLIENT_ID=your_client_id_here
   GITHUB_CLIENT_SECRET=your_client_secret_here
   ```

## Step 3: Configure Environment Variables

Update your `.env.local` file with the following:

```env
# Next.js
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Convex (auto-filled by convex dev)
CONVEX_DEPLOYMENT=your-deployment-url
NEXT_PUBLIC_CONVEX_URL=your-convex-url

# GitHub OAuth (from Step 2)
GITHUB_CLIENT_ID=your_github_client_id
GITHUB_CLIENT_SECRET=your_github_client_secret

# GitHub Webhook (generate a random secret)
GITHUB_WEBHOOK_SECRET=your_random_webhook_secret

# Optional: OpenAI (for future migration features)
OPENAI_API_KEY=your_openai_api_key

# Optional: Email notifications (for future features)
RESEND_API_KEY=your_resend_api_key
FROM_EMAIL=notifications@yourdomain.com
ADMIN_EMAIL=admin@yourdomain.com
```

To generate a webhook secret, run:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

## Step 4: Run the Application

1. **Start Convex (in one terminal):**
   ```bash
   pnpm convex:dev
   ```

2. **Start Next.js (in another terminal):**
   ```bash
   pnpm dev
   ```

3. **Open your browser:**
   Navigate to http://localhost:3000

## Step 5: Using DepSync

### 5.1 Sign In with GitHub

1. Click "Get Started" on the home page
2. Click "Continue with GitHub"
3. Authorize the app with the following permissions:
   - **repo:** Access to your repositories
   - **read:user:** Read your GitHub profile
   - **write:repo_hook:** Install webhooks for monitoring

### 5.2 Connect Repositories

1. After signing in, you'll see the dashboard
2. Click the "Add Repo" button in the Repositories section
3. A modal will appear showing all your repositories that have dependency files
4. Select the repositories you want to monitor:
   - ✅ Repositories with `package.json` (Node.js)
   - ✅ Repositories with `requirements.txt` (Python)
   - ✅ Repositories with `go.mod` (Go)
   - ✅ Repositories with `Cargo.toml` (Rust)
   - ✅ And more...
5. Click "Connect Repositories"

DepSync will automatically:
- Install webhooks on the selected repositories
- Start monitoring for dependency changes
- Save the configuration to the database

### 5.3 How the Agent Works

Once repositories are connected, the workflow is automatic:

1. **Dependency Change Detection:**
   - You update dependencies in your repo (e.g., update `package.json`)
   - Push changes to GitHub
   - GitHub webhook fires to DepSync

2. **Automatic Analysis:**
   - DepSync detects the dependency change
   - Scrapes official documentation for breaking changes
   - Analyzes your codebase for affected files
   - Generates migration code fixes

3. **PR Creation:**
   - Creates a new branch with fixes
   - Opens a pull request with:
     - Detailed migration guide
     - Code changes with explanations
     - Testing recommendations
     - Rollback instructions

4. **Dashboard Updates:**
   - Real-time updates on migration status
   - View all migrations and their progress
   - Access detailed reports

## Step 6: Testing the Workflow

To test DepSync with a connected repository:

1. **Make a dependency change:**
   ```bash
   # In your connected repository
   # Edit package.json to update a dependency version
   git add package.json
   git commit -m "Update dependency"
   git push
   ```

2. **Watch the dashboard:**
   - The webhook will trigger automatically
   - You'll see a new migration job appear
   - Status will progress: Detected → Analyzing → PR Created → Merged

## Troubleshooting

### Webhook Not Firing

1. Check webhook in GitHub:
   - Go to your repo → Settings → Webhooks
   - Click on the DepSync webhook
   - Check "Recent Deliveries" for errors

2. For local development, use a tunnel:
   ```bash
   # Install ngrok
   brew install ngrok  # macOS
   
   # Create tunnel
   ngrok http 3000
   
   # Update your .env.local with the ngrok URL
   NEXT_PUBLIC_APP_URL=https://your-id.ngrok.io
   ```

### Repository Not Detected

- Make sure your repository has a dependency file:
  - `package.json`, `requirements.txt`, `go.mod`, etc.
- The repository must be owned by you or you must be a collaborator

### Convex Connection Issues

```bash
# Re-run Convex setup
pnpm convex:dev

# Check your environment variables
cat .env.local | grep CONVEX
```

## Next Steps

Once everything is working:

1. **Configure Migration Preferences:**
   - Auto-merge safe PRs
   - Tag reviewers
   - Set notification email

2. **Monitor Your Repositories:**
   - View migration history
   - Track success rates
   - Access detailed reports

3. **Deploy to Production:**
   - Deploy to Vercel, Railway, or your preferred platform
   - Update GitHub OAuth callback URLs
   - Configure production environment variables

## Support

- **Issues:** Report bugs on GitHub
- **Documentation:** See README.md for architecture details
- **Community:** Join discussions in GitHub Discussions

---

Happy dependency migration! 🚀


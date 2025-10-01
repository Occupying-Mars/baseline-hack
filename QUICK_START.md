# Quick Start Guide - Test Migration Agent

## 🚀 Test the Full Migration Flow (5 minutes)

### Step 1: Get OpenAI API Key (Required)

1. Go to https://platform.openai.com/api-keys
2. Create a new API key
3. Add to `.env.local`:
   ```env
   OPENAI_API_KEY=sk-proj-xxxxx
   ```

### Step 2: Get Firecrawl API Key (Optional but Recommended)

1. Go to https://firecrawl.dev
2. Sign up and get API key
3. Add to `.env.local`:
   ```env
   FIRECRAWL_API_KEY=fc-xxxxx
   ```
   *(If you skip this, DepSync will use OpenAI for scraping - still works!)*

### Step 3: Create Test Repository

```bash
# Create a simple test repo with OLD Next.js
mkdir test-depsync-migration
cd test-depsync-migration

npm init -y

# Install OLD version
npm install next@13.0.0 react@18.0.0 react-dom@18.0.0

# Create a test page
mkdir pages
cat > pages/index.js << 'EOF'
import { useRouter } from 'next/router';

export default function Home() {
  const router = useRouter();
  return (
    <div>
      <h1>Test Migration</h1>
      <button onClick={() => router.push('/about')}>
        Go to About
      </button>
    </div>
  );
}
EOF

# Initialize git
git init
git add .
git commit -m "Initial with Next.js 13"

# Push to GitHub
git remote add origin https://github.com/YOUR_USERNAME/test-depsync-migration.git
git branch -M main
git push -u origin main
```

### Step 4: Connect Repo in DepSync

1. Open http://localhost:3000
2. Sign in with GitHub
3. Click "Connect Your First Repository"
4. Select `test-depsync-migration`
5. Click "Connect"

### Step 5: Trigger Migration

1. In the dashboard, you'll see your connected repo
2. Click the purple **"Test Migration"** button
3. Enter:
   - Package: `next`
   - Old Version: `13.0.0`
   - New Version: `14.0.0`
4. Click **"Generate PR"**

### Step 6: Watch the Magic ✨

The agent will:
1. 🔍 Find Next.js 13→14 migration docs (via Firecrawl or OpenAI)
2. 📄 Scrape breaking changes
3. 🤖 Analyze your `pages/index.js` file
4. 🔧 Suggest fixes (e.g., router changes in Next 14)
5. 🌿 Create branch: `depsync/next-13.0.0-to-14.0.0-{timestamp}`
6. 💾 Commit code changes
7. 🚀 **Open PR on GitHub**

### Step 7: Check the PR

Go to: `https://github.com/YOUR_USERNAME/test-depsync-migration/pulls`

You should see a PR with:
- ✅ Migration guide
- ✅ Breaking changes explained
- ✅ Code changes applied
- ✅ Testing recommendations
- ✅ Rollback instructions

## ⚡ Expected Result

The PR will show something like:

```markdown
## 🔄 Dependency Migration: next 13.0.0 → 14.0.0

### Summary
This PR migrates next from 13.0.0 to 14.0.0, addressing X breaking changes.

### 🚨 Breaking Changes Addressed

#### 1. Router API Changes
- Old: `useRouter()` from 'next/router'
- New: `useRouter()` from 'next/navigation' in app router
...

### 📝 Files Modified
- pages/index.js (2 changes)
  - Line 1: Import statement updated
  - Line 5: Router usage modernized

### Confidence Score: 85/100
```

## 🎯 Success Criteria

- ✅ Branch created successfully
- ✅ Code changes committed
- ✅ PR opened on GitHub
- ✅ PR has detailed description
- ✅ Inline comments added

## 💡 Pro Tips

- Start with simple packages (Next.js, React, Express)
- Check console for detailed logs
- First run might be slow (scraping docs)
- Test with repos that have 5-10 files max

## 🐛 Troubleshooting

**"No OpenAI API key"**
- Add `OPENAI_API_KEY` to `.env.local`
- Restart dev server

**"Failed to scrape documentation"**
- Add `FIRECRAWL_API_KEY` for better scraping
- Or it will fallback to OpenAI (slightly slower)

**"No affected files found"**
- Your code might not use the deprecated APIs
- Try a different package with known breaking changes

## Next Steps

Once this works, the webhook will auto-trigger on real dependency changes! 🎉


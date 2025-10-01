# Testing Migration PR Generation

## Quick Test Setup

### 1. Create a Test Repository

```bash
# Create a new repo on GitHub with an old Next.js version
mkdir test-migration
cd test-migration
npm init -y

# Install an OLD version
npm install next@13.0.0 react@18.0.0 react-dom@18.0.0

git init
git add .
git commit -m "Initial commit with old dependencies"
git remote add origin https://github.com/YOUR_USERNAME/test-migration.git
git push -u origin main
```

### 2. Connect the Repo in DepSync

1. Go to your dashboard
2. Click "Add Repo"
3. Select `test-migration`
4. Click "Connect"

### 3. Test Migration Options

#### Option A: Manual Trigger (Use This!)

Add this to your `package.json` test section in the test repo:

```json
{
  "dependencies": {
    "next": "14.0.0"  // Updated version
  }
}
```

Then in DepSync dashboard, you'll see a "Test Migration" button (I'll add it next).

#### Option B: Via Webhook (Production)

1. Push dependency update to GitHub
2. Webhook triggers automatically
3. DepSync creates PR

## Expected PR Output

The PR will include:
- ✅ Branch: `depsync/next-13.0.0-to-14.0.0-{timestamp}`
- ✅ Title: `chore: migrate next 13.0.0 → 14.0.0`
- ✅ Description with:
  - Breaking changes
  - Affected files
  - Code changes
  - Testing recommendations
  - Rollback instructions
- ✅ Code changes applied
- ✅ Inline comments on changed lines
- ✅ Labels: `depsync`, `dependency-update`, `automated-pr`

## Test with These Packages

Good test cases:
- **Next.js**: 13.0.0 → 14.0.0 (major breaking changes)
- **React**: 17.0.0 → 18.0.0 (render API changes)
- **Express**: 4.x → 5.x (major changes)

## Check Results

1. Go to your test repo on GitHub
2. Check Pull Requests
3. Review the generated PR
4. Check if code changes make sense
5. Verify documentation links


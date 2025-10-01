# DepSync - Automated Dependency Migration Assistant

## Executive Summary
DepSync monitors your repositories for dependency updates and automatically generates migration PRs with context-aware code changes, migration guides, and rollback instructions.

---

## System Architecture

### Core Components

1. **Web Platform (Next.js + Convex + BetterAuth)**
2. **GitHub Integration Layer**
3. **Documentation Intelligence Engine (Firecrawl + OpenAI)**
4. **Code Analysis Engine (OpenAI + AST Parsing)**
5. **Knowledge Base (Inkeep + Convex)**
6. **Notification System (Resend)**

---

## Detailed Technical Flow

### Phase 1: User Onboarding

#### 1.1 Authentication & Setup
**Tools Used:** BetterAuth, Convex

**Flow:**
1. User lands on platform
2. BetterAuth handles GitHub OAuth
   - Scopes needed: `repo`, `read:user`, `write:repo_hook`
3. After OAuth, store in Convex:
   ```typescript
   {
     userId: string,
     githubAccessToken: encrypted(string),
     githubUsername: string,
     email: string,
     preferences: {
       notificationEmail: string,
       autoMergeSafePRs: boolean,
       reviewersToTag: string[]
     }
   }
   ```

#### 1.2 Repository Selection
**Tools Used:** GitHub API, Convex

**Flow:**
1. Fetch all user's repos via GitHub API
2. Display repos with metadata:
   - Language
   - Last commit date
   - Detected package managers (package.json, requirements.txt, go.mod, etc.)
3. User selects repos to monitor
4. Store in Convex:
   ```typescript
   {
     repoId: string,
     userId: string,
     fullName: "username/repo",
     defaultBranch: "main",
     packageManager: "npm" | "pnpm" | "yarn" | "pip" | "go",
     monitoredDependencies: string[], // optional: specific deps to watch
     webhookId: string,
     isActive: boolean
   }
   ```

#### 1.3 Webhook Installation
**Tools Used:** GitHub API, Convex

**Flow:**
1. Install GitHub webhook for selected repos
2. Webhook events to monitor:
   - `push` (to detect package.json changes)
   - `pull_request` (to track if our PRs get merged/closed)
3. Webhook payload URL: `https://yourdomain.com/api/webhooks/github`
4. Store webhook secret in Convex for verification

---

### Phase 2: Dependency Change Detection

#### 2.1 Webhook Trigger
**Tools Used:** Next.js API Routes, Convex

**Flow:**
1. GitHub webhook fires on `push` event
2. Verify webhook signature using stored secret
3. Extract changed files from payload
4. Check if any dependency files changed:
   - `package.json`, `package-lock.json`
   - `requirements.txt`, `Pipfile`
   - `go.mod`, `Cargo.toml`, etc.

#### 2.2 Dependency Diff Analysis
**Tools Used:** Convex, OpenAI

**Flow:**
1. Fetch previous version of dependency file from Convex cache
2. Parse both versions to extract:
   ```typescript
   {
     added: Array<{name: string, version: string}>,
     removed: Array<{name: string, version: string}>,
     updated: Array<{
       name: string,
       oldVersion: string,
       newVersion: string,
       semverChange: "major" | "minor" | "patch"
     }>
   }
   ```
3. Store diff in Convex with status: "detected"
4. Trigger migration analysis job

---

### Phase 3: Documentation Intelligence

#### 3.1 Documentation Discovery
**Tools Used:** Firecrawl, OpenAI

**For each updated dependency:**

**Step 1: Find Official Documentation**
```typescript
// Use OpenAI to generate likely doc URLs
const docSources = await openai.chat.completions.create({
  model: "gpt-4",
  messages: [{
    role: "system",
    content: "You are a documentation URL expert. Given a package name and versions, return likely documentation URLs."
  }, {
    role: "user",
    content: `Package: ${packageName}
Old version: ${oldVersion}
New version: ${newVersion}

Return JSON array of URLs to check:
1. Official migration guide
2. Changelog/release notes
3. Breaking changes documentation
4. API reference
5. GitHub releases page`
  }],
  response_format: { type: "json_object" }
});

// Example output:
{
  "urls": [
    "https://nextjs.org/docs/upgrading/from-13-to-14",
    "https://github.com/vercel/next.js/releases/tag/v14.0.0",
    "https://nextjs.org/docs/app/building-your-application/upgrading/version-14"
  ]
}
```

**Step 2: Scrape Documentation**
```typescript
// Use Firecrawl to extract clean content
const scrapedDocs = await Promise.all(
  urls.map(async (url) => {
    const result = await firecrawl.scrapeUrl(url, {
      formats: ['markdown', 'html'],
      onlyMainContent: true,
      includeTags: ['article', 'main', 'pre', 'code'],
      excludeTags: ['nav', 'footer', 'aside']
    });
    
    return {
      url,
      content: result.markdown,
      title: result.metadata.title,
      scrapedAt: new Date()
    };
  })
);
```

**Step 3: Store in Convex**
```typescript
{
  dependencyName: string,
  oldVersion: string,
  newVersion: string,
  documentation: Array<{
    url: string,
    content: string,
    type: "migration_guide" | "changelog" | "breaking_changes" | "api_docs",
    scrapedAt: timestamp
  }>,
  processingStatus: "scraped"
}
```

#### 3.2 Extract Breaking Changes
**Tools Used:** OpenAI

**Prompt Engineering:**
```typescript
const breakingChanges = await openai.chat.completions.create({
  model: "gpt-4-turbo-preview",
  messages: [{
    role: "system",
    content: `You are an expert at analyzing software documentation for breaking changes.
Extract ONLY breaking changes, deprecations, and required migrations.
Ignore new features, bug fixes, and performance improvements unless they require code changes.

Return JSON with this structure:
{
  "breakingChanges": [
    {
      "category": "api_removal" | "api_change" | "behavior_change" | "config_change",
      "severity": "critical" | "high" | "medium" | "low",
      "oldPattern": "code pattern that no longer works",
      "newPattern": "replacement code pattern",
      "explanation": "why this changed",
      "affectedAPIs": ["list of functions/classes/modules affected"],
      "migrationSteps": ["step by step migration guide"],
      "codeExample": {
        "before": "old code",
        "after": "new code"
      }
    }
  ],
  "deprecations": [
    {
      "api": "deprecated API name",
      "replacement": "new API to use",
      "removalVersion": "version when it will be removed",
      "urgency": "immediate" | "soon" | "planned"
    }
  ]
}
`
  }, {
    role: "user",
    content: `Package: ${packageName}
Version: ${oldVersion} → ${newVersion}

Documentation:
${scrapedDocs.map(doc => `
=== ${doc.title} (${doc.url}) ===
${doc.content}
`).join('\n\n')}

Extract breaking changes and deprecations.`
  }],
  response_format: { type: "json_object" }
});
```

**Store in Convex:**
```typescript
{
  dependencyName: string,
  versions: { old: string, new: string },
  breakingChanges: [...],
  deprecations: [...],
  analyzedAt: timestamp,
  processingStatus: "analyzed"
}
```

---

### Phase 4: Codebase Analysis

#### 4.1 Clone Repository
**Tools Used:** GitHub API, Convex

**Flow:**
1. Use GitHub API to fetch repository tree
2. Download only relevant files:
   - All files matching monitored languages (`.js`, `.ts`, `.tsx`, `.py`, etc.)
   - Config files
   - Exclude: `node_modules`, `.git`, `dist`, `build`
3. Store file contents temporarily in Convex with TTL

#### 4.2 Detect Usage Patterns
**Tools Used:** OpenAI, AST Parsing

**For each breaking change, scan codebase:**

```typescript
// Step 1: Fast grep-like search
const potentialMatches = codeFiles.filter(file => {
  // Quick string search for affected APIs
  return breakingChange.affectedAPIs.some(api => 
    file.content.includes(api)
  );
});

// Step 2: Deep analysis with OpenAI
const affectedFiles = await Promise.all(
  potentialMatches.map(async (file) => {
    const analysis = await openai.chat.completions.create({
      model: "gpt-4-turbo-preview",
      messages: [{
        role: "system",
        content: `You are a code analysis expert. Analyze if this file is affected by the breaking change.

Return JSON:
{
  "isAffected": boolean,
  "affectedLines": [
    {
      "lineNumber": number,
      "currentCode": "exact line of code",
      "issue": "why this is broken",
      "suggestedFix": "replacement code",
      "confidence": "high" | "medium" | "low"
    }
  ],
  "imports": ["list of imports from this package"],
  "reasoning": "explanation of analysis"
}
`
      }, {
        role: "user",
        content: `File: ${file.path}

Breaking Change:
${JSON.stringify(breakingChange, null, 2)}

Code:
${file.content}

Analyze if this file is affected and suggest fixes.`
      }],
      response_format: { type: "json_object" }
    });
    
    return {
      filePath: file.path,
      ...analysis
    };
  })
);

// Filter to only truly affected files
const filesToUpdate = affectedFiles.filter(f => f.isAffected);
```

**Store in Convex:**
```typescript
{
  migrationJobId: string,
  dependencyName: string,
  affectedFiles: Array<{
    path: string,
    changes: Array<{
      lineNumber: number,
      oldCode: string,
      newCode: string,
      reason: string,
      confidence: string
    }>
  }>,
  processingStatus: "code_analyzed"
}
```

---

### Phase 5: Generate Migration PR

#### 5.1 Create Branch
**Tools Used:** GitHub API

```typescript
// Create new branch
const branchName = `depsync/${packageName}-${oldVersion}-to-${newVersion}-${Date.now()}`;

await octokit.git.createRef({
  owner,
  repo,
  ref: `refs/heads/${branchName}`,
  sha: baseBranchSHA
});
```

#### 5.2 Apply Code Changes
**Tools Used:** GitHub API

```typescript
// For each affected file, update content
for (const file of affectedFiles) {
  let updatedContent = file.originalContent;
  
  // Apply changes in reverse order (bottom to top) to preserve line numbers
  const sortedChanges = file.changes.sort((a, b) => b.lineNumber - a.lineNumber);
  
  for (const change of sortedChanges) {
    updatedContent = replaceLineInFile(
      updatedContent,
      change.lineNumber,
      change.newCode
    );
  }
  
  // Commit file change
  await octokit.repos.createOrUpdateFileContents({
    owner,
    repo,
    path: file.path,
    message: `chore: migrate ${file.path} for ${packageName} ${newVersion}`,
    content: Buffer.from(updatedContent).toString('base64'),
    branch: branchName,
    sha: file.currentSHA
  });
}
```

#### 5.3 Generate PR Description
**Tools Used:** OpenAI

```typescript
const prDescription = await openai.chat.completions.create({
  model: "gpt-4-turbo-preview",
  messages: [{
    role: "system",
    content: `Generate a comprehensive PR description for a dependency migration.
Include:
1. Summary of what changed
2. Breaking changes addressed
3. Files modified with explanations
4. Testing recommendations
5. Rollback instructions
6. Links to relevant documentation

Use markdown formatting. Be concise but thorough.`
  }, {
    role: "user",
    content: `Package: ${packageName}
Old version: ${oldVersion}
New version: ${newVersion}

Breaking Changes:
${JSON.stringify(breakingChanges, null, 2)}

Files Modified:
${affectedFiles.map(f => `- ${f.path}: ${f.changes.length} changes`).join('\n')}

Migration Context:
${migrationContext}

Generate PR description.`
  }]
});

// Example output structure:
const prBody = `
## 🔄 Dependency Migration: ${packageName} ${oldVersion} → ${newVersion}

### Summary
This PR migrates ${packageName} from ${oldVersion} to ${newVersion}, addressing ${breakingChanges.length} breaking changes.

### 🚨 Breaking Changes Addressed

${breakingChanges.map((bc, i) => `
#### ${i + 1}. ${bc.category}: ${bc.explanation}

**Severity:** ${bc.severity}

**What Changed:**
\`\`\`diff
- ${bc.oldPattern}
+ ${bc.newPattern}
\`\`\`

**Affected Files:**
${bc.affectedFiles.map(f => `- [\`${f}\`](${f.url})`).join('\n')}
`).join('\n')}

### 📝 Files Modified

${affectedFiles.map(f => `
- **${f.path}** (${f.changes.length} changes)
  ${f.changes.map(c => `  - Line ${c.lineNumber}: ${c.reason}`).join('\n')}
`).join('\n')}

### 🧪 Testing Recommendations

1. Run full test suite: \`npm test\`
2. Test specific areas:
${testingRecommendations.map(t => `   - ${t}`).join('\n')}
3. Manual testing:
${manualTests.map(t => `   - ${t}`).join('\n')}

### 📚 Documentation References

${docsReferences.map(doc => `- [${doc.title}](${doc.url})`).join('\n')}

### ⏮️ Rollback Instructions

If this breaks something:
\`\`\`bash
# Revert the dependency
npm install ${packageName}@${oldVersion}

# Or revert this PR
git revert <commit-hash>
\`\`\`

### 🤖 Generated by DepSync
This migration was automatically generated by analyzing:
- ${scrapedDocs.length} documentation sources
- ${affectedFiles.length} files in your codebase
- ${breakingChanges.length} breaking changes

**Confidence Score:** ${confidenceScore}/100

---
**⚠️ Please review carefully before merging!**
`;
```

#### 5.4 Create Pull Request
**Tools Used:** GitHub API

```typescript
const pr = await octokit.pulls.create({
  owner,
  repo,
  title: `chore: migrate ${packageName} ${oldVersion} → ${newVersion}`,
  head: branchName,
  base: defaultBranch,
  body: prBody,
  draft: confidenceScore < 80 // Make draft if low confidence
});

// Add labels
await octokit.issues.addLabels({
  owner,
  repo,
  issue_number: pr.number,
  labels: ['depsync', 'dependency-update', 'automated-pr']
});

// Request reviewers if specified
if (userPreferences.reviewersToTag.length > 0) {
  await octokit.pulls.requestReviewers({
    owner,
    repo,
    pull_number: pr.number,
    reviewers: userPreferences.reviewersToTag
  });
}

// Add inline comments on changed lines
for (const file of affectedFiles) {
  for (const change of file.changes) {
    await octokit.pulls.createReviewComment({
      owner,
      repo,
      pull_number: pr.number,
      body: `🤖 **DepSync Migration Note**\n\n${change.reason}\n\n**Confidence:** ${change.confidence}\n\n[📖 Documentation](${change.docUrl})`,
      commit_id: latestCommitSHA,
      path: file.path,
      line: change.lineNumber
    });
  }
}
```

**Store PR in Convex:**
```typescript
{
  prId: string,
  migrationJobId: string,
  repoId: string,
  prNumber: number,
  prUrl: string,
  packageName: string,
  versions: { old: string, new: string },
  status: "open" | "merged" | "closed",
  confidenceScore: number,
  createdAt: timestamp,
  affectedFilesCount: number,
  breakingChangesCount: number
}
```

---

### Phase 6: Knowledge Base Integration

#### 6.1 Feed Data to Inkeep
**Tools Used:** Inkeep, Convex

**Purpose:** Build a searchable knowledge base of all migrations

**Data to ingest:**
```typescript
// Send to Inkeep after each successful migration
await inkeep.ingestDocuments([
  {
    id: `migration-${migrationJobId}`,
    type: "migration",
    title: `${packageName} ${oldVersion} → ${newVersion}`,
    content: `
# Migration: ${packageName} ${oldVersion} → ${newVersion}

## Breaking Changes
${breakingChanges.map(bc => `
### ${bc.category}
- Old: ${bc.oldPattern}
- New: ${bc.newPattern}
- Files affected: ${bc.affectedFiles.join(', ')}
`).join('\n')}

## Code Changes Applied
${affectedFiles.map(f => `
File: ${f.path}
Changes: ${f.changes.length}
${f.changes.map(c => `- Line ${c.lineNumber}: ${c.reason}`).join('\n')}
`).join('\n')}

## Outcome
- PR: ${prUrl}
- Status: ${prStatus}
- Time taken: ${timeTaken}
- Confidence: ${confidenceScore}%

## Documentation Sources
${docsReferences.map(d => `- ${d.title}: ${d.url}`).join('\n')}
`,
    metadata: {
      packageName,
      oldVersion,
      newVersion,
      repoName: repo.fullName,
      prNumber,
      timestamp: Date.now(),
      success: prStatus === 'merged'
    }
  }
]);
```

#### 6.2 Build AI Chat Assistant
**Tools Used:** Inkeep

**Features to implement:**

```typescript
// Inkeep AI agent configuration
const aiAgent = await inkeep.createAgent({
  name: "DepSync Migration Assistant",
  purpose: "Help developers with dependency migrations",
  instructions: `
You are an expert at dependency migrations. Answer questions using:
1. Our historical migration data
2. Official documentation we've scraped
3. Patterns from successful past migrations

Always cite specific PRs, file changes, and documentation sources.
If asked about a migration we haven't done, search our docs and provide guidance.
  `,
  dataSources: [
    "migrations", // Our migration history
    "documentation", // Scraped docs
    "breaking-changes" // Extracted breaking changes
  ]
});

// Example queries the agent can answer:
// - "How did we handle the Next.js 13 → 14 migration?"
// - "What breaking changes affect authentication in Stripe v11?"
// - "Show me all migrations that touched the payments module"
// - "What's the typical time to migrate from React 17 to 18?"
```

**Embed in UI:**
```typescript
// In your Next.js app
<InkeepChatButton
  aiAgent={aiAgent}
  placeholder="Ask about migrations..."
  position="bottom-right"
  contextualHints={{
    currentRepo: repo.fullName,
    recentMigrations: recentMigrations.map(m => ({
      package: m.packageName,
      version: `${m.oldVersion} → ${m.newVersion}`
    }))
  }}
/>
```

---

### Phase 7: Notification System

#### 7.1 Email Notifications
**Tools Used:** Resend, Convex

**Trigger points:**
1. Dependency change detected
2. Migration analysis complete
3. PR created
4. PR merged/closed
5. Migration failed

**Email templates:**

**Template 1: Dependency Detected**
```typescript
await resend.emails.send({
  from: 'DepSync <notifications@depsync.dev>',
  to: user.preferences.notificationEmail,
  subject: `[${repo.name}] Dependency update detected: ${packageName}`,
  react: DependencyDetectedEmail({
    repoName: repo.fullName,
    packageName,
    oldVersion,
    newVersion,
    semverChange: 'major', // or minor/patch
    dashboardUrl: `https://depsync.dev/migrations/${migrationJobId}`
  })
});

// React email component
function DependencyDetectedEmail({ repoName, packageName, oldVersion, newVersion, semverChange, dashboardUrl }) {
  return (
    <Html>
      <Head />
      <Preview>Dependency update detected in {repoName}</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>🔔 Dependency Update Detected</Heading>
          
          <Text style={text}>
            <strong>{packageName}</strong> was updated in <strong>{repoName}</strong>
          </Text>
          
          <Section style={versionBox}>
            <Text style={version}>{oldVersion} → {newVersion}</Text>
            <Text style={badge(semverChange)}>{semverChange.toUpperCase()} update</Text>
          </Section>
          
          <Text style={text}>
            DepSync is analyzing the migration requirements. You'll receive another email when the PR is ready.
          </Text>
          
          <Button href={dashboardUrl} style={button}>
            View Migration Dashboard
          </Button>
        </Container>
      </Body>
    </Html>
  );
}
```

**Template 2: PR Created**
```typescript
await resend.emails.send({
  from: 'DepSync <notifications@depsync.dev>',
  to: user.preferences.notificationEmail,
  subject: `[${repo.name}] Migration PR ready: ${packageName} ${newVersion}`,
  react: PRCreatedEmail({
    repoName: repo.fullName,
    packageName,
    versions: { old: oldVersion, new: newVersion },
    prUrl,
    prNumber,
    stats: {
      breakingChanges: breakingChanges.length,
      filesModified: affectedFiles.length,
      confidenceScore,
      estimatedReviewTime: '10 minutes'
    },
    preview: {
      keyChanges: affectedFiles.slice(0, 3).map(f => ({
        file: f.path,
        changes: f.changes.length
      })),
      criticalIssues: breakingChanges.filter(bc => bc.severity === 'critical')
    }
  })
});

// React email component
function PRCreatedEmail({ repoName, packageName, versions, prUrl, prNumber, stats, preview }) {
  return (
    <Html>
      <Head />
      <Preview>Migration PR #{prNumber} is ready for review</Preview>
      <Body style={main}>
        <Container style={container}>
          <Heading style={h1}>✅ Migration PR Ready!</Heading>
          
          <Text style={text}>
            DepSync has analyzed <strong>{packageName}</strong> and created a migration PR.
          </Text>
          
          <Section style={statsBox}>
            <Row>
              <Column>
                <Text style={statLabel}>Breaking Changes</Text>
                <Text style={statValue}>{stats.breakingChanges}</Text>
              </Column>
              <Column>
                <Text style={statLabel}>Files Modified</Text>
                <Text style={statValue}>{stats.filesModified}</Text>
              </Column>
              <Column>
                <Text style={statLabel}>Confidence</Text>
                <Text style={statValue}>{stats.confidenceScore}%</Text>
              </Column>
            </Row>
          </Section>
          
          <Heading style={h2}>Key Changes Preview</Heading>
          {preview.keyChanges.map(change => (
            <Section style={changeItem} key={change.file}>
              <Text style={fileName}>{change.file}</Text>
              <Text style={changeCount}>{change.changes} changes</Text>
            </Section>
          ))}
          
          {preview.criticalIssues.length > 0 && (
            <>
              <Heading style={h2}>⚠️ Critical Issues</Heading>
              {preview.criticalIssues.map((issue, i) => (
                <Section style={criticalBox} key={i}>
                  <Text style={criticalText}>{issue.explanation}</Text>
                </Section>
              ))}
            </>
          )}
          
          <Button href={prUrl} style={button}>
            Review PR #{prNumber}
          </Button>
          
          <Text style={footnote}>
            Estimated review time: {stats.estimatedReviewTime}
          </Text>
        </Container>
      </Body>
    </Html>
  );
}
```

**Template 3: Migration Success**
```typescript
await resend.emails.send({
  from: 'DepSync <notifications@depsync.dev>',
  to: user.preferences.notificationEmail,
  subject: `[${repo.name}] ✅ Migration complete: ${packageName}`,
  react: MigrationSuccessEmail({
    repoName: repo.fullName,
    packageName,
    versions: { old: oldVersion, new: newVersion },
    prUrl,
    mergedBy: pr.mergedBy,
    timeTaken: '2 hours',
    impact: {
      linesChanged: 247,
      filesModified: 12,
      testsRun: 150,
      testsPassed: 150
    },
    learnings: [
      "Authentication middleware needed manual review",
      "API route handlers required await keywords",
      "Server components migration was automatic"
    ]
  })
});
```

#### 7.2 In-App Notifications
**Tools Used:** Convex (real-time)

```typescript
// Convex mutation to create notification
export const createNotification = mutation({
  args: {
    userId: v.string(),
    type: v.string(),
    title: v.string(),
    message: v.string(),
    metadata: v.any()
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("notifications", {
      ...args,
      read: false,
      createdAt: Date.now()
    });
  }
});

// React component with real-time updates
function NotificationBell() {
  const notifications = useQuery(api.notifications.getUnread);
  
  return (
    <button>
      <BellIcon />
      {notifications?.length > 0 && (
        <span className="badge">{notifications.length}</span>
      )}
    </button>
  );
}
```

---

### Phase 8: Dashboard & Monitoring

#### 8.1 Migration Dashboard
**Tools Used:** Convex (real-time), Next.js

**Key metrics to display:**

```typescript
// Convex query
export const getDashboardStats = query({
  args: { userId: v.string() },
  handler: async (ctx, args) => {
    const migrations = await ctx.db
      .query("migrations")
      .filter(q => q.eq(q.field("userId"), args.userId))
      .collect();
    
    return {
      total: migrations.length,
      successful: migrations.filter(m => m.status === "merged").length,
      inProgress: migrations.filter(m => m.status === "open").length,
      failed: migrations.filter(m => m.status === "failed").length,
      avgConfidenceScore: average(migrations.map(m => m.confidenceScore)),
      avgTimeTaken: average(migrations.map(m => m.timeTaken)),
      topPackages: groupBy(migrations, 'packageName'),
      recentActivity: migrations.slice(0, 10)
    };
  }
});
```

**UI Components:**

1. **Overview Cards**
   - Total migrations
   - Success rate
   - Time saved estimate
   - Active PRs

2. **Migration Timeline**
   - Real-time updates via Convex
   - Status: Detected → Analyzing → PR Created → Merged

3. **Repository Grid**
   - List of monitored repos
   - Last migration date
   - Pending updates
   - Health score

4. **Migration History**
   - Searchable/filterable table
   - Click to view details
   - Replay migration logic

#### 8.2 Migration Detail View

**Show for each migration:**
- Dependency info (name, versions, semver change)
- Timeline with timestamps
- Breaking changes detected
- Files analyzed
- Code changes made
- PR link and status
- Documentation references
- AI agent chat (ask questions about this migration)
- Rollback button (if needed)

---

## Database Schema (Convex)

```typescript
// schema.ts

import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    githubId: v.string(),
    githubUsername: v.string(),
    email: v.string(),
    githubAccessToken: v.string(), // Encrypted
    preferences: v.object({
      notificationEmail: v.string(),
      autoMergeSafePRs: v.boolean(),
      reviewersToTag: v.array(v.string())
    }),
    createdAt: v.number()
  }).index("by_github_id", ["githubId"]),

  repositories: defineTable({
    userId: v.id("users"),
    githubRepoId: v.number(),
    fullName: v.string(), // "owner/repo"
    defaultBranch: v.string(),
    packageManager: v.string(),
    monitoredDependencies: v.array(v.string()),
    webhookId: v.string(),
    webhookSecret: v.string(),
    isActive: v.boolean(),
    lastChecked: v.number()
  }).index("by_user", ["userId"])
    .index("by_github_repo", ["githubRepoId"]),

  migrations: defineTable({
    userId: v.id("users"),
    repoId: v.id("repositories"),
    packageName: v.string(),
    oldVersion: v.string(),
    newVersion: v.string(),
    semverChange: v.string(), // "major" | "minor" | "patch"
    status: v.string(),
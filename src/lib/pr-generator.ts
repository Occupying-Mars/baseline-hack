import OpenAI from "openai";
import { Octokit } from "@octokit/rest";
import { CodeAnalysisEngine, AffectedFile } from "./code-analysis";
import { BreakingChange, DocumentationSource } from "./documentation";

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

export interface MigrationContext {
  packageName: string;
  oldVersion: string;
  newVersion: string;
  breakingChanges: BreakingChange[];
  affectedFiles: AffectedFile[];
  documentation: DocumentationSource[];
  confidenceScore: number;
}

export class PRGenerator {
  private octokit: Octokit;
  private codeAnalysis: CodeAnalysisEngine;

  constructor(accessToken: string) {
    this.octokit = new Octokit({
      auth: accessToken,
    });
    this.codeAnalysis = new CodeAnalysisEngine(accessToken);
  }

  async createMigrationPR(
    owner: string,
    repo: string,
    context: MigrationContext
  ): Promise<{ prNumber: number; prUrl: string; branchName: string }> {
    // Create branch
    const branchName = `depsync/${context.packageName}-${context.oldVersion}-to-${context.newVersion}-${Date.now()}`;
    const baseBranch = await this.getDefaultBranch(owner, repo);
    
    await this.createBranch(owner, repo, branchName, baseBranch);

    // Apply code changes
    await this.applyCodeChanges(owner, repo, branchName, context.affectedFiles, context.packageName, context.newVersion);

    // Generate PR description
    const prDescription = await this.generatePRDescription(context);

    // Create PR
    const pr = await this.octokit.pulls.create({
      owner,
      repo,
      title: `chore: migrate ${context.packageName} ${context.oldVersion} → ${context.newVersion}`,
      head: branchName,
      base: baseBranch,
      body: prDescription,
      draft: context.confidenceScore < 80, // Make draft if low confidence
    });

    // Add labels
    await this.octokit.issues.addLabels({
      owner,
      repo,
      issue_number: pr.data.number,
      labels: ["depsync", "dependency-update", "automated-pr"],
    });

    // Add inline comments
    await this.addInlineComments(owner, repo, pr.data.number, context.affectedFiles);

    return {
      prNumber: pr.data.number,
      prUrl: pr.data.html_url,
      branchName,
    };
  }

  private async getDefaultBranch(owner: string, repo: string): Promise<string> {
    const { data: repoData } = await this.octokit.repos.get({
      owner,
      repo,
    });
    return repoData.default_branch;
  }

  private async createBranch(owner: string, repo: string, branchName: string, baseBranch: string): Promise<void> {
    const { data: baseRef } = await this.octokit.git.getRef({
      owner,
      repo,
      ref: `heads/${baseBranch}`,
    });

    await this.octokit.git.createRef({
      owner,
      repo,
      ref: `refs/heads/${branchName}`,
      sha: baseRef.object.sha,
    });
  }

  private async applyCodeChanges(
    owner: string,
    repo: string,
    branchName: string,
    affectedFiles: AffectedFile[],
    packageName: string,
    newVersion: string
  ): Promise<void> {
    let hasChanges = false;

    // First, always update package.json with the new version
    await this.updatePackageJson(owner, repo, branchName, packageName, newVersion);
    hasChanges = true;

    // Then apply other code changes
    for (const file of affectedFiles) {
      if (file.affectedLines.length === 0) continue;

      // Get current file content
      const { data: fileData } = await this.octokit.repos.getContent({
        owner,
        repo,
        path: file.filePath,
        ref: branchName,
      });

      if ("content" in fileData) {
        let content = Buffer.from(fileData.content, "base64").toString();
        const lines = content.split("\n");

        // Apply changes in reverse order to preserve line numbers
        const sortedChanges = file.affectedLines.sort((a, b) => b.lineNumber - a.lineNumber);

        for (const change of sortedChanges) {
          if (lines[change.lineNumber - 1] === change.currentCode) {
            lines[change.lineNumber - 1] = change.suggestedFix;
          }
        }

        const updatedContent = lines.join("\n");

        // Only commit if there are actual changes
        if (updatedContent !== content) {
          await this.octokit.repos.createOrUpdateFileContents({
            owner,
            repo,
            path: file.filePath,
            message: `chore: migrate ${file.filePath} for ${packageName} ${newVersion}`,
            content: Buffer.from(updatedContent).toString("base64"),
            branch: branchName,
            sha: fileData.sha,
          });
          hasChanges = true;
        }
      }
    }

    // If no changes were made, create a minimal commit to ensure the branch has commits
    if (!hasChanges) {
      await this.createMinimalCommit(owner, repo, branchName, packageName, newVersion);
    }
  }

  private async updatePackageJson(
    owner: string,
    repo: string,
    branchName: string,
    packageName: string,
    newVersion: string
  ): Promise<void> {
    try {
      // Get current package.json
      const { data: packageJsonData } = await this.octokit.repos.getContent({
        owner,
        repo,
        path: "package.json",
        ref: branchName,
      });

      if ("content" in packageJsonData) {
        const content = Buffer.from(packageJsonData.content, "base64").toString();
        const packageJson = JSON.parse(content);

        // Update the package version
        if (packageJson.dependencies && packageJson.dependencies[packageName]) {
          packageJson.dependencies[packageName] = `^${newVersion}`;
        }
        if (packageJson.devDependencies && packageJson.devDependencies[packageName]) {
          packageJson.devDependencies[packageName] = `^${newVersion}`;
        }

        const updatedContent = JSON.stringify(packageJson, null, 2) + "\n";

        await this.octokit.repos.createOrUpdateFileContents({
          owner,
          repo,
          path: "package.json",
          message: `chore: update ${packageName} to ${newVersion}`,
          content: Buffer.from(updatedContent).toString("base64"),
          branch: branchName,
          sha: packageJsonData.sha,
        });
      }
    } catch (error) {
      console.warn("Failed to update package.json:", error);
    }
  }

  private async createMinimalCommit(
    owner: string,
    repo: string,
    branchName: string,
    packageName: string,
    newVersion: string
  ): Promise<void> {
    try {
      // Create a simple README update to ensure there's a commit
      const readmeContent = `# ${packageName} Migration

This branch contains the migration of ${packageName} from the previous version to ${newVersion}.

## Changes
- Updated ${packageName} to version ${newVersion}
- Applied necessary code changes for compatibility

## Testing
Please test the following areas:
- All functionality that uses ${packageName}
- Check for any breaking changes
- Verify no regressions

Generated by DepSync on ${new Date().toISOString()}
`;

      await this.octokit.repos.createOrUpdateFileContents({
        owner,
        repo,
        path: `MIGRATION_${packageName.toUpperCase()}_${newVersion.replace(/\./g, '_')}.md`,
        message: `chore: add migration documentation for ${packageName} ${newVersion}`,
        content: Buffer.from(readmeContent).toString("base64"),
        branch: branchName,
      });
    } catch (error) {
      console.warn("Failed to create minimal commit:", error);
    }
  }

  private async generatePRDescription(context: MigrationContext): Promise<string> {
    const response = await openai.chat.completions.create({
      model: "gpt-5-nano", // Using gpt-5-nano for faster PR generation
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

Use markdown formatting. Be concise but thorough. make good changes ` 
      }, {
        role: "user",
        content: `Package: ${context.packageName}
Old version: ${context.oldVersion}
New version: ${context.newVersion}

Breaking Changes:
${JSON.stringify(context.breakingChanges, null, 2)}

Files Modified:
${context.affectedFiles.map(f => `- ${f.filePath}: ${f.affectedLines.length} changes`).join('\n')}

Migration Context:
- Confidence Score: ${context.confidenceScore}%
- Documentation Sources: ${context.documentation.length}

Generate PR description.`
      }]
    });

    const baseDescription = response.choices[0].message.content || "";

    // Enhance with structured sections
    return `
## 🔄 Dependency Migration: ${context.packageName} ${context.oldVersion} → ${context.newVersion}

### Summary
This PR migrates ${context.packageName} from ${context.oldVersion} to ${context.newVersion}, addressing ${context.breakingChanges.length} breaking changes.

### 🚨 Breaking Changes Addressed

${context.breakingChanges.map((bc, i) => `
#### ${i + 1}. ${bc.category}: ${bc.explanation}

**Severity:** ${bc.severity}

**What Changed:**
\`\`\`diff
- ${bc.oldPattern}
+ ${bc.newPattern}
\`\`\`

**Affected APIs:** ${bc.affectedAPIs.join(', ')}

**Migration Steps:**
${bc.migrationSteps.map(step => `1. ${step}`).join('\n')}
`).join('\n')}

### 📝 Files Modified

${context.affectedFiles.map(f => `
- **${f.filePath}** (${f.affectedLines.length} changes)
  ${f.affectedLines.map(c => `  - Line ${c.lineNumber}: ${c.issue}`).join('\n')}
`).join('\n')}

### 🧪 Testing Recommendations

1. Run full test suite: \`npm test\`
2. Test specific areas:
   - Authentication flows
   - API endpoints
   - UI components
3. Manual testing:
   - Check all affected features
   - Verify no regressions

### 📚 Documentation References

${context.documentation.map(doc => `- [${doc.title}](${doc.url})`).join('\n')}

### ⏮️ Rollback Instructions

If this breaks something:
\`\`\`bash
# Revert the dependency
npm install ${context.packageName}@${context.oldVersion}

# Or revert this PR
git revert <commit-hash>
\`\`\`

### 🤖 Generated by DepSync
This migration was automatically generated by analyzing:
- ${context.documentation.length} documentation sources
- ${context.affectedFiles.length} files in your codebase
- ${context.breakingChanges.length} breaking changes

**Confidence Score:** ${context.confidenceScore}/100

---
**⚠️ Please review carefully before merging!**

${baseDescription}
`;
  }

  private async addInlineComments(
    owner: string,
    repo: string,
    prNumber: number,
    affectedFiles: AffectedFile[]
  ): Promise<void> {
    const { data: commits } = await this.octokit.pulls.listCommits({
      owner,
      repo,
      pull_number: prNumber,
    });

    const latestCommitSha = commits[commits.length - 1]?.sha;
    if (!latestCommitSha) return;

    for (const file of affectedFiles) {
      for (const change of file.affectedLines) {
        await this.octokit.pulls.createReviewComment({
          owner,
          repo,
          pull_number: prNumber,
          body: `🤖 **DepSync Migration Note**

${change.issue}

**Confidence:** ${change.confidence}

**Reasoning:** ${file.reasoning}`,
          commit_id: latestCommitSha,
          path: file.filePath,
          line: change.lineNumber,
        });
      }
    }
  }
}

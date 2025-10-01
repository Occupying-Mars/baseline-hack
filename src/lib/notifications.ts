import { Resend } from "resend";
import { BreakingChange, DocumentationSource } from "./documentation";
import { AffectedFile } from "./code-analysis";

const resend = new Resend(process.env.RESEND_API_KEY);

export interface NotificationData {
  repoName: string;
  packageName: string;
  oldVersion: string;
  newVersion: string;
  semverChange: "major" | "minor" | "patch";
  dashboardUrl: string;
  prUrl?: string;
  prNumber?: number;
  stats?: {
    breakingChanges: number;
    filesModified: number;
    confidenceScore: number;
    estimatedReviewTime: string;
  };
  preview?: {
    keyChanges: Array<{
      file: string;
      changes: number;
    }>;
    criticalIssues: BreakingChange[];
  };
}

export class NotificationService {
  async sendDependencyDetectedEmail(
    userEmail: string,
    data: NotificationData
  ): Promise<void> {
    await resend.emails.send({
      from: process.env.FROM_EMAIL || 'notifications@depsync.dev',
      to: userEmail,
      subject: `[${data.repoName}] Dependency update detected: ${data.packageName}`,
      html: this.generateDependencyDetectedHTML(data),
    });
  }

  async sendPRCreatedEmail(
    userEmail: string,
    data: NotificationData
  ): Promise<void> {
    await resend.emails.send({
      from: process.env.FROM_EMAIL || 'notifications@depsync.dev',
      to: userEmail,
      subject: `[${data.repoName}] Migration PR ready: ${data.packageName} ${data.newVersion}`,
      html: this.generatePRCreatedHTML(data),
    });
  }

  async sendMigrationSuccessEmail(
    userEmail: string,
    data: NotificationData & {
      mergedBy: string;
      timeTaken: string;
      impact: {
        linesChanged: number;
        filesModified: number;
        testsRun: number;
        testsPassed: number;
      };
      learnings: string[];
    }
  ): Promise<void> {
    await resend.emails.send({
      from: process.env.FROM_EMAIL || 'notifications@depsync.dev',
      to: userEmail,
      subject: `[${data.repoName}] ✅ Migration complete: ${data.packageName}`,
      html: this.generateMigrationSuccessHTML(data),
    });
  }

  private generateDependencyDetectedHTML(data: NotificationData): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Dependency Update Detected</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background-color: #f8fafc; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 32px; }
    .title { font-size: 24px; font-weight: 600; color: #1f2937; margin-bottom: 8px; }
    .subtitle { color: #6b7280; font-size: 16px; }
    .version-box { background: #f3f4f6; border-radius: 6px; padding: 16px; text-align: center; margin: 24px 0; }
    .version { font-size: 18px; font-weight: 600; color: #1f2937; margin-bottom: 8px; }
    .badge { display: inline-block; padding: 4px 12px; border-radius: 4px; font-size: 12px; font-weight: 600; text-transform: uppercase; }
    .badge-major { background: #fef2f2; color: #dc2626; }
    .badge-minor { background: #fffbeb; color: #d97706; }
    .badge-patch { background: #f0fdf4; color: #16a34a; }
    .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 24px; }
    .footer { margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title">🔔 Dependency Update Detected</div>
      <div class="subtitle">DepSync is monitoring your repository</div>
    </div>
    
    <p style="color: #374151; font-size: 16px; line-height: 1.6;">
      <strong>${data.packageName}</strong> was updated in <strong>${data.repoName}</strong>
    </p>
    
    <div class="version-box">
      <div class="version">${data.oldVersion} → ${data.newVersion}</div>
      <span class="badge badge-${data.semverChange}">${data.semverChange.toUpperCase()} update</span>
    </div>
    
    <p style="color: #6b7280; font-size: 14px; line-height: 1.6;">
      DepSync is analyzing the migration requirements. You'll receive another email when the PR is ready.
    </p>
    
    <div style="text-align: center;">
      <a href="${data.dashboardUrl}" class="button">View Migration Dashboard</a>
    </div>
    
    <div class="footer">
      <p>This is an automated message from DepSync</p>
      <p>If you no longer wish to receive these notifications, please update your preferences in the dashboard.</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  private generatePRCreatedHTML(data: NotificationData): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Migration PR Ready</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background-color: #f8fafc; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 32px; }
    .title { font-size: 24px; font-weight: 600; color: #1f2937; margin-bottom: 8px; }
    .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 24px 0; }
    .stat-card { background: #f9fafb; border-radius: 6px; padding: 16px; text-align: center; }
    .stat-label { font-size: 12px; color: #6b7280; text-transform: uppercase; font-weight: 600; margin-bottom: 4px; }
    .stat-value { font-size: 20px; font-weight: 700; color: #1f2937; }
    .section { margin: 24px 0; }
    .section-title { font-size: 18px; font-weight: 600; color: #1f2937; margin-bottom: 12px; }
    .change-item { background: #f9fafb; border-radius: 6px; padding: 12px; margin-bottom: 8px; display: flex; justify-content: space-between; align-items: center; }
    .file-name { font-weight: 600; color: #1f2937; }
    .change-count { color: #6b7280; font-size: 14px; }
    .critical-box { background: #fef2f2; border: 1px solid #fecaca; border-radius: 6px; padding: 12px; margin-bottom: 8px; }
    .critical-text { color: #dc2626; font-weight: 500; }
    .button { display: inline-block; background: #3b82f6; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600; margin-top: 24px; }
    .footer { margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title">✅ Migration PR Ready!</div>
    </div>
    
    <p style="color: #374151; font-size: 16px; line-height: 1.6;">
      DepSync has analyzed <strong>${data.packageName}</strong> and created a migration PR.
    </p>
    
    ${data.stats ? `
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-label">Breaking Changes</div>
        <div class="stat-value">${data.stats.breakingChanges}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Files Modified</div>
        <div class="stat-value">${data.stats.filesModified}</div>
      </div>
      <div class="stat-card">
        <div class="stat-label">Confidence</div>
        <div class="stat-value">${data.stats.confidenceScore}%</div>
      </div>
    </div>
    ` : ''}
    
    ${data.preview ? `
    <div class="section">
      <div class="section-title">Key Changes Preview</div>
      ${data.preview.keyChanges.map(change => `
        <div class="change-item">
          <span class="file-name">${change.file}</span>
          <span class="change-count">${change.changes} changes</span>
        </div>
      `).join('')}
    </div>
    
    ${data.preview.criticalIssues.length > 0 ? `
    <div class="section">
      <div class="section-title">⚠️ Critical Issues</div>
      ${data.preview.criticalIssues.map(issue => `
        <div class="critical-box">
          <div class="critical-text">${issue.explanation}</div>
        </div>
      `).join('')}
    </div>
    ` : ''}
    ` : ''}
    
    <div style="text-align: center;">
      <a href="${data.prUrl}" class="button">Review PR #${data.prNumber}</a>
    </div>
    
    ${data.stats ? `
    <p style="color: #6b7280; font-size: 14px; text-align: center; margin-top: 16px;">
      Estimated review time: ${data.stats.estimatedReviewTime}
    </p>
    ` : ''}
    
    <div class="footer">
      <p>This is an automated message from DepSync</p>
      <p>Please review the PR carefully before merging.</p>
    </div>
  </div>
</body>
</html>
    `;
  }

  private generateMigrationSuccessHTML(data: any): string {
    return `
<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Migration Complete</title>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; margin: 0; padding: 20px; background-color: #f8fafc; }
    .container { max-width: 600px; margin: 0 auto; background: white; border-radius: 8px; padding: 32px; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
    .header { text-align: center; margin-bottom: 32px; }
    .title { font-size: 24px; font-weight: 600; color: #16a34a; margin-bottom: 8px; }
    .impact-grid { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin: 24px 0; }
    .impact-card { background: #f0fdf4; border-radius: 6px; padding: 16px; text-align: center; }
    .impact-label { font-size: 12px; color: #16a34a; text-transform: uppercase; font-weight: 600; margin-bottom: 4px; }
    .impact-value { font-size: 20px; font-weight: 700; color: #15803d; }
    .learning-item { background: #f9fafb; border-radius: 6px; padding: 12px; margin-bottom: 8px; border-left: 3px solid #3b82f6; }
    .footer { margin-top: 32px; padding-top: 24px; border-top: 1px solid #e5e7eb; color: #6b7280; font-size: 14px; text-align: center; }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div class="title">🎉 Migration Complete!</div>
    </div>
    
    <p style="color: #374151; font-size: 16px; line-height: 1.6;">
      Successfully migrated <strong>${data.packageName}</strong> from ${data.oldVersion} to ${data.newVersion} in <strong>${data.repoName}</strong>
    </p>
    
    <div class="impact-grid">
      <div class="impact-card">
        <div class="impact-label">Lines Changed</div>
        <div class="impact-value">${data.impact.linesChanged}</div>
      </div>
      <div class="impact-card">
        <div class="impact-label">Files Modified</div>
        <div class="impact-value">${data.impact.filesModified}</div>
      </div>
      <div class="impact-card">
        <div class="impact-label">Tests Run</div>
        <div class="impact-value">${data.impact.testsRun}</div>
      </div>
      <div class="impact-card">
        <div class="impact-label">Tests Passed</div>
        <div class="impact-value">${data.impact.testsPassed}</div>
      </div>
    </div>
    
    <div style="margin: 24px 0;">
      <h3 style="color: #1f2937; margin-bottom: 12px;">📚 Key Learnings</h3>
      ${data.learnings.map((learning: string) => `
        <div class="learning-item">
          ${learning}
        </div>
      `).join('')}
    </div>
    
    <div style="text-align: center;">
      <a href="${data.prUrl}" class="button" style="display: inline-block; background: #16a34a; color: white; padding: 12px 24px; border-radius: 6px; text-decoration: none; font-weight: 600;">View Merged PR</a>
    </div>
    
    <div class="footer">
      <p>Migration completed in ${data.timeTaken} • Merged by ${data.mergedBy}</p>
      <p>This is an automated message from DepSync</p>
    </div>
  </div>
</body>
</html>
    `;
  }
}

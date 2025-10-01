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
    status: v.string(), // "detected" | "analyzing" | "pr_created" | "merged" | "failed"
    confidenceScore: v.number(),
    affectedFilesCount: v.number(),
    breakingChangesCount: v.number(),
    prNumber: v.optional(v.number()),
    prUrl: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number()
  }).index("by_user", ["userId"])
    .index("by_repo", ["repoId"])
    .index("by_status", ["status"]),

  breakingChanges: defineTable({
    migrationId: v.id("migrations"),
    category: v.string(), // "api_removal" | "api_change" | "behavior_change" | "config_change"
    severity: v.string(), // "critical" | "high" | "medium" | "low"
    oldPattern: v.string(),
    newPattern: v.string(),
    explanation: v.string(),
    affectedAPIs: v.array(v.string()),
    migrationSteps: v.array(v.string()),
    codeExample: v.optional(v.object({
      before: v.string(),
      after: v.string()
    }))
  }).index("by_migration", ["migrationId"]),

  documentation: defineTable({
    migrationId: v.id("migrations"),
    url: v.string(),
    content: v.string(),
    type: v.string(), // "migration_guide" | "changelog" | "breaking_changes" | "api_docs"
    title: v.string(),
    scrapedAt: v.number()
  }).index("by_migration", ["migrationId"]),

  affectedFiles: defineTable({
    migrationId: v.id("migrations"),
    filePath: v.string(),
    changes: v.array(v.object({
      lineNumber: v.number(),
      oldCode: v.string(),
      newCode: v.string(),
      reason: v.string(),
      confidence: v.string()
    }))
  }).index("by_migration", ["migrationId"]),

  notifications: defineTable({
    userId: v.id("users"),
    type: v.string(),
    title: v.string(),
    message: v.string(),
    metadata: v.any(),
    read: v.boolean(),
    createdAt: v.number()
  }).index("by_user", ["userId"])
    .index("by_read", ["read"]),

  webhookEvents: defineTable({
    repoId: v.id("repositories"),
    eventType: v.string(),
    payload: v.any(),
    processed: v.boolean(),
    createdAt: v.number()
  }).index("by_repo", ["repoId"])
    .index("by_processed", ["processed"]),

  migrationJobs: defineTable({
    migrationId: v.id("migrations"),
    status: v.string(), // "pending" | "running" | "completed" | "failed"
    step: v.string(),
    error: v.optional(v.string()),
    startedAt: v.number(),
    completedAt: v.optional(v.number())
  }).index("by_migration", ["migrationId"])
    .index("by_status", ["status"])
});

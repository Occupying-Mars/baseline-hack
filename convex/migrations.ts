import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    userId: v.id("users"),
    repoId: v.id("repositories"),
    packageName: v.string(),
    oldVersion: v.string(),
    newVersion: v.string(),
    semverChange: v.string(),
    status: v.string()
  },
  handler: async (ctx, args) => {
    const migrationId = await ctx.db.insert("migrations", {
      ...args,
      confidenceScore: 0,
      affectedFilesCount: 0,
      breakingChangesCount: 0,
      createdAt: Date.now(),
      updatedAt: Date.now()
    });

    // Create initial migration job
    await ctx.db.insert("migrationJobs", {
      migrationId,
      status: "pending",
      step: "detected",
      startedAt: Date.now()
    });

    return migrationId;
  }
});

export const getByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("migrations")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .collect();
  }
});

export const getByRepo = query({
  args: { repoId: v.id("repositories") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("migrations")
      .withIndex("by_repo", (q) => q.eq("repoId", args.repoId))
      .order("desc")
      .collect();
  }
});

export const getByStatus = query({
  args: { status: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("migrations")
      .withIndex("by_status", (q) => q.eq("status", args.status))
      .collect();
  }
});

export const update = mutation({
  args: {
    migrationId: v.id("migrations"),
    updates: v.object({
      status: v.optional(v.string()),
      confidenceScore: v.optional(v.number()),
      affectedFilesCount: v.optional(v.number()),
      breakingChangesCount: v.optional(v.number()),
      prNumber: v.optional(v.number()),
      prUrl: v.optional(v.string()),
      updatedAt: v.optional(v.number())
    })
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.migrationId, {
      ...args.updates,
      updatedAt: Date.now()
    });
  }
});

export const getById = query({
  args: { migrationId: v.id("migrations") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.migrationId);
  }
});

export const getDashboardStats = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    const migrations = await ctx.db
      .query("migrations")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();

    const total = migrations.length;
    const successful = migrations.filter(m => m.status === "merged").length;
    const inProgress = migrations.filter(m => m.status === "open" || m.status === "analyzing").length;
    const failed = migrations.filter(m => m.status === "failed").length;

    return {
      total,
      successful,
      inProgress,
      failed,
      successRate: total > 0 ? (successful / total) * 100 : 0,
      avgConfidenceScore: total > 0 ? migrations.reduce((sum, m) => sum + m.confidenceScore, 0) / total : 0,
      recentActivity: migrations.slice(0, 10)
    };
  }
});

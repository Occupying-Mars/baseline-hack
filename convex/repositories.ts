import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    userId: v.id("users"),
    githubRepoId: v.number(),
    fullName: v.string(),
    defaultBranch: v.string(),
    packageManager: v.string(),
    monitoredDependencies: v.array(v.string()),
    webhookId: v.string(),
    webhookSecret: v.string()
  },
  handler: async (ctx, args) => {
    const repoId = await ctx.db.insert("repositories", {
      ...args,
      isActive: true,
      lastChecked: Date.now()
    });

    return repoId;
  }
});

export const getByUser = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("repositories")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .collect();
  }
});

export const getByGithubRepo = query({
  args: { githubRepoId: v.number() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("repositories")
      .withIndex("by_github_repo", (q) => q.eq("githubRepoId", args.githubRepoId))
      .first();
  }
});

export const update = mutation({
  args: {
    repoId: v.id("repositories"),
    updates: v.object({
      packageManager: v.optional(v.string()),
      monitoredDependencies: v.optional(v.array(v.string())),
      webhookId: v.optional(v.string()),
      webhookSecret: v.optional(v.string()),
      isActive: v.optional(v.boolean()),
      lastChecked: v.optional(v.number())
    })
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.repoId, args.updates);
  }
});

export const deleteRepo = mutation({
  args: { repoId: v.id("repositories") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.repoId);
  }
});

export const getAll = query({
  handler: async (ctx) => {
    return await ctx.db.query("repositories").collect();
  }
});

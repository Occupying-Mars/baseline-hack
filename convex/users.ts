import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    githubId: v.string(),
    githubUsername: v.string(),
    email: v.string(),
    githubAccessToken: v.string(),
    preferences: v.object({
      notificationEmail: v.string(),
      autoMergeSafePRs: v.boolean(),
      reviewersToTag: v.array(v.string())
    })
  },
  handler: async (ctx, args) => {
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_github_id", (q) => q.eq("githubId", args.githubId))
      .first();

    if (existingUser) {
      return existingUser._id;
    }

    const userId = await ctx.db.insert("users", {
      ...args,
      createdAt: Date.now()
    });

    return userId;
  }
});

export const get = query({
  args: { githubId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_github_id", (q) => q.eq("githubId", args.githubId))
      .first();
  }
});

export const updatePreferences = mutation({
  args: {
    userId: v.id("users"),
    preferences: v.object({
      notificationEmail: v.string(),
      autoMergeSafePRs: v.boolean(),
      reviewersToTag: v.array(v.string())
    })
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.userId, {
      preferences: args.preferences
    });
  }
});

export const getById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  }
});

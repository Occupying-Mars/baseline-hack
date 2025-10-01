import { action, internalQuery, internalMutation } from "./_generated/server";
import { v } from "convex/values";

// Simple auth handler for Convex
export const authHandler = action({
  args: {},
  handler: async (ctx) => {
    return { success: true };
  }
});

export const getUser = internalQuery({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  }
});

export const createUser = internalMutation({
  args: { 
    email: v.string(),
    name: v.string(),
    image: v.string()
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("users", {
      githubId: "temp-" + Date.now(),
      email: args.email,
      githubUsername: args.name,
      githubAccessToken: "",
      preferences: {
        notificationEmail: args.email,
        autoMergeSafePRs: false,
        reviewersToTag: []
      },
      createdAt: Date.now()
    });
  }
});

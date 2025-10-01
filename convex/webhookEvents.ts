import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

export const create = mutation({
  args: {
    repoId: v.number(),
    eventType: v.string(),
    payload: v.any(),
    processed: v.boolean()
  },
  handler: async (ctx, args) => {
    await ctx.db.insert("webhookEvents", {
      repoId: args.repoId as any, // TODO: Fix type mapping
      eventType: args.eventType,
      payload: args.payload,
      processed: args.processed,
      createdAt: Date.now()
    });
  }
});

export const getUnprocessed = query({
  handler: async (ctx) => {
    return await ctx.db
      .query("webhookEvents")
      .withIndex("by_processed", (q) => q.eq("processed", false))
      .collect();
  }
});

export const markAsProcessed = mutation({
  args: { eventId: v.id("webhookEvents") },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.eventId, { processed: true });
  }
});

import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const list = query({
  args: {
    status: v.optional(v.string()),
    platform: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    if (args.status) {
      return await ctx.db
        .query("contentDrafts")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .collect();
    }
    if (args.platform) {
      return await ctx.db
        .query("contentDrafts")
        .withIndex("by_platform", (q) => q.eq("platform", args.platform!))
        .collect();
    }
    return await ctx.db
      .query("contentDrafts")
      .withIndex("by_created")
      .order("desc")
      .collect();
  },
});

export const getByStatus = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("contentDrafts").collect();
    const counts: Record<string, number> = {};
    for (const d of all) {
      counts[d.status] = (counts[d.status] ?? 0) + 1;
    }
    return counts;
  },
});

export const create = mutation({
  args: {
    title: v.string(),
    body: v.optional(v.string()),
    platform: v.string(),
    status: v.optional(v.string()),
    author: v.optional(v.string()),
    scheduledFor: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("contentDrafts", {
      title: args.title,
      body: args.body,
      platform: args.platform,
      status: args.status ?? "draft",
      author: args.author,
      scheduledFor: args.scheduledFor,
      tags: args.tags,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("contentDrafts"),
    title: v.optional(v.string()),
    body: v.optional(v.string()),
    platform: v.optional(v.string()),
    status: v.optional(v.string()),
    author: v.optional(v.string()),
    scheduledFor: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    for (const [k, val] of Object.entries(fields)) {
      if (val !== undefined) updates[k] = val;
    }
    await ctx.db.patch(id, updates);
  },
});

export const updateStatus = mutation({
  args: {
    id: v.id("contentDrafts"),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    await ctx.db.patch(args.id, {
      status: args.status,
      updatedAt: Date.now(),
    });
  },
});

export const publish = mutation({
  args: { id: v.id("contentDrafts") },
  handler: async (ctx, args) => {
    const now = Date.now();
    await ctx.db.patch(args.id, {
      status: "published",
      publishedAt: now,
      updatedAt: now,
    });
  },
});

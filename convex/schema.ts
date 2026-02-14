import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  activities: defineTable({
    type: v.string(),
    title: v.string(),
    description: v.optional(v.string()),
    agent: v.optional(v.string()),
    metadata: v.optional(v.any()),
    timestamp: v.number(),
  })
    .index("by_timestamp", ["timestamp"])
    .index("by_type", ["type", "timestamp"]),

  calendarEvents: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    startTime: v.number(),
    endTime: v.number(),
    type: v.string(),
    color: v.optional(v.string()),
    allDay: v.optional(v.boolean()),
    location: v.optional(v.string()),
  })
    .index("by_start", ["startTime"])
    .index("by_type", ["type"]),

  tasks: defineTable({
    title: v.string(),
    description: v.optional(v.string()),
    status: v.string(),
    priority: v.string(),
    category: v.optional(v.string()),
    assignee: v.optional(v.string()),
    dueDate: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_priority", ["priority"])
    .index("by_category", ["category"]),

  contacts: defineTable({
    name: v.string(),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    company: v.optional(v.string()),
    role: v.optional(v.string()),
    type: v.string(),
    notes: v.optional(v.string()),
    lastContact: v.optional(v.number()),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_type", ["type"])
    .index("by_name", ["name"]),

  contentDrafts: defineTable({
    title: v.string(),
    body: v.optional(v.string()),
    platform: v.string(),
    status: v.string(),
    author: v.optional(v.string()),
    scheduledFor: v.optional(v.number()),
    publishedAt: v.optional(v.number()),
    createdAt: v.number(),
    updatedAt: v.number(),
    tags: v.optional(v.array(v.string())),
  })
    .index("by_status", ["status"])
    .index("by_platform", ["platform"])
    .index("by_created", ["createdAt"]),

  ecosystemProducts: defineTable({
    name: v.string(),
    slug: v.string(),
    status: v.string(),
    description: v.optional(v.string()),
    health: v.optional(v.number()),
    url: v.optional(v.string()),
    repo: v.optional(v.string()),
    metrics: v.optional(v.any()),
    updatedAt: v.number(),
  })
    .index("by_slug", ["slug"])
    .index("by_status", ["status"]),
});

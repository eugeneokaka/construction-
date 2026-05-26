import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    clerkId: v.string(),

    firstName: v.string(),
    lastName: v.string(),

    title: v.string(), // Foreman, Supervisor, Engineer

    createdAt: v.number(),
  }).index("by_clerk_id", ["clerkId"]),

  projects: defineTable({
    name: v.string(),
    description: v.optional(v.string()),
    status: v.string(), // active, completed, on_hold
    createdBy: v.id("users"),
    createdAt: v.number(),
  }),

  sites: defineTable({
    name: v.string(),

    location: v.string(),

    projectId: v.id("projects"),

    createdBy: v.id("users"),

    createdAt: v.number(),
  }).index("by_project", ["projectId"]),

  materials: defineTable({
    materialName: v.string(),

    quantity: v.number(),

    unit: v.string(), // bags, tonnes, pieces

    cost: v.number(),

    purchasedFrom: v.string(), // supplier/shop

    purchasedBy: v.optional(v.id("users")),

    purchaserName: v.optional(v.string()),
    siteId: v.optional(v.id("sites")),
    projectId: v.id("projects"),

    enteredBy: v.id("users"),

    notes: v.optional(v.string()),

    receiptImage: v.optional(v.string()),

    synced: v.boolean(),

    createdAt: v.number(),
  })
    .index("by_site", ["siteId"])
    .index("by_project", ["projectId"])
    .index("by_entered_by", ["enteredBy"]),
});

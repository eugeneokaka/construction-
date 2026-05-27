import { query, mutation } from "./_generated/server";
import { v } from "convex/values";

export const getMaterialsByProject = query({
  args: { projectId: v.id("projects") },
  handler: async (ctx, args) => {
    const materials = await ctx.db
      .query("materials")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .order("desc")
      .collect();

    return await Promise.all(
      materials.map(async (mat) => {
        const enteredByUser = await ctx.db.get(mat.enteredBy);

        return {
          ...mat,
          enteredByName: enteredByUser
            ? `${enteredByUser.firstName} ${enteredByUser.lastName}`
            : "Unknown",
        };
      }),
    );
  },
});

export const createMaterial = mutation({
  args: {
    materialName: v.string(),
    quantity: v.number(),
    unit: v.string(),
    cost: v.number(),
    purchasedFrom: v.string(),
    purchaserName: v.optional(v.string()),
    projectId: v.id("projects"),
    clerkId: v.string(),
    notes: v.optional(v.string()),
    synced: v.boolean(),

    // Add timestamp from frontend (optional, defaults to now if missing)
    createdAt: v.optional(v.number()),
  },

  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .first();

    if (!user) {
      throw new Error("User not found");
    }

    // Check for duplicate timestamp
    const existingMaterials = await ctx.db
      .query("materials")
      .withIndex("by_project", (q) => q.eq("projectId", args.projectId))
      .collect();

    const timestamp = args.createdAt ?? Date.now();

    const duplicate = existingMaterials.find(
      (mat) => mat.createdAt === timestamp,
    );

    if (duplicate) {
      console.log("Duplicate material detected");

      return duplicate._id;
    }

    return await ctx.db.insert("materials", {
      materialName: args.materialName,
      quantity: args.quantity,
      unit: args.unit,
      cost: args.cost,
      purchasedFrom: args.purchasedFrom,
      purchaserName: args.purchaserName,
      projectId: args.projectId,
      enteredBy: user._id,
      notes: args.notes,
      synced: args.synced,

      // Use frontend timestamp or generate one
      createdAt: timestamp,
    });
  },
});

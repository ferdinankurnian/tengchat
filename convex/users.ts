import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getCurrentUser = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;
    
    const user = await ctx.db.get(userId);
    if (!user) return null;

    // Check if user exists in our users table
    const appUser = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), user.email))
      .first();

    if (!appUser) return null;

    return appUser;
  },
});

export const setupUserProfile = mutation({
  args: {
    name: v.string(),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found in auth system");

    // Generate a unique, 8-character alphanumeric PIN
    let pinId: string;
    let existingUserByPin;
    do {
      pinId = Math.random().toString(36).substring(2, 10).toUpperCase();
      existingUserByPin = await ctx.db
        .query("users")
        .withIndex("by_pin_id", (q) => q.eq("pinId", pinId))
        .first();
    } while (existingUserByPin);

    await ctx.db.patch(user._id, {
      name: args.name,
      pinId: pinId,
      isOnline: true,
      lastSeen: Date.now(),
    });
  },
});

export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    bio: v.optional(v.string()),
    avatar: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const authUser = await ctx.db.get(userId);
    if (!authUser) throw new Error("User not found");

    const user = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), authUser.email))
      .first();

    if (!user) throw new Error("User not found");

    const updates: any = {};
    if (args.name !== undefined) updates.name = args.name;
    if (args.bio !== undefined) updates.bio = args.bio;
    if (args.avatar !== undefined) updates.avatar = args.avatar;

    await ctx.db.patch(user._id, updates);
  },
});

export const findUserByPinId = query({
  args: { pinId: v.string() },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("users")
      .withIndex("by_pin_id", (q) => q.eq("pinId", args.pinId))
      .first();
  },
});

export const addContact = mutation({
  args: { pinId: v.string() },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const authUser = await ctx.db.get(userId);
    if (!authUser) throw new Error("User not found");

    const currentUser = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), authUser.email))
      .first();

    if (!currentUser) throw new Error("Current user not found");

    const contact = await ctx.db
      .query("users")
      .withIndex("by_pin_id", (q) => q.eq("pinId", args.pinId))
      .first();

    if (!contact) throw new Error("User not found");
    if (contact._id === currentUser._id) throw new Error("Cannot add yourself");

    // Check if already a contact
    const existingContact = await ctx.db
      .query("contacts")
      .withIndex("by_user", (q) => q.eq("userId", currentUser._id))
      .filter((q) => q.eq(q.field("contactId"), contact._id))
      .first();

    if (existingContact) throw new Error("Already a contact");

    await ctx.db.insert("contacts", {
      userId: currentUser._id,
      contactId: contact._id,
    });

    return contact;
  },
});

export const updateTimeFormat = mutation({
  args: { timeFormat: v.union(v.literal("12h"), v.literal("24h")) },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) throw new Error("Not authenticated");

    const user = await ctx.db.get(userId);
    if (!user) throw new Error("User not found");

    await ctx.db.patch(user._id, {
      timeFormat: args.timeFormat,
    });
  },
});



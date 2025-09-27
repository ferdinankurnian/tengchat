import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";
import { authTables } from "@convex-dev/auth/server";

const applicationTables = {
  users: defineTable({
    name: v.optional(v.string()),
    email: v.optional(v.string()),
    pinId: v.optional(v.string()),
    avatar: v.optional(v.id("_storage")),
    bio: v.optional(v.string()),
    timeFormat: v.optional(v.union(v.literal("12h"), v.literal("24h"))),
    // Presence-related denormalized fields used by the app
    isOnline: v.optional(v.boolean()),
    lastSeen: v.optional(v.number()),
  }).index("by_pin_id", ["pinId"]),

  presence: defineTable({
    user: v.string(),
    room: v.string(),
    updated: v.number(),
    data: v.any(),
  }).index("by_room", ["room"]),

  conversations: defineTable({
    type: v.union(v.literal("direct"), v.literal("group")),
    name: v.optional(v.string()), // For group chats
    participants: v.array(v.id("users")),
    lastMessage: v.optional(v.string()),
    lastMessageTime: v.optional(v.number()),
    avatar: v.optional(v.id("_storage")), // For group chats
  }),

  messages: defineTable({
    conversationId: v.id("conversations"),
    senderId: v.id("users"),
    content: v.string(),
    type: v.union(v.literal("text"), v.literal("image")),
    isRead: v.boolean(),
  }).index("by_conversation", ["conversationId"]),

  stories: defineTable({
    userId: v.id("users"),
    content: v.id("_storage"),
    type: v.union(v.literal("image"), v.literal("video")),
    caption: v.optional(v.string()),
    expiresAt: v.number(),
  }).index("by_user", ["userId"]),

  contacts: defineTable({
    userId: v.id("users"),
    contactId: v.id("users"),
  }).index("by_user", ["userId"]),
};

export default defineSchema({
  ...authTables,
  ...applicationTables,
});

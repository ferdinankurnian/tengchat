import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getConversations = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return [];

    const authUser = await ctx.db.get(userId);
    if (!authUser) return [];

    const currentUser = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), authUser.email))
      .first();

    if (!currentUser) return [];

    const conversations = await ctx.db
      .query("conversations")
      .collect();

    // Filter conversations where current user is a participant
    const userConversations = conversations.filter(conv => 
      conv.participants.includes(currentUser._id)
    );

    const conversationsWithDetails = await Promise.all(
      userConversations.map(async (conv) => {
        let displayName = conv.name;
        let avatar = conv.avatar;

        if (conv.type === "direct") {
          const otherUserId = conv.participants.find(id => id !== currentUser._id);
          if (otherUserId) {
            const otherUser = await ctx.db.get(otherUserId);
            displayName = otherUser?.name;
            avatar = otherUser?.avatar;
          }
        }

        return {
          ...conv,
          displayName,
          avatar,
        };
      })
    );

    return conversationsWithDetails.sort((a, b) => 
      (b.lastMessageTime || 0) - (a.lastMessageTime || 0)
    );
  },
});

export const createDirectConversation = mutation({
  args: { contactId: v.id("users") },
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

    // Check if conversation already exists
    const allConversations = await ctx.db.query("conversations").collect();
    const existingConv = allConversations.find(conv => 
      conv.type === "direct" && 
      conv.participants.length === 2 &&
      conv.participants.includes(currentUser._id) &&
      conv.participants.includes(args.contactId)
    );

    if (existingConv) return existingConv._id;

    return await ctx.db.insert("conversations", {
      type: "direct",
      participants: [currentUser._id, args.contactId],
    });
  },
});

export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversation", (q) => q.eq("conversationId", args.conversationId))
      .order("desc")
      .take(50);

    const messagesWithSender = await Promise.all(
      messages.map(async (message) => {
        const sender = await ctx.db.get(message.senderId);
        return {
          ...message,
          senderName: sender?.name,
          senderAvatar: sender?.avatar,
        };
      })
    );

    return messagesWithSender.reverse();
  },
});

export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
    type: v.union(v.literal("text"), v.literal("image")),
  },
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

    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: currentUser._id,
      content: args.content,
      type: args.type,
      isRead: false,
    });

    // Update conversation's last message
    await ctx.db.patch(args.conversationId, {
      lastMessage: args.content,
      lastMessageTime: Date.now(),
    });

    return messageId;
  },
});

export const getConversation = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const userId = await getAuthUserId(ctx);
    if (!userId) return null;

    const authUser = await ctx.db.get(userId);
    if (!authUser) return null;

    const currentUser = await ctx.db
      .query("users")
      .filter((q) => q.eq(q.field("email"), authUser.email))
      .first();

    if (!currentUser) return null;

    const conv = await ctx.db.get(args.conversationId);
    if (!conv || !conv.participants.includes(currentUser._id)) {
      return null; // Not found or user is not a participant
    }

    let displayName = conv.name;
    let avatar = conv.avatar;
    let chatPartner = null; // To store the actual chat partner user object

    if (conv.type === "direct") {
      const otherUserId = conv.participants.find(id => id !== currentUser._id);
      if (otherUserId) {
        const otherUser = await ctx.db.get(otherUserId);
        displayName = otherUser?.name;
        avatar = otherUser?.avatar;
        
        if (otherUser) {
          const isOnline = otherUser.lastSeen && (Date.now() - otherUser.lastSeen < 3 * 1000);
          chatPartner = { ...otherUser, isOnline };
        } else {
          chatPartner = null;
        }
      }
    }

    return {
      ...conv,
      displayName,
      avatar,
      chatPartner, // Include the chat partner object
    };
  },
});

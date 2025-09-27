import { v } from "convex/values";
import { query, mutation } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";

export const getStories = query({
  args: {},
  handler: async (ctx) => {
    const now = Date.now();
    
    const stories = await ctx.db
      .query("stories")
      .filter((q) => q.gt(q.field("expiresAt"), now))
      .collect();

    const storiesWithUser = await Promise.all(
      stories.map(async (story) => {
        const user = await ctx.db.get(story.userId);
        const contentUrl = await ctx.storage.getUrl(story.content);
        
        return {
          ...story,
          userName: user?.name,
          userAvatar: user?.avatar,
          contentUrl,
        };
      })
    );

    // Group by user
    const groupedStories = storiesWithUser.reduce((acc, story) => {
      const userId = story.userId;
      if (!acc[userId]) {
        acc[userId] = {
          userId,
          userName: story.userName,
          userAvatar: story.userAvatar,
          stories: [],
        };
      }
      acc[userId].stories.push(story);
      return acc;
    }, {} as Record<string, any>);

    return Object.values(groupedStories);
  },
});

export const createStory = mutation({
  args: {
    content: v.id("_storage"),
    type: v.union(v.literal("image"), v.literal("video")),
    caption: v.optional(v.string()),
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

    const expiresAt = Date.now() + 24 * 60 * 60 * 1000; // 24 hours

    return await ctx.db.insert("stories", {
      userId: currentUser._id,
      content: args.content,
      type: args.type,
      caption: args.caption,
      expiresAt,
    });
  },
});

export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    return await ctx.storage.generateUploadUrl();
  },
});

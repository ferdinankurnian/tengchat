import { mutation, query, httpAction } from "./_generated/server";
import { components } from "./_generated/api";
import { v } from "convex/values";
import { Presence } from "@convex-dev/presence";

export const presence = new Presence(components.presence);

export const heartbeat = mutation({
  args: {
    roomId: v.string(),
    userId: v.id("users"),
    sessionId: v.string(),
    interval: v.number(),
  },
  handler: async (ctx, { roomId, userId, sessionId, interval }) => {
    // Add your auth checks here
    const res = await presence.heartbeat(ctx, roomId, userId, sessionId, interval);
    // Update only the user's last seen timestamp; do not set isOnline here to avoid stale flags.
    await ctx.db.patch(userId, { lastSeen: Date.now() });
    return res;
  },
});

export const list = query({
  args: { roomToken: v.string() },
  handler: async (ctx, { roomToken }) => {
    return await presence.list(ctx, roomToken);
  },
});

export const disconnect = mutation({
  args: { sessionToken: v.string() },
  handler: async (ctx, { sessionToken }) => {
    // Add your auth checks here
    return await presence.disconnect(ctx, sessionToken);
  },
});

// HTTP endpoint compatible with navigator.sendBeacon for fast disconnect on tab close
export const disconnectHttp = httpAction(async (ctx, req) => {
  try {
    const { sessionToken } = await req.json();
    if (typeof sessionToken !== "string") {
      return new Response("Bad Request", { status: 400 });
    }
    await presence.disconnect(ctx, sessionToken);
    return new Response(null, { status: 200 });
  } catch {
    return new Response(null, { status: 200 });
  }
});

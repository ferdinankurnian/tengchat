import { useEffect, useState, type ReactNode } from "react";
import usePresence from "@convex-dev/presence/react";
import { PresenceProvider } from "../hooks/PresenceContext";
import { api } from "../../convex/_generated/api";
import type { Id } from "../../convex/_generated/dataModel";
import LoadingSpinner from "./LoadingSpinner";

export function PresenceInitializer({
  userId,
  roomId,
  children,
}: {
  userId: Id<"users">;
  roomId: string;
  children: ReactNode;
}) {
  const [sessionId, setSessionId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const key = "presenceSessionId";
      let sid = sessionStorage.getItem(key);
      if (!sid) {
        sid = (typeof crypto !== "undefined" && "randomUUID" in crypto)
          ? crypto.randomUUID()
          : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
        sessionStorage.setItem(key, sid);
      }
      setSessionId(sid);
    } catch {
      setSessionId(`${Date.now()}-${Math.random().toString(36).slice(2)}`);
    }
  }, []);

  if (!sessionId) return <LoadingSpinner />;

  return (
    <PresenceInner userId={userId} roomId={roomId}>
      {children}
    </PresenceInner>
  );
}

function PresenceInner({
  userId,
  roomId,
  children,
}: {
  userId: Id<"users">;
  roomId: string;
  children: ReactNode;
}) {
  const presenceList = usePresence(
    {
      list: api.presence.list,
      heartbeat: api.presence.heartbeat,
      disconnect: (api as any).presence.disconnect ?? api.presence.disconnect,
    },
    roomId,
    (userId as unknown as string),
    1500,
    (import.meta as any).env?.VITE_CONVEX_URL ?? undefined
  );

  return <PresenceProvider value={presenceList}>{children}</PresenceProvider>;
}

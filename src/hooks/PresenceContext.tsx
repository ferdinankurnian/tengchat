import { createContext, useContext } from "react";
import type { PresenceState } from "@convex-dev/presence/react";

const PresenceContext = createContext<PresenceState[] | undefined>(undefined);

export const PresenceProvider = PresenceContext.Provider;

export function usePresenceList() {
  return useContext(PresenceContext);
}

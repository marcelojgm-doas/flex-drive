import type { JwtPayload } from "@supabase/supabase-js";
import { create } from "zustand";
import { supabase } from "../supabase";

interface SessionStore {
  claims: JwtPayload | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  initialize: () => Promise<void>;
}

export const useSessionStore = create<SessionStore>((set) => ({
  claims: null,
  isLoading: true,
  isAuthenticated: false,
  initialize: async () => {
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims ?? null;
    set({ claims, isAuthenticated: claims !== null, isLoading: false });

    supabase.auth.onAuthStateChange(async () => {
      const { data } = await supabase.auth.getClaims();
      const newClaims = data?.claims ?? null;
      set({ claims: newClaims, isAuthenticated: newClaims !== null });
    });
  },
}));

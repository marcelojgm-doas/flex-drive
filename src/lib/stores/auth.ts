import type { JwtPayload } from "@supabase/supabase-js";
import { create } from "zustand";
import type { Profile } from "@/types/user";
import { supabase } from "../supabase";

interface AuthStore {
  user: Profile | null;
  session: JwtPayload | null;
  role: "ADMIN" | "DRIVER" | "PASSENGER" | null;
  isLoading: boolean;
  isAuthenticated: boolean;

  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
  refreshUser: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  session: null,
  role: null,
  isLoading: true,
  isAuthenticated: false,

  initialize: async () => {
    try {
      const { data: claimsData } = await supabase.auth.getClaims();
      const session = claimsData?.claims ?? null;
      const isAuthenticated = session !== null;

      let user = null;
      let role = null;

      if (isAuthenticated) {
        const {
          data: { user: currentUser },
        } = await supabase.auth.getUser();

        if (currentUser) {
          const { data: profile, error } = await supabase
            .from("profiles")
            .select("*")
            .eq("id", currentUser.id)
            .single();

          if (!error && profile) {
            user = profile;
            role = profile.role;
          }
        }
      }

      set({
        user,
        session,
        role,
        isAuthenticated,
        isLoading: false,
      });

      supabase.auth.onAuthStateChange(async (event) => {
        if (event === "SIGNED_OUT") {
          set({
            user: null,
            session: null,
            role: null,
            isAuthenticated: false,
          });
        } else if (event === "SIGNED_IN" || event === "USER_UPDATED") {
          await get().refreshUser();
        }
      });
    } catch (error) {
      console.error("Error inicializando auth:", error);
      set({ isLoading: false, isAuthenticated: false });
    }
  },

  refreshUser: async () => {
    const { data: claimsData } = await supabase.auth.getClaims();
    const session = claimsData?.claims ?? null;

    if (!session) {
      set({ user: null, session: null, role: null, isAuthenticated: false });
      return;
    }

    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();

    if (currentUser) {
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", currentUser.id)
        .single();

      set({
        user: profile,
        session,
        role: profile?.role || "PASSENGER",
        isAuthenticated: true,
      });
    }
  },

  signOut: async () => {
    await supabase.auth.signOut();
    set({
      user: null,
      session: null,
      role: null,
      isAuthenticated: false,
    });
  },
}));

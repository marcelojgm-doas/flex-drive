import { create } from "zustand";
import { supabase } from "../supabase";

interface Profile {
  id: string;
  email?: string;
  display_name?: string;
  phone?: string;
  role?: "PASSENGER" | "DRIVER";
}

interface UserStore {
  user: Profile | null;
  role: "ADMIN" | "PASSENGER" | "DRIVER" | null;
  isLoading: boolean;
  initialize: () => Promise<void>;
  signOut: () => Promise<void>;
}

export const useUserStore = create<UserStore>((set) => ({
  user: null,
  role: null,
  isLoading: true,
  initialize: async () => {
    const {
      data: { user: currentUser },
    } = await supabase.auth.getUser();

    if (currentUser) {
      const { data: profile, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", currentUser.id)
        .single();

      if (error) {
        console.error("Error obteniendo perfil:", error);
        set({ user: null, role: "PASSENGER", isLoading: false });
      } else {
        set({
          user: profile,
          role: profile?.role || "PASSENGER",
          isLoading: false,
        });
      }
    } else {
      set({ user: null, role: null, isLoading: false });
    }
  },
  signOut: async () => {
    await supabase.auth.signOut();
    set({ user: null, role: null });
  },
}));

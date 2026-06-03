import { Alert } from "react-native";
import { create } from "zustand";
import { supabase } from "../supabase";

interface DriverRequest {
  id: string;
  user_id: string;
  identity_card: string;
  license_number: string;
  expiration_date: string;
  plate: string;
  brand: string;
  model: string;
  color: string;
  payment_phone: string;
  license_image: string;
  car_image: string;
  identity_image: string;
  driver_selfie: string;
  car_documents: string;
  bank_code: string;
  status: "PENDING" | "APPROVED" | "REJECTED";
  created_at: string;
  updated_at: string;
}

interface DriverRequestsStore {
  requests: DriverRequest[];
  currentRequest: DriverRequest | null;
  isLoading: boolean;
  fetchPendingRequests: () => Promise<void>;
  fetchRequestById: (id: string) => Promise<void>;
  approveRequest: (id: string, userId: string) => Promise<void>;
  rejectRequest: (id: string) => Promise<void>;
}

export const useDriverRequestsStore = create<DriverRequestsStore>((set) => ({
  requests: [],
  currentRequest: null,
  isLoading: false,
  fetchPendingRequests: async () => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from("driver_requests")
      .select("*")
      .eq("status", "PENDING")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching requests:", error);
    } else {
      set({ requests: data || [] });
    }
    set({ isLoading: false });
  },
  fetchRequestById: async (id: string) => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from("driver_requests")
      .select("*")
      .eq("id", id)
      .single();

    if (error) {
      console.error("Error fetching request:", error);
    } else {
      set({ currentRequest: data });
    }
    set({ isLoading: false });
  },
  approveRequest: async (id: string, userId: string) => {
    set({ isLoading: true });
    const { error } = await supabase
      .from("driver_requests")
      .update({ status: "APPROVED", updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      console.error("Error approving request:", error);
      Alert.alert("Error", "No se pudo aprobar la solicitud");
      set({ isLoading: false });
      return;
    }

    const { error: profileError } = await supabase
      .from("profiles")
      .update({ role: "DRIVER" })
      .eq("id", userId);

    if (profileError) {
      console.error("Error updating profile:", profileError);
    }

    set({ isLoading: false });
  },
  rejectRequest: async (id: string) => {
    set({ isLoading: true });
    const { error } = await supabase
      .from("driver_requests")
      .update({
        status: "REJECTED",
        updated_at: new Date().toISOString(),
      })
      .eq("id", id);

    if (error) {
      console.error("Error rejecting request:", error);
      Alert.alert("Error", "No se pudo rechazar la solicitud");
    }
    set({ isLoading: false });
  },
}));

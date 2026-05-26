import type { RealtimePostgresChangesPayload } from "@supabase/supabase-js";
import { create } from "zustand";
import { supabase } from "../supabase";
import type { Ride, RideStatus, Rating } from "@/types/ride";

interface RidesStore {
  currentRide: Ride | null;
  pendingRequests: Ride[];
  rideHistory: Ride[];
  isLoading: boolean;
  unsubscribers: (() => void)[];

  requestRide: (
    driverId: string,
    passengerId: string,
    lat: number,
    lng: number,
  ) => Promise<Ride | null>;
  respondToRide: (rideId: string, action: "accepted" | "cancelled") => Promise<void>;
  arrivedAtPickup: (rideId: string) => Promise<void>;
  startTrip: (rideId: string) => Promise<void>;
  completeTrip: (rideId: string) => Promise<void>;
  subscribeAsDriver: (driverId: string) => void;
  subscribeAsPassenger: (passengerId: string) => void;
  unsubscribe: () => void;
  fetchRideHistory: (userId: string) => Promise<void>;
  rateRide: (rideId: string, driverId: string, rating: number) => Promise<void>;
  fetchCurrentRide: (userId: string, role: "DRIVER" | "PASSENGER") => Promise<void>;
}

export const useRidesStore = create<RidesStore>((set, get) => ({
  currentRide: null,
  pendingRequests: [],
  rideHistory: [],
  isLoading: false,
  unsubscribers: [],

  requestRide: async (driverId, passengerId, lat, lng) => {
    const { data, error } = await supabase
      .from("rides")
      .insert({
        driver_id: driverId,
        passenger_id: passengerId,
        pickup_latitude: lat,
        pickup_longitude: lng,
        status: "requested",
      })
      .select()
      .single();

    if (error) {
      console.error("Error requesting ride:", error);
      return null;
    }

    set({ currentRide: data as Ride });
    return data as Ride;
  },

  respondToRide: async (rideId, action) => {
    const { error } = await supabase
      .from("rides")
      .update({ status: action, updated_at: new Date().toISOString() })
      .eq("id", rideId);

    if (error) {
      console.error("Error responding to ride:", error);
    }
  },

  arrivedAtPickup: async (rideId) => {
    const { error } = await supabase
      .from("rides")
      .update({ status: "arrived", updated_at: new Date().toISOString() })
      .eq("id", rideId);

    if (error) {
      console.error("Error updating to arrived:", error);
    }
  },

  startTrip: async (rideId) => {
    const { error } = await supabase
      .from("rides")
      .update({ status: "in_progress", updated_at: new Date().toISOString() })
      .eq("id", rideId);

    if (error) {
      console.error("Error starting trip:", error);
    }
  },

  completeTrip: async (rideId) => {
    const { error } = await supabase
      .from("rides")
      .update({ status: "completed", updated_at: new Date().toISOString() })
      .eq("id", rideId);

    if (error) {
      console.error("Error completing trip:", error);
    }
  },

  subscribeAsDriver: (driverId) => {
    get().unsubscribe();

    const handleRideChange = (
      payload: RealtimePostgresChangesPayload<Record<string, unknown>>,
    ) => {
      const ride = payload.new as Ride;
      if (!ride) return;

      if (ride.status === "requested" && ride.driver_id === driverId) {
        set((state) => ({
          pendingRequests: state.pendingRequests.some((r) => r.id === ride.id)
            ? state.pendingRequests
            : [...state.pendingRequests, ride],
        }));
      }

      if (ride.driver_id === driverId && ride.status !== "requested") {
        set((state) => ({
          currentRide:
            ride.status === "completed" || ride.status === "cancelled"
              ? null
              : ride,
          pendingRequests: state.pendingRequests.filter(
            (r) => r.id !== ride.id,
          ),
        }));
      }
    };

    const channel = supabase
      .channel("rides:driver")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "rides",
          filter: `driver_id=eq.${driverId}`,
        },
        handleRideChange,
      )
      .subscribe();

    set((state) => ({
      unsubscribers: [...state.unsubscribers, () => channel.unsubscribe()],
    }));
  },

  subscribeAsPassenger: (passengerId) => {
    get().unsubscribe();

    const handleRideChange = (
      payload: RealtimePostgresChangesPayload<Record<string, unknown>>,
    ) => {
      const ride = payload.new as Ride;
      if (!ride || ride.passenger_id !== passengerId) return;

      if (ride.status === "completed" || ride.status === "cancelled") {
        set((state) => ({
          currentRide: null,
          rideHistory: [ride, ...state.rideHistory.filter((r) => r.id !== ride.id)],
        }));
        return;
      }

      set({ currentRide: ride });
    };

    const channel = supabase
      .channel("rides:passenger")
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "rides",
          filter: `passenger_id=eq.${passengerId}`,
        },
        handleRideChange,
      )
      .subscribe();

    set((state) => ({
      unsubscribers: [...state.unsubscribers, () => channel.unsubscribe()],
    }));
  },

  unsubscribe: () => {
    const { unsubscribers } = get();
    unsubscribers.forEach((unsub) => unsub());
    set({ unsubscribers: [] });
  },

  fetchRideHistory: async (userId) => {
    set({ isLoading: true });
    const { data, error } = await supabase
      .from("rides")
      .select("*")
      .or(`passenger_id.eq.${userId},driver_id.eq.${userId}`)
      .in("status", ["completed", "cancelled"])
      .order("created_at", { ascending: false });

    if (!error && data) {
      set({ rideHistory: data as Ride[] });
    }
    set({ isLoading: false });
  },

  rateRide: async (rideId, driverId, rating) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { error } = await supabase.from("ratings").insert({
      ride_id: rideId,
      passenger_id: user.id,
      driver_id: driverId,
      rating,
    });

    if (error) {
      console.error("Error rating ride:", error);
    }
  },

  fetchCurrentRide: async (userId, role) => {
    set({ isLoading: true });
    const column = role === "DRIVER" ? "driver_id" : "passenger_id";
    const { data, error } = await supabase
      .from("rides")
      .select("*")
      .eq(column, userId)
      .not("status", "in", `("completed","cancelled")`)
      .order("created_at", { ascending: false })
      .limit(1)
      .single();

    if (!error && data) {
      set({ currentRide: data as Ride });
    } else if (error?.code === "PGRST116") {
      set({ currentRide: null });
    }
    set({ isLoading: false });
  },
}));

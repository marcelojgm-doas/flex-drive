import type { RealtimeChannel } from "@supabase/supabase-js";
import * as Location from "expo-location";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";

type PresenceData = {
  user_id: string;
  display_name: string;
  lat: number;
  lng: number;
  role: string;
  updated_at: string;
};

type Driver = PresenceData;

// Tipos específicos para Supabase Presence
type PresenceState = Record<string, PresenceData[]>;

type PresenceJoinPayload = {
  key: string;
  newPresences: PresenceData[];
};

type PresenceLeavePayload = {
  key: string;
  leftPresences: PresenceData[];
};

export const usePassengerLocation = () => {
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [userLocation, setUserLocation] =
    useState<Location.LocationObject | null>(null);

  useEffect(() => {
    let presenceChannel: RealtimeChannel | null = null;

    // Type guard para verificar si es un driver
    const isDriver = (presence: unknown): presence is PresenceData => {
      return (
        presence !== null &&
        typeof presence === "object" &&
        "role" in presence &&
        (presence as PresenceData).role === "DRIVER"
      );
    };

    const initPassenger = async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          return;
        }

        const location = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
        setUserLocation(location);

        const channel = supabase.channel("drivers:online");

        // Evento sync - se dispara cuando se sincroniza el estado inicial
        channel.on("presence", { event: "sync" }, () => {
          const state = channel.presenceState() as PresenceState;
          const driversList = Object.values(state).flat().filter(isDriver);
          setDrivers(driversList);
        });

        // Evento join - cuando un driver se conecta
        channel.on(
          "presence",
          { event: "join" },
          (payload: PresenceJoinPayload) => {
            const { newPresences } = payload;
            const newDrivers = newPresences.filter(isDriver);

            if (newDrivers.length > 0) {
              setDrivers((prev) => {
                const existingIds = new Set(prev.map((d) => d.user_id));
                const uniqueNewDrivers = newDrivers.filter(
                  (d) => !existingIds.has(d.user_id),
                );
                return [...prev, ...uniqueNewDrivers];
              });
            }
          },
        );

        // Evento leave - cuando un driver se desconecta
        channel.on(
          "presence",
          { event: "leave" },
          (payload: PresenceLeavePayload) => {
            const { leftPresences } = payload;
            const leftIds = new Set(leftPresences.map((p) => p.user_id));
            setDrivers((prev) =>
              prev.filter((driver) => !leftIds.has(driver.user_id)),
            );
          },
        );

        channel.subscribe();
        presenceChannel = channel;
      } catch (error) {
        console.error("Error initializing passenger location:", error);
      }
    };

    initPassenger();

    return () => {
      if (presenceChannel) {
        presenceChannel.unsubscribe();
      }
    };
  }, []);

  return { drivers, userLocation };
};

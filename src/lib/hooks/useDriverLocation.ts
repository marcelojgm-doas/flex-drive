import type { RealtimeChannel } from "@supabase/supabase-js";
import * as Location from "expo-location";
import { useCallback, useEffect, useRef, useState } from "react";
import { Alert } from "react-native";
import type { Profile } from "@/types/user";
import { supabase } from "../supabase";

type DriverLocation = {
  location: Location.LocationObject | null;
  isOnline: boolean;
  toggleOnline: () => void;
  isLoading: boolean;
};

export const useDriverLocation = ({
  user,
}: {
  user: Profile | null;
}): DriverLocation => {
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [driverInfo, setDriverInfo] = useState(null)
  const [isOnline, setIsOnline] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const locationWatcherRef = useRef<Location.LocationSubscription>(null);

  const startSharing = async () => {
    try {
      const { data } = await supabase.from("drivers").select("*")
      console.log(data)
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Necesitamos acceso a tu ubicación");
        return;
      }

      const currentLocation = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });

      await supabase
        .from("profiles")
        .update({ is_online: true })
        .eq("id", user?.id);

      const channel = supabase.channel("drivers:online", {
        config: {
          presence: {
            key: user?.id,
          },
        },
      });

      channelRef.current = channel;

      channel.on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        console.log("Conductores conectados:", Object.keys(state).length);
      });

      channel.on("presence", { event: "join" }, ({ key, newPresences }) => {
        console.log("Conductor se conectó:", newPresences);
      });

      channel.on("presence", { event: "leave" }, ({ key, leftPresences }) => {
        console.log("Conductor se desconectó:", leftPresences);
      });

      channel.subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          console.log("Canal suscrito exitosamente");
          setLocation(currentLocation);

          await channel.track({
            user_id: user?.id,
            display_name: user?.display_name,
            lat: currentLocation.coords.latitude,
            lng: currentLocation.coords.longitude,
            role: user?.role,
          });

          console.log("Ubicación inicial compartida");
        }
      });

      locationWatcherRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy.High,
          timeInterval: 10000,
          distanceInterval: 20,
        },
        async (newLocation) => {
          setLocation(newLocation);
          if (channelRef.current) {
            try {
              await channelRef.current.track({
                user_id: user?.id,
                display_name: user?.display_name,
                lat: newLocation.coords.latitude,
                lng: newLocation.coords.longitude,
                role: user?.role,
              });
            } catch (trackError) {
              console.error("Error actualizando ubicación:", trackError);
            }
          }
        },
      );

      setIsOnline(true);
      Alert.alert("Éxito", "Estás en línea y compartiendo tu ubicación");
    } catch (error) {
      console.error(error);
      Alert.alert("Error", "No se pudo iniciar el servicio");
    }
  };

  const stopSharing = useCallback(async () => {
    try {
      await supabase
        .from("profiles")
        .update({ is_online: false })
        .eq("id", user?.id);

      if (locationWatcherRef.current) {
        locationWatcherRef.current.remove();
        locationWatcherRef.current = null;
      }

      if (channelRef.current) {
        await channelRef.current.untrack();
        await channelRef.current.unsubscribe();
        channelRef.current = null;
      }

      setIsOnline(false);
      setLocation(null);
      Alert.alert("Desconectado", "Ya no compartes tu ubicación");
    } catch (error) {
      console.error("Error en stopSharing:", error);
    }
  }, [user?.id]);

  const toggleOnline = async () => {
    setIsLoading(true);

    if (!isOnline) {
      await startSharing();
    } else {
      await stopSharing();
    }
    setIsLoading(false);
  };

  useEffect(() => {
    return () => {
      if (isOnline) {
        stopSharing();
      }
    };
  }, [isOnline, stopSharing]);

  return {
    location,
    isOnline,
    toggleOnline,
    isLoading,
  };
};

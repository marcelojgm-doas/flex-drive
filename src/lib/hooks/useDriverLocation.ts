import type { User } from "@/types/user";
import { useCallback, useEffect, useRef, useState } from "react";
import * as Location from "expo-location";
import { RealtimeChannel } from "@supabase/supabase-js";
import { Alert } from "react-native";
import { supabase } from "../supabase";

type DriverLocation = {
  location: Location.LocationObject | null;
  isOnline: boolean;
  toggleOnline: () => void;
};

export const useDriverLocation = ({ user }: { user: User }): DriverLocation => {
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [isOnline, setIsOnline] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const locationWatcherRef = useRef<Location.LocationSubscription>(null);

  const startSharing = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        Alert.alert("Permiso requerido", "Necesitamos acceso a tu ubicación");
        return;
      }

      // Obtener ubicación actual primero
      let currentLocation;
      try {
        currentLocation = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });
      } catch (locationError) {
        console.error(locationError);
        Alert.alert(
          "Error",
          "No se pudo obtener tu ubicación. Asegúrate de que el GPS esté activado.",
        );
        return;
      }

      // Actualizar estado en profiles
      await supabase
        .from("profiles")
        .update({ is_online: true })
        .eq("id", user.id);

      // Crear canal
      const channel = supabase.channel("drivers:online", {
        config: {
          presence: {
            key: user.id,
          },
        },
      });

      channelRef.current = channel;

      // ✅ PRIMERO: Agregar los callbacks de presence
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

      // ✅ LUEGO: Suscribirse al canal
      channel.subscribe(async (status) => {
        if (status === "SUBSCRIBED") {
          console.log("Canal suscrito exitosamente");
          setLocation(currentLocation);

          // Compartir ubicación inicial
          await channel.track({
            user_id: user.id,
            display_name: user.display_name,
            lat: currentLocation.coords.latitude,
            lng: currentLocation.coords.longitude,
            role: user.role,
            updated_at: new Date().toISOString(),
          });

          console.log("Ubicación inicial compartida");
        }
      });

      // Iniciar seguimiento de ubicación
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
                user_id: user.id,
                display_name: user.display_name,
                lat: newLocation.coords.latitude,
                lng: newLocation.coords.longitude,
                role: user.role,
                updated_at: new Date().toISOString(),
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
        .eq("id", user.id);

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
  }, [user.id]);

  const toggleOnline = async () => {
    if (!isOnline) {
      await startSharing();
    } else {
      await stopSharing();
    }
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
  };
};

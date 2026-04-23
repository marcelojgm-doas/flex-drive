import { useCallback, useEffect, useRef, useState } from "react";
import { View, Alert, Text, TouchableOpacity } from "react-native";
import MapView, { Marker } from "react-native-maps";
import * as Location from "expo-location";
import { supabase } from "@/lib/supabase";
import { RealtimeChannel } from "@supabase/supabase-js";
import { useLocation } from "@/lib/hooks/useLocation";

type User = {
  id: string;
  display_name: string;
  email: string;
  phone: string;
  role: "PASSENGER" | "DRIVER";
  is_online: boolean;
};

const DriverMapScreen = ({ user }: { user: User }) => {
  const {
    latitude: userLat,
    longitude: userLng,
    isLoading: isLocationLoading,
  } = useLocation();
  const [location, setLocation] = useState<Location.LocationObject | null>(
    null,
  );
  const [isOnline, setIsOnline] = useState(false);
  const channelRef = useRef<RealtimeChannel | null>(null);
  const locationWatcherRef = useRef<Location.LocationSubscription>(null);

  const DEFAULT_LOCATION = {
    lat: 11.4594173, // Tu ubicación de Falcón
    lng: -69.5441441,
  };

  // Determinar qué coordenadas usar para el mapa
  const mapLatitude =
    location?.coords.latitude ?? userLat ?? DEFAULT_LOCATION.lat;
  const mapLongitude =
    location?.coords.longitude ?? userLng ?? DEFAULT_LOCATION.lng;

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

  if (isLocationLoading && !location) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Obteniendo tu ubicación...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: mapLatitude,
          longitude: mapLongitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {location && (
          <Marker
            coordinate={{
              latitude: location.coords.latitude,
              longitude: location.coords.longitude,
            }}
            title="Tu ubicación"
            description="Estás aquí como conductor"
            pinColor="#4CAF50"
          />
        )}
      </MapView>

      <TouchableOpacity
        onPress={toggleOnline}
        style={{
          position: "absolute",
          bottom: 30,
          alignSelf: "center",
          backgroundColor: isOnline ? "#FF6B6B" : "#4CAF50",
          padding: 15,
          borderRadius: 30,
          width: 200,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "bold" }}>
          {isOnline ? "🟢 Estoy en línea" : "⚫ Desconectado"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default DriverMapScreen;

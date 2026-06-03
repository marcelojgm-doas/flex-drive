import { useCallback, useEffect, useState } from "react";
import { ActivityIndicator, Alert, Pressable, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useDriverLocation } from "@/lib/hooks/useDriverLocation";
import { useLocation } from "@/lib/hooks/useLocation";
import { useRideTracking } from "@/lib/hooks/useRideTracking";
import type { Profile } from "@/types/user";
import { RideRequestCard } from "./ride-request-card";
import { ActiveTripOverlay } from "./active-trip-overlay";

const DriverMapScreen = ({ user }: { user: Profile | null }) => {
  const {
    latitude: userLat,
    longitude: userLng,
    isLoading: isLocationLoading,
  } = useLocation();
  const { location, isOnline, toggleOnline } = useDriverLocation({ user });
  const {
    currentRide,
    pendingRequests,
    respondToRide,
    arrivedAtPickup,
    startTrip,
    completeTrip,
  } = useRideTracking();
  const [isResponding, setIsResponding] = useState(false);
  const [isUpdating, setIsUpdating] = useState(false);

  const latestRequest = pendingRequests.length > 0 ? pendingRequests[0] : null;

  const handleAccept = useCallback(async () => {
    if (!latestRequest) return;
    setIsResponding(true);
    await respondToRide(latestRequest.id, "accepted");
    setIsResponding(false);
  }, [latestRequest, respondToRide]);

  const handleReject = useCallback(async () => {
    if (!latestRequest) return;
    setIsResponding(true);
    await respondToRide(latestRequest.id, "cancelled");
    setIsResponding(false);
  }, [latestRequest, respondToRide]);

  const handleArrived = useCallback(async () => {
    if (!currentRide) return;
    setIsUpdating(true);
    await arrivedAtPickup(currentRide.id);
    setIsUpdating(false);
  }, [currentRide, arrivedAtPickup]);

  const handleStartTrip = useCallback(async () => {
    if (!currentRide) return;
    setIsUpdating(true);
    await startTrip(currentRide.id);
    setIsUpdating(false);
  }, [currentRide, startTrip]);

  const handleCompleteTrip = useCallback(async () => {
    if (!currentRide) return;
    setIsUpdating(true);
    await completeTrip(currentRide.id);
    setIsUpdating(false);
    Alert.alert("Viaje completado", "El viaje ha sido marcado como completado.");
  }, [currentRide, completeTrip]);

  const DEFAULT_LOCATION = {
    lat: 11.4594173,
    lng: -69.5441441,
  };

  const mapLatitude =
    location?.coords.latitude ?? userLat ?? DEFAULT_LOCATION.lat;
  const mapLongitude =
    location?.coords.longitude ?? userLng ?? DEFAULT_LOCATION.lng;

  const hasActiveRide =
    currentRide &&
    ["accepted", "arrived", "in_progress"].includes(currentRide.status);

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
              latitude: mapLatitude,
              longitude: mapLongitude,
            }}
            title="Tu ubicación"
            description="Estás aquí como conductor"
            pinColor="#4CAF50"
          />
        )}
        {currentRide && (
          <Marker
            coordinate={{
              latitude: currentRide.pickup_latitude,
              longitude: currentRide.pickup_longitude,
            }}
            title="Punto de pickup"
            description="Ubicación del pasajero"
            pinColor="#3b82f6"
          />
        )}
      </MapView>

      {hasActiveRide && currentRide && (
        <View
          style={{
            position: "absolute",
            bottom: 100,
            left: 0,
            right: 0,
          }}
        >
          <ActiveTripOverlay
            ride={currentRide}
            role="DRIVER"
            onArrived={handleArrived}
            onStartTrip={handleStartTrip}
            onCompleteTrip={handleCompleteTrip}
            isLoading={isUpdating}
          />
        </View>
      )}

      {latestRequest && !hasActiveRide && (
        <View
          style={{
            position: "absolute",
            top: 60,
            left: 0,
            right: 0,
          }}
        >
          <RideRequestCard
            ride={latestRequest}
            onAccept={handleAccept}
            onReject={handleReject}
            isLoading={isResponding}
          />
        </View>
      )}

      {!isOnline && !hasActiveRide ? (
        <Pressable
          onPress={toggleOnline}
          style={({ pressed }) => [{
            position: "absolute",
            bottom: 30,
            alignSelf: "center",
            backgroundColor: "#4CAF50",
            padding: 15,
            borderRadius: 30,
            width: 200,
            alignItems: "center",
          }, { opacity: pressed ? 0.8 : 1 }]}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>
            ⚫ Desconectado
          </Text>
        </Pressable>
      ) : (
        <Pressable
          onPress={toggleOnline}
          disabled={!!hasActiveRide}
          style={({ pressed }) => [{
            position: "absolute",
            bottom: 30,
            alignSelf: "center",
            backgroundColor: isOnline ? "#FF6B6B" : "#4CAF50",
            padding: 15,
            borderRadius: 30,
            width: 200,
            alignItems: "center",
            opacity: hasActiveRide ? 0.5 : 1,
          }, { opacity: pressed && !hasActiveRide ? 0.8 : 1 }]}
        >
          <Text style={{ color: "white", fontWeight: "bold" }}>
            {hasActiveRide
              ? "🔵 En viaje"
              : isOnline
                ? "🟢 Estoy en línea"
                : "⚫ Desconectado"}
          </Text>
        </Pressable>
      )}
    </View>
  );
};

export default DriverMapScreen;

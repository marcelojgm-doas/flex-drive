import { useCallback, useEffect } from "react";
import { Alert } from "react-native";
import { useRidesStore } from "../stores/rides";
import { useUserStore } from "../stores/user";

export const useRideTracking = () => {
  const { user, role } = useUserStore();
  const {
    currentRide,
    pendingRequests,
    rideHistory,
    isLoading,
    subscribeAsDriver,
    subscribeAsPassenger,
    unsubscribe,
    fetchCurrentRide,
    fetchRideHistory,
    requestRide,
    respondToRide,
    arrivedAtPickup,
    startTrip,
    completeTrip,
    rateRide,
  } = useRidesStore();

  useEffect(() => {
    if (!user) return;

    if (role === "DRIVER" || role === "ADMIN") {
      subscribeAsDriver(user.id);
    } else if (role === "PASSENGER") {
      subscribeAsPassenger(user.id);
    }

    return () => {
      unsubscribe();
    };
  }, [user?.id, role]);

  useEffect(() => {
    if (!user) return;
    const r = role === "ADMIN" ? "DRIVER" : role;
    fetchCurrentRide(user.id, r || "PASSENGER");
  }, [user?.id, role]);

  const handleFetchHistory = useCallback(async () => {
    if (!user) return;
    await fetchRideHistory(user.id);
  }, [user, fetchRideHistory]);

  useEffect(() => {
    if (currentRide?.status === "accepted" && role === "PASSENGER") {
      Alert.alert(
        "Viaje aceptado",
        "El conductor ha aceptado tu solicitud. Puedes ver su ubicación en el mapa.",
      );
    }
    if (currentRide?.status === "arrived" && role === "PASSENGER") {
      Alert.alert(
        "Conductor llegó",
        "El conductor ha llegado a tu ubicación. ¡Aborda!",
      );
    }
    if (currentRide?.status === "completed" && role === "PASSENGER") {
      Alert.alert("Viaje completado", "Tu viaje ha finalizado. Califica al conductor.");
    }
    if (currentRide?.status === "in_progress" && role === "PASSENGER") {
      Alert.alert("Viaje iniciado", "El viaje ha comenzado. ¡Buen camino!");
    }
  }, [currentRide?.status, role]);

  return {
    currentRide,
    pendingRequests,
    rideHistory,
    isLoading,
    requestRide,
    respondToRide,
    arrivedAtPickup,
    startTrip,
    completeTrip,
    rateRide,
    fetchRideHistory: handleFetchHistory,
  };
};

import { useEffect } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  RefreshControl,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter, type Href } from "expo-router";
import { useRideTracking } from "@/lib/hooks/useRideTracking";
import { useUserStore } from "@/lib/stores/user";
import { Icon } from "@/components/ui/icon";
import { ActiveTripOverlay } from "@/components/ui/active-trip-overlay";
import type { Ride } from "@/types/ride";

const statusColors: Record<string, string> = {
  completed: "#22c55e",
  cancelled: "#ef4444",
  requested: "#f59e0b",
  accepted: "#3b82f6",
  arrived: "#8b5cf6",
  in_progress: "#dfff00",
};

const statusLabels: Record<string, string> = {
  completed: "Completado",
  cancelled: "Cancelado",
  requested: "Solicitado",
  accepted: "Aceptado",
  arrived: "Llegó",
  in_progress: "En curso",
};

const ViajesPage = () => {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { role } = useUserStore();
  const { currentRide, rideHistory, isLoading, fetchRideHistory } =
    useRideTracking();

  useEffect(() => {
    fetchRideHistory();
  }, [fetchRideHistory]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <View
      style={{ paddingTop: top + 20, paddingBottom: bottom + 20 }}
      className="flex-1 px-6"
    >
      <Text className="text-neutral-50 text-2xl font-bold mb-6">
        Mis Viajes
      </Text>

      {currentRide &&
        ["accepted", "arrived", "in_progress"].includes(currentRide.status) && (
          <View className="mb-6">
            <Text className="text-neutral-400 text-sm mb-3 font-semibold uppercase tracking-wide">
              Viaje activo
            </Text>
            <ActiveTripOverlay
              ride={currentRide}
              role={role === "PASSENGER" ? "PASSENGER" : "DRIVER"}
            />
          </View>
        )}

      <Text className="text-neutral-400 text-sm mb-3 font-semibold uppercase tracking-wide">
        Historial
      </Text>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" color="#dfff00" />
        </View>
      ) : rideHistory.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Icon size={64} name="time-outline" color="#555" />
          <Text className="text-neutral-50 text-xl mt-4">Sin historial</Text>
          <Text className="text-neutral-400 mt-2 text-center">
            Aún no tienes viajes.
          </Text>
        </View>
      ) : (
        <FlatList
          data={rideHistory}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isLoading}
              onRefresh={() => fetchRideHistory()}
              tintColor="#dfff00"
            />
          }
          renderItem={({ item }: { item: Ride }) => (
            <Pressable
              onPress={() => router.push(`/rides/${item.id}`)}
              className="bg-neutral-800 rounded-2xl p-4 mb-3"
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
            >
              <View className="flex-row justify-between items-start mb-2">
                <Text className="text-neutral-400 text-xs">
                  {formatDate(item.created_at)}
                </Text>
                <View
                  className="px-3 py-1 rounded-full"
                  style={{
                    backgroundColor: `${statusColors[item.status] || "#666"}20`,
                  }}
                >
                  <Text
                    style={{ color: statusColors[item.status] || "#666" }}
                    className="text-xs font-semibold"
                  >
                    {statusLabels[item.status] || item.status}
                  </Text>
                </View>
              </View>
              <View className="flex-row items-center gap-2">
                <Icon name="location-outline" size={16} color="#3b82f6" />
                <Text className="text-neutral-300 text-sm flex-1">
                  Pickup: {item.pickup_latitude.toFixed(4)},{" "}
                  {item.pickup_longitude.toFixed(4)}
                </Text>
              </View>
            </Pressable>
          )}
        />
      )}
    </View>
  );
};

export default ViajesPage;

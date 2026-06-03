import type { ComponentProps } from "react";
import { ActivityIndicator, Pressable, Text, View } from "react-native";
import Ionicons from "@expo/vector-icons/Ionicons";
import type { Ride, RideStatus } from "@/types/ride";
import { Icon } from "./icon";

type IoniconsName = ComponentProps<typeof Ionicons>["name"];

interface ActiveTripOverlayProps {
  ride: Ride;
  role: "DRIVER" | "PASSENGER";
  onArrived?: () => void;
  onStartTrip?: () => void;
  onCompleteTrip?: () => void;
  isLoading?: boolean;
}

const STATUS_LABELS: Record<RideStatus, { label: string; icon: IoniconsName; color: string }> = {
  requested: { label: "Esperando respuesta...", icon: "time-outline", color: "#f59e0b" },
  accepted: { label: "Conductor en camino", icon: "car-outline", color: "#22c55e" },
  arrived: { label: "Conductor llegó", icon: "location-outline", color: "#3b82f6" },
  in_progress: { label: "Viaje en curso", icon: "compass-outline", color: "#8b5cf6" },
  completed: { label: "Viaje completado", icon: "checkmark-circle-outline", color: "#22c55e" },
  cancelled: { label: "Viaje cancelado", icon: "close-circle-outline", color: "#ef4444" },
};

export const ActiveTripOverlay = ({
  ride,
  role,
  onArrived,
  onStartTrip,
  onCompleteTrip,
  isLoading,
}: ActiveTripOverlayProps) => {
  const statusInfo = STATUS_LABELS[ride.status];

  return (
    <View className="bg-neutral-800 rounded-3xl p-5 mx-4 shadow-lg">
      <View className="flex-row items-center gap-3 mb-4">
        <View className="rounded-full p-2" style={{ backgroundColor: `${statusInfo.color}20` }}>
          <Icon name={statusInfo.icon} size={24} color={statusInfo.color} />
        </View>
        <View className="flex-1">
          <Text className="text-neutral-50 text-lg font-bold">
            {statusInfo.label}
          </Text>
          <Text className="text-neutral-400 text-sm">
            {role === "DRIVER" ? "Viaje activo" : "Tu viaje"}
          </Text>
        </View>
      </View>

      {role === "DRIVER" && (
        <View className="gap-2">
          {ride.status === "accepted" && (
            <Pressable
              onPress={onArrived}
              disabled={isLoading}
              className="bg-blue-500/20 rounded-2xl py-3 items-center flex-row justify-center gap-2"
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#3b82f6" />
              ) : (
                <>
                  <Icon name="location-outline" size={20} color="#3b82f6" />
                  <Text className="text-blue-400 font-semibold">
                    Llegué al pickup
                  </Text>
                </>
              )}
            </Pressable>
          )}
          {ride.status === "arrived" && (
            <Pressable
              onPress={onStartTrip}
              disabled={isLoading}
              className="bg-purple-500/20 rounded-2xl py-3 items-center flex-row justify-center gap-2"
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#8b5cf6" />
              ) : (
                <>
                  <Icon name="play-outline" size={20} color="#8b5cf6" />
                  <Text className="text-purple-400 font-semibold">
                    Iniciar viaje
                  </Text>
                </>
              )}
            </Pressable>
          )}
          {ride.status === "in_progress" && (
            <Pressable
              onPress={onCompleteTrip}
              disabled={isLoading}
              className="bg-green-500/20 rounded-2xl py-3 items-center flex-row justify-center gap-2"
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
            >
              {isLoading ? (
                <ActivityIndicator size="small" color="#22c55e" />
              ) : (
                <>
                  <Icon name="checkmark-circle-outline" size={20} color="#22c55e" />
                  <Text className="text-green-400 font-semibold">
                    Completar viaje
                  </Text>
                </>
              )}
            </Pressable>
          )}
          {(ride.status === "requested" || ride.status === "completed") && (
            <View className="bg-neutral-700 rounded-2xl py-3 items-center">
              <Text className="text-neutral-400 font-semibold">
                {ride.status === "requested"
                  ? "Esperando confirmación..."
                  : "Viaje finalizado"}
              </Text>
            </View>
          )}
        </View>
      )}
    </View>
  );
};

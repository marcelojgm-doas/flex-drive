import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";
import { useUserStore } from "@/lib/stores/user";
import { supabase } from "@/lib/supabase";
import type { Ride, RideStatus } from "@/types/ride";

interface RideDetail extends Ride {
  other_user_name: string;
  vehicle?: {
    brand: string;
    model: string;
    color: string;
    plate: string;
  };
  rating?: number;
}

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

const ViajeDetailScreen = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { user, role } = useUserStore();
  const [ride, setRide] = useState<RideDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!id || !user) return;
    fetchRideDetail();
  }, [id, user?.id]);

  const fetchRideDetail = async () => {
    setIsLoading(true);

    const { data: rideData, error } = await supabase
      .from("rides")
      .select("*")
      .eq("id", id)
      .single();

    if (error || !rideData) {
      setIsLoading(false);
      return;
    }

    const detail = rideData as RideDetail;
    const otherUserId =
      role === "PASSENGER" ? rideData.driver_id : rideData.passenger_id;

    const { data: profile } = await supabase
      .from("profiles")
      .select("display_name")
      .eq("id", otherUserId)
      .single();

    detail.other_user_name = profile?.display_name || "Usuario";

    if (role === "PASSENGER" && rideData.status === "completed") {
      const { data: dr } = await supabase
        .from("driver_requests")
        .select("brand, model, color, plate")
        .eq("user_id", otherUserId)
        .single();

      if (dr) {
        detail.vehicle = dr;
      }
    }

    if (rideData.status === "completed") {
      const { data: rating } = await supabase
        .from("ratings")
        .select("rating")
        .eq("ride_id", id)
        .single();

      if (rating) {
        detail.rating = rating.rating;
      }
    }

    setRide(detail);
    setIsLoading(false);
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (isLoading) {
    return (
      <View
        style={{ paddingTop: insets.top + 20 }}
        className="flex-1 justify-center items-center"
      >
        <ActivityIndicator size="large" color="#dfff00" />
      </View>
    );
  }

  if (!ride) {
    return (
      <View
        style={{ paddingTop: insets.top + 20 }}
        className="flex-1 justify-center items-center px-6"
      >
        <Icon size={64} name="alert-circle-outline" color="#ef4444" />
        <Text className="text-neutral-50 text-xl mt-4">
          Viaje no encontrado
        </Text>
        <Pressable
          onPress={() => router.back()}
          className="mt-6 bg-neutral-800 rounded-2xl py-3 px-8"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Text className="text-neutral-50 font-semibold">Volver</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View className="flex-1" style={{ paddingTop: insets.top }}>
      <View className="flex-row items-center px-6 py-3">
        <Pressable onPress={() => router.back()} className="mr-3">
          <Icon name="chevron-back" size={24} color="#e6e6e6" />
        </Pressable>
        <Text className="text-neutral-50 text-lg font-semibold">
          Detalle del viaje
        </Text>
      </View>

      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <View
          className="self-start px-4 py-2 rounded-full mb-6"
          style={{
            backgroundColor: `${statusColors[ride.status] || "#666"}20`,
          }}
        >
          <Text
            style={{ color: statusColors[ride.status] || "#666" }}
            className="text-sm font-bold"
          >
            {statusLabels[ride.status] || ride.status}
          </Text>
        </View>

        <View className="bg-neutral-800 rounded-2xl p-5 mb-4">
          <Text className="text-neutral-400 text-xs uppercase tracking-wide mb-1">
            Fecha
          </Text>
          <Text className="text-neutral-50 text-base">
            {formatDate(ride.created_at)}
          </Text>
        </View>

        <View className="bg-neutral-800 rounded-2xl p-5 mb-4">
          <Text className="text-neutral-400 text-xs uppercase tracking-wide mb-1">
            {role === "PASSENGER" ? "Conductor" : "Pasajero"}
          </Text>
          <View className="flex-row items-center gap-3 mt-1">
            <View className="w-10 h-10 rounded-full bg-neutral-700 items-center justify-center">
              <Icon name="person-outline" size={20} color="#e6e6e6" />
            </View>
            <Text className="text-neutral-50 text-lg font-semibold">
              {ride.other_user_name}
            </Text>
          </View>
        </View>

        <View className="bg-neutral-800 rounded-2xl p-5 mb-4">
          <Text className="text-neutral-400 text-xs uppercase tracking-wide mb-3">
            Ubicación de pickup
          </Text>
          <View className="flex-row items-center gap-2 mb-1">
            <Icon name="location-outline" size={16} color="#3b82f6" />
            <Text className="text-neutral-300 text-sm">
              {ride.pickup_latitude.toFixed(6)},{" "}
              {ride.pickup_longitude.toFixed(6)}
            </Text>
          </View>
        </View>

        {role === "PASSENGER" && ride.vehicle && (
          <View className="bg-neutral-800 rounded-2xl p-5 mb-4">
            <Text className="text-neutral-400 text-xs uppercase tracking-wide mb-3">
              Vehículo
            </Text>
            <View className="gap-2">
              <View className="flex-row items-center gap-2">
                <Icon name="car-outline" size={16} color="#dfff00" />
                <Text className="text-neutral-50 text-base">
                  {ride.vehicle.brand} {ride.vehicle.model}
                </Text>
              </View>
              <View className="flex-row items-center gap-2">
                <Icon name="color-palette-outline" size={16} color="#dfff00" />
                <Text className="text-neutral-300">{ride.vehicle.color}</Text>
              </View>
              <View className="flex-row items-center gap-2">
                <Icon name="clipboard-outline" size={16} color="#dfff00" />
                <Text className="text-neutral-300">{ride.vehicle.plate}</Text>
              </View>
            </View>
          </View>
        )}

        {ride.status === "completed" && (
          <View className="bg-neutral-800 rounded-2xl p-5 mb-8">
            <Text className="text-neutral-400 text-xs uppercase tracking-wide mb-3">
              Calificación
            </Text>
            <View className="flex-row items-center gap-2">
              {ride.rating ? (
                <View className="flex-row gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Icon
                      key={star}
                      name={star <= ride.rating! ? "star" : "star-outline"}
                      size={28}
                      color={star <= ride.rating! ? "#dfff00" : "#555"}
                    />
                  ))}
                </View>
              ) : (
                <Text className="text-neutral-400 italic">
                  {role === "PASSENGER"
                    ? "No calificaste este viaje"
                    : "El pasajero no calificó este viaje"}
                </Text>
              )}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default ViajeDetailScreen;

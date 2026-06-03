import { FlashList } from "@shopify/flash-list";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import {
  ActivityIndicator,
  Pressable,
  Text,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";
import { useDriverRequestsStore } from "@/lib/stores/driverRequests";
import { useUserStore } from "@/lib/stores/user";

const DriverRequests = () => {
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const { role } = useUserStore();
  const { requests, isLoading, fetchPendingRequests } =
    useDriverRequestsStore();

  useEffect(() => {
    fetchPendingRequests();
  }, [fetchPendingRequests]);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (role !== "ADMIN") {
    return (
      <View
        style={{ paddingTop: top + 20, paddingBottom: bottom + 20 }}
        className="flex-1 justify-center items-center"
      >
        <Icon size={64} name="lock-closed-outline" />
        <Text className="text-neutral-50 text-xl mt-4">Acceso restringido</Text>
        <Text className="text-neutral-400 mt-2 text-center px-8">
          Solo los administradores pueden ver las solicitudes de conductores.
        </Text>
      </View>
    );
  }

  return (
    <View
      style={{ paddingTop: top + 20, paddingBottom: bottom + 20 }}
      className="flex-1 px-6"
    >
      <Text className="text-neutral-50 text-2xl font-bold mb-2">
        Solicitudes de Conductores
      </Text>
      <Text className="text-neutral-400 mb-6">
        {requests.length} solicitud{requests.length !== 1 ? "es" : ""} pendiente
        {requests.length !== 1 ? "s" : ""}
      </Text>

      {isLoading ? (
        <View className="flex-1 justify-center items-center">
          <ActivityIndicator size="large" />
        </View>
      ) : requests.length === 0 ? (
        <View className="flex-1 justify-center items-center">
          <Icon size={64} name="checkmark-circle-outline" />
          <Text className="text-neutral-50 text-xl mt-4">¡Todo clearo!</Text>
          <Text className="text-neutral-400 mt-2 text-center">
            No hay solicitudes pendientes.
          </Text>
        </View>
      ) : (
        <FlashList
          data={requests}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => (
            <Pressable
              onPress={() => router.push(`/driver-requests/${item.id}`)}
              className="bg-neutral-800 rounded-2xl p-4 mb-3 flex-row items-center gap-4"
              style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
            >
              <Image
                source={{ uri: item.license_image_url }}
                className="size-16 rounded-xl"
                contentFit="cover"
              />
              <View className="flex-1">
                <Text className="text-neutral-50 font-semibold text-base">
                  {item.brand} {item.model}
                </Text>
                <Text className="text-neutral-400 text-sm">
                  {item.plate} • {item.color}
                </Text>
                <Text className="text-neutral-500 text-xs mt-1">
                  {formatDate(item.created_at)}
                </Text>
              </View>
              <Icon name="chevron-forward-outline" size={20} />
            </Pressable>
          )}
        />
      )}
    </View>
  );
};

export default DriverRequests;

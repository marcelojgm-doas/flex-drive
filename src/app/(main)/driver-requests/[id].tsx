// import { useEffect, useState } from "react";
// import {
// 	Text,
// 	View,
// 	ScrollView,
// 	TouchableOpacity,
// 	ActivityIndicator,
// 	Image,
// 	TextInput,
// 	Alert,
// } from "react-native";
// import { useSafeAreaInsets } from "react-native-safe-area-context";
// import { useLocalSearchParams, useRouter } from "expo-router";
// import { Icon } from "@/components/ui/icon";
// import { useDriverRequestsStore } from "@/lib/stores/driverRequests";

import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";
import { useDriverRequestsStore } from "@/lib/stores/driverRequests";

const DriverRequestDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { top, bottom } = useSafeAreaInsets();
  const router = useRouter();
  const [adminNotes, setAdminNotes] = useState("");
  const {
    currentRequest,
    isLoading,
    isLoading: isActionLoading,
    fetchRequestById,
    approveRequest,
    rejectRequest,
  } = useDriverRequestsStore();

  useEffect(() => {
    if (id) {
      fetchRequestById(id);
    }
  }, [id, fetchRequestById]);

  const handleApprove = async () => {
    if (!currentRequest) return;

    Alert.alert(
      "Aprobar Solicitud",
      "¿Estás seguro de que quieres aprobar esta solicitud? El usuario se convertirá en conductor.",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Aprobar",
          onPress: async () => {
            await approveRequest(currentRequest.id, currentRequest.user_id);
            Alert.alert("Éxito", "Solicitud aprobada correctamente", [
              { text: "OK", onPress: () => router.back() },
            ]);
          },
        },
      ],
    );
  };

  const handleReject = async () => {
    if (!currentRequest) return;

    Alert.alert(
      "Rechazar Solicitud",
      "¿Estás seguro de que quieres rechazar esta solicitud?",
      [
        { text: "Cancelar", style: "cancel" },
        {
          text: "Rechazar",
          style: "destructive",
          onPress: async () => {
            await rejectRequest(currentRequest.id, adminNotes || undefined);
            Alert.alert("Éxito", "Solicitud rechazada correctamente", [
              { text: "OK", onPress: () => router.back() },
            ]);
          },
        },
      ],
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("es-ES", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (isLoading || !currentRequest) {
    return (
      <View
        style={{ paddingTop: top + 20, paddingBottom: bottom + 20 }}
        className="flex-1 justify-center items-center"
      >
        <ActivityIndicator size="large" />
      </View>
    );
  }

  return (
    <View
      style={{ paddingTop: top + 20, paddingBottom: bottom + 20 }}
      className="flex-1"
    >
      <ScrollView className="flex-1 px-6" showsVerticalScrollIndicator={false}>
        <Pressable
          onPress={() => router.back()}
          className="flex-row items-center gap-2 mb-4"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Icon name="chevron-back-outline" size={24} />
          <Text className="text-neutral-50 text-lg">Volver</Text>
        </Pressable>

        <Text className="text-neutral-50 text-2xl font-bold mb-6">
          Detalle de Solicitud
        </Text>

        <Image
          source={{ uri: currentRequest.license_image_url }}
          className="w-full h-64 rounded-2xl mb-6"
          contentFit="cover"
        />

        <View className="bg-neutral-800 rounded-2xl p-4 mb-6">
          <Text className="text-neutral-400 text-sm mb-1">
            Información del Vehicle
          </Text>
          <Text className="text-neutral-50 text-xl font-bold">
            {currentRequest.brand} {currentRequest.model}
          </Text>
          <Text className="text-neutral-300">
            {currentRequest.color} • {currentRequest.plate}
          </Text>
        </View>

        <View className="gap-3 mb-6">
          <View className="bg-neutral-800 rounded-2xl p-4">
            <Text className="text-neutral-400 text-sm">Número de Licencia</Text>
            <Text className="text-neutral-50 text-lg">
              {currentRequest.license_number}
            </Text>
          </View>

          <View className="bg-neutral-800 rounded-2xl p-4">
            <Text className="text-neutral-400 text-sm">Vencimiento</Text>
            <Text className="text-neutral-50 text-lg">
              {formatDate(currentRequest.license_expiry)}
            </Text>
          </View>

          <View className="bg-neutral-800 rounded-2xl p-4">
            <Text className="text-neutral-400 text-sm">Fecha de Solicitud</Text>
            <Text className="text-neutral-50 text-lg">
              {formatDate(currentRequest.created_at)}
            </Text>
          </View>
        </View>

        <View className="mb-6">
          <Text className="text-neutral-400 text-sm mb-2">
            Notas del Administrador (opcional)
          </Text>
          <TextInput
            value={adminNotes}
            onChangeText={setAdminNotes}
            placeholder="Razón del rechazo..."
            placeholderTextColor="#666"
            multiline
            numberOfLines={3}
            className="bg-neutral-800 rounded-2xl p-4 text-neutral-50"
          />
        </View>
      </ScrollView>

      <View className="px-6 pb-6 gap-3">
        <Pressable
          onPress={handleApprove}
          disabled={isActionLoading}
          className="bg-green-600 rounded-2xl p-4 items-center"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Text className="text-white font-bold text-lg">Aprobar</Text>
        </Pressable>

        <Pressable
          onPress={handleReject}
          disabled={isActionLoading}
          className="bg-red-600 rounded-2xl p-4 items-center"
          style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
        >
          <Text className="text-white font-bold text-lg">Rechazar</Text>
        </Pressable>
      </View>
    </View>
  );
};

export default DriverRequestDetail;

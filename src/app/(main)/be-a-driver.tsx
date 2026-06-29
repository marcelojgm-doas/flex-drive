import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { BackButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import DriverForm from "@/components/forms/driverForm";
import { useAuthStore } from "@/lib/stores/auth";
import { supabase } from "@/lib/supabase";
import type { DriverRequest } from "@/types/driver";

const BeADriver = () => {
  const user = useAuthStore((state) => state.user);
  const [existingRequest, setExistingRequest] = useState<DriverRequest | null>(
    null,
  );
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    const check = async () => {
      if (!user?.id) {
        setChecking(false);
        return;
      }

      const { data } = await supabase
        .from("driver_requests")
        .select("*")
        .eq("user_id", user.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data) setExistingRequest(data as DriverRequest);
      setChecking(false);
    };

    check();
  }, [user?.id]);

  const renderStatusCard = () => {
    if (!existingRequest) return null;

    if (existingRequest.status === "PENDING") {
      return (
        <View className="bg-warning/15 rounded-2xl p-5 gap-3 mt-6">
          <View className="flex-row items-center gap-2">
            <Icon name="time-outline" size={20} color="#f59e0b" />
            <Text
              className="text-warning text-lg font-space-grotesk-semi-bold"
            >
              Solicitud Pendiente
            </Text>
          </View>
          <Text
            className="text-neutral-300 text-sm font-inter-regular"
          >
            Ya tienes una solicitud en revisión. Recibirás una notificación
            cuando sea procesada.
          </Text>
        </View>
      );
    }

    if (existingRequest.status === "REJECTED") {
      return (
        <View className="bg-error/15 rounded-2xl p-5 gap-3 mt-6">
          <View className="flex-row items-center gap-2">
            <Icon name="close-circle-outline" size={20} color="#ef4444" />
            <Text
              className="text-error text-lg font-space-grotesk-semi-bold"
            >
              Solicitud Rechazada
            </Text>
          </View>
          {existingRequest.admin_notes && (
            <View className="bg-neutral-800/40 rounded-xl p-3">
              <Text
                className="text-neutral-50 text-sm font-inter-regular"
              >
                {existingRequest.admin_notes}
              </Text>
            </View>
          )}
          <Text
            className="text-neutral-300 text-sm font-inter-regular"
          >
            Puedes volver a intentarlo con la información corregida.
          </Text>
        </View>
      );
    }

    return null;
  };

  return (
    <View className="flex-1 bg-neutral">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          <View
            style={{
              paddingVertical: 20,
              paddingHorizontal: 30,
            }}
          >
            <BackButton />
            <View className="mb-8">
              <View className="w-12 h-1 bg-primary rounded-full mb-4" />
              <Text
                className="text-neutral-50 text-4xl tracking-tight font-space-grotesk-bold"
              >
                Conviértete en Conductor
              </Text>
              <Text
                className="text-neutral-300 text-xl font-light mt-1 font-inter-light"
              >
                Completa los datos de tu vehículo
              </Text>
            </View>

            {checking ? (
              <View className="items-center py-10">
                <ActivityIndicator size="large" color="#dfff00" />
              </View>
            ) : (
              <>
                {renderStatusCard()}
                {(!existingRequest ||
                  existingRequest.status === "REJECTED") && (
                  <DriverForm existingRequestId={existingRequest?.id} />
                )}
              </>
            )}
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default BeADriver;

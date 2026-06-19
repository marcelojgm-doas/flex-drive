import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, View } from "react-native";
import { BackButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useAuthStore } from "@/lib/stores/auth";
import { supabase } from "@/lib/supabase";
import type { DriverRequest } from "@/types/driver";

const statusConfig: Record<
  DriverRequest["status"],
  { label: string; bg: string; text: string }
> = {
  PENDING: { label: "Pendiente", bg: "bg-warning/15", text: "text-warning" },
  APPROVED: { label: "Aprobado", bg: "bg-success/15", text: "text-success" },
  REJECTED: { label: "Rechazado", bg: "bg-error/15", text: "text-error" },
};

const RequestCard = ({ request }: { request: DriverRequest }) => {
  const router = useRouter();
  const status = statusConfig[request.status];
  const initial = (request.profile?.display_name || "?").charAt(0).toUpperCase();

  return (
    <Pressable
      onPress={() => router.push(`/driver-requests/${request.id}`)}
      className="flex-row items-center gap-4 p-4 rounded-2xl bg-neutral-800/50"
      style={({ pressed }) => ({ opacity: pressed ? 0.92 : 1 })}
    >
      {request.profile?.profile_picture ? (
        <Image
          source={{ uri: request.profile.profile_picture }}
          className="size-12 rounded-full"
          contentFit="cover"
        />
      ) : (
        <View className="size-12 rounded-full bg-primary items-center justify-center">
          <Text
            style={{ fontFamily: "SpaceGrotesk-Bold" }}
            className="text-neutral-950 text-lg"
          >
            {initial}
          </Text>
        </View>
      )}

      <View className="flex-1 gap-0.5">
        <View className="flex-row items-center gap-2">
          <Text
            style={{ fontFamily: "Inter-SemiBold" }}
            className="text-neutral-50 text-base flex-1"
            numberOfLines={1}
          >
            {request.profile?.display_name || "Usuario"}
          </Text>
          <View className={`px-2.5 py-0.5 rounded-full ${status.bg}`}>
            <Text
              style={{ fontFamily: "Inter-Medium" }}
              className={`${status.text} text-xs`}
            >
              {status.label}
            </Text>
          </View>
        </View>
        <Text
          style={{ fontFamily: "Inter-Regular" }}
          className="text-neutral-400 text-sm"
          numberOfLines={1}
        >
          {request.profile?.email || ""}
        </Text>
        <Text
          style={{ fontFamily: "Inter-Regular" }}
          className="text-neutral-500 text-xs"
        >
          Solicitado: {new Date(request.created_at).toLocaleDateString("es-ES")}
        </Text>
      </View>

      <Icon name="chevron-forward-outline" size={16} color="#52525b" />
    </Pressable>
  );
};

const DriverRequests = () => {
  const role = useAuthStore((state) => state.role);
  const router = useRouter();
  const [requests, setRequests] = useState<DriverRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (role !== "ADMIN") {
      router.replace("/(tabs)/profile");
      return;
    }

    const fetchRequests = async () => {
      const { data } = await supabase
        .from("driver_requests")
        .select("*, profile:profiles(*)")
        .order("created_at", { ascending: false });

      if (data) setRequests(data as unknown as DriverRequest[]);
      setLoading(false);
    };

    fetchRequests();
  }, [role, router]);

  if (role !== "ADMIN") return null;

  return (
    <View className="flex-1 bg-neutral">
      <ScrollView
        style={{ paddingVertical: 20, paddingHorizontal: 30 }}
        contentContainerStyle={{ flexGrow: 1 }}
      >
        <BackButton />
        <View className="w-12 h-1 bg-primary rounded-full mb-4" />
        <Text
          style={{ fontFamily: "SpaceGrotesk-Bold" }}
          className="text-neutral-50 text-4xl tracking-tight"
        >
          Solicitudes
        </Text>
        <Text
          style={{ fontFamily: "Inter-Light" }}
          className="text-neutral-300 text-xl font-light mt-1"
        >
          Gestiona las solicitudes de conductores
        </Text>

        {loading ? (
          <View className="flex-1 items-center justify-center pt-20">
            <ActivityIndicator size="large" color="#dfff00" />
          </View>
        ) : requests.length === 0 ? (
          <View className="flex-1 items-center justify-center pt-20">
            <Text
              style={{ fontFamily: "Inter-Regular" }}
              className="text-neutral-500 text-base"
            >
              No hay solicitudes
            </Text>
          </View>
        ) : (
          <View className="gap-3 mt-8">
            {requests.map((request) => (
              <RequestCard key={request.id} request={request} />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
};

export default DriverRequests;

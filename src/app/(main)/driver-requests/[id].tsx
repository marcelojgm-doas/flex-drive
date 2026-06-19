import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, Linking, Pressable, ScrollView, Text, View } from "react-native";
import { BANKS } from "@/constants/banks";
import { BackButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useAuthStore } from "@/lib/stores/auth";
import { supabase } from "@/lib/supabase";
import type { DriverRequest } from "@/types/driver";

const statusConfig: Record<
  DriverRequest["status"],
  { label: string; bg: string; text: string; dot: string }
> = {
  PENDING: { label: "Pendiente", bg: "bg-warning/15", text: "text-warning", dot: "#f59e0b" },
  APPROVED: { label: "Aprobado", bg: "bg-success/15", text: "text-success", dot: "#10b981" },
  REJECTED: { label: "Rechazado", bg: "bg-error/15", text: "text-error", dot: "#ef4444" },
};

const InfoSection = ({
  icon,
  title,
  children,
}: {
  icon: string;
  title: string;
  children: React.ReactNode;
}) => (
  <View className="bg-neutral-800/20 rounded-2xl p-5 gap-4">
    <View className="flex-row items-center gap-3 mb-1">
      <View className="w-0.5 h-5 bg-primary rounded-full" />
      <Icon name={icon as never} size={16} color="#dfff00" />
      <Text
        style={{ fontFamily: "Inter-Medium" }}
        className="text-neutral-400 text-xs uppercase tracking-wider"
      >
        {title}
      </Text>
    </View>
    {children}
  </View>
);

const InfoRow = ({ label, value }: { label: string; value: string }) => (
  <View className="gap-1">
    <Text
      style={{ fontFamily: "Inter-Medium" }}
      className="text-neutral-400 text-xs uppercase tracking-wider"
    >
      {label}
    </Text>
    <Text
      style={{ fontFamily: "Inter-SemiBold" }}
      className="text-neutral-50 text-base"
    >
      {value}
    </Text>
  </View>
);

const FileItem = ({
  label,
  uri,
  isImage,
}: {
  label: string;
  uri: string;
  isImage: boolean;
}) => (
  <Pressable
    onPress={() => Linking.openURL(uri)}
    className="flex-row items-center gap-3 p-3 rounded-xl bg-neutral-800 border border-neutral-700"
    style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
  >
    {isImage ? (
      <Image
        source={{ uri }}
        className="size-12 rounded-xl"
        contentFit="cover"
      />
    ) : (
      <View className="size-12 rounded-xl bg-neutral-700 items-center justify-center">
        <Icon name="document-text-outline" size={22} color="#a1a1aa" />
      </View>
    )}
    <View className="flex-1">
      <Text
        style={{ fontFamily: "Inter-Medium" }}
        className="text-neutral-50 text-sm"
        numberOfLines={1}
      >
        {label}
      </Text>
    </View>
    <Icon name="open-outline" size={16} color="#dfff00" />
  </Pressable>
);

const DriverRequestDetail = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const role = useAuthStore((state) => state.role);
  const router = useRouter();
  const [request, setRequest] = useState<DriverRequest | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    if (role !== "ADMIN") {
      router.replace("/(tabs)/profile");
      return;
    }

    const fetchRequest = async () => {
      const { data } = await supabase
        .from("driver_requests")
        .select("*, profile:profiles(*)")
        .eq("id", id)
        .single();

      if (data) setRequest(data as unknown as DriverRequest);
      setLoading(false);
    };

    fetchRequest();
  }, [id, role, router]);

  if (role !== "ADMIN") return null;

  if (loading) {
    return (
      <View className="flex-1 bg-neutral items-center justify-center">
        <ActivityIndicator size="large" color="#dfff00" />
      </View>
    );
  }

  if (!request) {
    return (
      <View className="flex-1 bg-neutral items-center justify-center">
        <Text
          style={{ fontFamily: "Inter-Regular" }}
          className="text-neutral-500 text-base"
        >
          Solicitud no encontrada
        </Text>
      </View>
    );
  }

  const status = statusConfig[request.status];
  const bank = BANKS.find((b) => b.code === request.bank_code);
  const initial = (request.profile?.display_name || "?").charAt(0).toUpperCase();

  const handleApprove = async () => {
    setActionLoading(true);
    await supabase.from("driver_requests").update({ status: "APPROVED" }).eq("id", id);
    await supabase.from("profiles").update({ role: "DRIVER" }).eq("id", request.user_id);
    setRequest({ ...request, status: "APPROVED" });
    setActionLoading(false);
  };

  const handleReject = async () => {
    setActionLoading(true);
    await supabase.from("driver_requests").update({ status: "REJECTED" }).eq("id", id);
    setRequest({ ...request, status: "REJECTED" });
    setActionLoading(false);
  };

  return (
    <View className="flex-1 bg-neutral">
      <ScrollView
        style={{ paddingVertical: 20, paddingHorizontal: 30 }}
        contentContainerStyle={{ flexGrow: 1, gap: 24, paddingBottom: 40 }}
      >
        <BackButton />
        <View className="w-12 h-1 bg-primary rounded-full mb-4" />
        <Text
          style={{ fontFamily: "SpaceGrotesk-Bold" }}
          className="text-neutral-50 text-4xl tracking-tight"
        >
          Detalle de Solicitud
        </Text>
        <Text
          style={{ fontFamily: "Inter-Light" }}
          className="text-neutral-300 text-xl font-light mt-1"
        >
          Revisa la información del solicitante
        </Text>

        <InfoSection icon="person-outline" title="SOLICITANTE">
          <View className="items-center gap-3">
            {request.profile?.profile_picture ? (
              <Image
                source={{ uri: request.profile.profile_picture }}
                className="size-20 rounded-full"
                contentFit="cover"
              />
            ) : (
              <View className="size-20 rounded-full bg-primary items-center justify-center">
                <Text
                  style={{ fontFamily: "SpaceGrotesk-Bold" }}
                  className="text-neutral-950 text-3xl"
                >
                  {initial}
                </Text>
              </View>
            )}
            <View className="items-center gap-1">
              <Text
                style={{ fontFamily: "SpaceGrotesk-Bold" }}
                className="text-neutral-50 text-2xl"
              >
                {request.profile?.display_name || "Usuario"}
              </Text>
              <Text
                style={{ fontFamily: "Inter-Regular" }}
                className="text-neutral-400 text-sm"
              >
                {request.profile?.email}
              </Text>
              <Text
                style={{ fontFamily: "Inter-Regular" }}
                className="text-neutral-400 text-sm"
              >
                {request.profile?.phone_number}
              </Text>
            </View>
          </View>
        </InfoSection>

        <InfoSection icon="id-card-outline" title="DOCUMENTACIÓN">
          <InfoRow label="Cédula de Identidad" value={request.identity_card} />
          <InfoRow label="Número de Licencia" value={request.license_number} />
          <InfoRow label="Fecha de Vencimiento" value={request.expiration_date} />
        </InfoSection>

        <InfoSection icon="car-sport-outline" title="VEHÍCULO">
          <InfoRow label="Placa" value={request.plate} />
          <InfoRow label="Marca" value={request.brand} />
          <InfoRow label="Modelo" value={request.model} />
          <InfoRow label="Color" value={request.color} />
        </InfoSection>

        <InfoSection icon="card-outline" title="PAGO">
          <InfoRow label="Teléfono de Pago" value={request.payment_phone} />
          <InfoRow label="Banco" value={bank?.name || request.bank_code} />
        </InfoSection>

        <InfoSection icon="cloud-upload-outline" title="ARCHIVOS SUBIDOS">
          <FileItem label="Foto de la Licencia" uri={request.license_image} isImage />
          <FileItem label="Foto del Vehículo" uri={request.car_image} isImage />
          <FileItem label="Foto de la Cédula" uri={request.identity_image} isImage />
          <FileItem label="Selfie del Conductor" uri={request.driver_selfie} isImage />
          <FileItem label="Documentos del Vehículo" uri={request.car_documents} isImage={false} />
        </InfoSection>

        <InfoSection icon="shield-checkmark-outline" title="ESTADO">
          <View className="flex-row items-center gap-2 mb-4">
            <View className="size-2.5 rounded-full" style={{ backgroundColor: status.dot }} />
            <Text
              style={{ fontFamily: "Inter-SemiBold" }}
              className={`${status.text} text-base`}
            >
              {status.label}
            </Text>
          </View>

          {request.status === "PENDING" && (
            <View className="flex-row gap-3">
              <Pressable
                onPress={handleApprove}
                disabled={actionLoading}
                className="flex-1 flex-row items-center justify-center gap-2 py-4 rounded-2xl"
                style={{
                  backgroundColor: actionLoading ? "#10b981" : "#10b981",
                  opacity: actionLoading ? 0.7 : 1,
                }}
              >
                <Icon name="checkmark-outline" size={16} color="#ffffff" />
                <Text
                  style={{ fontFamily: "SpaceGrotesk-SemiBold" }}
                  className="text-white text-sm tracking-wide"
                >
                  APROBAR
                </Text>
              </Pressable>
              <Pressable
                onPress={handleReject}
                disabled={actionLoading}
                className="flex-1 flex-row items-center justify-center gap-2 py-4 rounded-2xl"
                style={{
                  backgroundColor: "#ef4444",
                  opacity: actionLoading ? 0.7 : 1,
                }}
              >
                <Icon name="close-outline" size={16} color="#ffffff" />
                <Text
                  style={{ fontFamily: "SpaceGrotesk-SemiBold" }}
                  className="text-white text-sm tracking-wide"
                >
                  RECHAZAR
                </Text>
              </Pressable>
            </View>
          )}
        </InfoSection>
      </ScrollView>
    </View>
  );
};

export default DriverRequestDetail;

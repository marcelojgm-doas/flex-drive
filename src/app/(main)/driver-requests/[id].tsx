import { Image } from "expo-image";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Linking,
  Modal,
  Pressable,
  ScrollView,
  Text,
  TextInput,
  View,
} from "react-native";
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
  PENDING: {
    label: "Pendiente",
    bg: "bg-warning/15",
    text: "text-warning",
    dot: "#f59e0b",
  },
  APPROVED: {
    label: "Aprobado",
    bg: "bg-success/15",
    text: "text-success",
    dot: "#10b981",
  },
  REJECTED: {
    label: "Rechazado",
    bg: "bg-error/15",
    text: "text-error",
    dot: "#ef4444",
  },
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
        className="text-neutral-400 text-xs uppercase tracking-wider font-inter-medium"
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
      className="text-neutral-400 text-xs uppercase tracking-wider font-inter-medium"
    >
      {label}
    </Text>
    <Text
      className="text-neutral-50 text-base font-inter-semi-bold"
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
        className="text-neutral-50 text-sm font-inter-medium"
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
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [rejectReason, setRejectReason] = useState("");

  useEffect(() => {
    if (role !== "ADMIN") {
      router.replace("/(main)/(tabs)/profile");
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
        className="text-neutral-500 text-base font-inter-regular"
      >
        Solicitud no encontrada
      </Text>
      </View>
    );
  }

  const status = statusConfig[request.status];
  const bank = BANKS.find((b) => b.code === request.bank_code);
  const initial = (request.profile?.display_name || "?")
    .charAt(0)
    .toUpperCase();

  const handleApprove = async () => {
      setActionLoading(true);

      const { data, error } = await supabase.rpc("approve_driver_request", {
          request_id_input: id  // Pasar el ID de la solicitud
      });

      if (error) {
          console.error("Error al aprobar:", error);
          // Manejar el error
      } else {
          console.log("Resultado:", data); // Mensaje de éxito
          setRequest({ ...request, status: "APPROVED" });
      }

      setActionLoading(false);
  };

  const openRejectModal = () => {
    setRejectReason("");
    setShowRejectModal(true);
  };

  const handleConfirmReject = async () => {
    setActionLoading(true);
    await supabase
      .from("driver_requests")
      .update({ status: "REJECTED", admin_notes: rejectReason })
      .eq("id", id);
    setRequest({ ...request, status: "REJECTED", admin_notes: rejectReason });
    setShowRejectModal(false);
    setRejectReason("");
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
          className="text-neutral-50 text-4xl tracking-tight font-space-grotesk-bold"
        >
          Detalle de Solicitud
        </Text>
        <Text
          className="text-neutral-300 text-xl font-light mt-1 font-inter-light"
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
                  className="text-neutral-950 text-3xl font-space-grotesk-bold"
                >
                  {initial}
                </Text>
              </View>
            )}
            <View className="items-center gap-1">
              <Text
                className="text-neutral-50 text-2xl font-space-grotesk-bold"
              >
                {request.profile?.display_name || "Usuario"}
              </Text>
              <Text
                className="text-neutral-400 text-sm font-inter-regular"
              >
                {request.profile?.email}
              </Text>
              <Text
                className="text-neutral-400 text-sm font-inter-regular"
              >
                {request.profile?.phone_number}
              </Text>
            </View>
          </View>
        </InfoSection>

        <InfoSection icon="id-card-outline" title="DOCUMENTACIÓN">
          <InfoRow label="Cédula de Identidad" value={request.identity_card} />
          <InfoRow label="Número de Licencia" value={request.license_number} />
          <InfoRow
            label="Fecha de Vencimiento"
            value={request.expiration_date}
          />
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
          <FileItem
            label="Foto de la Licencia"
            uri={request.license_image}
            isImage
          />
          <FileItem label="Foto del Vehículo" uri={request.car_image} isImage />
          <FileItem
            label="Foto de la Cédula"
            uri={request.identity_image}
            isImage
          />
          <FileItem
            label="Selfie del Conductor"
            uri={request.driver_selfie}
            isImage
          />
          <FileItem
            label="Documentos del Vehículo"
            uri={request.car_documents}
            isImage={false}
          />
        </InfoSection>

        <InfoSection icon="shield-checkmark-outline" title="ESTADO">
          <View className="flex-row items-center gap-2 mb-4">
            <View
              className="size-2.5 rounded-full"
              style={{ backgroundColor: status.dot }}
            />
              <Text
                className={`${status.text} text-base font-inter-semi-bold`}
              >
                {status.label}
              </Text>
            </View>

            {request.admin_notes && (
              <View className="bg-neutral-800/40 rounded-xl p-4 gap-2">
                <Text
                  className="text-neutral-400 text-xs uppercase tracking-wider font-inter-medium"
                >
                  Motivo del rechazo
                </Text>
                <Text
                  className="text-neutral-50 text-sm font-inter-regular"
                >
                  {request.admin_notes}
                </Text>
              </View>
            )}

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
                  className="text-white text-sm tracking-wide font-space-grotesk-semi-bold"
                >
                  APROBAR
                </Text>
              </Pressable>
              <Pressable
                onPress={openRejectModal}
                disabled={actionLoading}
                className="flex-1 flex-row items-center justify-center gap-2 py-4 rounded-2xl"
                style={{
                  backgroundColor: "#ef4444",
                  opacity: actionLoading ? 0.7 : 1,
                }}
              >
                <Icon name="close-outline" size={16} color="#ffffff" />
                <Text
                  className="text-white text-sm tracking-wide font-space-grotesk-semi-bold"
                >
                  RECHAZAR
                </Text>
              </Pressable>
            </View>
          )}
        </InfoSection>
      </ScrollView>

      <Modal
        visible={showRejectModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowRejectModal(false)}
      >
        <View className="flex-1 bg-black/60 items-center justify-center px-6">
          <View className="bg-neutral-900 rounded-2xl p-6 w-full max-w-md gap-4">
            <Text
              className="text-neutral-50 text-xl font-space-grotesk-bold"
            >
              Rechazar solicitud
            </Text>
            <Text
              className="text-neutral-400 text-sm font-inter-regular"
            >
              Indica el motivo por el cual la solicitud está siendo rechazada
            </Text>
            <TextInput
              value={rejectReason}
              onChangeText={setRejectReason}
              placeholder="Escribe el motivo..."
              placeholderTextColor="#a1a1aa"
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              className="bg-neutral-800 text-neutral-50 rounded-xl p-4 text-base font-inter-regular min-h-[100px]"
            />
            <View className="flex-row gap-3">
              <Pressable
                onPress={() => setShowRejectModal(false)}
                className="flex-1 py-4 rounded-2xl bg-neutral-800 items-center justify-center"
              >
                <Text
                  className="text-neutral-50 text-sm tracking-wide font-space-grotesk-semi-bold"
                >
                  Cancelar
                </Text>
              </Pressable>
              <Pressable
                onPress={handleConfirmReject}
                disabled={!rejectReason.trim()}
                className="flex-1 py-4 rounded-2xl bg-error items-center justify-center"
                style={{ opacity: !rejectReason.trim() ? 0.5 : 1 }}
              >
                <Text
                  className="text-white text-sm tracking-wide font-space-grotesk-semi-bold"
                >
                  RECHAZAR
                </Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default DriverRequestDetail;

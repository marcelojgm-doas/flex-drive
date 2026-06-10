import { File } from "expo-file-system";
import {
  launchImageLibraryAsync,
  requestMediaLibraryPermissionsAsync,
} from "expo-image-picker";
import { useState } from "react";
import { Text, View } from "react-native";
import { Avatar } from "@/components/ui/avatar";
import { BackButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useAuthStore } from "@/lib/stores/auth";
import { supabase } from "@/lib/supabase";

const roleLabels: Record<string, string> = {
  PASSENGER: "Pasajero",
  DRIVER: "Conductor",
  ADMIN: "Administrador",
};

const PersonalInfoPage = () => {
  const { user, role } = useAuthStore();
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    try {
      const permission = await requestMediaLibraryPermissionsAsync();
      if (!permission.granted) return;

      const result = await launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.2,
        base64: true,
      });

      if (result.canceled) return;

      setUploading(true);

      const file = result.assets[0];
      const ext = (file.fileName ?? "photo.jpg").split(".").pop() || "jpg";
      const filePath = `${user?.id}/profile-pic.${ext}`;

      const bytes = new File(file.uri);
      console.log(bytes);

      const { error: uploadError } = await supabase.storage
        .from("user-files")
        .upload(filePath, bytes, {
          contentType: file.mimeType || `image/${ext}`,
          upsert: true,
        });

      if (uploadError) {
        console.error("Error al subir imagen:", uploadError);
        return;
      }

      const { data: urlData } = supabase.storage
        .from("user-files")
        .getPublicUrl(filePath);
      const publicUrl = urlData.publicUrl;

      const { error: updateError } = await supabase
        .from("profiles")
        .update({ profile_picture: publicUrl })
        .eq("id", user?.id);

      if (updateError) {
        console.error("Error al actualizar perfil:", updateError);
        return;
      }

      await useAuthStore.getState().refreshUser();
    } catch (error) {
      console.error("Error al seleccionar imagen:", error);
    } finally {
      setUploading(false);
    }
  };

  const fields: { label: string; icon: string; value: string | undefined }[] = [
    {
      label: "Nombre completo",
      icon: "person-outline",
      value: user?.display_name,
    },
    { label: "Correo electrónico", icon: "mail-outline", value: user?.email },
    {
      label: "Teléfono",
      icon: "phone-portrait-outline",
      value: user?.phone_number,
    },
    {
      label: "Rol",
      icon: "shield-checkmark-outline",
      value: roleLabels[role || ""],
    },
  ];

  return (
    <View
      style={{
        paddingVertical: 20,
        paddingHorizontal: 30,
      }}
      className="flex-1 bg-neutral"
    >
      <View className="mb-10">
        <BackButton />
        <View className="w-12 h-1 bg-primary rounded-full mb-4" />
        <Text
          style={{ fontFamily: "SpaceGrotesk-Bold" }}
          className="text-neutral-50 text-4xl tracking-tight"
        >
          Información Personal
        </Text>
        <Text
          style={{ fontFamily: "Inter-Light" }}
          className="text-neutral-300 text-xl font-light mt-1"
        >
          Tus datos de perfil
        </Text>
      </View>

      <Avatar
        uri={user?.profile_picture}
        name={user?.display_name || "?"}
        editable
        onPickImage={pickImage}
        uploading={uploading}
      />

      <View className="gap-3">
        {fields.map((field) => (
          <View
            key={field.label}
            className="flex-row items-center gap-4 py-4 px-5 rounded-full bg-neutral-800/50"
          >
            <Icon name={field.icon as never} size={18} color="#f2ffb3" />
            <View className="flex-1">
              <Text
                style={{ fontFamily: "Inter-Medium" }}
                className="text-neutral-400 text-xs uppercase tracking-wider"
              >
                {field.label}
              </Text>
              <Text
                style={{ fontFamily: "Inter-SemiBold" }}
                className="text-neutral-50 text-base mt-0.5"
              >
                {field.value || "—"}
              </Text>
            </View>
          </View>
        ))}
      </View>
    </View>
  );
};

export default PersonalInfoPage;

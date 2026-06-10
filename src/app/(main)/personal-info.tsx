import { useState } from "react";
import { Text, View } from "react-native";
import { Avatar } from "@/components/ui/avatar";
import { BackButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useUpload } from "@/lib/hooks/useUpload";
import { useAuthStore } from "@/lib/stores/auth";
import { supabase } from "@/lib/supabase";
import { pickImageFromGallery } from "@/lib/utils/imagePicker";

const roleLabels: Record<string, string> = {
  PASSENGER: "Pasajero",
  DRIVER: "Conductor",
  ADMIN: "Administrador",
};

const PersonalInfoPage = () => {
  const user = useAuthStore((state) => state.user);
  const role = useAuthStore((state) => state.role);
  const refreshUser = useAuthStore((state) => state.refreshUser);
  const { uploadFile } = useUpload();
  const [uploading, setUploading] = useState(false);

  const pickImage = async () => {
    const image = await pickImageFromGallery();
    if (!image) return;

    setUploading(true);

    const publicUrl = await uploadFile(
      "profile-pic.jpeg",
      image.file,
      "image/jpeg",
    );

    if (!publicUrl) {
      setUploading(false);
      return;
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .update({ profile_picture: publicUrl })
      .eq("id", user?.id);

    if (updateError) {
      console.error("Error al actualizar perfil:", updateError);
      setUploading(false);
      return;
    }

    await refreshUser();
    setUploading(false);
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
    <View className="flex-1 py-5 px-7.5 bg-neutral">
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

      <View className="gap-3 mt-10">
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

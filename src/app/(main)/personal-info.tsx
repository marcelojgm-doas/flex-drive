import { Text, View } from "react-native";
import { Image } from "expo-image";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { BackButton } from "@/components/ui/button";
import { Icon } from "@/components/ui/icon";
import { useUserStore } from "@/lib/stores/user";

const roleLabels: Record<string, string> = {
  PASSENGER: "Pasajero",
  DRIVER: "Conductor",
  ADMIN: "Administrador",
};

const PersonalInfoPage = () => {
  const { top, bottom } = useSafeAreaInsets();
  const { user, role } = useUserStore();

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
        paddingTop: top + 40,
        paddingBottom: bottom + 40,
        paddingHorizontal: 28,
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

      <View className="items-center mb-10">
        {user?.profile_picture ? (
          <Image
            source={{ uri: user.profile_picture }}
            className="w-24 h-24 rounded-full"
            contentFit="cover"
          />
        ) : (
          <View className="w-24 h-24 rounded-full bg-primary items-center justify-center">
            <Text
              style={{ fontFamily: "SpaceGrotesk-Bold" }}
              className="text-neutral-950 text-4xl"
            >
              {(user?.display_name || "?").charAt(0).toUpperCase()}
            </Text>
          </View>
        )}
      </View>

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

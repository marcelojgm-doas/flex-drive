import { Pressable, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";
import ProfileLinksSection from "@/components/ui/profile";
import { useUserStore } from "@/lib/stores/user";
import { supabase } from "@/lib/supabase";
import type { ProfileLinkProps } from "@/types/link";

const ProfilePage = () => {
  const accountSettings: ProfileLinkProps[] = [
    {
      label: "Información Personal",
      icon: "person-outline",
      path: "/personal-info",
    },
    {
      label: "Ayuda y soporte",
      icon: "help-circle-outline",
      path: "/help",
    },
    {
      label: "Ajustes",
      icon: "settings-outline",
      path: "/settings",
    },
  ];

  const rideActivity: ProfileLinkProps[] = [
    {
      label: "Historial de Viajes",
      icon: "time-outline",
      path: "/rides-history",
    },
  ];

  const { role } = useUserStore();
  const extraLinks: ProfileLinkProps[] = [];

  if (role === "PASSENGER") {
    extraLinks.push({
      label: "Quiero ser conductor",
      icon: "car",
      path: "/be-a-driver",
    });
  }

  if (role === "ADMIN") {
    extraLinks.push({
      label: "Solicitudes para ser conductor",
      icon: "car-sport",
      path: "/driver-requests",
    });
  }

  const { top, right, bottom, left } = useSafeAreaInsets();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <View
      style={{
        paddingTop: top + 40,
        paddingRight: right + 28,
        paddingBottom: bottom + 40,
        paddingLeft: left + 28,
      }}
      className="flex-1 bg-neutral"
    >
      <View className="mb-10">
        <View className="w-12 h-1 bg-primary rounded-full mb-4" />
        <Text
          style={{ fontFamily: "SpaceGrotesk-Bold" }}
          className="text-neutral-50 text-4xl tracking-tight"
        >
          Perfil
        </Text>
        <Text
          style={{ fontFamily: "Inter-Light" }}
          className="text-neutral-300 text-xl font-light mt-1"
        >
          Tu cuenta
        </Text>
      </View>

      <View className="gap-6 flex-1">
        <ProfileLinksSection
          sectionName="Ajustes de la cuenta"
          links={accountSettings}
        />
        <ProfileLinksSection sectionName="Viajes" links={rideActivity} />
        {extraLinks.length > 0 && (
          <ProfileLinksSection sectionName="Extras" links={extraLinks} />
        )}
      </View>

      <Pressable
        onPress={handleSignOut}
        className="flex-row items-center justify-center gap-2 border border-error/40 rounded-full py-4 mt-auto"
        style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
      >
        <Icon name="log-out-outline" size={18} color="#ef4444" />
        <Text
          style={{ fontFamily: "Inter-SemiBold" }}
          className="text-error text-sm"
        >
          CERRAR SESIÓN
        </Text>
      </Pressable>
    </View>
  );
};

export default ProfilePage;

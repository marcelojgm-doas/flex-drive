import { TouchableOpacity, View } from "react-native";
import { supabase } from "@/lib/supabase";
import { Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Icon } from "@/components/ui/icon";
import { useRouter } from "expo-router";
import { useUserStore } from "@/lib/stores/user";

const ProfilePage = () => {
  const menuItems = [
    {
      label: "Información personal",
      icon: "person-outline",
      arrow: "chevron-forward-outline",
      path: "/info",
    },
    {
      label: "Ayuda y soporte",
      icon: "help-circle-outline",
      arrow: "chevron-forward-outline",
      path: "/ayuda",
    },
    {
      label: "Ajustes",
      icon: "settings-outline",
      arrow: "chevron-forward-outline",
      path: "/ajustes",
    },
  ];

  const { role } = useUserStore();
  if (role === "PASSENGER") {
    menuItems.push({
      label: "Quiero ser conductor",
      icon: "car",
      arrow: "chevron-forward-outline",
      path: "/be-a-driver",
    });
  }

  if (role === "ADMIN") {
    menuItems.push({
      label: "Solicitudes para ser conductor",
      icon: "car-sport",
      arrow: "chevron-forward-outline",
      path: "/driver-requests",
    });
  }
  const router = useRouter();
  const { top, right, bottom, left } = useSafeAreaInsets();

  const handleSignOut = async () => {
    await supabase.auth.signOut();
  };

  return (
    <View
      style={{
        paddingTop: top + 20,
        paddingRight: right + 20,
        paddingBottom: bottom + 20,
        paddingLeft: left + 20,
      }}
      className="flex-1 w-full"
    >
      <View className="mb-10">
        <Text className="text-2xl font-bold mb-6">Perfil</Text>
        <View className="gap-3">
          {menuItems.map((item) => (
            <TouchableOpacity
              key={item.label}
              onPress={() => router.push(item.path)}
              className="flex-row justify-between items-center bg-neutral-400 rounded-2xl p-4"
            >
              <View className="flex-row items-center gap-3">
                <Icon size={24} name={item.icon} color="#e6e6e6" />
                <Text className="text-base text-neutral-50 font-semibold">
                  {item.label}
                </Text>
              </View>
              <Icon size={20} name={item.arrow} color="#666667" />
            </TouchableOpacity>
          ))}
        </View>
      </View>
      <TouchableOpacity
        onPress={handleSignOut}
        className="items-center border border-red-400 rounded-2xl p-4 mt-auto"
      >
        <Text className="text-red-400 font-bold">CERRAR SESIÓN</Text>
      </TouchableOpacity>
    </View>
  );
};

export default ProfilePage;

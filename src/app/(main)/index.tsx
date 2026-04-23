import { useEffect, useState } from "react";
import { View, ActivityIndicator, Text } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { supabase } from "@/lib/supabase";
import DriverMapScreen from "@/components/ui/driver";
import PassengerMapScreen from "@/components/ui/passenger";

const MainPage = () => {
  const [role, setRole] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const getUserRole = async () => {
      const {
        data: { user: currentUser },
      } = await supabase.auth.getUser();

      if (currentUser) {
        const { data: profile, error } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", currentUser.id)
          .single();
        setUser(profile);

        if (error) {
          console.error("Error obteniendo rol:", error);
          setRole("PASSENGER"); // Por defecto pasajero
        } else {
          setRole(profile?.role || "PASSENGER");
        }
      }
      setLoading(false);
    };

    getUserRole();
  });

  if (loading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  // Mostrar componente según el rol
  if (role === "DRIVER") {
    return <DriverMapScreen user={user} />;
  }

  return <PassengerMapScreen />;
};

export default MainPage;

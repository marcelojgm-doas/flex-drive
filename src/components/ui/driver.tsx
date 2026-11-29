import { Host, Text, ToggleButton } from "@expo/ui/jetpack-compose";
import { View } from "react-native";
import { useDriverLocation } from "@/lib/hooks/useDriverLocation";
import type { Profile } from "@/types/user";
import { GoogleMaps } from "expo-maps";

export const AndroidDriverMapScreen = ({ user }: { user: Profile | null }) => {
  const { location, isOnline, toggleOnline, isLoading } = useDriverLocation({ user });

  return (
    <>
      <GoogleMaps.View style={{
        flex: 1
      }} markers={isOnline ? [{
        coordinates: { latitude: location?.coords.latitude, longitude: location?.coords.longitude },
      }] : undefined} />
      <View className="w-full absolute bottom-0 mb-4">
        <Host matchContents style={{
          margin: "auto",
        }}>
          <ToggleButton checked={isOnline} onCheckedChange={toggleOnline}  colors={{
            checkedContainerColor: "#dfff00",

          }} enabled={!isLoading}>
            <Text style={{
              fontFamily: ""
            }}>{isOnline ? "Estás compartiendo tu ubicación!" : "Estás desconectado"}</Text>
          </ToggleButton>
        </Host>
      </View>

    </>
  );
};

import { Text, TouchableOpacity, View } from "react-native";
import MapView, { MapMarker } from "react-native-maps";
import { useDriverLocation } from "@/lib/hooks/useDriverLocation";
import { useLocation } from "@/lib/hooks/useLocation";
import type { Profile } from "@/types/user";

const DriverMapScreen = ({ user }: { user: Profile | null }) => {
  const {
    latitude: userLat,
    longitude: userLng,
    isLoading: isLocationLoading,
  } = useLocation();
  const { location, isOnline, toggleOnline } = useDriverLocation({ user });

  const DEFAULT_LOCATION = {
    lat: 11.4594173,
    lng: -69.5441441,
  };

  const mapLatitude =
    location?.coords.latitude ?? userLat ?? DEFAULT_LOCATION.lat;
  const mapLongitude =
    location?.coords.longitude ?? userLng ?? DEFAULT_LOCATION.lng;

  if (isLocationLoading && !location) {
    return (
      <View style={{ flex: 1, justifyContent: "center", alignItems: "center" }}>
        <Text>Obteniendo tu ubicación...</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <MapView
        style={{ flex: 1 }}
        initialRegion={{
          latitude: mapLatitude,
          longitude: mapLongitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        }}
      >
        {location && (
          <MapMarker
            coordinate={{
              latitude: mapLatitude,
              longitude: mapLongitude,
            }}
            title="Tu ubicación"
            description="Estás aquí como conductor"
            pinColor="#4CAF50"
          />
        )}
      </MapView>

      <TouchableOpacity
        onPress={toggleOnline}
        style={{
          position: "absolute",
          bottom: 30,
          alignSelf: "center",
          backgroundColor: isOnline ? "#FF6B6B" : "#4CAF50",
          padding: 15,
          borderRadius: 30,
          width: 200,
          alignItems: "center",
        }}
      >
        <Text style={{ color: "white", fontWeight: "bold" }}>
          {isOnline ? "🟢 Estoy en línea" : "⚫ Desconectado"}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

export default DriverMapScreen;

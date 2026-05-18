import { useState } from "react";
import {
  StyleSheet,
  Text,
  View,
  Image,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";
import MapView, { Marker } from "react-native-maps";
import { useRouter } from "expo-router";
import { usePassengerLocation } from "@/lib/hooks/usePassengerLocation";
import { useChat } from "@/lib/hooks/useChat";
import { supabase } from "@/lib/supabase";
import { Icon } from "./icon";

interface DriverRequest {
  id: string;
  user_id: string;
  license_number: string;
  license_expiry: string;
  plate: string;
  brand: string;
  model: string;
  color: string;
  license_image_url: string;
  status: "pending" | "approved" | "rejected";
  admin_notes: string | null;
  created_at: string;
  updated_at: string;
}

const PassengerMapScreen = () => {
  const router = useRouter();
  const { drivers, userLocation } = usePassengerLocation();
  const { createOrGetConversation } = useChat();
  const [isView, setIsView] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<{
    user_id: string;
    display_name: string;
  } | null>(null);
  const [driverInfo, setDriverInfo] = useState<DriverRequest | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);
  const [isStartingChat, setIsStartingChat] = useState(false);

  const onMarkerPress = async (driver: {
    user_id: string;
    display_name: string;
  }) => {
    setSelectedDriver(driver);
    setIsView(true);
    setIsLoadingInfo(true);

    const { data, error } = await supabase
      .from("driver_requests")
      .select("*")
      .eq("user_id", driver.user_id)
      .single();

    if (!error && data) {
      setDriverInfo(data);
    }
    setIsLoadingInfo(false);
  };

  const closeDriverInfo = () => {
    setIsView(false);
    setSelectedDriver(null);
    setDriverInfo(null);
  };

  const handleChatPress = async () => {
    console.log("PRESIONADO");
    if (!selectedDriver) return;
    console.log(selectedDriver.user_id);
    setIsStartingChat(true);
    const conversationId = await createOrGetConversation(
      selectedDriver.user_id,
    );
    console.log(conversationId);
    setIsStartingChat(false);
    if (conversationId) {
      router.push(`/chats/${conversationId}`);
    }
  };
  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        showsUserLocation={true}
        initialRegion={{
          latitude: userLocation?.coords.latitude || 11.4594173,
          longitude: userLocation?.coords.longitude || -69.5441441,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >
        {drivers.map((driver) => (
          <Marker
            key={driver.user_id}
            coordinate={{
              latitude: driver.lat,
              longitude: driver.lng,
            }}
            pinColor="#FF6B6B"
            onPress={() => onMarkerPress(driver)}
          />
        ))}
      </MapView>
      {isView && (
        <View style={styles.overlay}>
          <View style={styles.driverInfoCard}>
            {isLoadingInfo ? (
              <ActivityIndicator size="large" color="#dfff00" />
            ) : driverInfo ? (
              <>
                <View style={styles.cardHeader}>
                  <Text style={styles.driverName}>
                    {selectedDriver?.display_name || "Conductor"}
                  </Text>
                  <TouchableOpacity onPress={closeDriverInfo}>
                    <Icon name="close-circle-outline" size={28} color="#666" />
                  </TouchableOpacity>
                </View>
                {driverInfo.license_image_url && (
                  <Image
                    source={{ uri: driverInfo.license_image_url }}
                    style={styles.carImage}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.carDetails}>
                  <Text style={styles.carInfo}>
                    🚗 {driverInfo.brand} {driverInfo.model}
                  </Text>
                  <Text style={styles.carInfo}>🎨 {driverInfo.color}</Text>
                  <Text style={styles.carInfo}>🔢 {driverInfo.plate}</Text>
                </View>
                <TouchableOpacity
                  style={styles.chatButton}
                  onPress={handleChatPress}
                  disabled={isStartingChat}
                >
                  {isStartingChat ? (
                    <ActivityIndicator size="small" color="#0f0f10" />
                  ) : (
                    <>
                      <Icon
                        name="chatbubble-outline"
                        size={20}
                        color="#0f0f10"
                      />
                      <Text style={styles.chatButtonText}>Ir al chat</Text>
                    </>
                  )}
                </TouchableOpacity>
              </>
            ) : (
              <Text style={styles.noInfoText}>
                No se encontró información del conductor
              </Text>
            )}
          </View>
        </View>
      )}
      <View style={styles.infoPanel}>
        <Text style={styles.infoTitle}>
          🚖 Conductores cerca: {drivers.length}
        </Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  overlay: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    padding: 20,
    paddingBottom: 40,
  },
  driverInfoCard: {
    backgroundColor: "white",
    borderRadius: 16,
    padding: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    elevation: 5,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  driverName: {
    fontWeight: "bold",
    fontSize: 18,
    color: "#333",
  },
  carImage: {
    width: "100%",
    height: 150,
    borderRadius: 12,
    marginBottom: 12,
  },
  carDetails: {
    gap: 8,
  },
  carInfo: {
    fontSize: 14,
    color: "#333",
  },
  chatButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#dfff00",
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    marginTop: 16,
    gap: 8,
  },
  chatButtonText: {
    fontWeight: "bold",
    fontSize: 16,
    color: "#0f0f10",
  },
  noInfoText: {
    textAlign: "center",
    color: "#666",
    padding: 20,
  },
  callout: { padding: 10, minWidth: 120 },
  driverStatus: { fontSize: 12, color: "#4CAF50", marginTop: 4 },
  updateTime: { fontSize: 10, color: "#666", marginTop: 4 },
  infoPanel: {
    position: "absolute",
    top: 20,
    left: 20,
    right: 20,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 12,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    elevation: 5,
  },
  infoTitle: { fontWeight: "bold", fontSize: 16 },
});

export default PassengerMapScreen;

import { useEffect, useState } from "react";
import {
  Pressable,
  StyleSheet,
  Text,
  View,
  ActivityIndicator,
} from "react-native";
import { Image } from "expo-image";
import MapView, { Marker } from "react-native-maps";
import { useRouter } from "expo-router";
import { usePassengerLocation } from "@/lib/hooks/usePassengerLocation";
import { useRideTracking } from "@/lib/hooks/useRideTracking";
import { useUserStore } from "@/lib/stores/user";
import { useChat } from "@/lib/hooks/useChat";
import { supabase } from "@/lib/supabase";
import { Icon } from "./icon";
import { ActiveTripOverlay } from "./active-trip-overlay";
import { RatingModal } from "./rating-modal";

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
  const { user } = useUserStore();
  const { drivers, userLocation } = usePassengerLocation();
  const { currentRide, requestRide, rateRide } = useRideTracking();
  const { createOrGetConversation } = useChat();
  const [isView, setIsView] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState<{
    user_id: string;
    display_name: string;
  } | null>(null);
  const [driverInfo, setDriverInfo] = useState<DriverRequest | null>(null);
  const [isLoadingInfo, setIsLoadingInfo] = useState(false);
  const [isStartingChat, setIsStartingChat] = useState(false);
  const [isRequesting, setIsRequesting] = useState(false);
  const [showRating, setShowRating] = useState(false);

  useEffect(() => {
    if (currentRide?.status === "completed") {
      setShowRating(true);
    }
  }, [currentRide?.status]);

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
    if (!selectedDriver) return;
    setIsStartingChat(true);
    const conversationId = await createOrGetConversation(
      selectedDriver.user_id,
    );
    setIsStartingChat(false);
    if (conversationId) {
      router.push(`/chats/${conversationId}`);
    }
  };

  const handleRequestRide = async () => {
    if (!selectedDriver || !user || !userLocation) return;
    setIsRequesting(true);
    const ride = await requestRide(
      selectedDriver.user_id,
      user.id,
      userLocation.coords.latitude,
      userLocation.coords.longitude,
    );
    setIsRequesting(false);
    if (ride) {
      closeDriverInfo();
    }
  };

  const handleRatingSubmit = async (rating: number) => {
    if (!currentRide) return;
    await rateRide(currentRide.id, currentRide.driver_id, rating);
  };

  if (
    currentRide &&
    currentRide.status !== "completed" &&
    currentRide.status !== "cancelled"
  ) {
    return (
      <View style={styles.container}>
        <MapView
          userInterfaceStyle="dark"
          style={styles.map}
          showsUserLocation={true}
          initialRegion={{
            latitude: userLocation?.coords.latitude || 11.4594173,
            longitude: userLocation?.coords.longitude || -69.5441441,
            latitudeDelta: 0.02,
            longitudeDelta: 0.02,
          }}
        >
          {currentRide.status === "accepted" &&
            drivers
              .filter((d) => d.user_id === currentRide.driver_id)
              .map((driver) => (
                <Marker
                  key={driver.user_id}
                  coordinate={{ latitude: driver.lat, longitude: driver.lng }}
                  pinColor="#22c55e"
                />
              ))}
        </MapView>
        <View style={styles.overlay}>
          <ActiveTripOverlay ride={currentRide} role="PASSENGER" />
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        userInterfaceStyle="dark"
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
                  <Pressable onPress={closeDriverInfo}>
                    <Icon name="close-circle-outline" size={28} color="#666" />
                  </Pressable>
                </View>
                {driverInfo.license_image_url && (
                  <Image
                    source={{ uri: driverInfo.license_image_url }}
                    style={styles.carImage}
                    contentFit="cover"
                  />
                )}
                <View style={styles.carDetails}>
                  <Text style={styles.carInfo}>
                    🚗 {driverInfo.brand} {driverInfo.model}
                  </Text>
                  <Text style={styles.carInfo}>🎨 {driverInfo.color}</Text>
                  <Text style={styles.carInfo}>🔢 {driverInfo.plate}</Text>
                </View>
                <View className="flex-row gap-3 mt-4">
                  <Pressable
                    onPress={handleChatPress}
                    disabled={isStartingChat}
                    className="flex-1 bg-neutral-200 rounded-xl py-3 items-center flex-row justify-center gap-2"
                    style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
                  >
                    <Icon name="chatbubble-outline" size={20} color="#333" />
                    <Text className="text-neutral-800 font-semibold text-sm">
                      Chat
                    </Text>
                  </Pressable>
                  <Pressable
                    onPress={handleRequestRide}
                    disabled={isRequesting}
                    className="flex-1 bg-[#dfff00] rounded-xl py-3 items-center flex-row justify-center gap-2"
                    style={({ pressed }) => ({ opacity: pressed ? 0.8 : 1 })}
                  >
                    {isRequesting ? (
                      <ActivityIndicator size="small" color="#0f0f10" />
                    ) : (
                      <>
                        <Icon name="car-outline" size={20} color="#0f0f10" />
                        <Text className="text-[#0f0f10] font-bold text-sm">
                          Solicitar viaje
                        </Text>
                      </>
                    )}
                  </Pressable>
                </View>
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

      <RatingModal
        visible={showRating}
        onClose={() => setShowRating(false)}
        onSubmit={handleRatingSubmit}
      />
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
  noInfoText: {
    textAlign: "center",
    color: "#666",
    padding: 20,
  },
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

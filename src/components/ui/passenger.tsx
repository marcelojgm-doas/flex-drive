import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import MapView, { Marker } from "react-native-maps";
import { usePassengerLocation } from "@/lib/hooks/usePassengerLocation";

const PassengerMapScreen = () => {
  const { drivers, userLocation } = usePassengerLocation();
  const [isView, setIsView] = useState(false);
  const onMarkerPress = () => {
    console.log("SISI");
  };
  console.log(drivers);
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
            onPress={() => setIsView(true)}
          ></Marker>
        ))}
      </MapView>
      {isView && (
        <View
          style={{
            minHeight: 100,
            minWidth: 100,
            backgroundColor: "red",
          }}
        >
          <Text>HOLA</Text>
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
  callout: { padding: 10, minWidth: 120 },
  driverName: { fontWeight: "bold", fontSize: 14 },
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

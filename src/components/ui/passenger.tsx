import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet } from "react-native";
import MapView, { Marker, Callout } from "react-native-maps";
import * as Location from "expo-location";
import { supabase } from "@/lib/supabase";

const PassengerMapScreen = () => {
  const [drivers, setDrivers] = useState([]);
  const [userLocation, setUserLocation] = useState(null);

  useEffect(() => {
    let presenceChannel = null;

    const initPassenger = async () => {
      // 1. Obtener ubicación del pasajero
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status === "granted") {
        const location = await Location.getCurrentPositionAsync({});
        setUserLocation({
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
        });
      }

      // 2. Suscribirse al mismo canal que los conductores
      const channel = supabase.channel("drivers:online");

      // 3. Escuchar cambios en Presence
      channel.on("presence", { event: "sync" }, () => {
        const state = channel.presenceState();
        console.log(state);
        console.log("HOLIS");
        // Convertir el objeto Presence a un array de conductores
        const driversList = Object.values(state)
          .flat()
          .filter((presence) => presence.role === "DRIVER");
        setDrivers(driversList);
        console.log("Conductores actualizados:", driversList.length);
      });

      // Escuchar cuando un conductor se une
      channel.on("presence", { event: "join" }, ({ key, newPresences }) => {
        console.log("Conductor se conectó:", newPresences);
        const newDrivers = newPresences.filter((p) => p.role === "DRIVER");
        if (newDrivers.length) {
          setDrivers((prev) => [...prev, ...newDrivers]);
        }
      });

      // Escuchar cuando un conductor se va
      channel.on("presence", { event: "leave" }, ({ key, leftPresences }) => {
        console.log("Conductor se desconectó:", leftPresences);
        setDrivers((prev) => prev.filter((driver) => driver.user_id !== key));
      });

      channel.subscribe();
      presenceChannel = channel;
    };

    initPassenger();

    return () => {
      if (presenceChannel) {
        presenceChannel.unsubscribe();
      }
    };
  }, []);

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        showsUserLocation={true}
        initialRegion={{
          latitude: userLocation?.latitude || 11.4594173,
          longitude: userLocation?.longitude || -69.5441441,
          latitudeDelta: 0.02,
          longitudeDelta: 0.02,
        }}
      >
        {drivers.map((driver, index) => (
          <Marker
            key={driver.user_id || index}
            coordinate={{
              latitude: driver.lat,
              longitude: driver.lng,
            }}
            pinColor="#FF6B6B"
          >
            <Callout>
              <View style={styles.callout}>
                <Text style={styles.driverName}>{driver.display_name}</Text>
                <Text style={styles.driverStatus}>🟢 Disponible</Text>
                <Text style={styles.updateTime}>
                  Actualizado:{" "}
                  {new Date(driver.updated_at).toLocaleTimeString()}
                </Text>
              </View>
            </Callout>
          </Marker>
        ))}
      </MapView>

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
    bottom: 20,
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

// hooks/useLocation.ts
import { useEffect, useState } from "react";
import * as Location from "expo-location";

export const useLocation = () => {
  const [latitude, setLatitude] = useState<number | null>(null); // ← cambiar a null
  const [longitude, setLongitude] = useState<number | null>(null); // ← cambiar a null
  const [isLoading, setIsLoading] = useState(true); // ← nuevo estado
  const [error, setError] = useState("");

  useEffect(() => {
    const getUserLocation = async () => {
      setIsLoading(true);

      const { status } = await Location.requestForegroundPermissionsAsync();

      if (status !== "granted") {
        setError("No diste permiso");
        setIsLoading(false);
        return;
      }

      const { coords } = await Location.getCurrentPositionAsync();

      if (coords) {
        const { latitude, longitude } = coords;
        setLatitude(latitude);
        setLongitude(longitude);

        const response = await Location.reverseGeocodeAsync({
          latitude,
          longitude,
        });

        console.log("Tu estás en: ", response);
      }

      setIsLoading(false);
    };

    getUserLocation();
  }, []);

  return {
    latitude,
    longitude,
    isLoading, // ← nuevo
    error,
  };
};

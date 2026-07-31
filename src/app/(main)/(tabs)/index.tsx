import { GoogleMaps, useLocationPermissions } from "expo-maps";

const MainPage = () => {
  const [status, requestPermission] = useLocationPermissions();
  console.log(status, requestPermission)
  return (
    <GoogleMaps.View
      style={{ flex: 1 }}
      markers={[
        {
          coordinates: { latitude: 37.78825, longitude: -122.4324 },
          anchor: { x: 0.5, y: 0.5 },
        },
      ]}
    />
  );
};

export default MainPage;

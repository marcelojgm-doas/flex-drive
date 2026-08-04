import { Host, Row, Picker, Spacer, Text } from "@expo/ui";
import { GoogleMaps, useLocationPermissions } from "expo-maps";
import { useState } from "react";

const FLAVOURS = [
  { label: "Vanilla", value: "vanilla" },
  { label: "Chocolate", value: "chocolate" },
  { label: "Strawberry", value: "strawberry" },
];

const MainPage = () => {
  const [value, setValue] = useState("vanilla");

  return (
    <Host style={{ flex: 1 }}>
      <Row alignment="center" spacing={12} style={{ padding: 16 }}>
        <Text style={{
          backgroundColor: "red"
        }}>Flavour:</Text>
        <Spacer flexible />
        <Picker selectedValue={value} onValueChange={setValue}>
          {FLAVOURS.map((f) => (
            <Picker.Item key={f.value} label={f.label} value={f.value} />
          ))}
        </Picker>
      </Row>
    </Host>
  );
};

export default MainPage;

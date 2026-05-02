import {
  Text,
  View,
  ImageBackground,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DriverForm from "@/components/forms/DriverForm";

const BeADriver = () => {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <ImageBackground
      source={require("@/assets/images/auth-bg.webp")}
      style={{ flex: 1 }}
      imageStyle={{ resizeMode: "cover" }}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        keyboardVerticalOffset={Platform.OS === "ios" ? 0 : 20}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            className="flex-col flex-1 gap-4 justify-around px-6"
            style={{
              paddingTop: top + 10,
              paddingBottom: bottom + 10,
              paddingHorizontal: 24,
              backgroundColor: "#00000099",
            }}
          >
            <View>
              <Text className="text-neutral-50 font-bold text-3xl">
                Conviértete en Conductor
              </Text>
              <Text className="text-neutral-200 text-2xl">
                Completa los datos de tu vehículo
              </Text>
            </View>
            <DriverForm />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

export default BeADriver;

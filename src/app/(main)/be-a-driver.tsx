import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import DriverForm from "@/components/forms/driverForm";
import { BackButton } from "@/components/ui/button";

const BeADriver = () => {
  const { top, bottom } = useSafeAreaInsets();

  return (
    <View className="flex-1 bg-neutral">
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ flexGrow: 1 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View
            style={{
              paddingTop: top + 40,
              paddingBottom: bottom + 40,
              paddingHorizontal: 28,
            }}
            className="gap-8"
          >
            <BackButton />
            <View>
              <View className="w-12 h-1 bg-primary rounded-full mb-4" />
              <Text
                style={{ fontFamily: "SpaceGrotesk-Bold" }}
                className="text-neutral-50 text-4xl tracking-tight"
              >
                Conviértete en Conductor
              </Text>
              <Text
                style={{ fontFamily: "Inter-Light" }}
                className="text-neutral-300 text-xl font-light mt-1"
              >
                Completa los datos de tu vehículo
              </Text>
            </View>
            <DriverForm />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
};

export default BeADriver;

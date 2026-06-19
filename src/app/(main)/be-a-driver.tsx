import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
} from "react-native";
import { BackButton } from "@/components/ui/button";
import DriverForm from "@/components/forms/DriverForm";

const BeADriver = () => {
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
          bounces={false}
        >
          <View
            style={{
              paddingVertical: 20,
              paddingHorizontal: 30,
            }}
          >
            <BackButton />
            <View className="mb-8">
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

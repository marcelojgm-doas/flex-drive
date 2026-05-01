import SignUpForm from "@/components/forms/SignUpForm";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  View,
  ScrollView,
  ImageBackground,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SignUpScreen = () => {
  const { top, bottom } = useSafeAreaInsets();
  return (
    <ImageBackground
      source={require("@/assets/images/auth-bg.webp")}
      style={{ flex: 1 }}
      imageStyle={{ resizeMode: "cover" }}
    >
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
            className="flex-col flex-1 gap-4 justify-around bg-neutral px-6"
            style={{
              paddingTop: top + 20,
              paddingBottom: bottom + 20,
              paddingHorizontal: 24,
              backgroundColor: "#00000099",
            }}
          >
            <View>
              <Text className="text-neutral-50 font-bold text-3xl">
                ¿Eres un nuevo pasajero?
              </Text>
              <Text className="text-neutral-200 text-2xl">Regístrate aquí</Text>
            </View>
            <SignUpForm />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

export default SignUpScreen;

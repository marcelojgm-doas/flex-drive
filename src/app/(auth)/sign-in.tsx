import SignInForm from "@/components/forms/SignInForm";
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  ImageBackground,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const SignInScreen = () => {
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
                Bienvenido de Vuelta!
              </Text>
              <Text className="text-neutral-200 text-2xl">
                Ingresa tus credenciales
              </Text>
            </View>
            <SignInForm />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </ImageBackground>
  );
};

export default SignInScreen;

import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { supabase } from "@/lib/supabase";

type SignInCredentials = {
  email: string;
  password: string;
};

type SignUpCredentials = SignInCredentials & {
  fullname: string;
  phoneNumber: string;
};

export const useSignIn = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async (credentials: SignInCredentials) => {
    setIsSubmitting(true);
    try {
      const { email, password } = credentials;
      const {
        data: { session },
        error,
      } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        Alert.alert("Error", error.message);
        return false;
      }

      if (!session) {
        Alert.alert(
          "Verificación pendiente",
          "Por favor verifica tu correo electrónico antes de iniciar sesión",
        );
        return false;
      }

      return true;
    } catch {
      Alert.alert("Error", "Ocurrió un error al iniciar sesión");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    handleSignIn,
    isSubmitting,
  };
};

export const useSignUp = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { navigate } = useRouter();

  const handleSignUp = async (credentials: SignUpCredentials) => {
    setIsSubmitting(true);
    try {
      const { email, password, fullname, phoneNumber } = credentials;

      const {
        data: { session },
        error,
      } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name: fullname,
            phone_number: phoneNumber,
          },
        },
      });

      if (error) {
        Alert.alert("Error", error.message);
        return false;
      }

      if (!session) {
        Alert.alert(
          "Verificación pendiente",
          "Por favor verifica tu correo electrónico antes de iniciar sesión",
          [
            {
              text: "OK",
              onPress: () => navigate("/sign-in"),
            },
          ],
        );
        return false;
      }

      return true;
    } catch {
      Alert.alert("Error", "Ocurrió un error al crear la cuenta");
      return false;
    } finally {
      setIsSubmitting(false);
    }
  };

  return {
    handleSignUp,
    isSubmitting,
  };
};

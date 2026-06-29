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

export const useShowPassword = () => {
  const [isShowing, setIsShowing] = useState(true);

  return {
    isShowing,
    setIsShowing,
  };
};

export const useSignIn = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignIn = async (credentials: SignInCredentials) => {
    setIsSubmitting(true);
    let success = false;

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
        success = false;
      } else if (!session) {
        Alert.alert(
          "Verificación pendiente",
          "Por favor verifica tu correo electrónico antes de iniciar sesión",
        );
        success = false;
      } else {
        success = true;
      }
    } catch {
      Alert.alert("Error", "Ocurrió un error al iniciar sesión");
      success = false;
    }

    setIsSubmitting(false);
    return success;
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
    let success = false;

    try {
      const {
        email,
        password,
        fullname: display_name,
        phoneNumber: phone,
      } = credentials;

      const {
        data: { session },
        error,
      } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            display_name,
            phone,
          },
        },
      });

      if (error) {
        Alert.alert("Error", error.message);
        success = false;
      } else if (!session) {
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
        success = false;
      } else {
        success = true;
      }
    } catch {
      Alert.alert("Error", "Ocurrió un error al crear la cuenta");
      success = false;
    }

    setIsSubmitting(false);
    return success;
  };

  return {
    handleSignUp,
    isSubmitting,
  };
};

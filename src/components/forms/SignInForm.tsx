import { useState } from "react";
import { useForm } from "@tanstack/react-form";
import { Alert } from "react-native";
import { SignInSchema } from "@/lib/schemas/auth";
import { supabase } from "@/lib/supabase";
import { fieldValidator } from "@/lib/utils/auth";
import {
  AuthForm,
  AuthFormDivider,
  AuthFormError,
  AuthFormInput,
  AuthFormLabel,
} from "../layout/authForm";
import { Icon } from "../ui/icon";

const SignInForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      try {
        const { email, password } = value;
        const {
          data: { session },
          error,
        } = await supabase.auth.signInWithPassword({
          email: email,
          password: password,
        });
        if (error) {
          Alert.alert("Error", error.message);
          return;
        }

        if (!session) {
          Alert.alert(
            "Verificación pendiente",
            "Por favor verifica tu correo electrónico antes de iniciar sesión",
          );
          return;
        }
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <AuthForm
      onPress={form.handleSubmit}
      text="INICIAR SESIÓN"
      isLoading={isSubmitting}
      disabled={isSubmitting}
    >
      <form.Field
        name="email"
        validators={fieldValidator(SignInSchema.shape.email)}
      >
        {(field) => (
          <AuthFormDivider>
            <AuthFormLabel
              text="CORREO ELECTRÓNICO"
              icon={<Icon name="mail-outline" size={16} color="#a1a1aa" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="email-address"
              placeholder="nombre@gmail.com"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </AuthFormDivider>
        )}
      </form.Field>
      <form.Field
        name="password"
        validators={fieldValidator(SignInSchema.shape.password)}
      >
        {(field) => (
          <AuthFormDivider>
            <AuthFormLabel
              text="CONTRASEÑA"
              icon={<Icon name="key-outline" size={16} color="#a1a1aa" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="default"
              placeholder="••••••••"
              secureTextEntry
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </AuthFormDivider>
        )}
      </form.Field>
    </AuthForm>
  );
};

export default SignInForm;

import { useForm } from "@tanstack/react-form";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Alert } from "react-native";
import { SignUpSchema } from "@/lib/schemas/auth";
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

const SignUpForm = () => {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { navigate } = useRouter();
  const form = useForm({
    defaultValues: {
      fullname: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      setIsSubmitting(true);
      try {
        const { email, password, fullname, phoneNumber } = value;
        const {
          data: { session },
          error,
        } = await supabase.auth.signUp({
          email: email,
          password: password,
          options: {
            data: {
              display_name: fullname,
              phone_number: phoneNumber,
            },
          },
        });
        if (error) {
          Alert.alert("Error", error.message);
          return;
        }

        if (!session) {
          form.reset();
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
          return;
        }
      } finally {
        setIsSubmitting(false);
      }
    },
  });

  return (
    <AuthForm
      text="REGISTRARSE"
      onPress={form.handleSubmit}
      isLoading={isSubmitting}
      disabled={isSubmitting}
    >
      <form.Field
        name="fullname"
        validators={fieldValidator(SignUpSchema.shape.fullname)}
      >
        {(field) => (
          <AuthFormDivider>
            <AuthFormLabel
              text="NOMBRE COMPLETO"
              icon={<Icon name="person-outline" size={16} color="#a1a1aa" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="default"
              placeholder="Juan Pérez"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </AuthFormDivider>
        )}
      </form.Field>
      <form.Field
        name="email"
        validators={fieldValidator(SignUpSchema.shape.email)}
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
        name="phoneNumber"
        validators={fieldValidator(SignUpSchema.shape.phoneNumber)}
      >
        {(field) => (
          <AuthFormDivider>
            <AuthFormLabel
              text="NÚMERO DE TELÉFONO"
              icon={
                <Icon name="phone-portrait-outline" size={16} color="#a1a1aa" />
              }
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="numeric"
              placeholder="0412-1234567"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </AuthFormDivider>
        )}
      </form.Field>
      <form.Field
        name="password"
        validators={fieldValidator(SignUpSchema.shape.password)}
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
      <form.Field
        name="confirmPassword"
        validators={fieldValidator(SignUpSchema.shape.confirmPassword)}
      >
        {(field) => (
          <AuthFormDivider>
            <AuthFormLabel
              text="CONFIRMAR CONTRASEÑA"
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

export default SignUpForm;

import { Alert, View } from "react-native";
import AuthForm, {
  AuthFormError,
  AuthFormInput,
  AuthFormLabel,
} from "../layout/authForm";
import { Icon } from "@/components/ui/icon";
import { useForm } from "@tanstack/react-form";
import { SignUpSchema } from "@/lib/schemas/auth";
import { supabase } from "@/lib/supabase";
import { fieldValidator } from "@/lib/utils/auth";

const SignUpForm = () => {
  const form = useForm({
    defaultValues: {
      fullname: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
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
            phone: phoneNumber,
            role: "PASSENGER",
          },
        },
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
    },
  });

  return (
    <AuthForm text="REGISTRARSE" onPress={form.handleSubmit}>
      <form.Field
        name="fullname"
        validators={fieldValidator(SignUpSchema.shape.fullname)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="NOMBRE COMPLETO"
              icon={<Icon name="person-outline" size={16} color="#99999a" />}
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
          </View>
        )}
      </form.Field>
      <form.Field
        name="email"
        validators={fieldValidator(SignUpSchema.shape.email)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="CORREO ELECTRÓNICO"
              icon={<Icon name="mail-outline" size={16} color="#99999a" />}
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="email-address"
              placeholder="nombre@dominio.com"
            />
            {field.state.meta.errors.map((err) => (
              <AuthFormError key={err} err={err} />
            ))}
          </View>
        )}
      </form.Field>
      <form.Field
        name="phoneNumber"
        validators={fieldValidator(SignUpSchema.shape.phoneNumber)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="NÚMERO DE TELÉFONO"
              icon={
                <Icon name="phone-portrait-outline" size={16} color="#99999a" />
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
          </View>
        )}
      </form.Field>
      <form.Field
        name="password"
        validators={fieldValidator(SignUpSchema.shape.password)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="CONTRASEÑA"
              icon={<Icon name="key-outline" size={16} color="#99999a" />}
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
          </View>
        )}
      </form.Field>
      <form.Field
        name="confirmPassword"
        validators={fieldValidator(SignUpSchema.shape.confirmPassword)}
      >
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="CONFIRMAR CONTRASEÑA"
              icon={<Icon name="key-outline" size={16} color="#99999a" />}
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
          </View>
        )}
      </form.Field>
    </AuthForm>
  );
};

export default SignUpForm;

import { Alert, Button, Text, View } from "react-native";
import AuthForm, { AuthFormInput, AuthFormLabel } from "../layout/authForm";
import { Icon } from "@/components/ui/icon";
import { useForm } from "@tanstack/react-form";
import { SignUpSchema } from "@/lib/schemas/auth";
import { supabase } from "@/lib/supabase";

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
      console.log(value);
      const result = SignUpSchema.safeParse(value);

      if (!result.success) {
        console.log("ERROR");
        return;
      }

      const { email, password, fullname, phoneNumber } = result.data;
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
      if (error) Alert.alert(error.message);
      if (!session)
        Alert.alert("Please check your inbox for email verification!");
    },
  });

  return (
    <AuthForm>
      <form.Field name="fullname">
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
            {field.state.meta.errors.length > 0 && (
              <Text style={{ color: "red" }}>
                {field.state.meta.errors.join(", ")}
              </Text>
            )}
          </View>
        )}
      </form.Field>
      <form.Field name="email">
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
            {field.state.meta.errors.length > 0 && (
              <Text style={{ color: "red" }}>
                {field.state.meta.errors.join(", ")}
              </Text>
            )}
          </View>
        )}
      </form.Field>
      <form.Field name="phoneNumber">
        {(field) => (
          <View className="gap-2">
            <AuthFormLabel
              text="NÚMERO DE TELEFÓNO"
              icon={
                <Icon name="phone-portrait-outline" size={16} color="#99999a" />
              }
            />
            <AuthFormInput
              value={field.state.value}
              onChangeText={field.handleChange}
              keyboardType="phone-pad"
              placeholder="04XX-XXXXXXX"
            />
            {field.state.meta.errors.length > 0 && (
              <Text style={{ color: "red" }}>
                {field.state.meta.errors.join(", ")}
              </Text>
            )}
          </View>
        )}
      </form.Field>
      <form.Field name="password">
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
            {field.state.meta.errors.length > 0 && (
              <Text style={{ color: "red" }}>
                {field.state.meta.errors.join(", ")}
              </Text>
            )}
          </View>
        )}
      </form.Field>
      <form.Field name="confirmPassword">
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
            {field.state.meta.errors.length > 0 && (
              <Text style={{ color: "red" }}>
                {field.state.meta.errors.join(", ")}
              </Text>
            )}
          </View>
        )}
      </form.Field>
      <Button title="Registrarse" onPress={form.handleSubmit} />
    </AuthForm>
  );
};

export default SignUpForm;

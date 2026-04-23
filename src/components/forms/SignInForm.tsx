import { Alert, Button, Text, View } from "react-native";
import AuthForm, { AuthFormInput, AuthFormLabel } from "../layout/authForm";
import { Icon } from "@/components/ui/icon";
import { useForm } from "@tanstack/react-form";
import { SignInSchema } from "@/lib/schemas/auth";
import { supabase } from "@/lib/supabase";

const SignInForm = () => {
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      console.log(value);
      const result = SignInSchema.safeParse(value);

      if (!result.success) {
        console.log("ERROR");
        return;
      }

      const { email, password } = result.data;
      const {
        data: { session },
        error,
      } = await supabase.auth.signInWithPassword({
        email: email,
        password: password,
      });
      if (error) Alert.alert(error.message);
      if (!session)
        Alert.alert("Please check your inbox for email verification!");
    },
  });

  return (
    <AuthForm>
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
      <Button title="Iniciar Sesión" onPress={form.handleSubmit} />
    </AuthForm>
  );
};

export default SignInForm;

import { useForm } from "@tanstack/react-form";
import { useSignIn } from "@/lib/hooks/useAuthForm";
import { SignInSchema } from "@/lib/schemas/auth";
import { fieldValidator } from "@/lib/utils/auth";
import type { SignInFormField } from "@/types/form";
import {
  AuthForm,
  AuthFormDivider,
  AuthFormError,
  AuthFormInput,
  AuthFormLabel,
} from "../layout/authForm";
import { Icon } from "../ui/icon";

const SignInForm = () => {
  const { handleSignIn, isSubmitting } = useSignIn();

  const fields: SignInFormField[] = [
    {
      name: "email",
      validator: fieldValidator(SignInSchema.shape.email),
      labelText: "CORREO ELECTRÓNICO",
      icon: "mail-outline",
      keyboardType: "email-address",
      placeholder: "nombre@gmail.com",
    },
    {
      name: "password",
      validator: fieldValidator(SignInSchema.shape.password),
      labelText: "CONTRASEÑA",
      icon: "key-outline",
      keyboardType: "default",
      placeholder: "••••••••",
      secureTextEntry: true,
    },
  ];

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      await handleSignIn(value);
    },
  });

  return (
    <AuthForm
      onPress={form.handleSubmit}
      text="INICIAR SESIÓN"
      isLoading={isSubmitting}
      disabled={isSubmitting}
    >
      {fields.map((f) => (
        <form.Field key={f.name} name={f.name} validators={f.validator}>
          {(field) => (
            <AuthFormDivider>
              <AuthFormLabel
                text={f.labelText}
                icon={<Icon name={f.icon} size={16} color="#a1a1aa" />}
              />
              <AuthFormInput
                value={field.state.value}
                onChangeText={field.handleChange}
                keyboardType={f.keyboardType}
                placeholder={f.placeholder}
                secureTextEntry={f.secureTextEntry}
              />
              {field.state.meta.errors.map((err) => (
                <AuthFormError key={err} err={err} />
              ))}
            </AuthFormDivider>
          )}
        </form.Field>
      ))}
    </AuthForm>
  );
};

export default SignInForm;

import { useForm } from "@tanstack/react-form";
import { useSignUp } from "@/lib/hooks/useAuthForm";
import { SignUpSchema } from "@/lib/schemas/auth";
import { fieldValidator } from "@/lib/utils/auth";
import type { SignUpFormField } from "@/types/form";
import {
  AuthForm,
  AuthFormDivider,
  AuthFormError,
  AuthFormInput,
  AuthFormLabel,
} from "../layout/authForm";
import { Icon } from "../ui/icon";

const SignUpForm = () => {
  const { handleSignUp, isSubmitting } = useSignUp();

  const fields: SignUpFormField[] = [
    {
      name: "fullname",
      validator: fieldValidator(SignUpSchema.shape.fullname),
      labelText: "NOMBRE COMPLETO",
      icon: "person-outline",
      keyboardType: "default",
      placeholder: "Juan Pérez",
    },
    {
      name: "email",
      validator: fieldValidator(SignUpSchema.shape.email),
      labelText: "CORREO ELECTRÓNICO",
      icon: "mail-outline",
      keyboardType: "email-address",
      placeholder: "nombre@gmail.com",
    },
    {
      name: "phoneNumber",
      validator: fieldValidator(SignUpSchema.shape.phoneNumber),
      labelText: "NÚMERO DE TELÉFONO",
      icon: "phone-portrait-outline",
      keyboardType: "numeric",
      placeholder: "0412-1234567",
    },
    {
      name: "password",
      validator: fieldValidator(SignUpSchema.shape.password),
      labelText: "CONTRASEÑA",
      icon: "key-outline",
      keyboardType: "default",
      placeholder: "••••••••",
      secureTextEntry: true,
    },
    {
      name: "confirmPassword",
      validator: fieldValidator(SignUpSchema.shape.confirmPassword),
      labelText: "CONFIRMAR CONTRASEÑA",
      icon: "key-outline",
      keyboardType: "default",
      placeholder: "••••••••",
      secureTextEntry: true,
    },
  ];

  const form = useForm({
    defaultValues: {
      fullname: "",
      email: "",
      phoneNumber: "",
      password: "",
      confirmPassword: "",
    },
    onSubmit: async ({ value }) => {
      const success = await handleSignUp(value);
      if (success) {
        form.reset();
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

export default SignUpForm;

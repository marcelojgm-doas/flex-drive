import { useForm } from "@tanstack/react-form";
import { useShowPassword, useSignUp } from "@/lib/hooks/useAuthForm";
import { SignUpSchema } from "@/lib/schemas/auth";
import type { AuthFormField } from "@/types/form";
import {
  Form,
  FormDivider,
  FormError,
  FormInput,
  FormLabel,
} from "../layout/form";

const SignUpForm = () => {
  const { isShowing, setIsShowing } = useShowPassword();
  const { handleSignUp, isSubmitting } = useSignUp();

  const fields: (AuthFormField & { name: keyof typeof form.state.values })[] = [
    {
      name: "fullname",
      labelText: "NOMBRE COMPLETO",
      icon: "person-outline",
      keyboardType: "default",
      placeholder: "Juan Pérez",
    },
    {
      name: "email",
      labelText: "CORREO ELECTRÓNICO",
      icon: "mail-outline",
      keyboardType: "email-address",
      placeholder: "nombre@gmail.com",
    },
    {
      name: "phoneNumber",
      labelText: "NÚMERO DE TELÉFONO",
      icon: "phone-portrait-outline",
      keyboardType: "numeric",
      placeholder: "0412-1234567",
    },
    {
      name: "password",
      labelText: "CONTRASEÑA",
      icon: "key-outline",
      keyboardType: "default",
      placeholder: "••••••••",
      isSecure: true,
      secureTextEntry: isShowing,
    },
    {
      name: "confirmPassword",
      labelText: "CONFIRMAR CONTRASEÑA",
      icon: "key-outline",
      keyboardType: "default",
      placeholder: "••••••••",
      isSecure: true,
      secureTextEntry: isShowing,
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
    validators: {
      onSubmit: SignUpSchema,
    },
    onSubmit: async ({ value }) => {
      const success = await handleSignUp(value);
      if (success) {
        form.reset();
      }
    },
  });

  return (
    <Form
      text="REGISTRARSE"
      onPress={form.handleSubmit}
      isLoading={isSubmitting}
      disabled={isSubmitting}
    >
      {fields.map((f) => (
        <form.Field key={f.name} name={f.name}>
          {(field) => (
            <FormDivider>
              <FormLabel text={f.labelText} icon={f.icon} />
              <FormInput
                value={field.state.value}
                onChangeText={field.handleChange}
                keyboardType={f.keyboardType}
                placeholder={f.placeholder}
                secureTextEntry={f.secureTextEntry}
                isSecure={f.isSecure}
                setState={setIsShowing}
              />
              {field.state.meta.errors.map((err) => (
                <FormError key={err?.message} err={err?.message} />
              ))}
            </FormDivider>
          )}
        </form.Field>
      ))}
    </Form>
  );
};

export default SignUpForm;

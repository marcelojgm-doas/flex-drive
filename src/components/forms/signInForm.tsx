import { useForm } from "@tanstack/react-form";
import { useShowPassword, useSignIn } from "@/lib/hooks/useAuthForm";
import { SignInSchema } from "@/lib/schemas/auth";
import type { AuthFormField } from "@/types/form";
import {
  Form,
  FormDivider,
  FormError,
  FormInput,
  FormLabel,
} from "../layout/form";

const SignInForm = () => {
  const { isShowing, setIsShowing } = useShowPassword();
  const { handleSignIn, isSubmitting } = useSignIn();
  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    validators: {
      onSubmit: SignInSchema,
    },
    onSubmit: async ({ value }) => {
      await handleSignIn(value);
    },
  });

  const fields: (AuthFormField & { name: keyof typeof form.state.values })[] = [
    {
      name: "email",
      labelText: "CORREO ELECTRÓNICO",
      icon: "mail-outline",
      keyboardType: "email-address",
      placeholder: "nombre@gmail.com",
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
  ];

  return (
    <Form
      onPress={form.handleSubmit}
      text="INICIAR SESIÓN"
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

export default SignInForm;
